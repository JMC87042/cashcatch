// CA$H ✕ CATCH — 공용 게임 엔진 (서버 Durable Object와 브라우저 로컬 모드가 같이 씀)
// DOM 없음. 순수 로직 + 방(RoomCore) 진행.

export const VERSION = 'v11';

// 연출 시간(ms) — 서버와 화면이 같은 값을 씀
export const PACE = { intel: 5600, intro: 7500, nightfall: 2600, lock: 2600, revealIntro: 3400, perEvent: 5200, revealOutro: 5800, halftime: 10000, revealMax: 40000 };
export const revealDuration = n => Math.min(PACE.revealMax, PACE.revealIntro + PACE.perEvent * Math.max(n, 1) + PACE.revealOutro);

const MAX_EXTRA_HACKER_USES = 2;
export const MODES = {
  '1v1': { label: '1 : 1', size: 1, buildings: 10, turns: 8, time: 25, lives: 2, aces: 1, shadowOwners: 1, shadows: 3, swats: 2, hackers: 2, extras: MAX_EXTRA_HACKER_USES },
  '2v2': { label: '2 : 2', size: 2, buildings: 10, turns: 8, time: 35, lives: 2, aces: 1, shadowOwners: 1, shadows: 3, swats: 2, hackers: 2, extras: MAX_EXTRA_HACKER_USES },
  '3v3': { label: '3 : 3', size: 3, buildings: 13, turns: 8, time: 40, lives: 4, aces: 2, shadowOwners: 1, shadows: 3, swats: 2, hackers: 2, extras: MAX_EXTRA_HACKER_USES },
  '4v4': { label: '4 : 4', size: 4, buildings: 16, turns: 8, time: 45, lives: 4, aces: 2, shadowOwners: 2, shadows: 4, swats: 2, hackers: 2, extras: MAX_EXTRA_HACKER_USES },
  'solo8': { label: '개인전·토너먼트 (1인당)', size: 4, solo: true, buildings: 24, turns: 8, time: 45, lives: 3, aces: 4, shadowOwners: 4, shadows: 3, swats: 4, hackers: 4, extras: 0 },
};

// 가치 단위: 억
export const CATALOG = [
  { id: 'mint', name: '조폐국', img: 'b_mint', jewel: 0, cash: 10 },
  { id: 'jewel', name: '보석상', img: 'b_jewel', jewel: 8, cash: 1 },
  { id: 'casino', name: '카지노', img: 'b_casino', jewel: 1, cash: 7 },
  { id: 'museum', name: '미술관', img: 'b_museum', jewel: 6, cash: 0 },
  { id: 'bank', name: '은행 본점', img: 'b_bank', jewel: 1, cash: 5 },
  { id: 'auction', name: '경매장', img: 'b_auction', jewel: 4, cash: 2 },
  { id: 'savings', name: '저축은행', img: 'b_savings', jewel: 0, cash: 3 },
  { id: 'exchange', name: '환전소', img: 'b_exchange', jewel: 0, cash: 3 },
  { id: 'pawn', name: '전당포', img: 'b_pawn', jewel: 2, cash: 1 },
  { id: 'store', name: '편의점', img: 'b_store', jewel: 0, cash: 1 },
  // 확장 (3:3 / 4:4)
  { id: 'gold', name: '금괴 보관소', img: 'b_gold', jewel: 9, cash: 0 },
  { id: 'hotel', name: '고급 호텔', img: 'b_hotel', jewel: 2, cash: 3 },
  { id: 'watch', name: '시계 부티크', img: 'b_watch', jewel: 5, cash: 0 },
  { id: 'crown', name: '왕관 박물관', img: 'b_crown', jewel: 8, cash: 0 },
  { id: 'data', name: '데이터센터', img: 'b_data', jewel: 0, cash: 6 },
  { id: 'harbor', name: '항구 창고', img: 'b_harbor', jewel: 2, cash: 3 },
  // 개인전 24곳 확장 (그림은 기존 건물 색만 바꿔 씀)
  { id: 'bourse', name: '증권거래소', img: 'b_bank', hue: 150, jewel: 1, cash: 6 },
  { id: 'diamond', name: '다이아 공방', img: 'b_jewel', hue: 200, jewel: 7, cash: 0 },
  { id: 'vip', name: 'VIP 라운지', img: 'b_casino', hue: 260, jewel: 2, cash: 4 },
  { id: 'gallery', name: '개인 화랑', img: 'b_museum', hue: 120, jewel: 5, cash: 0 },
  { id: 'dutyfree', name: '면세점', img: 'b_store', hue: 180, jewel: 2, cash: 2 },
  { id: 'safebox', name: '사설 금고', img: 'b_savings', hue: 300, jewel: 1, cash: 3 },
  { id: 'cargo', name: '화물 터미널', img: 'b_harbor', hue: 90, jewel: 1, cash: 2 },
  { id: 'dealer', name: '외환 딜러', img: 'b_exchange', hue: 220, jewel: 0, cash: 2 },
];
export const CAT = Object.fromEntries(CATALOG.map(b => [b.id, b]));
export const baseValue = id => CAT[id].jewel + CAT[id].cash;
export const MULT = [1, 0.5, 0];
export const mulOf = v => MULT[Math.min(v, 2)];

// 게임 종류: 팀전(인원 달라도 됨) / 개인전 / 토너먼트(개인 서바이벌)
export const KINDS = { team: '팀전', solo: '개인전', tour: '토너먼트' };
export const MAX_PLAYERS = 8, TEAM_MAX = 4;
export const MIN_ROUNDS = 1, MAX_ROUNDS = 7;
export const MIN_TURNS = 4, MAX_TURNS = 12;
export const ROUND_GAP = 14000;
export const ROUND_POINTS = [10, 7, 5, 4, 3, 2, 1, 1];
export function buildingsFor(n) { return n <= 2 ? 10 : n <= 4 ? 13 : n <= 6 ? 16 : 24; }
export const PIECE_NAME = { ace: '에이스', shadow: '쉐도우', swat: '스와트', hacker: '해커' };
export const BOT_NAMES = ['도베르만', '여우', '블랙캣', '올빼미', '코브라', '까마귀', '늑대', '하이에나', '팬서', '매'];
export const DIFF_LABEL = { easy: '쉬움', normal: '보통', hard: '어려움' };

const rnd = arr => arr[Math.floor(Math.random() * arr.length)];
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function weighted(items, wf) {
  const ws = items.map(wf); const tot = ws.reduce((a, b) => a + b, 0);
  if (tot <= 0) return items.length ? rnd(items) : null;
  let r = Math.random() * tot;
  for (let i = 0; i < items.length; i++) { r -= ws[i]; if (r <= 0) return items[i]; }
  return items[items.length - 1];
}

