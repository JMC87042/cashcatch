// 네트워크: 서버(Cloudflare Durable Object)가 있으면 온라인, 없으면 브라우저 안에서 봇과 로컬 플레이
import { RoomCore } from './engine.js';

const LS = k => { try { return localStorage.getItem(k); } catch { return null; } };
const LSset = (k, v) => { try { localStorage.setItem(k, v); } catch { } };

export function myId() {
  let id = LS('cc_pid');
  if (!id) { id = 'p' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); LSset('cc_pid', id); }
  return id;
}

export class Net {
  constructor(pid = myId()) { this.online = false; this.ws = null; this.onMsg = () => { }; this.local = new Map(); this.pid = pid; }
  async detect() {
    if (location.protocol === 'file:') return (this.online = false);
    try {
      const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 2500);
      const r = await fetch('api/health', { signal: ctl.signal }); clearTimeout(tm);
      const j = await r.json(); this.online = !!j.ok;
    } catch { this.online = false; }
    return this.online;
  }
  async listRooms() {
    if (!this.online) return [...this.local.values()].map(r => r.summary()).filter(r => r.players > 0);
    try { const r = await fetch('api/rooms'); const j = await r.json(); return j.rooms || []; } catch { return []; }
  }
  async createRoom(opts) {
    if (!this.online) {
      const id = 'L' + Math.random().toString(36).slice(2, 7).toUpperCase();
      this.makeLocal(id, opts); return { id };
    }
    const r = await fetch('api/rooms', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(opts) });
    return r.json();
  }
  makeLocal(id, opts) {
    const net = this;
    const room = new RoomCore({ id, ...opts }, {
      send(pid, msg) { if (pid === net.pid && net.cur === id) setTimeout(() => net.onMsg(msg), 0); },
      setTimer: (ms, fn) => setTimeout(fn, ms), clearTimer: h => clearTimeout(h), now: () => Date.now(),
      onEmpty() { net.local.delete(id); },
    });
    this.local.set(id, room); return room;
  }
  join(roomId, nick, onMsg, spectate) {
    this.leave(); this.onMsg = onMsg; this.cur = roomId;
    if (!this.online) {
      const room = this.local.get(roomId); if (!room) { onMsg({ t: 'error', msg: '방이 없습니다' }); return; }
      const r = room.join(this.pid, nick, { spectate }); if (r.error) onMsg({ t: 'error', msg: r.error });
      return;
    }
    const proto = location.protocol === 'https:' ? 'wss' : 'ws';
    const base = location.pathname.replace(/[^/]*$/, '');
    const url = `${proto}://${location.host}${base}ws/${encodeURIComponent(roomId)}?pid=${encodeURIComponent(this.pid)}&nick=${encodeURIComponent(nick)}${spectate ? '&spec=1' : ''}`;
    const ws = this.ws = new WebSocket(url);
    ws.onmessage = e => { try { onMsg(JSON.parse(e.data)); } catch { } };
    ws.onclose = () => { if (this.ws === ws) { this.ws = null; onMsg({ t: 'closed' }); } };
    this.pingT = setInterval(() => { if (ws.readyState === 1) ws.send('{"t":"ping"}'); }, 25000);
  }
  send(msg) {
    if (!this.online) { const room = this.local.get(this.cur); if (room) room.handle(this.pid, msg); return; }
    if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(msg));
  }
  leave() {
    clearInterval(this.pingT);
    if (!this.online) { const room = this.local.get(this.cur); if (room) room.leave(this.pid); this.cur = null; return; }
    if (this.ws) { const w = this.ws; this.ws = null; try { w.close(); } catch { } }
    this.cur = null;
  }
}
