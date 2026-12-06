// CA$H ✕ CATCH 서버 — Cloudflare Worker + Durable Objects
// Lobby(방 목록 1개) + Room(방마다 1개). 게임 규칙은 public/engine.js를 그대로 씀.
import { KINDS, RoomCore, MODES, VERSION } from '../public/engine.js';

const MAX_ROOMS = 30;            // 사용량 브레이크: 동시에 열 수 있는 방 수
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/api/health') return json({ ok: true, v: VERSION });
    if (url.pathname === '/api/rooms') return env.LOBBY.get(env.LOBBY.idFromName('main')).fetch(req);
    const m = url.pathname.match(/^\/ws\/([A-Za-z0-9]{4,12})$/);
    if (m) {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
      return env.ROOM.get(env.ROOM.idFromName(m[1])).fetch(req);
    }
    return env.ASSETS.fetch(req);
  },
};

export class Lobby {
  constructor(state, env) { this.state = state; this.env = env; this.rooms = null; }
  async load() { if (!this.rooms) this.rooms = (await this.state.storage.get('rooms')) || {}; }
  async save() { await this.state.storage.put('rooms', this.rooms); }
  prune() {
    const t = Date.now();
    for (const [id, r] of Object.entries(this.rooms)) {
      if ((r.humans || 0) === 0 && t - r.updated > 3 * 60e3) delete this.rooms[id];
      else if (t - r.updated > 45 * 60e3) delete this.rooms[id];
    }
  }
  async fetch(req) {
    await this.load(); this.prune();
    const url = new URL(req.url);
    if (url.pathname === '/api/rooms' && req.method === 'GET') {
      const list = Object.values(this.rooms).filter(r => r.humans > 0).sort((a, b) => (a.phase === 'wait' ? 0 : 1) - (b.phase === 'wait' ? 0 : 1) || b.updated - a.updated);
      return json({ rooms: list });
    }
    if (url.pathname === '/api/rooms' && req.method === 'POST') {
      if (Object.keys(this.rooms).length >= MAX_ROOMS) return json({ error: '지금은 방이 너무 많아요. 잠시 뒤에 다시 만들어 주세요' }, 429);
      const b = await req.json().catch(() => ({}));
      const id = Math.random().toString(36).slice(2, 8).toUpperCase().replace(/[^A-Z0-9]/g, 'X');
      const cfg = { id, name: String(b.name || '이름 없는 방').slice(0, 20), mode: KINDS[b.mode] ? b.mode : MODES[b.mode] ? (b.mode === 'solo8' ? 'solo' : 'team') : 'team', botDiff: ['easy', 'normal', 'hard'].includes(b.botDiff) ? b.botDiff : 'normal' };
      await this.env.ROOM.get(this.env.ROOM.idFromName(id)).fetch('https://room/init', { method: 'POST', body: JSON.stringify(cfg) });
      this.rooms[id] = { ...cfg, players: 0, humans: 0, max: 8, phase: 'wait', updated: Date.now() };
      await this.save();
      return json({ id });
    }
    if (url.pathname === '/update') {
      const s = await req.json(); if (s.humans > 0 || this.rooms[s.id]) { this.rooms[s.id] = { ...(this.rooms[s.id] || {}), ...s, updated: Date.now() }; await this.save(); }
      return json({ ok: true });
    }
    if (url.pathname === '/remove') { const { id } = await req.json(); delete this.rooms[id]; await this.save(); return json({ ok: true }); }
    return json({ error: 'not found' }, 404);
  }
}

export class Room {
  constructor(state, env) { this.state = state; this.env = env; this.core = null; this.sockets = new Map(); this.pushT = null; }
  lobby() { return this.env.LOBBY.get(this.env.LOBBY.idFromName('main')); }
  async ensure() {
    if (this.core) return this.core;
    const cfg = await this.state.storage.get('cfg'); if (!cfg) return null;
    this.core = new RoomCore(cfg, {
      send: (pid, msg) => { const ws = this.sockets.get(pid); if (ws) try { ws.send(JSON.stringify(msg)); } catch { } },
      setTimer: (ms, fn) => setTimeout(fn, ms), clearTimer: h => clearTimeout(h), now: () => Date.now(),
      onChange: s => this.pushLobby(s),
      onEmpty: () => { this.state.waitUntil(this.lobby().fetch('https://lobby/remove', { method: 'POST', body: JSON.stringify({ id: cfg.id }) })); },
    });
    return this.core;
  }
  pushLobby(s) {
    clearTimeout(this.pushT);
    this.pushT = setTimeout(() => { this.lobby().fetch('https://lobby/update', { method: 'POST', body: JSON.stringify(s) }).catch(() => { }); }, 400);
  }
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === '/init') { await this.state.storage.put('cfg', await req.json()); this.core = null; return json({ ok: true }); }
    const core = await this.ensure();
    const pair = new WebSocketPair(); const [client, ws] = Object.values(pair); ws.accept();
    if (!core) { ws.send(JSON.stringify({ t: 'error', msg: '없어진 방이에요' })); ws.close(1000); return new Response(null, { status: 101, webSocket: client }); }
    const pid = (url.searchParams.get('pid') || '').slice(0, 40); const nick = (url.searchParams.get('nick') || '익명').slice(0, 12);
    if (!pid) { ws.close(1008); return new Response(null, { status: 101, webSocket: client }); }
    const old = this.sockets.get(pid); if (old) { this.sockets.delete(pid); try { old.close(1000, 'replaced'); } catch { } }
    this.sockets.set(pid, ws);
    const r = core.join(pid, nick, { spectate: url.searchParams.get('spec') === '1' });
    if (r.error) { ws.send(JSON.stringify({ t: 'error', msg: r.error })); this.sockets.delete(pid); ws.close(1000); return new Response(null, { status: 101, webSocket: client }); }
    ws.addEventListener('message', e => {
      let msg; try { msg = JSON.parse(e.data); } catch { return; }
      if (msg.t === 'ping') return;
      if (msg.t === 'rtc') { // 같은 팀에게만 음성 신호 전달
        const a = core.member(pid), b = core.member(msg.to);
        if (a && b && a.team === b.team) { const t = this.sockets.get(msg.to); if (t) try { t.send(JSON.stringify({ t: 'rtc', from: pid, data: msg.data })); } catch { } }
        return;
      }
      core.handle(pid, msg);
    });
    const gone = () => { if (this.sockets.get(pid) === ws) { this.sockets.delete(pid); core.leave(pid); } };
    ws.addEventListener('close', gone); ws.addEventListener('error', gone);
    return new Response(null, { status: 101, webSocket: client });
  }
}