// ───────────────────────── 매치 생성 ─────────────────────────
function buildPieces(cfg, thieves, police) {
  if (cfg.solo) {
    const tl = [], pl = [];
    thieves.forEach((id, i) => { tl.push({ id: 'ace' + i, kind: 'ace', owner: id, last: null }, { id: 'sh' + i, kind: 'shadow', owner: id, last: null }); });
    // 경찰: 스와트·해커를 도둑 수 이상으로 (인원이 달라도 맞춤), 경찰끼리 돌아가며 나눠 가짐
    const k = Math.max(thieves.length, police.length);
    for (let i = 0; i < k; i++) {
      const owner = police[i % police.length];
      pl.push({ id: 'sw' + i, kind: 'swat', owner, last: null }, { id: 'hk' + i, kind: 'hacker', owner, last: null, state: 'free', pos: null });
    }
    return { thief: tl, police: pl };
  }
  const tList = [];
  for (let i = 0; i < cfg.aces; i++) tList.push({ id: 'ace' + i, kind: 'ace' });
  for (let i = 0; i < cfg.shadowOwners; i++) tList.push({ id: 'sh' + i, kind: 'shadow' });
  tList.forEach((p, j) => { p.owner = thieves[j % thieves.length]; p.last = null; });

  let pList = [];
  if (cfg.size === 2) {
    for (let i = 0; i < cfg.swats; i++) pList.push({ id: 'sw' + i, kind: 'swat' });
    for (let i = 0; i < cfg.hackers; i++) pList.push({ id: 'hk' + i, kind: 'hacker' });
  } else {
    for (let i = 0; i < Math.max(cfg.swats, cfg.hackers); i++) {
      if (i < cfg.swats) pList.push({ id: 'sw' + i, kind: 'swat' });
      if (i < cfg.hackers) pList.push({ id: 'hk' + i, kind: 'hacker' });
    }
  }
  const n = police.length;
  pList.forEach((p, j) => {
    p.owner = police[Math.floor(j * n / pList.length)]; p.last = null;
    if (p.kind === 'hacker') { p.state = 'free'; p.pos = null; }
  });
  const hk = pList.filter(p => p.kind === 'hacker'); if (hk.length) hk[hk.length - 1].extra = true;
  return { thief: tList, police: pList };
}

function layoutBuildings(n) {
  const ids = CATALOG.slice(0, n).map(b => b.id);
  const slots = shuffle([...Array(n > 16 ? 24 : 16).keys()]).slice(0, n);
  return ids.map((id, i) => ({ id, slot: slots[i], visits: 0, alarms: 0 }));
}

// ───────────────────────── 규칙 검증 ─────────────────────────
export function legalFor(match, piece, b, placedSoFar) {
  // placedSoFar: {pieceId: b} 같은 편의 이번 턴 배치(자기 자신 제외)
  if (!match.buildings.find(x => x.id === b)) return '없는 건물';
  if (piece.kind === 'hacker') {
    if (piece.state === 'cctv') return 'CCTV 고정 중';
    if (match.lockedLast.includes(b) || (match.hackLast || []).includes(b)) return '직전 턴 해커가 있던 건물';
    for (const [pid, pb] of Object.entries(placedSoFar)) if (pid !== piece.id && pid.startsWith('hk') && pb === b) return '다른 해커가 배치됨';
    return null;
  }
  // 스와트: 직전 턴에 어느 스와트든 있었던 건물은 금지 (팀 전체 기준)
  if (piece.kind === 'swat' && match.pieces?.police?.some(p => p.kind === 'swat' && p.last === b)) return '직전 턴 스와트 출동 건물';
  if (piece.last === b) return '직전 턴 위치';
  if (piece.kind === 'swat') {
    for (const [pid, pb] of Object.entries(placedSoFar)) if (pid !== piece.id && pid.startsWith('sw') && pb === b) return '다른 스와트가 배치됨';
    return null;
  }
  // 도둑편: 같은 건물에 두 말 금지 (개인전은 내 말끼리만)
  const myNo = piece.id.replace(/\D/g, '');
  for (const [pid, pb] of Object.entries(placedSoFar)) if (pid !== piece.id && pb === b && (!match.cfg?.solo || pid.replace(/\D/g, '') === myNo)) return '이미 내 말이 있음';
  return null;
}

function sidePieces(match, side) { return side === 'T' ? match.pieces.thief : match.pieces.police; }

// ───────────────────────── 판정 ─────────────────────────
function resolveTurn(match) {
  const T = match.orders.T, P = match.orders.P;
  const swatAt = new Set(), lockAt = new Set(), cctvAt = new Set();
  const policeMoves = [];
  for (const p of match.pieces.police) {
    if (p.kind === 'swat') { const b = P[p.id]; if (b) { swatAt.add(b); policeMoves.push({ piece: p.id, kind: 'swat', b }); } }
    else if (p.state === 'cctv') { cctvAt.add(p.pos); policeMoves.push({ piece: p.id, kind: 'cctv', b: p.pos }); }
    else { const b = P[p.id]; if (b) { lockAt.add(b); policeMoves.push({ piece: p.id, kind: 'lock', b }); } }
  }
  const thiefMoves = [];
  const events = [];
  let gain = 0, caught = 0;
  const solo = match.cfg.solo, PL = match.pl;
  const copAt = (kind, b) => { for (const p of match.pieces.police) { if (kind === 'swat' && p.kind === 'swat' && P[p.id] === b) return p.owner; if (kind === 'hk' && p.kind === 'hacker' && (P[p.id] === b || (p.state === 'cctv' && p.pos === b))) return p.owner; } return null; };
  // 같은 건물에 에이스 여럿이면 금액을 나눔 (개인전)
  const aceCount = {}; for (const p of match.pieces.thief) if (p.kind === 'ace' && T[p.id]) aceCount[T[p.id]] = (aceCount[T[p.id]] || 0) + 1;
  const visited = new Set();
  for (const p of match.pieces.thief) {
    const b = T[p.id]; if (!b) continue;
    thiefMoves.push({ piece: p.id, kind: p.kind, b });
    const bd = match.buildings.find(x => x.id === b);
    let result, g = 0;
    if (swatAt.has(b)) { result = 'caught'; if (p.kind === 'ace' || match.cfg.shadowHit) caught++; }
    else if (lockAt.has(b)) result = 'locked';
    else if (cctvAt.has(b)) result = 'cctv';
    else result = 'clear';
    if (p.kind === 'ace' && (result === 'cctv' || result === 'clear')) {
      const bonus = match.cfg.ambush !== false && (solo ? PL[p.owner]?.ambush : match.ambush);
      g = Math.round(baseValue(b) * mulOf(bd.visits) / (solo ? aceCount[b] : 1) * (bonus ? 1.5 : 1) * 10) / 10; visited.add(bd); gain += g;
    }
    if (result === 'clear' || (result === 'cctv')) bd.alarms++;
    const ev = { b, piece: p.id, kind: p.kind, result, gain: g, bonus: !!(g && (solo ? PL[p.owner]?.ambush : match.ambush)) };
    if (solo) {
      ev.owner = p.owner; const me = PL[p.owner];
      if (result === 'caught') { if (p.kind === 'ace' || match.cfg.shadowHit) me.lives = Math.max(0, me.lives - 1); const c = copAt('swat', b); ev.cop = c; if (c) PL[c].score += p.kind === 'ace' ? baseValue(b) * 1.5 : 3; }
      if (result === 'locked' && p.kind === 'ace') { const c = copAt('hk', b); ev.cop = c; if (c) PL[c].score += baseValue(b); }
      if (g) { me.loot = Math.round((me.loot + g) * 10) / 10; me.score = Math.round((me.score + g) * 10) / 10; }
    }
    events.push(ev);
  }
  for (const bd of visited) bd.visits++;
  // 잠복: 이번 턴 에이스를 하나도 안 보냈으면 다음 턴 털이 ×1.5 (그다음 턴은 에이스 필수)
  if (match.cfg.ambush === false) { match.ambush = false; if (solo) for (const x of Object.values(PL)) x.ambush = false; }
  else if (solo) { for (const [id, x] of Object.entries(PL)) if (x.side === 'T') { const sent = match.pieces.thief.some(p => p.owner === id && p.kind === 'ace' && T[p.id]); x.ambush = x.lives > 0 && !sent && !x.ambush; } }
  else { const sent = match.pieces.thief.some(p => p.kind === 'ace' && T[p.id]); match.ambush = !sent && !match.ambush; }
  if (solo) match.lives = Object.values(PL).filter(x => x.side === 'T').reduce((a, x) => a + x.lives, 0);
  else match.lives = Math.max(0, match.lives - caught);
  match.loot = Math.round((match.loot + gain) * 10) / 10;

  // 이동 기록 갱신
  for (const p of match.pieces.thief) { p.last = T[p.id] || null; }
  const newLocks = [];
  for (const p of match.pieces.police) {
    if (p.kind === 'swat') p.last = P[p.id] || null;
    else if (p.state === 'cctv') { p.state = 'free'; p.pos = null; }
    else if (P[p.id]) { p.state = 'cctv'; p.pos = P[p.id]; newLocks.push(P[p.id]); }
  }
  match.lockedLast = newLocks;
  match.hackLast = [...new Set([...newLocks, ...cctvAt])]; // 직전 턴 해커가 있던 곳(락다운·CCTV) — 어느 해커든 이번 턴 금지

  // 편별 공개 정보
  const thiefView = events.map(e => ({ ...e }));
  // 도둑은 자신이 부딪힌 경찰만 앎
  const thiefSaw = events.filter(e => e.result !== 'clear').map(e => ({ b: e.b, what: e.result === 'caught' ? 'swat' : e.result === 'locked' ? 'lock' : 'cctv' }));
  const policeView = events.map(e => {
    if (e.result === 'caught') return { b: e.b, owner: e.owner, cop: e.cop, result: e.kind === 'ace' ? 'arrest_ace' : 'arrest_shadow' };
    if (e.result === 'locked') return { b: e.b, owner: e.owner, cop: e.cop, result: e.kind === 'ace' ? 'lock_ace' : 'lock_shadow' };
    if (e.result === 'cctv') return { b: e.b, owner: e.owner, result: e.kind === 'ace' ? 'cctv_ace' : 'cctv_shadow' };
    return { b: e.b, result: 'alarm' };
  });
  const rec = {
    turn: match.turn, caught, gain, livesAfter: match.lives,
    T: { thiefMoves, events: thiefView, saw: thiefSaw },
    P: { policeMoves, events: shuffle(policeView) },
  };
  match.history.push(rec);
  match.alarmsLast = policeView.filter(e => e.result === 'alarm' || e.result === 'cctv_ace' || e.result === 'cctv_shadow').map(e => e.b);
  return rec;
}

// ───────────────────────── 봇 ─────────────────────────
function thiefBot(match, pieces, diff, occupied) {
  const out = {}; const used = { ...occupied };
  const last = match.history[match.history.length - 1];
  const known = {}; // b -> 'swat'|'lock'|'cctv'
  if (last) for (const s of last.T.saw) known[s.b] = s.what;
  const maxV = Math.max(...match.buildings.map(b => baseValue(b.id)));
  const turnsLeft = match.cfg.turns - match.turn + 1;
  const valueOf = b => baseValue(b.id) * mulOf(b.visits);
  const canShadow = pieces.some(p => p.kind === 'shadow') && match.shadowsLeft > 0;
  const shadowOnly = canShadow && !match.ambush && diff !== 'easy' && Math.random() < 0.12;
  for (const p of pieces.filter(p => p.kind === 'ace' && !shadowOnly)) {
    const cands = match.buildings.filter(b => !legalFor(match, p, b.id, used));
    const pick = weighted(cands, b => {
      const v = valueOf(b);
      if (diff === 'easy') return 1 + v * 0.2;
      let w = Math.pow(v + 0.3, diff === 'hard' ? 1.3 : 1.15);
      if (diff === 'hard') {
        w *= 1 - 0.45 * (baseValue(b.id) / maxV); // 경찰이 비싼 곳 노림 → 분산
        if (known[b.id] === 'swat') w *= 1.6;      // 그 스와트는 못 돌아옴
        if (known[b.id] === 'lock') w *= 0.8;      // 지금 CCTV
        if (match.lives === 1) w *= v < maxV * 0.5 ? 1.4 : 0.8;
      }
      return w;
    });
    if (pick) { out[p.id] = pick.id; used[p.id] = pick.id; }
  }
  for (const p of pieces.filter(p => p.kind === 'shadow')) {
    const usedShadows = Object.keys(used).filter(k => k.startsWith('sh')).length;
    if (match.shadowsLeft <= 0) continue;
    let prob = Math.min(0.9, (match.shadowsLeft - usedShadows) / Math.max(1, turnsLeft)) * (diff === 'easy' ? 0.7 : 1.1);
    if (match.shadowsLeft - usedShadows <= 0) continue;
    if (match.lives === 1 && diff === 'hard') prob *= 0.6; // 목숨 아낌
    if (!shadowOnly && Math.random() > prob) continue;
    const cands = match.buildings.filter(b => !legalFor(match, p, b.id, used));
    const pick = weighted(cands, b => {
      let w = Math.pow(baseValue(b.id) + 1, diff === 'easy' ? 0.3 : 1.3);
      if (known[b.id] === 'lock') w *= 2.2; // CCTV 낚시
      return w;
    });
    if (pick) { out[p.id] = pick.id; used[p.id] = pick.id; }
  }
  return out;
}

function policeBot(match, pieces, diff, occupied) {
  const out = {}; const used = { ...occupied };
  const last = match.history[match.history.length - 1];
  const alarmSet = new Set(match.alarmsLast || []);
  const identifiedAce = new Set();
  if (last) for (const e of last.P.events) if (/_ace$/.test(e.result)) identifiedAce.add(e.b);
  const est = b => {
    const m = [1, 0.75, 0.5][Math.min(b.alarms, 2)];
    let w = baseValue(b.id) * m;
    if (diff !== 'easy') {
      if (alarmSet.has(b.id)) w *= diff === 'hard' ? 0.2 : 0.4;
      if (identifiedAce.has(b.id)) w *= 0.05;
    }
    return w;
  };
  // 해커 먼저 (비싼 곳 락다운)
  const turnsLeft = match.cfg.turns - match.turn + 1;
  const hackers = pieces.filter(p => p.kind === 'hacker' && p.state === 'free').filter(p => {
    if (!p.extra) return true;
    if (match.extraLeft <= 0) return false;
    return Math.random() < (match.extraLeft / Math.max(1, turnsLeft)) * (diff === 'easy' ? 0.7 : 1.1);
  });
  hackers.forEach((p, i) => {
    if (diff === 'hard' && match.turn === 1 && i % 2 === 1) return; // 엇박자 운영
    const cands = match.buildings.filter(b => !legalFor(match, p, b.id, used));
    const pick = diff === 'easy' ? rnd(cands) : weighted(cands, b => Math.pow(est(b) + 0.2, diff === 'hard' ? 2.4 : 1.6));
    if (pick) { out[p.id] = pick.id; used[p.id] = pick.id; }
  });
  const lockedNow = new Set(Object.entries(used).filter(([k]) => k.startsWith('hk')).map(([, v]) => v));
  for (const p of pieces.filter(p => p.kind === 'swat')) {
    const cands = match.buildings.filter(b => !legalFor(match, p, b.id, used));
    const pick = diff === 'easy' ? rnd(cands) : weighted(cands, b => {
      let w = Math.pow(est(b) + 0.5, diff === 'hard' ? 1.5 : 1.1);
      if (lockedNow.has(b.id)) w *= 0.15; // 락다운과 겹치지 않게
      return w;
    });
    if (pick) { out[p.id] = pick.id; used[p.id] = pick.id; }
  }
  return out;
}

function M_lock(room) { const M = room.match; M.phaseEnd = room.io.now() + PACE.lock; room.changed(); room.later(PACE.lock, () => room.resolve()); }

// ───────────────────────── 방 ─────────────────────────
// io: { send(pid,msg), setTimer(ms,fn)->h, clearTimer(h), now(), onChange(summary), onEmpty() }
export class RoomCore {
  constructor({ id, name, mode, botDiff }, io) {
    this.id = id; this.name = name || '이름 없는 방';
    this.mode = KINDS[mode] ? mode : mode === 'solo8' ? 'solo' : 'team'; // 예전 '1v1'..'4v4'는 팀전
    this.rounds = 3; this.order = { A: [], B: [] }; this.series = null;
    this.botDiff = botDiff || 'normal';
    this.io = io; this.members = []; this.specs = []; this.hostId = null; this.phase = 'wait';
    this.match = null; this.timers = []; this.drafts = {}; this.seq = 0; this.botNameIdx = Math.floor(Math.random() * BOT_NAMES.length);
  }
  // 지금 인원으로 정해지는 기본 설정 (커스텀 적용 전)
  get baseCfg() {
    const a = this.team('A').length, b = this.team('B').length, n = a + b;
    let c;
    if (this.mode === 'team') { const s = Math.min(TEAM_MAX, Math.max(1, a, b)); c = { ...MODES[s + 'v' + s], label: `팀전 ${a}:${b}` }; }
    else c = { ...MODES.solo8, label: this.mode === 'tour' ? `토너먼트 ${n}인` : `개인전 ${n}인 (${a}:${b})` };
    c.buildings = buildingsFor(n); c.kind = this.mode; c.size = this.mode === 'team' ? TEAM_MAX : MAX_PLAYERS;
    return { ...c, shadowHit: false, ambush: true };
  }
  get cfg() {
    const cfg = { ...this.baseCfg, ...(this.customOn ? this.custom : {}) };
    return { ...cfg, turns: this.turns ?? cfg.turns, customOn: !!this.customOn, rounds: this.rounds };
  }
  teamCap(t) { return this.mode === 'team' ? TEAM_MAX : MAX_PLAYERS - 1; }
  orderOf(t) { const ids = this.team(t).map(m => m.id), o = this.order[t] || []; return [...o.filter(id => ids.includes(id)), ...ids.filter(id => !o.includes(id))]; }
  summary() {
    const humans = this.members.filter(m => !m.bot && m.online).length;
    return { id: this.id, name: this.name, mode: this.mode, players: this.members.length, humans, max: MAX_PLAYERS, phase: this.phase, custom: !!this.customOn, specs: this.specs.length, rounds: this.rounds };
  }
  member(pid) { return this.members.find(m => m.id === pid); }
  team(t) { return this.members.filter(m => m.team === t); }

  // ── 접속 ──
  spec(pid) { return this.specs.find(s => s.id === pid); }
  joinSpec(pid, nick) { // 관전자: 팀 없음, 배치는 공개 뒤에만 보임
    let s = this.spec(pid);
    if (!s) { if (this.specs.length >= 30) return { error: '관전 자리가 가득 찼어요' }; s = { id: pid, nick: (nick || '관전자').slice(0, 12) }; this.specs.push(s); }
    s.online = true; this.changed(); return { ok: true, spectator: true };
  }
  join(pid, nick, opt = {}) {
    let m = this.member(pid);
    if (!m && (opt.spectate || this.spec(pid))) return this.joinSpec(pid, nick);
    if (!m && this.phase !== 'wait') return this.joinSpec(pid, nick); // 진행 중인 방은 관전으로
    if (m) { m.online = true; m.nick = nick || m.nick; if (m.wasHuman) { m.bot = false; m.wasHuman = false; } }
    else {
      if (this.phase !== 'wait') return { error: '이미 게임이 진행 중인 방입니다' };
      let team = this.team('A').length <= this.team('B').length ? 'A' : 'B';
      if (this.members.length >= MAX_PLAYERS || this.team(team).length >= this.teamCap(team)) {
        // 봇 자리 대체
        const bot = this.members.find(x => x.bot);
        if (!bot) return { error: '방이 가득 찼습니다' };
        team = bot.team; this.members = this.members.filter(x => x !== bot);
      }
      m = { id: pid, nick: (nick || '익명').slice(0, 12), bot: false, team, online: true };
      this.members.push(m);
    }
    if (!this.hostId || !this.member(this.hostId) || this.member(this.hostId).bot) this.hostId = pid;
    this.changed();
    return { ok: true };
  }
  leave(pid) {
    if (this.spec(pid)) { this.specs = this.specs.filter(s => s.id !== pid); this.changed(); return; }
    const m = this.member(pid); if (!m) return;
    if (this.phase === 'wait') this.members = this.members.filter(x => x !== m);
    else { m.online = false; m.bot = true; m.wasHuman = true; m.diff = 'normal'; this.botAct(m); }
    const humans = this.members.filter(x => !x.bot && x.online);
    if (this.hostId === pid) this.hostId = humans[0]?.id || null;
    if (!humans.length) { this.clearTimers(); this.members = []; this.specs = []; this.phase = 'wait'; this.match = null; this.io.onEmpty?.(); return; }
    this.changed();
  }

  // ── 대기실 ──
  handle(pid, msg) {
    const m = this.member(pid); if (!m) return;
    const host = pid === this.hostId;
    switch (msg.t) {
      case 'team': if (this.phase === 'wait' && (msg.team === 'A' || msg.team === 'B') && this.team(msg.team).length < this.teamCap(msg.team)) { m.team = msg.team; this.changed(); } break;
      case 'rounds': if (host && this.phase === 'wait') { const v = Math.round(+msg.v); if (v >= MIN_ROUNDS && v <= MAX_ROUNDS) { this.rounds = v; this.changed(); } } break;
      case 'turns': if (host && this.phase === 'wait' && Number.isInteger(msg.v) && msg.v >= MIN_TURNS && msg.v <= MAX_TURNS) { this.turns = msg.v; this.changed(); } break;
      case 'order': if (this.phase === 'wait') { // 팀 안 지휘 순서: 방장 또는 같은 팀원이 바꿈
        const x = this.member(msg.id); if (!x || (!host && x.team !== m.team)) break;
        const o = this.orderOf(x.team), i = o.indexOf(x.id), j = i + (msg.dir < 0 ? -1 : 1);
        if (j < 0 || j >= o.length) break; [o[i], o[j]] = [o[j], o[i]]; this.order[x.team] = o; this.changed();
      } break;
      case 'orderShuffle': if (this.phase === 'wait' && (msg.team === 'A' || msg.team === 'B') && (host || m.team === msg.team)) { this.order[msg.team] = shuffle(this.orderOf(msg.team)); this.changed(); } break;
      case 'addBot': if (host && this.phase === 'wait') { this.addBot(msg.team, msg.diff); this.changed(); } break;
      case 'fillBots': if (host && this.phase === 'wait') {
        // 팀전: 적은 팀을 많은 팀 수에 맞춤(최소 1). 개인전·토너먼트: 4명까지 채움
        if (this.mode === 'team') { const s = Math.max(1, this.team('A').length, this.team('B').length); for (const t of ['A', 'B']) while (this.team(t).length < s) this.addBot(t, msg.diff); }
        else { const goal = Math.max(4, this.members.length + (this.members.length % 2)); while (this.members.length < Math.min(MAX_PLAYERS, goal)) this.addBot(null, msg.diff); }
        this.changed();
      } break;
      case 'kick': if (host && this.phase === 'wait') { const x = this.member(msg.id); if (x && x.bot) { this.members = this.members.filter(y => y !== x); this.changed(); } } break;
      case 'firstThief': if (host && this.phase === 'wait' && ['A', 'B', 'rand'].includes(msg.v)) { this.firstPick = msg.v; this.changed(); } break;
      case 'custom': if (host && this.phase === 'wait') {
        const C = this.custom || (this.custom = {});
        if ('on' in msg) { this.customOn = !!msg.on; this.changed(); break; }
        if (!this.customOn) break; // 커스텀 모드에서만 바꿀 수 있음
        if (msg.reset) { this.custom = {}; this.changed(); break; }
        const lim = { shadows: [1, 8], lives: [1, 9], extras: [0, MAX_EXTRA_HACKER_USES], turns: [MIN_TURNS, MAX_TURNS], time: [15, 90] };
        if (msg.k === 'shadowHit' || msg.k === 'ambush') C[msg.k] = !!msg.v;
        else if (lim[msg.k]) { const [a, b] = lim[msg.k]; const v = Math.round(+msg.v); if (Number.isFinite(v)) C[msg.k] = Math.max(a, Math.min(b, v)); }
        const D = this.baseCfg;
        for (const k of Object.keys(C)) if (C[k] === D[k]) delete C[k]; // 기본값과 같으면 지움
        this.changed();
      } break;
      case 'mode': if (host && this.phase === 'wait' && KINDS[msg.mode]) { this.mode = msg.mode; this.custom = {}; this.trimTeams(); this.changed(); } break;
      case 'start': if (host && this.phase === 'wait') this.start(); break;
      case 'draft': this.draft(pid, msg.place || {}); break;
      case 'submit': this.submit(pid, msg.place || {}); break;
      case 'again': if (host && this.phase === 'end') {
        this.phase = 'wait'; this.match = null; this.series = null;
        for (const x of this.members) if (x.team !== 'A' && x.team !== 'B') x.team = this.team('A').length <= this.team('B').length ? 'A' : 'B';
        this.changed();
      } break;
      case 'emote': this.broadcastTeam(m.team, { t: 'emote', from: pid, e: String(msg.e || '').slice(0, 8) }); break;
    }
  }
  trimTeams() {
    for (const t of ['A', 'B']) {
      let guard = 20;
      while (this.team(t).length > this.teamCap(t) && guard--) {
        const bot = this.team(t).reverse().find(x => x.bot);
        if (bot) this.members = this.members.filter(x => x !== bot);
        else { const other = t === 'A' ? 'B' : 'A'; const mv = this.team(t)[this.team(t).length - 1]; mv.team = other; if (this.team(other).length > this.teamCap(other)) break; }
      }
    }
  }
  addBot(team, diff) {
    if (team !== 'A' && team !== 'B') team = this.team('A').length <= this.team('B').length ? 'A' : 'B';
    if (this.members.length >= MAX_PLAYERS || this.team(team).length >= this.teamCap(team)) return;
    const name = BOT_NAMES[this.botNameIdx++ % BOT_NAMES.length];
    this.members.push({ id: 'bot' + (++this.seq) + Math.random().toString(36).slice(2, 5), nick: name + ' 봇', bot: true, diff: diff || this.botDiff, team, online: true });
  }

  // ── 게임 진행 ──
  start() {
    const a = this.team('A').length, b = this.team('B').length;
    if (this.mode === 'tour' ? a + b < 3 : (a < 1 || b < 1)) { this.io.send(this.hostId, { t: 'toast', msg: this.mode === 'tour' ? '토너먼트는 3명 이상 필요해요 (빈자리는 봇)' : '양 팀에 최소 1명씩 있어야 해요 (빈자리는 봇)' }); return; }
    const first = this.firstPick === 'A' || this.firstPick === 'B' ? this.firstPick : (Math.random() < 0.5 ? 'A' : 'B');
    const all = this.members.map(m => m.id), R = this.rounds;
    // 토너먼트: 라운드마다 남는 인원 (마지막 라운드는 2명)
    const sched = this.mode === 'tour' ? Array.from({ length: R }, (_, i) => Math.max(2, Math.round(all.length - (all.length - 2) * i / Math.max(1, R - 1)))) : null;
    this.series = { kind: this.mode, total: R, round: 0, first, wins: { A: 0, B: 0 }, loot: { A: 0, B: 0 }, points: {}, rounds: [], alive: all, sched, out: [] };
    this.startRound();
  }
  startRound() {
    const S = this.series; S.round++;
    if (this.mode === 'tour') { // 살아남은 사람을 두 그룹으로 섞음, 탈락자는 관전
      const alive = shuffle(S.alive.filter(id => this.member(id)));
      for (const m of this.members) m.team = 'X';
      alive.forEach((id, i) => { this.member(id).team = i % 2 ? 'B' : 'A'; });
    }
    const first = S.round % 2 ? S.first : (S.first === 'A' ? 'B' : 'A'); // 라운드마다 먼저 도둑 하는 팀이 바뀜
    this.match = { cfg: { ...this.cfg }, mode: this.mode, half: 0, firstThieves: first, results: [], history: [], round: S.round };
    this.startHalf();
  }
  afterGame() { // 한 라운드(전·후반) 끝
    const S = this.series, M = this.match;
    const rec = { round: S.round, winner: M.winner, results: M.results.map(r => ({ thieves: r.thieves, loot: r.loot })), ranking: M.ranking || null };
    if (this.mode === 'team') {
      if (M.winner) S.wins[M.winner]++;
      for (const r of M.results) S.loot[r.thieves] = Math.round((S.loot[r.thieves] + r.loot) * 10) / 10;
    } else {
      (M.ranking || []).forEach((r, i) => { S.points[r.id] = (S.points[r.id] || 0) + (ROUND_POINTS[i] ?? 1); });
      if (this.mode === 'tour') {
        const keep = S.round >= S.total ? 1 : S.sched[S.round];
        const order = (M.ranking || []).map(r => r.id).filter(id => S.alive.includes(id));
        const gone = order.slice(keep); S.alive = order.slice(0, keep); S.out.push(...gone.map(id => ({ id, round: S.round })));
        rec.out = gone;
      }
    }
    S.rounds.push(rec);
    const need = Math.floor(S.total / 2) + 1;
    const done = S.round >= S.total || (this.mode === 'team' && (S.wins.A >= need || S.wins.B >= need)) || (this.mode === 'tour' && S.alive.length <= 1);
    if (done) {
      if (this.mode === 'team') S.winner = S.wins.A !== S.wins.B ? (S.wins.A > S.wins.B ? 'A' : 'B') : (S.loot.A !== S.loot.B ? (S.loot.A > S.loot.B ? 'A' : 'B') : null);
      else if (this.mode === 'tour') S.winner = S.alive[0] || null;
      else S.winner = Object.entries(S.points).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
      S.done = true; this.phase = 'end'; M.phaseEnd = null; this.changed();
    } else {
      this.phase = 'roundEnd'; M.phaseEnd = this.io.now() + ROUND_GAP; this.changed();
      this.later(ROUND_GAP, () => this.startRound());
    }
  }
  startHalf() {
    const M = this.match; M.half++;
    M.thievesTeam = M.half === 1 ? M.firstThieves : (M.firstThieves === 'A' ? 'B' : 'A');
    const policeTeam = M.thievesTeam === 'A' ? 'B' : 'A';
    const cfg = M.cfg;
    M.turn = 0; M.lives = cfg.lives; M.shadowsLeft = cfg.shadows; M.extraLeft = cfg.extras; M.ambush = false; M.loot = 0; M.history = []; M.intel = null;
    M.buildings = layoutBuildings(cfg.buildings); M.lockedLast = []; M.hackLast = []; M.alarmsLast = [];
    M.roster = { T: this.orderOf(M.thievesTeam), P: this.orderOf(policeTeam) }; // 팀 안 지휘 순서대로
    M.pieces = buildPieces(cfg, M.roster.T, M.roster.P);
    if (cfg.solo) {
      M.pl = M.pl || {};
      const extraLives = Math.max(0, M.roster.P.length - M.roster.T.length); // 도둑이 적으면 목숨을 더 줌
      for (const id of M.roster.T) { const o = M.pl[id] || (M.pl[id] = { score: 0 }); Object.assign(o, { side: 'T', lives: cfg.lives + extraLives, loot: 0, shadowsLeft: cfg.shadows, ambush: false }); }
      for (const id of M.roster.P) { const o = M.pl[id] || (M.pl[id] = { score: 0 }); Object.assign(o, { side: 'P', lives: 0, loot: 0, shadowsLeft: 0 }); }
      M.lives = (cfg.lives + extraLives) * M.roster.T.length; M.maxLivesEach = cfg.lives + extraLives;
    }
    this.phase = 'intro'; M.phaseEnd = this.io.now() + PACE.intro;
    this.changed();
    this.later(PACE.intro, () => this.startTurn());
  }
  startTurn() {
    const M = this.match; M.turn++;
    M.orders = { T: {}, P: {} }; this.drafts = {}; M.intel = null;
    M.first = M.turn % 2 === 1 ? 'T' : 'P';
    // 팀전: 매 턴 팀원 한 명이 그 팀 말 전부를 지휘 (돌아가며)
    M.ctrl = {};
    if (!M.cfg.solo) for (const side of ['T', 'P']) {
      const ids = M.roster[side]; const c = ids[(M.turn - 1) % ids.length]; M.ctrl[side] = c;
      for (const p of (side === 'T' ? M.pieces.thief : M.pieces.police)) p.owner = c;
    }
    this.startStep(1, PACE.nightfall);
  }
  startStep(step, lead) {
    const M = this.match; M.step = step; M.mover = step === 1 ? M.first : (M.first === 'T' ? 'P' : 'T');
    M.ready = {};
    this.phase = 'plan'; M.planStart = this.io.now() + lead; M.phaseEnd = M.planStart + M.cfg.time * 1000;
    // 이번 차례가 아니거나 할 게 없는 사람은 자동 준비
    for (const m of this.members) if (this.sideOf(m.id) !== M.mover || !this.ownedPieces(m.id).some(p => this.needsOrder(p))) M.ready[m.id] = true;
    this.changed();
    for (const m of this.members) if (m.bot) this.botAct(m);
    this.planTimer = this.later(lead + M.cfg.time * 1000 + 300, () => this.timeout());
    this.checkAll();
  }
  countsBy(side) { // 개인전: 유저별 배치 개수
    const M = this.match, out = {};
    for (const id of M.roster[side]) out[id] = 0;
    for (const p of side === 'T' ? M.pieces.thief : M.pieces.police) {
      if ((side === 'P' && p.kind === 'hacker' && p.state === 'cctv') || M.orders[side][p.id]) out[p.owner] = (out[p.owner] || 0) + 1;
    }
    return out;
  }
  countOf(side) {
    const M = this.match;
    if (side === 'T') return Object.keys(M.orders.T).length;
    let n = 0;
    for (const p of M.pieces.police) { if (p.kind === 'hacker' && p.state === 'cctv') n++; else if (M.orders.P[p.id]) n++; }
    return n;
  }
  extraUsed() { const M = this.match; const x = M.pieces.police.find(p => p.extra); return !!(x && M.orders.P[x.id]); }
  ownedPieces(pid) { const M = this.match; if (!M?.pieces) return []; return [...M.pieces.thief, ...M.pieces.police].filter(p => p.owner === pid); }
  needsOrder(p) {
    if (this.match?.cfg.solo && (p.kind === 'ace' || p.kind === 'shadow') && this.match.pl[p.owner]?.lives <= 0) return false;
    return !(p.kind === 'hacker' && p.state === 'cctv');
  }
  sideOf(pid) { const m = this.member(pid); if (!m || !this.match || (m.team !== 'A' && m.team !== 'B')) return null; return m.team === this.match.thievesTeam ? 'T' : 'P'; }

  botAct(m) {
    if (this.phase !== 'plan' || this.match.ready[m.id]) return;
    const delay = Math.max(0, (this.match.planStart || 0) - this.io.now()) + 2500 + Math.random() * 6000;
    this.later(delay, () => {
      if (this.phase !== 'plan' || this.match.ready[m.id] || !m.bot) return;
      const side = this.sideOf(m.id), M = this.match;
      const mine = this.ownedPieces(m.id);
      const occ = { ...M.orders[side] };
      for (const [pid, d] of Object.entries(this.drafts)) if (this.sideOf(pid) === side) Object.assign(occ, d);
      for (const p of mine) delete occ[p.id];
      let MV = M;
      if (M.cfg.solo) { MV = Object.create(M); if (side === 'T') { MV.shadowsLeft = M.pl[m.id].shadowsLeft; MV.lives = M.pl[m.id].lives; MV.ambush = M.pl[m.id].ambush; for (const k of Object.keys(occ)) delete occ[k]; } }
      const plan = side === 'T' ? thiefBot(MV, mine.filter(p => this.needsOrder(p)), m.diff || 'normal', occ) : policeBot(MV, mine, m.diff || 'normal', occ);
      this.submit(m.id, plan, true);
    });
  }
  draft(pid, place) {
    if (this.phase !== 'plan') return;
    const mine = new Set(this.ownedPieces(pid).map(p => p.id));
    const clean = {}; for (const [k, v] of Object.entries(place)) if (mine.has(k) && typeof v === 'string') clean[k] = v;
    this.drafts[pid] = clean;
    const m = this.member(pid); this.changed(m.team);
  }
  submit(pid, place, fromBot) {
    const M = this.match; if (this.phase !== 'plan' || !M) return;
    const side = this.sideOf(pid); if (!side || side !== M.mover) return;
    const mine = this.ownedPieces(pid);
    const others = { ...M.orders[side] }; for (const p of mine) delete others[p.id];
    const accepted = {};
    // 쉐도우 사용권: 보내면 잡히든 안 잡히든 1회 차감 (같은 팀이 이번 턴에 쓴 것 포함)
    let shadowBudget = M.cfg.solo ? (M.pl[pid]?.shadowsLeft || 0) : M.shadowsLeft - Object.keys(others).filter(k => k.startsWith('sh')).length;
    for (const p of mine) {
      const b = place[p.id]; if (!b || !this.needsOrder(p)) continue;
      if (p.kind === 'shadow') { if (shadowBudget <= 0) continue; }
      if (p.extra && M.extraLeft <= 0) { if (!fromBot) this.io.send(pid, { t: 'toast', msg: '추가 해커를 다 썼어요' }); continue; }
      const err = legalFor(M, p, b, { ...others, ...accepted });
      if (err) { if (!fromBot) this.io.send(pid, { t: 'toast', msg: `${PIECE_NAME[p.kind]}: ${err}` }); continue; }
      accepted[p.id] = b; if (p.kind === 'shadow') shadowBudget--;
    }
    // 잠복 다음 턴: 에이스 필수
    const amb = side === 'T' && (M.cfg.solo ? M.pl[pid]?.ambush : M.ambush);
    if (amb) for (const p of mine) if (p.kind === 'ace' && this.needsOrder(p) && !accepted[p.id]) {
      if (!fromBot && !place.__auto) { this.io.send(pid, { t: 'toast', msg: '잠복 보너스 턴: 에이스를 꼭 배치해야 해요' }); return; }
      const c = M.buildings.filter(b => !legalFor(M, p, b.id, { ...others, ...accepted }));
      if (c.length) accepted[p.id] = rnd(c).id;
    }
    // 최소 1곳은 배치 (어떤 말이든). 안 하면 시간 초과 때 하나를 무작위로 보냄
    const movable = mine.filter(p => this.needsOrder(p) && !(p.extra && M.extraLeft <= 0) && !(p.kind === 'shadow'));
    if (movable.length && !Object.keys(accepted).length) {
      if (!fromBot && !place.__auto) { this.io.send(pid, { t: 'toast', msg: '최소 1곳은 배치해야 해요 (어떤 말이든)' }); return; }
      const p = movable.find(x => x.kind === 'ace') || movable[0];
      const c = M.buildings.filter(b => !legalFor(M, p, b.id, { ...others, ...accepted }));
      if (c.length) accepted[p.id] = rnd(c).id;
    }
    for (const p of mine) delete M.orders[side][p.id];
    Object.assign(M.orders[side], accepted);
    M.ready[pid] = true; delete this.drafts[pid];
    this.changed();
    this.checkAll();
  }
  checkAll() {
    const M = this.match; if (this.phase !== 'plan') return;
    if (this.members.every(m => M.ready[m.id])) { this.clearTimer(this.planTimer); this.endStep(); }
  }
  endStep() {
    const M = this.match;
    if (M.step === 1) {
      const side = M.mover;
      M.intel = { side, count: this.countOf(side), extra: side === 'P' ? this.extraUsed() : false, shadow: side === 'T' ? Object.keys(M.orders.T).some(k => k.startsWith('sh')) : false, by: M.cfg.solo ? this.countsBy(side) : null };
      this.phase = 'intel'; M.phaseEnd = this.io.now() + PACE.intel; this.changed();
      this.later(PACE.intel, () => this.startStep(2, 600));
    } else { this.phase = 'locking'; M_lock(this); }
  }
  timeout() {
    if (this.phase !== 'plan') return;
    for (const m of this.members) if (!this.match.ready[m.id]) this.submit(m.id, { ...(this.drafts[m.id] || {}), __auto: true }, false);
    if (this.phase === 'plan') this.endStep();
  }
  resolve() {
    const M = this.match;
    // 쉐도우 토큰 소모
    // 쉐도우 사용권 차감: 보낸 만큼 (잡혀도 도둑 목숨은 그대로)
    if (M.cfg.solo) { for (const p of M.pieces.thief) if (p.kind === 'shadow' && M.orders.T[p.id]) M.pl[p.owner].shadowsLeft = Math.max(0, M.pl[p.owner].shadowsLeft - 1); }
    else M.shadowsLeft = Math.max(0, M.shadowsLeft - Object.keys(M.orders.T).filter(k => k.startsWith('sh')).length);
    if (this.extraUsed()) M.extraLeft--;
    const counts = { T: this.countOf('T'), P: this.countOf('P'), byT: M.cfg.solo ? this.countsBy('T') : null, byP: M.cfg.solo ? this.countsBy('P') : null };
    const rec = resolveTurn(M); rec.counts = counts; rec.first = M.first;
    this.phase = 'reveal';
    const dur = revealDuration(M.cfg.solo ? Math.min(4, rec.T.events.length) : rec.T.events.length);
    M.phaseEnd = this.io.now() + dur;
    this.changed();
    this.later(dur, () => {
      if (M.lives <= 0 || M.turn >= M.cfg.turns) this.endHalf();
      else this.startTurn();
    });
  }
  endHalf() {
    const M = this.match;
    const survived = M.lives > 0 ? M.cfg.turns : M.turn - 1;
    M.results.push({ half: M.half, thieves: M.thievesTeam, loot: M.loot, survived, eliminated: M.lives <= 0, turns: M.turn,
      log: M.history.map(h => ({ gain: h.gain, caught: h.caught, locked: h.T.events.some(e => e.kind === 'ace' && e.result === 'locked') })),
      stats: { caught: M.history.reduce((a, h) => a + h.caught, 0), shadows: M.cfg.shadows - M.shadowsLeft, extras: M.cfg.extras - M.extraLeft,
        best: M.history.flatMap(h => h.T.events).filter(e => e.gain).sort((a, b) => b.gain - a.gain)[0] || null } });
    if (M.half === 1) {
      this.phase = 'halftime'; M.phaseEnd = this.io.now() + PACE.halftime; this.changed();
      this.later(PACE.halftime, () => this.startHalf());
    } else {
      const [a, b] = M.results;
      let winner = null;
      if (a.loot !== b.loot) winner = a.loot > b.loot ? a.thieves : b.thieves;
      else if (a.survived !== b.survived) winner = a.survived > b.survived ? a.thieves : b.thieves;
      M.winner = winner;
      if (M.cfg.solo) { M.ranking = Object.entries(M.pl).map(([id, x]) => ({ id, score: Math.round(x.score * 10) / 10 })).sort((a, b) => b.score - a.score); M.winner = null; }
      if (this.series) this.afterGame(); else { this.phase = 'end'; M.phaseEnd = null; this.changed(); }
    }
  }

  // ── 타이머 ──
  later(ms, fn) { const h = this.io.setTimer(ms, () => { this.timers = this.timers.filter(x => x !== h); fn(); }); this.timers.push(h); return h; }
  clearTimer(h) { if (h) { this.io.clearTimer(h); this.timers = this.timers.filter(x => x !== h); } }
  clearTimers() { for (const h of this.timers) this.io.clearTimer(h); this.timers = []; }

  // ── 전송 ──
  broadcastTeam(team, msg) { for (const m of this.members) if (!m.bot && m.online && m.team === team) this.io.send(m.id, msg); }
  changed(onlyTeam) {
    for (const m of this.members) if (!m.bot && m.online && (!onlyTeam || m.team === onlyTeam)) this.io.send(m.id, { t: 'state', s: this.view(m.id) });
    if (!onlyTeam) for (const s of this.specs) if (s.online) this.io.send(s.id, { t: 'state', s: this.view(s.id) });
    if (!onlyTeam) this.io.onChange?.(this.summary());
  }
  view(pid) {
    const me = this.member(pid);
    const v = {
      room: { id: this.id, name: this.name, mode: this.mode, hostId: this.hostId, phase: this.phase, botDiff: this.botDiff, firstPick: this.firstPick || 'rand', custom: this.custom || {}, customOn: !!this.customOn },
      me: pid, cfg: this.match ? { ...this.match.cfg, rounds: this.rounds } : this.cfg, cfgBase: this.baseCfg, rounds: this.rounds,
      order: { A: this.orderOf('A'), B: this.orderOf('B') },
      series: this.series ? { ...this.series, alive: [...this.series.alive] } : null,
      members: this.members.map(m => ({ id: m.id, nick: m.nick, bot: m.bot, diff: m.diff, team: m.team, online: m.online })),
      specs: this.specs.map(s => ({ id: s.id, nick: s.nick })), spectator: !!this.spec(pid),
      now: this.io.now(),
    };
    const M = this.match; if (!M || !M.pieces) { if (M) v.match = { results: M.results, winner: M.winner }; return v; }
    const side = me && me.team === M.thievesTeam ? 'T' : 'P'; // 관전자는 경찰 쪽 공개 정보만 기준으로
    const pieces = sidePieces(M, side).map(p => ({ id: p.id, kind: p.kind, owner: p.owner, last: p.last, state: p.state, pos: p.pos, extra: !!p.extra }));
    const drafts = {};
    for (const [id, d] of Object.entries(this.drafts)) if (this.sideOf(id) === side) Object.assign(drafts, d);
    const showOrders = this.phase === 'plan' || this.phase === 'locking' || this.phase === 'intel';
    v.match = {
      half: M.half, turn: M.turn, turns: M.cfg.turns, thievesTeam: M.thievesTeam, side,
      lives: M.lives, maxLives: M.cfg.lives,
      shadowsLeft: M.shadowsLeft, maxShadows: M.cfg.shadows, extraLeft: M.extraLeft, maxExtra: M.cfg.extras,
      first: M.first, mover: M.mover, step: M.step, intel: M.intel, ambush: side === 'T' ? (M.cfg.solo ? !!M.pl?.[pid]?.ambush : !!M.ambush) : false, ctrl: M.ctrl ? M.ctrl[side] : null,
      loot: side === 'T' || this.phase === 'halftime' || this.phase === 'end' ? M.loot : null,
      buildings: M.buildings.map(b => ({ id: b.id, slot: b.slot, visits: side === 'T' ? b.visits : null, alarms: b.alarms })),
      lockedLast: side === 'P' ? M.lockedLast : [], hackLast: side === 'P' ? M.hackLast || [] : [],
      alarmsLast: side === 'P' ? M.alarmsLast : (M.history.length ? M.history[M.history.length - 1].T.events.filter(e => e.result === 'clear' || e.result === 'cctv').map(e => e.b) : []),
      pieces, drafts, orders: showOrders ? M.orders[side] : {},
      ready: M.ready || {}, phaseEnd: M.phaseEnd, planStart: M.planStart,
      history: M.history.map(h => ({ turn: h.turn, caught: h.caught, livesAfter: h.livesAfter, gain: side === 'T' ? h.gain : null, counts: h.counts, first: h.first, ...h[side] })),
      results: M.results, winner: M.winner, solo: !!M.cfg.solo, ranking: M.ranking || null,
    };
    if (M.cfg.solo) {
      const mine = M.pl?.[pid];
      v.match.me = mine ? { ...mine } : null;
      v.match.scores = Object.fromEntries(Object.entries(M.pl || {}).map(([id, x]) => [id, { score: x.score, side: x.side, lives: x.lives }]));
      // 개인전: 남의 말·배치는 안 보임 (공개 뒤 결과는 보임)
      v.match.pieces = v.match.pieces.filter(p => p.owner === pid);
      const own = new Set(v.match.pieces.map(p => p.id));
      v.match.orders = Object.fromEntries(Object.entries(v.match.orders).filter(([k]) => own.has(k)));
      v.match.drafts = Object.fromEntries(Object.entries(v.match.drafts).filter(([k]) => own.has(k)));
      if (mine && side === 'T') { v.match.lives = mine.lives; v.match.maxLives = M.maxLivesEach || M.cfg.lives; v.match.loot = mine.loot; v.match.shadowsLeft = mine.shadowsLeft; v.match.maxShadows = M.cfg.shadows; }
    }
    if ((!me && this.spec(pid)) || (me && me.team !== 'A' && me.team !== 'B')) { // 관전자·토너먼트 탈락자: 작전(배치)은 절대 안 보임
      Object.assign(v.match, { side: 'S', pieces: [], orders: {}, drafts: {}, loot: null, ambush: false, me: null, lockedLast: [], hackLast: [] });
      v.match.history = (v.match.history || []).map(h => ({ ...h, policeMoves: [], thiefMoves: [] }));
    }
    return v;
  }
}
