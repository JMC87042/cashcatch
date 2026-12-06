// CA$H ✕ CATCH — 화면/조작
import { MODES, KINDS, CAT, baseValue, mulOf, legalFor, PIECE_NAME, DIFF_LABEL, VERSION, PACE, MIN_ROUNDS, MAX_ROUNDS, MIN_TURNS, MAX_TURNS, ROUND_POINTS } from './engine.js';
import { Net } from './net.js';
import { Audio2 as A } from './audio.js';
import { Voice } from './voice.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = k => { try { return localStorage.getItem(k); } catch { return null; } };
const LSset = (k, v) => { try { localStorage.setItem(k, v); } catch { } };
const LSget = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch { return d; } };
const fmt = n => (Math.round(n * 10) / 10).toLocaleString('ko-KR');

// 건물 스프라이트의 바닥 중심점 [x비율, y비율, 높이/너비]
const SPR = { b_auction: [0.499, 0.642, 0.742], b_bank: [0.497, 0.712, 1.069], b_casino: [0.499, 0.544, 0.741], b_crown: [0.499, 0.633, 0.795], b_data: [0.499, 0.587, 0.783], b_exchange: [0.499, 0.608, 0.797], b_gold: [0.487, 0.46, 0.714], b_harbor: [0.489, 0.534, 0.681], b_hotel: [0.506, 0.623, 0.791], b_jewel: [0.523, 0.645, 0.841], b_mint: [0.456, 0.639, 0.592], b_museum: [0.499, 0.513, 0.588], b_park: [0.498, 0.479, 0.789], b_pawn: [0.498, 0.615, 0.803], b_savings: [0.499, 0.61, 0.838], b_store: [0.499, 0.572, 0.647], b_watch: [0.498, 0.631, 0.827] };
// 밤 10시 원근 도시 지도 (img/city.webp) 위 16개 목표 자리: 바닥 중심 x, y, 건물 폭
const CITY16 = {"W": 1600, "H": 1760, "ST": 1.35, "slots": [[297.2, 300.4, 99.5], [527.8, 300.7, 99.5], [808.8, 300.4, 99.5], [1039.5, 300.7, 99.5], [384.1, 635.9, 110.0], [670.2, 651.7, 110.5], [949.7, 635.9, 110.0], [1238.3, 651.7, 110.5], [209.2, 1049.0, 122.9], [494.2, 1049.4, 122.9], [841.3, 1049.0, 122.9], [1126.3, 1049.4, 122.9], [307.6, 1574.2, 139.4], [670.1, 1599.6, 140.1], [1024.2, 1574.2, 139.4], [1390.8, 1599.6, 140.1]]};
const ROADS16 = [[212,0,0,105],[324,0,0,163],[428,0,0,220],[533,0,0,278],[644,0,0,344],[1129,0,1600,233],[1015,0,1600,295],[909,0,1600,355],[805,0,1600,416],[697,0,1600,482],[675,0,0,362],[787,0,0,432],[892,0,0,499],[996,0,0,568],[1108,0,0,647],[666,0,1600,501],[552,0,1600,575],[446,0,1600,646],[342,0,1600,719],[234,0,1600,798],[1139,0,0,669],[1203,29,0,752],[1261,57,0,833],[1321,87,0,917],[1386,119,0,1012],[203,0,1600,821],[137,29,1600,909],[78,59,1600,995],[18,88,1600,1083],[0,148,1600,1179],[1404,128,0,1039],[1472,161,0,1141],[1536,193,0,1240],[1600,225,0,1344],[1600,312,0,1462],[0,169,1600,1207],[0,249,1600,1315],[0,328,1600,1420],[0,409,1600,1529],[0,498,1600,1648],[1600,337,0,1496],[1600,430,0,1623],[1600,522,0,1748],[1600,619,152,1760],[1600,729,332,1760],[0,524,1600,1683],[0,625,1522,1760],[0,724,1351,1760],[0,827,1183,1760],[0,940,1009,1760],[1600,761,382,1760],[1600,881,562,1760],[1600,1000,730,1760],[1600,1127,898,1760],[1600,1272,1079,1760],[0,973,959,1760],[0,1102,776,1760],[0,1231,605,1760],[0,1365,437,1760],[0,1514,263,1760],[1600,1315,1128,1760],[1600,1475,1309,1760],[0,1559,213,1760]];
const CITY24 = {"W": 2010, "H": 2220, "ST": 1.35, "slots": [[489.8, 297.2, 95.0], [735.9, 309.0, 95.3], [978.2, 297.2, 95.0], [1226.2, 309.0, 95.3], [1466.6, 297.2, 95.0], [562.9, 600.7, 104.5], [857.9, 600.4, 104.5], [1100.1, 600.7, 104.5], [1395.1, 600.4, 104.5], [1637.4, 600.7, 104.5], [380.4, 972.3, 116.1], [681.0, 989.9, 116.7], [977.5, 972.3, 116.1], [1280.9, 989.9, 116.7], [1574.6, 972.3, 116.1], [458.1, 1436.1, 130.6], [827.0, 1435.6, 130.6], [1129.8, 1436.1, 130.6], [1498.7, 1435.6, 130.6], [1801.5, 1436.1, 130.6], [208.5, 2033.6, 149.3], [594.5, 2062.8, 150.2], [976.4, 2033.6, 149.3], [1367.1, 2062.8, 150.2]]};
const ROADS24 = [[808,0,0,399],[915,0,0,461],[1014,0,0,520],[1113,0,0,582],[1195,13,0,651],[1155,0,2010,422],[1046,0,2010,485],[945,0,2010,547],[846,0,2010,609],[768,13,2010,676],[1211,20,0,670],[1267,48,0,743],[1321,75,0,813],[1376,102,0,887],[1435,131,0,969],[752,20,2010,695],[695,49,2010,770],[640,76,2010,842],[585,103,2010,916],[528,131,2010,996],[1452,139,0,992],[1514,170,0,1080],[1572,198,0,1164],[1632,228,0,1253],[1697,260,0,1353],[511,139,2010,1020],[448,170,2010,1109],[389,199,2010,1197],[329,229,2010,1286],[266,260,2010,1384],[1715,269,0,1382],[1783,302,0,1488],[1846,334,0,1593],[1912,366,0,1702],[1983,401,0,1826],[248,269,2010,1412],[179,303,2010,1522],[114,335,2010,1629],[49,367,2010,1739],[0,416,2010,1860],[2003,411,0,1862],[2010,497,0,1995],[2010,587,0,2127],[2010,682,58,2220],[2010,790,250,2220],[0,440,2010,1896],[0,534,2010,2033],[0,626,2010,2168],[0,722,1899,2220],[0,828,1713,2220],[2010,821,304,2220],[2010,938,496,2220],[2010,1054,676,2220],[2010,1178,856,2220],[2010,1321,1048,2220],[0,859,1659,2220],[0,980,1463,2220],[0,1100,1280,2220],[0,1225,1101,2220],[0,1365,915,2220],[2010,1362,1102,2220],[2010,1518,1294,2220],[2010,1675,1474,2220],[2010,1844,1653,2220],[2010,2040,1846,2220],[0,1406,861,2220],[0,1567,665,2220],[0,1729,482,2220],[0,1900,303,2220]];
let CITY = CITY16, ROADS = ROADS16, CITYIMG = 'img/city.webp';
const DECOR = ['b_park', 'b_savings', 'b_store', 'b_pawn', 'b_park', 'b_exchange', 'b_park', 'b_auction', 'b_park', 'b_store', 'b_park', 'b_savings', 'b_park', 'b_pawn', 'b_park', 'b_exchange'];
const TOKEN = { ace: 'img/t_ace.webp', shadow: 'img/t_shadow.webp', swat: 'img/t_swat.webp', hacker: 'img/t_hacker.webp' };
const FIG = { ace: 'img/c_ace.webp', shadow: 'img/c_shadow.webp', swat: 'img/c_swat.webp', hacker: 'img/c_hacker.webp', caught: 'img/c_caught.webp' };
const TEAM_NAME = { A: '팀 A', B: '팀 B' };

const watchRoom = new URLSearchParams(location.search).get('watch');
const watchOnly = watchRoom !== null;

const S = {
  screen: 'title', nick: watchOnly ? '관전봇' : LS('cc_nick') || '', net: new Net(watchOnly ? crypto.randomUUID() : undefined), v: null, clockOff: 0,
  draft: {}, sel: null, phaseKey: '', mapKey: '', turnKey: '', voice: null, rooms: [],
  pan: { x: 0, y: 0, z: 1 }, revealing: false, autoFill: false, lastTick: -1,
};

// ───────────────────────── 공통 UI ─────────────────────────
// 글자가 한 자씩 찍히며 띠띠띠
function typeIn(el, text, { speed = 38, attr } = {}) {
  if (!el) return Promise.resolve();
  const tok = (el._typeTok = (el._typeTok || 0) + 1);
  const chars = [...text]; let i = 0;
  el.textContent = ''; if (attr) el.setAttribute(attr, '');
  return new Promise(res => {
    const step = () => {
      if (el._typeTok !== tok) return res();
      i++; const cur = chars.slice(0, i).join('');
      el.textContent = cur; if (attr) el.setAttribute(attr, cur);
      if (chars[i - 1] && chars[i - 1].trim()) A.play('typebeep');
      if (i < chars.length) setTimeout(step, speed); else res();
    };
    step();
  });
}
function toast(msg) {
  const t = $('#toast'); t.classList.add('show');
  typeIn(t, msg, { speed: 28 });
  clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 2600 + [...msg].length * 28);
}
function openModal(id) { $('#' + id).hidden = false; A.play('click'); }
function closeModal(el) { el.closest('.modal').hidden = true; }
document.addEventListener('click', e => {
  if (e.target.closest('[data-close]')) { closeModal(e.target); A.play('click'); }
  else if (e.target.classList.contains('modal')) e.target.hidden = true;
});
function dialog(html, bind) {
  const d = $('#dialog'), sh = $('#dialogSheet'); sh.innerHTML = html; d.hidden = false; bind?.(sh, () => (d.hidden = true));
}

function setConn() {
  const c = $('#conn'); setTimeout(() => c.insertAdjacentHTML('beforeend', `<span class="ver">${VERSION}</span>`), 0);
  if (S.net.online) { c.className = 'conn'; c.innerHTML = '<span class="dot"></span>온라인'; }
  else { c.className = 'conn off'; c.innerHTML = '<span class="dot"></span>연습 모드'; }
}

// 설정 (톱니바퀴)
function bindSettings() {
  const sv = $('#sfxVol'), mv = $('#musicVol');
  sv.value = A.sfxVol; mv.value = A.musicVol;
  const show = () => { $('#sfxOut').textContent = Math.round(sv.value * 100); $('#musicOut').textContent = Math.round(mv.value * 100); };
  show();
  sv.addEventListener('input', () => { A.setSfx(+sv.value); show(); });
  sv.addEventListener('change', () => A.play('place'));
  mv.addEventListener('input', () => { A.setMusic(+mv.value); show(); });
  $('#gearBtn').addEventListener('click', () => { A.init(); openModal('settings'); });
  $('#testSiren').addEventListener('click', () => { A.init(); A.play('siren'); });
  // 스트리밍 모드: 내 배치 위치를 화면에서 가림 (꾹 누르면 잠깐 보기)
  S.streamer = LSget('cc_streamer', '0') === '1';
  if (!$('#streamBadge')) document.body.insertAdjacentHTML('beforeend', '<div id="streamBadge">● 스트리밍 모드</div>');
  const tg = $('#streamerTg'); tg.checked = S.streamer; document.body.classList.toggle('streamer', S.streamer);
  tg.addEventListener('change', () => { S.streamer = tg.checked; LSset('cc_streamer', S.streamer ? '1' : '0'); document.body.classList.toggle('streamer', S.streamer); A.play('click'); toast(S.streamer ? '스트리밍 모드 켬: 작전 중 내 배치 위치가 화면에 안 보여요' : '스트리밍 모드 끔'); if (S.v?.match) updateGame(); });
  $('#nickBtn').addEventListener('click', () => { $('#settings').hidden = true; askNick(); });
  $('#verLine').textContent = `CA$H ✕ CATCH ${VERSION}`;
  $('#brandBtn').addEventListener('click', () => { if (S.screen === 'room') confirmLeave(); });
  $('#micBtn').addEventListener('click', toggleMic);
}
function askNick() {
  dialog(`<div class="sheet-head"><h2>닉네임</h2><button class="icon-btn close" data-close aria-label="닫기">✕</button></div>
    <label class="field" for="nickIn"><span>게임에서 보일 이름 (12자)</span><input type="text" id="nickIn" maxlength="12" value="${esc(S.nick)}"></label>
    <button class="btn gold big" id="nickOk">저장</button>`, (sh, close) => {
    $('#nickOk', sh).onclick = () => { const v = $('#nickIn', sh).value.trim(); if (v) { S.nick = v; LSset('cc_nick', v); toast('닉네임을 바꿨어요. 다음 입장부터 적용돼요'); } close(); };
  });
}

// ───────────────────────── 타이틀 ─────────────────────────
function renderTitle() {
  S.screen = 'title';
  $('#screen').innerHTML = `
  <section class="title-screen v3">
    <div class="title-bg"></div><div class="title-dim"></div>
    <img class="tc ace" src="${FIG.ace}" alt=""><img class="tc swat" src="${FIG.swat}" alt="">
    <div class="title-fade"></div>
    <div class="logo3"><span class="glx c1">CA$H</span><span class="glx c2">✕</span><span class="glx c3">CATCH</span></div>
    <div class="title-form">
      <input type="text" id="nickIn0" maxlength="12" aria-label="닉네임" placeholder="닉네임을 입력하세요" value="${esc(S.nick)}">
      <button class="btn gold big" id="enterBtn">입장하기</button>
      <button class="btn ghost tut-btn" id="tutBtn">튜토리얼 · 게임 방법</button>
      <span class="title-ver">${VERSION}</span>
    </div>
  </section>`;
  const go = () => {
    const v = $('#nickIn0').value.trim() || '익명' + Math.floor(Math.random() * 900 + 100);
    S.nick = v; LSset('cc_nick', v); A.init(); A.play('confirm'); renderLobby();
  };
  $('#enterBtn').onclick = go;
  $('#tutBtn').onclick = () => { A.init(); showTutorial(); };
  $('#nickIn0').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
}

// ───────────────────────── 로비 ─────────────────────────
async function renderLobby() {
  S.screen = 'lobby'; A.setMood('lobby'); $('#micBtn').hidden = true;
  $('#screen').innerHTML = `
  <section class="lobby pad scroll">
    <div class="lobby-head">
      <div><h1>${watchOnly ? '방송용 관전' : '작전 대기실 목록'}</h1><p>${watchOnly ? '송출할 방을 선택하세요. 공개된 결과만 표시됩니다.' : `${esc(S.nick)} 님, 들어갈 방을 고르거나 새로 만드세요.`}</p></div>
      ${watchOnly ? '' : `<div class="acts"><button class="btn ghost" id="tutBtn2">튜토리얼</button><button class="btn ghost" id="rulesBtn">룰 보기</button><button class="btn" id="practiceBtn">봇과 연습</button><button class="btn gold" id="newBtn">방 만들기</button></div>`}
    </div>
    ${S.net.online ? '' : '<div class="notice">서버에 연결되지 않았어요. 지금은 이 기기 안에서 봇과 함께 플레이하는 연습 모드예요. 서버에 올리면 친구와 같은 방에서 할 수 있어요.</div>'}
    <div class="rooms" id="roomList"></div>
  </section>`;
  if (!watchOnly) {
    $('#newBtn').onclick = createRoomDialog;
    $('#practiceBtn').onclick = async () => { A.play('select'); const r = await S.net.createRoom({ name: `${S.nick}의 연습실`, mode: '1v1', botDiff: 'normal' }); S.autoFill = true; joinRoom(r.id); };
    $('#rulesBtn').onclick = showRules;
    $('#tutBtn2').onclick = showTutorial;
  }
  await refreshRooms();
  clearInterval(S.lobbyT); S.lobbyT = setInterval(() => { if (S.screen === 'lobby') refreshRooms(); else clearInterval(S.lobbyT); }, 3000);
}
async function refreshRooms() {
  const list = await S.net.listRooms(); const box = $('#roomList'); if (!box) return;
  if (!list.length) { box.innerHTML = `<div class="empty"><b>열린 방이 없어요</b>${watchOnly ? '온라인 방이 열리면 여기에 표시돼요.' : '방을 만들고 친구에게 알려 주거나, 봇과 먼저 연습해 보세요.'}</div>`; return; }
  box.innerHTML = list.map(r => `
    <div class="room-wrap"><button class="room-card" data-id="${esc(r.id)}" ${r.phase !== 'wait' ? 'data-live="1"' : ''}>
      <span class="nm">${esc(r.name)}</span>
      <span class="ppl">${r.players}/${r.max}<small>${r.humans}명 접속</small></span>
      <span class="meta"><span class="chip">${KINDS[r.mode] || MODES[r.mode]?.label || r.mode}</span>${r.rounds ? `<span class="chip">${r.rounds}라운드</span>` : ''}${r.custom ? '<span class="chip">커스텀</span>' : ''}<span class="chip ${r.phase === 'wait' ? 'wait' : 'live'}">${r.phase === 'wait' ? '대기 중' : '작전 중'}</span><span class="chip">#${esc(r.id.slice(0, 5))}</span>${r.specs ? `<span class="chip">👁 ${r.specs}</span>` : ''}</span>
    </button><button class="btn small ghost spec-btn" data-spec="${esc(r.id)}">👁 관전</button></div>`).join('');
  $$('.room-card', box).forEach(b => b.onclick = () => { A.play('select'); joinRoom(b.dataset.id, watchOnly || !!b.dataset.live); });
  $$('[data-spec]', box).forEach(b => b.onclick = () => { A.play('select'); joinRoom(b.dataset.spec, true); });
}
function createRoomDialog() {
  let mode = 'team', diff = 'normal';
  dialog(`<div class="sheet-head"><h2>방 만들기</h2><button class="icon-btn close" data-close aria-label="닫기">✕</button></div>
    <label class="field" for="rName"><span>방 이름</span><input type="text" id="rName" maxlength="20" value="${esc(S.nick)}의 아지트"></label>
    <div class="field"><span>방식 (인원은 대기실에서 자유롭게, 최대 8명)</span><div class="seg" id="segMode">${Object.entries(KINDS).map(([k, l]) => `<button data-v="${k}" class="${k === mode ? 'on' : ''}">${l}</button>`).join('')}</div></div>
    <div class="field"><span>빈자리 봇 난이도</span><div class="seg" id="segDiff">${Object.entries(DIFF_LABEL).map(([k, l]) => `<button data-v="${k}" class="${k === diff ? 'on' : ''}">${l}</button>`).join('')}</div></div>
    <button class="btn gold big" id="mkBtn">만들고 입장</button>`, (sh, close) => {
    const seg = (id, set) => $$(`#${id} button`, sh).forEach(b => b.onclick = () => { $$(`#${id} button`, sh).forEach(x => x.classList.toggle('on', x === b)); set(b.dataset.v); A.play('click'); });
    seg('segMode', v => mode = v); seg('segDiff', v => diff = v);
    $('#mkBtn', sh).onclick = async () => {
      const name = $('#rName', sh).value.trim() || '이름 없는 방';
      const r = await S.net.createRoom({ name, mode, botDiff: diff });
      if (r.error) { toast(r.error); return; }
      close(); A.play('confirm'); joinRoom(r.id);
    };
  });
}

// ───────────────────────── 방 접속 ─────────────────────────
function joinRoom(id, spectate) {
  S.screen = 'room'; S.v = null; S.phaseKey = ''; S.mapKey = ''; S.turnKey = '';
  $('#screen').innerHTML = `<div class="empty" style="margin:40px 16px">방에 들어가는 중…</div>`;
  $('#micBtn').hidden = !!spectate; setMicUi(false);
  S.voice?.close(); S.voice = spectate ? null : new Voice(S.net, S.net.pid);
  S.net.join(id, S.nick, onMsg, spectate);
  if (spectate) toast('관전 모드: 작전(배치) 장면은 보이지 않고, 공개된 결과만 볼 수 있어요');
}
function leaveRoom() {
  S.net.leave(); S.voice?.close(); S.voice = null; $('#fx').innerHTML = ''; $$('.banner,.strobe,.crtwrap').forEach(x => x.remove()); cinema(false);
  renderLobby();
}
function confirmLeave() {
  dialog(`<div class="sheet-head"><h2>방에서 나갈까요?</h2></div><p style="margin:0;color:var(--muted)">게임 중에 나가면 남은 판은 봇이 대신 플레이해요.</p>
    <div class="row-btns"><button class="btn ghost" data-close>계속하기</button><button class="btn red" id="lvOk">나가기</button></div>`, (sh, close) => { $('#lvOk', sh).onclick = () => { close(); leaveRoom(); }; });
}
function onMsg(m) {
  if (m.t === 'state') { S.v = m.s; S.clockOff = m.s.now - Date.now(); onState(); }
  else if (m.t === 'toast') { toast(m.msg); A.play('deny'); }
  else if (m.t === 'error') { toast(m.msg); leaveRoom(); }
  else if (m.t === 'closed') { if (S.screen === 'room') { toast('서버와 연결이 끊겼어요'); leaveRoom(); } }
  else if (m.t === 'rtc') S.voice?.signal(m.from, m.data);
}
const now = () => Date.now() + S.clockOff;
const meM = () => S.v.members.find(x => x.id === S.v.me);

function onState() {
  const v = S.v, ph = v.room.phase;
  // 팀 음성: 같은 팀 사람만
  const me = meM();
  $('#micBtn').hidden = !me;
  if (me && S.voice) S.voice.setRoster(v.members.filter(x => !x.bot && x.online && x.team === me.team).map(x => x.id));
  if (ph === 'wait') {
    $$('.banner,.crtwrap').forEach(b => b.remove()); S.mapKey = '';
    if (S.autoFill && v.room.hostId === v.me) { S.autoFill = false; S.net.send({ t: 'fillBots' }); }
    A.setMood('lobby'); renderWaiting(); return;
  }
  A.setMood('game');
  const M = v.match;
  const key = `${M.half}-${M.turn}-${ph}-${M.step || 0}`;
  const changed = key !== S.phaseKey; S.phaseKey = key;
  if (!$('.game') || S.mapKey !== mapSig()) buildGame();
  if (changed) {
    if (ph === 'intro') showIntro();
    if (ph === 'plan') startPlan();
    if (ph === 'intel') showIntel();
    if (ph === 'locking') showLocking();
    if (ph === 'reveal') playReveal();
    if (ph === 'halftime') showHalftime();
    if (ph === 'end') v.series ? showSeries(true) : showEnd();
    if (ph === 'roundEnd') showSeries(false);
  }
  updateGame();
}

// ───────────────────────── 대기실 ─────────────────────────
function renderWaiting() {
  const v = S.v, cfg = v.cfg, host = v.room.hostId === v.me, me = meM(), kind = v.room.mode;
  const total = v.members.length, cap = kind === 'team' ? 4 : 7;
  const slots = t => {
    const ord = (v.order && v.order[t]) || v.members.filter(m => m.team === t).map(m => m.id);
    const ms = ord.map(id => v.members.find(m => m.id === id)).filter(Boolean);
    const canOrder = id => kind === 'team' && (host || (me && me.team === t));
    let html = ms.map((m, i) => `<div class="slot ${m.id === v.me ? 'me' : ''}">
      ${kind === 'team' ? `<span class="ord" title="지휘 순서">${i + 1}</span>` : ''}
      <span class="av" style="background:${m.bot ? '#2a2f3e' : t === 'A' ? '#5a2a22' : '#1d3466'}">${m.bot ? '🤖' : esc(m.nick[0])}</span>
      <span class="nick">${esc(m.nick)}${m.id === v.room.hostId ? ' 👑' : ''}</span>
      <span class="tag">${m.bot ? DIFF_LABEL[m.diff] || '' : m.id === v.me ? '나' : ''}</span>
      ${canOrder(m.id) && ms.length > 1 ? `<span class="ordbtns"><button class="btn small ghost" data-ord="${m.id}:-1" aria-label="순서 올리기" ${i === 0 ? 'disabled' : ''}>▲</button><button class="btn small ghost" data-ord="${m.id}:1" aria-label="순서 내리기" ${i === ms.length - 1 ? 'disabled' : ''}>▼</button></span>` : ''}
      ${host && m.bot ? `<button class="btn small ghost" data-kick="${m.id}" aria-label="봇 빼기">✕</button>` : ''}</div>`).join('');
    if (total < 8 && ms.length < cap) html += host ? `<button class="slot emptyslot" data-addbot="${t}">+ 봇 넣기</button>` : `<div class="slot emptyslot">빈자리</div>`;
    const canMove = me && me.team !== t && ms.length < cap;
    const role = v.room.firstPick === t ? ' · 도둑 먼저' : v.room.firstPick && v.room.firstPick !== 'rand' ? ' · 경찰 먼저' : '';
    const title = kind === 'team' ? TEAM_NAME[t] + role : (t === 'A' ? '그룹 A' : '그룹 B') + role;
    return `<div class="team ${t}"><h3>${title} <span class="chip">${ms.length}명</span>${kind === 'team' && ms.length > 1 && (host || (me && me.team === t)) ? `<button class="btn small ghost" data-shuf="${t}">순서 섞기</button>` : ''}</h3>${kind === 'team' && ms.length ? '<p class="fine ordhint">숫자 = 지휘 순서. 1턴은 1번, 2턴은 2번… 돌아가며 팀 말 전부를 움직여요.</p>' : ''}${html}${canMove ? `<button class="btn small" data-move="${t}">이 ${kind === 'team' ? '팀' : '그룹'}으로 이동</button>` : ''}</div>`;
  };
  const a1 = v.members.filter(m => m.team === 'A').length, b1 = v.members.filter(m => m.team === 'B').length;
  const full = kind === 'tour' ? total >= 3 : a1 >= 1 && b1 >= 1;
  const kindNote = kind === 'team' ? '팀 인원이 달라도 돼요(예: 2:1). 말 구성은 큰 팀 기준으로 양쪽 똑같아요.'
    : kind === 'solo' ? '개인전: 두 그룹으로 나뉘어 도둑·경찰을 번갈아 하지만 점수는 각자. 인원이 달라도 돼요 — 경찰 말은 도둑 수만큼, 도둑이 적으면 목숨을 더 줘요.'
    : '토너먼트: 라운드마다 개인전을 하고 하위권이 탈락해요. 1라운드만 하면 그 라운드 1위가 우승해요.';
  $('#screen').innerHTML = `
  <section class="waiting pad scroll">
    <div class="wait-head"><h1>${esc(v.room.name)}</h1><span class="chip">${esc(cfg.label || KINDS[kind])}</span><span class="chip">${v.rounds}라운드</span><span class="chip">건물 ${cfg.buildings}곳</span><span class="chip">#${esc(v.room.id.slice(0, 5))}</span>
      ${S.net.online && !watchOnly ? '<button class="btn small ghost" id="watchLink">관전 링크 복사</button>' : ''}
      <button class="btn small ghost" id="leaveBtn" style="margin-left:auto">나가기</button></div>
    <button class="rules-cta" id="rulesCta"><img src="${TOKEN.ace}" alt=""><div><b>룰 보기</b><span>에이스·쉐도우·스와트·해커, 판정 방법을 그림으로 정리했어요</span></div></button>
    <p class="fine">${kindNote} 인원이 늘면 지도와 건물도 늘어나요 (지금 ${cfg.buildings}곳).</p>
    <div class="teams">${slots('A')}${slots('B')}</div>
    ${(v.specs || []).length ? `<p class="fine">👁 관전자 ${v.specs.length}명: ${v.specs.map(s => esc(s.nick)).join(', ')}</p>` : ''}
    <p class="fine">${kind === 'tour' ? '토너먼트는 라운드마다 그룹을 새로 섞어요.' : `1라운드 전반에 도둑을 할 ${kind === 'team' ? '팀' : '그룹'}: <b>${v.room.firstPick === 'A' ? 'A' : v.room.firstPick === 'B' ? 'B' : '시작할 때 무작위'}</b> · 라운드마다 번갈아 먼저 도둑을 해요.`}</p>
    <div class="host-panel">
      <div class="field"><span>라운드 수 <b id="rndVal">${v.rounds}</b> ${kind === 'team' ? `(먼저 ${Math.floor(v.rounds / 2) + 1}승 하면 끝)` : kind === 'solo' ? '(라운드 순위 점수 합계로 우승)' : '(라운드마다 하위권 탈락)'}</span>
        <input type="range" id="rndSlider" min="${MIN_ROUNDS}" max="${MAX_ROUNDS}" step="1" value="${v.rounds}" ${host ? '' : 'disabled'} aria-label="라운드 수"><div class="rnd-ticks">${Array.from({ length: MAX_ROUNDS - MIN_ROUNDS + 1 }, (_, i) => `<span>${i + MIN_ROUNDS}</span>`).join('')}</div></div>
      <div class="field"><span>전반·후반 각각 최대 <b id="turnVal">${cfg.turns}</b>턴</span>
        <input type="range" id="turnSlider" min="${MIN_TURNS}" max="${MAX_TURNS}" step="1" value="${cfg.turns}" ${host ? '' : 'disabled'} aria-label="전반·후반 각각 최대 턴 수"></div>
      ${host ? `<div class="field"><span>방식</span><div class="seg" id="wMode">${Object.entries(KINDS).map(([k, l]) => `<button data-v="${k}" class="${k === kind ? 'on' : ''}">${l}</button>`).join('')}</div></div>
      ${kind !== 'tour' ? `<div class="field"><span>1라운드 전반에 도둑 할 쪽</span><div class="seg" id="wFirst">${[['A', 'A 도둑 먼저'], ['B', 'B 도둑 먼저'], ['rand', '무작위']].map(([k, l]) => `<button data-v="${k}" class="${k === (v.room.firstPick || 'rand') ? 'on' : ''}">${l}</button>`).join('')}</div></div>` : ''}
      <div class="field"><span>봇 난이도 (새로 넣는 봇)</span><div class="seg" id="wDiff">${Object.entries(DIFF_LABEL).map(([k, l]) => `<button data-v="${k}" class="${k === (S.botDiff || v.room.botDiff) ? 'on' : ''}">${l}</button>`).join('')}</div></div>` : ''}
    </div>
    ${customPanel(v, host)}
    <div class="wait-foot">
      ${host ? `<button class="btn" id="fillBtn" ${total >= 8 ? 'disabled' : ''}>${kind === 'team' ? '봇으로 인원 맞추기' : '봇으로 채우기'}</button><button class="btn gold big" id="startBtn" ${full ? '' : 'disabled'}>작전 시작</button>`
      : `<div class="notice" style="flex:1">${me ? '방장이 작전을 시작하면 바로 게임이 열려요.' : '👁 관전 중이에요. 게임이 시작되면 공개된 결과를 함께 볼 수 있어요 (작전 장면은 비공개).'}</div>`}
    </div>
  </section>`;
  $('#leaveBtn').onclick = confirmLeave;
  const watchLink = $('#watchLink');
  if (watchLink) watchLink.onclick = async () => {
    const url = new URL(location.pathname, location.origin);
    url.searchParams.set('watch', v.room.id);
    try {
      await navigator.clipboard.writeText(url.href);
      toast('관전 링크를 복사했어요');
    } catch {
      dialog(`<div class="sheet-head"><h2>관전 링크</h2><button class="icon-btn close" data-close aria-label="닫기">✕</button></div>
        <input type="text" aria-label="관전 링크" value="${esc(url.href)}" readonly>`, sh => $('input', sh).select());
    }
  };
  $('#rulesCta').onclick = showRules;
  $$('[data-move]').forEach(b => b.onclick = () => { A.play('select'); S.net.send({ t: 'team', team: b.dataset.move }); });
  $$('[data-addbot]').forEach(b => b.onclick = () => { A.play('place'); S.net.send({ t: 'addBot', team: b.dataset.addbot, diff: S.botDiff || v.room.botDiff }); });
  $$('[data-kick]').forEach(b => b.onclick = () => { A.play('remove'); S.net.send({ t: 'kick', id: b.dataset.kick }); });
  $$('[data-ord]').forEach(b => b.onclick = () => { A.play('select'); const [id, d] = b.dataset.ord.split(':'); S.net.send({ t: 'order', id, dir: +d }); });
  $$('[data-shuf]').forEach(b => b.onclick = () => { A.play('swap'); S.net.send({ t: 'orderShuffle', team: b.dataset.shuf }); });
  if (host) {
    $$('#wMode button').forEach(b => b.onclick = () => { A.play('click'); S.net.send({ t: 'mode', mode: b.dataset.v }); });
    const rs = $('#rndSlider'); rs.oninput = () => { $('#rndVal').textContent = rs.value; }; rs.onchange = () => { A.play('click'); S.net.send({ t: 'rounds', v: +rs.value }); };
    const ts = $('#turnSlider');
    ts.oninput = () => { $('#turnVal').textContent = ts.value; };
    ts.onchange = () => { A.play('click'); S.net.send({ t: 'turns', v: +ts.value }); };
    $$('#wFirst button').forEach(b => b.onclick = () => { A.play('click'); S.net.send({ t: 'firstThief', v: b.dataset.v }); });
    $$('#wDiff button').forEach(b => b.onclick = () => { A.play('click'); S.botDiff = b.dataset.v; $$('#wDiff button').forEach(x => x.classList.toggle('on', x === b)); });
    $('#fillBtn').onclick = () => { A.play('place'); S.net.send({ t: 'fillBots', diff: S.botDiff || v.room.botDiff }); };
    $('#startBtn').onclick = () => { A.play('confirm'); S.net.send({ t: 'start' }); };
    $$('[data-cstep]').forEach(b => b.onclick = () => { A.play('click'); const [k, d] = b.dataset.cstep.split(':'); S.net.send({ t: 'custom', k, v: (S.v.cfg[k] || 0) + +d }); });
    $$('[data-cbool]').forEach(b => b.onclick = () => { A.play('click'); const [k, val] = b.dataset.cbool.split(':'); S.net.send({ t: 'custom', k, v: val === '1' }); });
    $$('#wRule button').forEach(b => b.onclick = () => { A.play('click'); S.net.send({ t: 'custom', on: b.dataset.on === '1' }); });
    $('#cReset') && ($('#cReset').onclick = () => { A.play('remove'); S.net.send({ t: 'custom', reset: true }); });
  }
}

// 커스텀 룰: 방장이 바꾸고, 다른 사람은 보기만
function customPanel(v, host) {
  const cfg = v.cfg, D = v.cfgBase || cfg, changed = k => cfg[k] !== D[k];
  const n = (k, label, step = 1, unit = '', hide) => hide ? '' : `<div class="crow ${changed(k) ? 'chg' : ''}"><span>${label}</span><div class="stepper">
    ${host ? `<button data-cstep="${k}:-${step}" aria-label="줄이기">−</button>` : ''}<b>${cfg[k]}${unit}</b>${host ? `<button data-cstep="${k}:${step}" aria-label="늘리기">+</button>` : ''}</div><em>기본 ${D[k]}${unit}</em></div>`;
  const b = (k, label, on, off) => `<div class="crow ${changed(k) ? 'chg' : ''}"><span>${label}</span><div class="seg mini">
    ${host ? `<button data-cbool="${k}:1" class="${cfg[k] ? 'on' : ''}">${on}</button><button data-cbool="${k}:0" class="${!cfg[k] ? 'on' : ''}">${off}</button>` : `<b>${cfg[k] ? on : off}</b>`}</div><em>기본 ${D[k] ? on : off}</em></div>`;
  const nChg = ['shadowHit', 'shadows', 'lives', 'extras', 'time', 'ambush'].filter(changed).length;
  const on = !!v.room.customOn;
  const modeSel = `<div class="field"><span>규칙</span>${host ? `<div class="seg" id="wRule"><button data-on="0" class="${!on ? 'on' : ''}">기본 규칙</button><button data-on="1" class="${on ? 'on' : ''}">커스텀 모드</button></div>` : `<b>${on ? '커스텀 모드' : '기본 규칙'}</b>`}</div>`;
  if (!on) return `<div class="custom-panel">${modeSel}<p class="fine" style="margin:6px 0 0">기본 규칙: 쉐도우는 쓸 때마다 사용 횟수 -1(잡혀도 팀 목숨 그대로) · 도둑 목숨 ${D.lives}개 · 쉐도우 ${D.shadows}회${host ? ' · 목숨·쉐도우 개수 등을 바꾸려면 [커스텀 모드]를 고르세요' : ''}</p></div>`;
  return `<details class="custom-panel" open><summary>커스텀 모드 ${nChg ? `<span class="chip">${nChg}개 변경</span>` : '<span class="chip">아직 기본값</span>'}${host ? '' : ' <small>방장만 바꿀 수 있어요</small>'}</summary>
    ${modeSel}
    ${b('shadowHit', '쉐도우가 잡히면', '도둑 목숨도 -1', '팀 목숨 그대로')}
    ${cfg.shadowHit && cfg.lives <= D.lives ? '<p class="chint">쉐도우가 잡혀도 도둑 목숨이 깎이면 도둑이 훨씬 빨리 전멸해요. 도둑 목숨을 1개 늘리는 걸 추천해요.</p>' : ''}
    ${n('shadows', '쉐도우 사용 횟수', 1, '회')}
    ${n('lives', cfg.solo ? '도둑 목숨 (1인당)' : '도둑 목숨', 1, '개')}
    ${n('extras', '추가 해커 사용 횟수', 1, '회', cfg.solo)}
    ${n('time', '배치 시간 (팀마다)', 5, '초')}
    ${b('ambush', '잠복 (에이스 쉬면 다음 턴 ×1.5)', '켬', '끔')}
    ${host && nChg ? '<button class="btn small ghost" id="cReset">기본값으로 되돌리기</button>' : ''}
  </details>`;
}

// ───────────────────────── 튜토리얼 (한 장씩 넘겨 보는 룰 정리) ─────────────────────────
function showTutorial() {
  const role = (img, name, txt) => `<div class="role-card"><img src="${img}" alt=""><div><b>${name}</b><span>${txt}</span></div></div>`;
  const tier = (from, to) => Object.values(CAT).slice(from, to).map(b => `${b.name} <b>${b.jewel + b.cash}</b>`).join(' · ');
  const pages = [
    ['한눈에 보기', `<div class="tut-hero"><img src="${FIG.ace}" alt=""><img src="${FIG.swat}" alt=""></div>
      <ul><li>도둑팀과 경찰팀으로 나뉘어 <b>전반 8턴 → 공수교대 → 후반 8턴</b>.</li>
      <li>방장이 대기실에서 <b>전반에 도둑 할 팀</b>을 정해요 (팀 A / 팀 B / 무작위).</li>
      <li><b>승리:</b> 도둑일 때 더 많이 턴 팀. 같으면 더 오래 버틴 팀.</li></ul>`],
    ['한 턴 진행', `<ol class="tut-steps">
      <li><b>밤 시작</b> — "첫 번째 밤"</li>
      <li><b>선공 배치</b> — 홀수 턴은 도둑, 짝수 턴은 경찰이 먼저 몰래 둬요</li>
      <li><b>감시 모니터</b> — 먼저 둔 팀이 <b>몇 곳에 뒀는지(개수만)</b> 공개. 어디인지, 무슨 말인지는 비밀</li>
      <li><b>후공 배치</b> — 그 숫자를 보고 추리해서 배치</li>
      <li><b>작전 공개</b> — 건물마다 결과 연출</li>
      <li><b>턴 결과 보고</b> — 금액·목숨·남은 횟수 정리</li></ol>
      <p class="tut-note"><b>매 턴 최소 1곳</b>은 배치해야 해요. 어떤 말이든 OK. 배치 시간은 팀마다 1:1 기준 25초.</p>`],
    ['도둑팀 CA$H', `<div class="role-cards">
      ${role(TOKEN.ace, '에이스', '진짜 도둑. 경찰이 없으면 건물을 털어요. 잡히면 도둑 목숨 -1.')}
      ${role(TOKEN.shadow, '쉐도우', '가짜 도둑. 가짜 경보로 경찰을 속여요. 잡히든 안 잡히든 쓸 때마다 사용 횟수 -1 (1:1~3:3 3회, 4:4 4회). 잡혀도 팀 목숨은 그대로 (커스텀에서 바꿀 수 있음).')}</div>
      <p class="tut-note"><b>잠복:</b> 에이스를 하나도 안 보낸 턴은 돈을 못 벌지만 <b>다음 턴 털이 ×1.5</b>. 그 보너스 턴엔 <b>에이스 필수</b> (연속 잠복 불가).</p>`],
    ['경찰팀 CATCH', `<div class="role-cards">
      ${role(TOKEN.swat, '스와트', '같은 건물에서 만난 도둑을 잡아요. 에이스면 도둑 목숨 -1, 쉐도우면 팀 목숨은 그대로. 직전 턴에 어느 스와트든 있던 건물엔 이번 턴 스와트가 못 가요.')}
      ${role(TOKEN.hacker, '해커', '락다운: 그 턴엔 그 건물을 못 털어요. 다음 턴엔 그 자리에 CCTV로 고정돼요.')}
      ${role(TOKEN.hacker, '추가 해커', '쉐도우처럼 정해진 횟수만 쓸 수 있는 해커 (1:1은 4회). 화면 오른쪽 위 ●●●●로 남은 횟수 표시.')}</div>
      <p class="tut-note">스와트 없이 <b>해커만 1~2개</b> 둬도 돼요.</p>`],
    ['판정', `<div class="tbl-wrap"><table class="tbl">
      <tr><th>도둑이 만난 것</th><th>에이스</th><th>쉐도우</th></tr>
      <tr><td>스와트</td><td>체포 · 목숨 -1 · 못 텀</td><td>제압 · 팀 목숨 그대로</td></tr>
      <tr><td>락다운</td><td>못 털고 정체 들킴</td><td>정체만 들킴</td></tr>
      <tr><td>CCTV</td><td>털기 성공 · 정체 들킴</td><td>정체만 들킴</td></tr>
      <tr><td>아무도 없음</td><td>털기 성공 · 경보</td><td>가짜 경보</td></tr></table></div>
      <p class="tut-note">경찰은 경보 위치만 보고, 에이스인지 쉐도우인지는 몰라요.</p>`],
    ['이동 규칙', `<ul><li>해커를 뺀 모든 말은 <b>직전 턴 건물로 바로 못 가요</b>.</li>
      <li><b>직전 턴에 어느 스와트든 있던 건물</b>엔 이번 턴 스와트가 못 가요. <b>직전 턴에 어느 해커든 있던 건물</b>(락다운·CCTV)엔 이번 턴 해커가 못 가요.</li>
      <li>스와트끼리, 같은 팀 도둑 말끼리는 같은 건물에 못 가요.</li>
      <li>같은 건물을 다시 털면 가치가 줄어요: <b>100% → 50% → 0</b>.</li></ul>`],
    ['방식 · 라운드', `<ul>
      <li><b>팀전</b>: 팀 인원이 달라도 돼요(2:1 등). 말 구성은 큰 팀 기준으로 양쪽 똑같아요. 대기실에서 <b>팀 안 지휘 순서</b>를 정하면 1턴은 1번, 2턴은 2번… 돌아가며 팀 말 전부를 움직여요.</li>
      <li><b>개인전</b>: 최대 8명. 두 그룹이 도둑·경찰을 번갈아 하지만 점수는 각자. 인원이 달라도 경찰 말은 도둑 수만큼 생기고, 도둑이 적으면 목숨을 더 줘요.</li>
      <li><b>토너먼트</b>: 라운드마다 개인전을 하고 하위권이 탈락해요. 여러 라운드면 마지막 2명이 결승을 치르고, 한 라운드면 그 라운드 1위가 우승해요.</li>
      <li><b>라운드</b>: 모든 방식에서 1~7라운드, 전반·후반 각각 최대 4~12턴 (대기실 슬라이더). 라운드 = 전반+후반 한 판. 팀전은 먼저 과반 승리, 개인전은 라운드 순위 점수(1등 10·2등 7·3등 5·4등 4…) 합계.</li>
      <li>인원이 늘면 건물도 늘어요: 2명 10곳 · 4명 13곳 · 6명 16곳 · 7~8명 24곳.</li></ul>`],
    ['인원별 말 구성 (큰 팀 기준)', `<div class="tbl-wrap"><table class="tbl"><tr><th>모드</th><th>도둑</th><th>경찰</th></tr>
      ${Object.values(MODES).map(m => `<tr><td>${m.label}<br><small>건물 ${m.buildings}</small></td><td>${m.solo ? '1인당 ' : ''}에이스 ${m.solo ? 1 : m.aces}<br><b>목숨 ${m.lives}</b> · 쉐도우 ${m.shadows}회</td><td>${m.solo ? '1인당 스와트 1 · 해커 1' : `스와트 ${m.swats} · 해커 ${m.hackers - 1}<br>추가 해커 ${m.extras}회`}</td></tr>`).join('')}</table></div>
      <p class="tut-note"><b>팀전:</b> 매 턴 팀원 한 명이 우리 팀 말 전부를 움직여요 (돌아가며). 나머지는 마이크로 작전 회의.</p>`],
    ['개인전 8인', `<ul><li>4명씩 도둑·경찰을 한 번씩 하지만 <b>점수는 각자</b> → <b>1~8등</b>. 같은 편도 경쟁자!</li>
      <li>남의 배치는 안 보여요. 감시 모니터에 <b>유저별로 몇 곳</b> 뒀는지 떠요.</li>
      <li>다른 도둑과 같은 건물을 털면 금액을 나눠요.</li>
      <li><b>점수</b> — 도둑: 턴 금액 / 경찰: 에이스 체포 = 건물 가치×1.5, 쉐도우 체포 = 3, 락다운으로 에이스 저지 = 건물 가치</li>
      <li>지도는 건물 24곳.</li></ul>`],
    ['건물 가치 (억)', `<div class="tut-tiers">
      <p><small>기본 10곳</small>${tier(0, 10)}</p>
      <p><small>3:3부터 +3곳</small>${tier(10, 13)}</p>
      <p><small>4:4부터 +3곳</small>${tier(13, 16)}</p>
      <p><small>개인전 +8곳</small>${tier(16, 24)}</p></div>
      <p class="tut-note">건물 위치는 매 판 무작위로 바뀌어요.</p>`],
    ['그 밖에', `<ul><li><b>마이크</b>는 기본 꺼짐. 누르면 켜지고 <b>같은 팀에게만</b> 들려요 (온라인 서버에서만).</li>
      <li>게임 중 나가면 봇이 대신 하고, 다시 들어오면 이어서 해요.</li>
      <li>톱니바퀴에서 효과음·음악 볼륨 조절.</li>
      <li><b>관전:</b> 로비 방 목록의 [👁 관전]으로 들어가요. 진행 중인 방도 관전 가능. 작전(배치) 장면은 가려지고, 감시 모니터 개수와 공개된 결과만 보여요.</li>
      <li><b>스트리밍 모드:</b> 톱니바퀴에서 켜면 방송·화면공유 중에도 내 배치 위치가 화면에 안 보여요. [👁 꾹 눌러 보기]를 누르고 있는 동안만 잠깐 보여요.</li>
      <li><b>커스텀 룰:</b> 방장은 대기실의 [커스텀 룰]에서 쉐도우가 잡힐 때 도둑 목숨도 깎을지, 쉐도우 사용 횟수·도둑 목숨·추가 해커 횟수·배치 시간·잠복을 바꿀 수 있어요. 턴과 라운드 수는 대기실에서 바로 바꿀 수 있어요.</li>
      <li>처음이면 로비의 <b>[봇과 연습]</b>으로 1:1부터 해 보세요!</li></ul>`],
  ];
  let i = 0;
  dialog(`<div class="sheet-head"><h2>튜토리얼</h2><button class="icon-btn close" data-close aria-label="닫기">✕</button></div>
    <div class="tut"><div class="tut-top"><span id="tutNo"></span><h3 id="tutTitle"></h3></div><div class="tut-body rules-body" id="tutBody"></div></div>
    <div class="tut-nav"><button class="btn ghost" id="tutPrev">이전</button><div class="tut-dots" id="tutDots"></div><button class="btn gold" id="tutNext">다음</button></div>`, (sh, close) => {
    const show = () => {
      $('#tutNo', sh).textContent = `${i + 1} / ${pages.length}`; $('#tutTitle', sh).textContent = pages[i][0];
      $('#tutBody', sh).innerHTML = pages[i][1]; $('#tutBody', sh).scrollTop = 0;
      $('#tutDots', sh).innerHTML = pages.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('');
      $('#tutPrev', sh).disabled = i === 0; $('#tutNext', sh).textContent = i === pages.length - 1 ? '시작하기' : '다음';
    };
    $('#tutPrev', sh).onclick = () => { if (i > 0) { i--; A.play('select'); show(); } };
    $('#tutNext', sh).onclick = () => { if (i < pages.length - 1) { i++; A.play('select'); show(); } else { A.play('confirm'); close(); } };
    show();
  });
}

// ───────────────────────── 규칙 ─────────────────────────
function showRules() {
  const role = (img, name, txt) => `<div class="role-card"><img src="${img}" alt=""><div><b>${name}</b><span>${txt}</span></div></div>`;
  $('#rulesBody').innerHTML = `
  <section><h3>한 줄 요약</h3><p>도둑팀은 8번의 밤 동안 건물을 털어 돈을 모으고, 경찰팀은 도둑을 잡거나 막습니다. 매 턴 <b>한 팀이 먼저 몰래 배치</b>하면 감시 모니터에 <b>몇 곳에 뒀는지(개수만)</b> 공개되고, 그걸 보고 다른 팀이 배치해요. 전반이 끝나면 공수교대해서, <b>도둑일 때 더 많이 턴 팀</b>이 이깁니다.</p></section>
  <section><h3>선공 · 후공</h3><ul>
    <li><b>홀수 턴(1·3·5·7)은 도둑이 먼저</b>, <b>짝수 턴(2·4·6·8)은 경찰이 먼저</b> 둬요. 8턴 동안 서로 4번씩 먼저 둡니다.</li>
    <li>먼저 둔 쪽이 확정하면 감시 모니터에 <b>"도둑 2곳" / "경찰 4곳"</b>처럼 <b>개수만</b> 떠요. 어느 건물인지, 어떤 말인지는 비밀이에요.</li>
    <li>도둑 개수로 쉐도우를 썼는지, 경찰 개수로 추가 해커를 썼는지 추리할 수 있어요.</li>
  </ul></section>
  <section><h3>도둑팀 (CA$H)</h3><div class="role-cards">
    ${role(TOKEN.ace, '에이스', '진짜 도둑. 경찰이 없으면 건물을 털고 그 자리에 경보가 울려요. 이번 턴에 쉬고 쉐도우만 보낼 수도 있어요.')}
    ${role(TOKEN.shadow, '쉐도우', '가짜 도둑. 원할 때만 배치하고, 간 곳에 가짜 경보를 울려 경찰을 속여요. 잡히든 안 잡히든 쓸 때마다 사용 횟수가 1 줄어요(1:1~3:3 3회, 4:4 4회). 잡혀도 팀 목숨은 그대로예요.')}
  </div></section>
  <section><h3>경찰팀 (CATCH)</h3><div class="role-cards">
    ${role(TOKEN.swat, '스와트 ×2', '현장 체포조. 같은 건물에서 에이스를 만나면 체포(도둑 목숨 -1), 쉐도우면 제압만 하고 팀 목숨은 그대로예요.')}
    ${role(TOKEN.hacker, '해커 + 추가 해커', '락다운으로 건물을 봉쇄하면 그 턴엔 털 수 없어요. 다음 턴엔 그 자리에 고정되어 CCTV로 감시해요. 기본 해커는 늘 쓸 수 있고, 추가 해커는 쉐도우처럼 게임 전체에서 정해진 횟수만 쓸 수 있어요(1:1은 4번).')}
  </div></section>
  <section><h3>판정</h3><div class="tbl-wrap"><table class="tbl">
    <tr><th>도둑이 만난 것</th><th>에이스</th><th>쉐도우</th></tr>
    <tr><td>스와트</td><td>체포, 목숨 -1, 못 텀</td><td>제압, 팀 목숨 그대로</td></tr>
    <tr><td>해커 락다운</td><td>못 텀, 정체 들킴</td><td>정체만 들킴 (생존)</td></tr>
    <tr><td>해커 CCTV</td><td>털기 성공, 정체 들킴</td><td>정체만 들킴</td></tr>
    <tr><td>아무도 없음</td><td>털기 성공, 경보</td><td>가짜 경보</td></tr>
  </table></div><p class="fine" style="margin-top:6px">경찰은 경보가 울린 위치만 보고, 그게 에이스인지 쉐도우인지는 몰라요. 해커에 걸렸을 때만 정체가 확실히 드러납니다.</p></section>
  <section><h3>이동 규칙</h3><ul>
    <li>해커를 뺀 모든 말은 <b>직전 턴에 있던 건물에 바로 다시 갈 수 없어요</b>. 한 턴 쉬면 다시 갈 수 있어요.</li>
    <li>해커는 <b>락다운 → CCTV(제자리 고정)</b>를 번갈아 해요.</li>
    <li><b>직전 턴에 어느 스와트든 있던 건물</b>엔 이번 턴 스와트가 못 가요. <b>직전 턴에 어느 해커든 있던 건물</b>(락다운·CCTV)엔 이번 턴 해커가 못 가요.</li>
    <li>스와트 위치는 도둑에게 보이지 않아요. 도둑은 걸린 곳에서만 경찰 위치를 알게 돼요.</li>
    <li>같은 건물을 다시 털면 가치가 줄어요: 처음 100%, 두 번째 50%, 세 번째부터 0.</li>
  </ul></section>
  <section><h3>건물 가치 (단위: 억)</h3><div class="tbl-wrap"><table class="tbl"><tr><th>건물</th><th>💎 보석</th><th>💵 현금</th><th>합계</th></tr>
    ${Object.values(CAT).map(b => `<tr><td>${b.name}</td><td class="num">${b.jewel}</td><td class="num">${b.cash}</td><td class="num">${b.jewel + b.cash}</td></tr>`).join('')}
  </table></div><p class="fine" style="margin-top:6px">인원이 늘면 맵이 커져요: 2명 10곳 · 3~4명 13곳 · 5~6명 16곳 · 7~8명 24곳. 건물 위치는 매 판 무작위로 바뀌어요.</p></section>
  <section><h3>진행과 승리</h3><ul>
    <li><b>매 턴 최소 1곳은 배치</b>해야 해요. 어떤 말이든 괜찮아요(도둑은 쉐도우만, 경찰은 해커만 1~2개도 가능).</li>
    <li><b>잠복:</b> 도둑이 에이스를 하나도 안 보낸 턴은 돈을 못 벌지만, <b>다음 턴 털이 금액이 ×1.5</b>. 대신 그 보너스 턴엔 <b>에이스를 꼭 배치</b>해야 해요(연속 잠복 불가).</li>
    <li>각 팀 배치 시간은 1:1 기준 25초. 시간 안에 하나도 안 두면 말 하나가 무작위로 자동 배치돼요.</li>
    <li>8턴이 끝나거나 도둑 목숨(1:1 기준 2개)이 0이 되면 전반 종료, 역할을 바꿔 후반을 해요.</li>
    <li>도둑일 때 턴 금액이 큰 팀이 승리. 같으면 더 오래 버틴 팀이 이겨요.</li>
  </ul></section>
  <section><h3>방식 · 라운드</h3><ul>
    <li><b>라운드</b>: 모든 방식 3~7라운드(대기실 슬라이더). 라운드 = 전반+후반 한 판.</li>
    <li><b>팀전</b>: 2:1처럼 인원이 달라도 OK. 대기실에서 정한 <b>팀 안 지휘 순서</b>대로 턴마다 한 명씩 돌아가며 지휘해요.</li>
    <li><b>토너먼트</b>: 여러 라운드면 하위권이 탈락해 마지막 2명이 결승을 치러요. 한 라운드면 해당 라운드 1위가 우승해요.</li>
  </ul></section>
  <section><h3>개인전</h3><ul>
    <li>최대 8명이 두 그룹으로 나뉘어(인원 달라도 OK) 도둑·경찰을 한 번씩 하지만, <b>점수는 각자</b>예요. 같은 편도 순위 경쟁자!</li>
    <li>도둑: 각자 에이스 1 + 쉐도우 1, 목숨 3개 + 쉐도우 사용 3회(잡혀도 목숨 그대로). 도둑이 경찰보다 적으면 목숨을 더 받아요. 내 말끼리만 같은 건물 금지라서 다른 도둑과 같은 건물에 가면 털이 금액을 나눠요.</li>
    <li>경찰: 스와트+해커 세트가 도둑 수만큼 나뉘어 배정돼요. 에이스 체포 = 건물 가치 ×1.5점, 쉐도우 체포 = 3점, 락다운으로 에이스 막기 = 건물 가치만큼 점수.</li>
    <li>지도는 건물 24곳. 남의 배치는 안 보이고, 결과 공개 때 알게 돼요. 최종 점수로 1~8등.</li>
  </ul></section>
  <section><h3>모드별 구성</h3><div class="tbl-wrap"><table class="tbl"><tr><th>모드</th><th>건물</th><th>도둑</th><th>경찰</th><th>목숨</th><th>턴 시간</th></tr>
    ${Object.values(MODES).map(m => `<tr><td>${m.label}</td><td class="num">${m.buildings}</td><td>에이스 ${m.aces} · 쉐도우 ${m.shadows}회</td><td>스와트 ${m.swats} · 해커 ${m.hackers - 1} + 추가 ${m.extras}회</td><td class="num">${m.lives}</td><td class="num">${m.time}초</td></tr>`).join('')}
  </table></div><p class="fine" style="margin-top:6px">팀전에서는 <b>매 턴 팀원 한 명이 우리 팀 말 전부를 움직여요</b>. 1턴은 첫 번째 팀원, 2턴은 두 번째 팀원… 순서대로 돌아가요. 차례가 아닌 팀원은 지도를 보면서 마이크로 같이 작전을 짜면 돼요. 마이크는 기본 꺼짐이고, 켜면 같은 팀에게만 들려요.</p></section>`;
  openModal('rules');
}

// ───────────────────────── 게임 화면 ─────────────────────────
function mapSig() { const M = S.v?.match; return M?.buildings ? M.half + ':' + M.buildings.map(b => b.id + b.slot).join(',') : ''; }
function buildGame() {
  const M = S.v.match;
  S.mapKey = mapSig(); S.pan = { x: 0, y: 0, z: 1 };
  const big = (M?.buildings?.length || 0) > 16;
  CITY = big ? CITY24 : CITY16; ROADS = big ? ROADS24 : ROADS16; CITYIMG = big ? 'img/city24.webp' : 'img/city.webp';
  $('#screen').innerHTML = `
  <section class="game${watchOnly ? ' watch-game' : ''}">
    <div class="pad"><div class="hud" id="hud"></div><div class="rolebar" id="rolebar"></div></div>
    <div class="map-area"><div class="mapwrap" id="mapwrap"><div class="world" id="world"><div class="city" id="city" style="width:${CITY.W}px;height:${CITY.H}px"><img class="citybg" src="${CITYIMG}" alt="" draggable="false"><canvas class="traffic" id="traffic" width="${CITY.W / 2}" height="${CITY.H / 2}"></canvas><div class="spot s1"></div><div class="spot s2"></div></div><div class="labels" id="labels"></div></div>
      <div class="intel" id="intel"></div><div class="waitmover" id="waitmover" hidden></div><div class="spec-cover" id="specCover" hidden></div>
      <div class="zoomer"><button id="zIn" aria-label="확대">+</button><button id="zOut" aria-label="축소">−</button></div></div></div>
    <div class="pad"><div class="tray" id="tray"></div><div class="actionbar"><div class="readyline" id="readyline"></div><button class="btn ghost peek-btn" id="peekBtn" aria-label="꾹 눌러 내 배치 보기">👁 꾹 눌러 보기</button><button class="btn gold" id="confirmBtn">작전 확정</button></div></div>
  </section>`;
  const world = $('#city');
  if (M?.buildings) {
    const used = new Set(M.buildings.map(b => b.slot));
    for (let s = 0; s < 16; s++) if (!used.has(s)) world.appendChild(makeBld({ id: 'park' + s, park: true, slot: s }));
    for (const b of M.buildings) { world.appendChild(makeBld(b)); $('#labels').appendChild(makeLab(b)); }
  }
  $('#mapwrap').classList.toggle('dense', big);
  bindMapGestures(); startTraffic();
  $('#confirmBtn').onclick = confirmOrders;
  const pk = $('#peekBtn'), on = e => { e.preventDefault(); document.body.classList.add('peek'); }, off = () => document.body.classList.remove('peek');
  pk.addEventListener('pointerdown', on); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => pk.addEventListener(ev, off));
  layoutMap();
  new ResizeObserver(() => layoutMap()).observe($('#mapwrap'));
}
function makeBld(b) {
  const el = document.createElement('div');
  const img = b.park ? DECOR[b.slot % 16] : CAT[b.id].img;
  el.className = 'bld' + (b.park ? ' park' : ''); el.dataset.id = b.id; el.dataset.slot = b.slot; el.dataset.img = img;
  el.innerHTML = `<img class="sprite" src="img/${img}.webp" alt="${b.park ? '공원' : CAT[b.id].name}" draggable="false"><div class="fx"></div>`;
  if (!b.park && CAT[b.id].hue) el.style.setProperty('--hue', CAT[b.id].hue + 'deg');
  if (!b.park) el.addEventListener('click', e => { if (S.dragged) return; onBuildingTap(b.id); });
  return el;
}
function makeLab(b) {
  const el = document.createElement('div'); el.className = 'lab'; el.dataset.id = b.id; el.dataset.slot = b.slot;
  el.innerHTML = '<div class="tokens"></div><div class="marks"></div><button class="plate" tabindex="-1"></button>';
  $('.plate', el).addEventListener('click', () => { if (!S.dragged) onBuildingTap(b.id); });
  return el;
}
function layoutMap() {
  const wrap = $('#mapwrap'); if (!wrap) return;
  const W = wrap.clientWidth, H = wrap.clientHeight;
  // 목표 16곳이 모두 들어오게 맞춤 (가장자리 어두운 부분은 살짝 잘림)
  const k = Math.min(W / (CITY.W - 120), H / (CITY.H - 140));
  const bx = (W - CITY.W * k) / 2, by = (H - CITY.H * k) / 2;
  S.fit = { k, bx, by };
  $('#city').style.transform = `translate(${bx}px,${by}px) scale(${k})`;
  for (const el of $$('.bld', wrap)) {
    const [x, y, bw] = CITY.slots[+el.dataset.slot];
    const [ax, ay, hw] = SPR[el.dataset.img];
    const bh = bw * hw * CITY.ST;
    Object.assign(el.style, { left: (x - ax * bw) + 'px', top: (y - ay * bh) + 'px', width: bw + 'px', height: bh + 'px', zIndex: Math.round(y) });
    const lab = $(`.lab[data-id="${el.dataset.id}"]`, wrap);
    if (lab) { lab.style.left = (bx + x * k) + 'px'; lab.style.top = (by + y * k) + 'px'; lab.style.zIndex = Math.round(y); lab.style.setProperty('--lbw', (bw * k) + 'px'); lab.style.setProperty('--lbh', (bh * k) + 'px'); }
  }
  const bw = 120 * k;
  wrap.style.setProperty('--bw', bw + 'px');
  const tkSize = Math.max(24, Math.min(40, bw * 0.34));
  wrap.style.setProperty('--tk', tkSize + 'px');
  $$('.tk', wrap).forEach(t => { t.style.width = t.style.height = tkSize + 'px'; });
  applyPan();
}
function applyPan() {
  const w = $('#world'); if (!w) return;
  w.style.transform = `translate(${S.pan.x}px,${S.pan.y}px) scale(${S.pan.z})`;
  w.style.setProperty('--iz', (1 / Math.pow(S.pan.z, 0.6)).toFixed(3));
}
function zoomAt(f, px, py) {
  const z0 = S.pan.z, z = Math.max(1, Math.min(CITY === CITY24 ? 5 : 4, z0 * f));
  S.pan.x = px - (px - S.pan.x) * (z / z0); S.pan.y = py - (py - S.pan.y) * (z / z0); S.pan.z = z;
  if (z === 1) { S.pan.x = 0; S.pan.y = 0; }
  applyPan();
}
function bindMapGestures() {
  const wrap = $('#mapwrap'); const pts = new Map(); let start = null;
  wrap.addEventListener('pointerdown', e => { pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); S.dragged = false; start = { x: e.clientX, y: e.clientY, px: S.pan.x, py: S.pan.y, d: null }; });
  wrap.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const r = wrap.getBoundingClientRect();
    if (pts.size === 2) {
      const [a, b] = [...pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (start.d) zoomAt(d / start.d, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
      start.d = d; S.dragged = true; return;
    }
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (Math.hypot(dx, dy) > 8) S.dragged = true;
    if (S.dragged && S.pan.z > 1) { S.pan.x = start.px + dx; S.pan.y = start.py + dy; applyPan(); }
  });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2 && start) start.d = null; setTimeout(() => { if (!pts.size) S.dragged = false; }, 0); };
  wrap.addEventListener('pointerup', up); wrap.addEventListener('pointercancel', up); wrap.addEventListener('pointerleave', up);
  wrap.addEventListener('wheel', e => { e.preventDefault(); const r = wrap.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  $('#zIn').onclick = e => { e.stopPropagation(); zoomAt(1.3, wrap.clientWidth / 2, wrap.clientHeight / 2); A.play('click'); };
  $('#zOut').onclick = e => { e.stopPropagation(); zoomAt(1 / 1.3, wrap.clientWidth / 2, wrap.clientHeight / 2); A.play('click'); };
}

// ── 움직이는 도시: 도로 위 차량 불빛 ──
function startTraffic() {
  const cv = $('#traffic'); if (!cv) return;
  const g = cv.getContext('2d'); const cars = [];
  for (let i = 0; i < 60; i++) {
    const r = ROADS[Math.floor(Math.random() * ROADS.length)];
    cars.push({ r, t: Math.random(), v: (0.012 + Math.random() * 0.02) * (Math.random() < 0.5 ? 1 : -1), off: (Math.random() - 0.5) * 6 });
  }
  let last = performance.now();
  const tick = now => {
    if (!document.body.contains(cv)) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    g.clearRect(0, 0, cv.width, cv.height); g.globalCompositeOperation = 'lighter';
    for (const c of cars) {
      c.t += c.v * dt; if (c.t > 1 || c.t < 0) { c.r = ROADS[Math.floor(Math.random() * ROADS.length)]; c.t = c.v > 0 ? 0 : 1; }
      const [x1, y1, x2, y2] = c.r; const x = (x1 + (x2 - x1) * c.t) / 2, y = (y1 + (y2 - y1) * c.t) / 2;
      const s = 0.5 + y / cv.height; const dx = (x2 - x1), dy = (y2 - y1), L = Math.hypot(dx, dy) || 1, ux = dx / L * Math.sign(c.v), uy = dy / L * Math.sign(c.v);
      const px = x - uy * c.off * s * 0.5, py = y + ux * c.off * s * 0.5;
      const head = c.v > 0 === (c.off > 0); // 차선마다 전조등/후미등
      const col = head ? '255,236,190' : '255,70,70';
      const gr = g.createRadialGradient(px, py, 0, px, py, 11 * s); gr.addColorStop(0, `rgba(${col},.95)`); gr.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = gr; g.beginPath(); g.arc(px, py, 11 * s, 0, 7); g.fill();
      g.strokeStyle = `rgba(${col},.45)`; g.lineWidth = 2.6 * s; g.beginPath(); g.moveTo(px, py); g.lineTo(px - ux * 26 * s, py - uy * 26 * s); g.stroke();
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
// ── 공개 연출: 말들이 건물로 달려와 부딪힘 ──
function actorsFor(rec, side, b) {
  const out = [];
  for (const e of rec.events.filter(x => x.b === b)) {
    if (side === 'T') {
      out.push({ kind: e.kind, from: 'l' });
      if (e.result === 'caught') out.push({ kind: 'swat', from: 'r', cop: true });
      if (e.result === 'locked') out.push({ kind: 'hacker', from: 'r', cop: true });
      if (e.result === 'cctv') out.push({ kind: 'cam', from: 'r', cop: true });
    } else {
      const m = /^(arrest|lock|cctv)_(ace|shadow)$/.exec(e.result);
      if (!m) { out.push({ kind: '?', from: 'l' }); continue; }
      out.push({ kind: m[2], from: 'l' });
      out.push({ kind: m[1] === 'arrest' ? 'swat' : m[1] === 'lock' ? 'hacker' : 'cam', from: 'r', cop: true });
    }
  }
  return out;
}
function runIn(bid, actors, title, cls) {
  const wrap = $('#mapwrap'), lab = $(`.lab[data-id="${bid}"]`); if (!wrap || !lab) return;
  const wr = wrap.getBoundingClientRect(), lr = lab.getBoundingClientRect();
  const tx = lr.left - wr.left, ty = lr.top - wr.top - Math.min(60, wr.height * 0.08);
  const layer = document.createElement('div'); layer.className = 'runners'; wrap.appendChild(layer);
  actors.forEach((a, i) => {
    const sx = a.from === 'l' ? -wr.width * 0.15 : wr.width * 1.15, sy = ty + (i % 2 ? -1 : 1) * wr.height * 0.18 + wr.height * 0.12;
    const tok = a.kind === '?' ? '' : a.kind === 'cam' ? '' : `background-image:url(${TOKEN[a.kind]})`;
    const el = document.createElement('div');
    el.className = `runner ${a.cop ? 'cop' : 'thief'} ${a.kind === '?' ? 'unk' : ''} ${a.kind === 'cam' ? 'cam' : ''}`;
    el.style.cssText = `${tok};left:${sx}px;top:${sy}px;--dx:${tx - sx + (a.from === 'l' ? -18 : 18)}px;--dy:${ty - sy}px;animation-delay:${a.cop ? 0.25 : 0}s`;
    const NAME = { ace: '에이스', shadow: '쉐도우', swat: '스와트', hacker: '해커', cam: 'CCTV', '?': '???' };
    el.innerHTML = (a.kind === '?' ? '?' : a.kind === 'cam' ? '●REC' : '') + `<span class="rname">${NAME[a.kind]}</span>`;
    layer.appendChild(el);
  });
  setTimeout(() => {
    const s = document.createElement('div'); s.className = 'shock'; s.style.left = tx + 'px'; s.style.top = ty + 'px'; layer.appendChild(s); A.play('whoosh');
    if (title) { const c = document.createElement('div'); c.className = 'clash ' + (cls || ''); c.style.top = (ty - 70) + 'px'; c.innerHTML = `<span>${esc(title)}</span>`; layer.appendChild(c); }
  }, 1150);
  setTimeout(() => layer.remove(), 2600);
}

// ── 배치 상태 계산 ──
const myPieces = () => S.v.match.pieces.filter(p => p.owner === S.v.me);
const needs = p => !(p.kind === 'hacker' && p.state === 'cctv');
function teamPlaced(exceptPiece) {
  const M = S.v.match; const all = { ...M.drafts, ...M.orders };
  for (const p of myPieces()) delete all[p.id];
  Object.assign(all, S.draft);
  if (exceptPiece) delete all[exceptPiece];
  return all;
}
function legalMatch() { const M = S.v.match; return { buildings: M.buildings, lockedLast: M.lockedLast || [], hackLast: M.hackLast || [], cfg: S.v.cfg, pieces: { police: M.side === 'P' ? M.pieces : [], thief: [] } }; }
function canPlace(p, b) {
  const M = S.v.match;
  if (!needs(p)) return 'CCTV 고정 중';
  if (p.kind === 'shadow' && !S.draft[p.id]) {
    const used = Object.keys(teamPlaced(p.id)).filter(k => k.startsWith('sh')).length;
    if (used >= M.shadowsLeft) return '쉐도우 사용 횟수를 다 썼어요';
  }
  if (p.extra && !S.draft[p.id] && M.extraLeft <= 0) return '추가 해커를 다 썼어요';
  return legalFor(legalMatch(), p, b, teamPlaced(p.id));
}
const isReady = () => !!S.v.match.ready[S.v.me];
const planning = () => S.v.room.phase === 'plan' && !isReady();

function startPlan() {
  const M = S.v.match;
  const tk = M.half + '-' + M.turn;
  if (S.turnKey !== tk) { S.turnKey = tk; S.draft = {}; for (const p of myPieces()) if (M.orders[p.id]) S.draft[p.id] = M.orders[p.id]; }
  S.sel = M.mover === M.side ? (myPieces().find(p => needs(p) && !S.draft[p.id] && p.kind !== 'shadow' && !p.extra)?.id || null) : null;
  $$('.strobe').forEach(x => x.remove()); stage(''); cinema(false);
  clearMapFx(); S.pan = { x: 0, y: 0, z: 1 }; applyPan();
  A.setIntensity(0); S.lastTick = -1;
  $$('.crtwrap').forEach(x => x.remove());
  if (M.step === 1 && now() < (M.planStart || 0) - 300) nightfall();
  else if (M.mover === M.side) { toast(M.step === 1 ? '선공: 우리가 먼저 둬요. 상대는 개수만 알게 돼요' : `후공: 상대가 ${M.intel?.count ?? '?'}곳에 뒀어요. 이제 우리 차례`); }
}
function onBuildingTap(bid) {
  A.play('click');
  if (planning() && S.sel) {
    const p = myPieces().find(x => x.id === S.sel);
    if (p) {
      if (S.draft[p.id] === bid) { delete S.draft[p.id]; A.play('remove'); sendDraft(); updateGame(); return; }
      const err = canPlace(p, bid);
      if (!err) { S.draft[p.id] = bid; A.play('place'); autoAdvance(); sendDraft(); updateGame(); return; }
      toast(`${PIECE_NAME[p.kind]}: ${err}`); A.play('deny');
    }
  }
  buildingSheet(bid);
}
function autoAdvance() {
  const next = myPieces().find(p => needs(p) && !S.draft[p.id] && p.kind !== 'shadow' && !p.extra);
  S.sel = next ? next.id : null;
}
function sendDraft() { clearTimeout(sendDraft.h); sendDraft.h = setTimeout(() => S.net.send({ t: 'draft', place: S.draft }), 120); }
function buildingSheet(bid) {
  const M = S.v.match, b = M.buildings.find(x => x.id === bid), c = CAT[bid], side = M.side;
  const notes = [];
  if (side === 'T') notes.push(b.visits ? `이미 ${b.visits}번 털었어요 · 지금 가치 ${Math.round(mulOf(b.visits) * 100)}%` : '아직 털지 않은 건물');
  else notes.push(b.alarms ? `지금까지 경보 ${b.alarms}번` : '아직 경보 없음');
  if (M.alarmsLast.includes(bid)) notes.push(side === 'P' ? '직전 턴에 경보가 울렸어요' : '직전 턴에 우리가 다녀간 곳');
  if (side === 'P' && M.lockedLast.includes(bid)) notes.push('직전 턴에 락다운한 건물 (이번 턴 락다운 불가)');
  const cctv = M.pieces.find(p => p.kind === 'hacker' && p.state === 'cctv' && p.pos === bid);
  if (cctv) notes.push('해커가 CCTV로 감시 중');
  const val = side === 'T' ? `${fmt(baseValue(bid) * mulOf(b.visits))}억` : `${baseValue(bid)}억`;
  const mine = planning() ? myPieces().filter(needs) : [];
  dialog(`<div class="sheet-head"><h2 class="smask">${c.name}</h2><button class="icon-btn close" data-close aria-label="닫기">✕</button></div>
    <div class="bsheet-b smask"><img src="img/${c.img}.webp" alt=""><div><div class="vals"><span>💎 보석 ${c.jewel}억</span><span>💵 현금 ${c.cash}억</span><span>지금 ${val}</span></div><div class="notes">${notes.map(n => `<span>· ${esc(n)}</span>`).join('')}</div></div></div>
    ${mine.length ? `<div class="place-list">${mine.map(p => {
      const here = S.draft[p.id] === bid; const err = here ? null : canPlace(p, bid);
      return `<button class="place-btn ${here ? 'here' : ''}" data-p="${p.id}" ${err ? 'disabled' : ''}><img src="${TOKEN[p.kind]}" alt=""><div><b>${here ? `${PIECE_NAME[p.kind]} 빼기` : `${PIECE_NAME[p.kind]} ${p.kind === 'hacker' ? '락다운' : '배치'}`}</b><span>${err ? esc(err) : here ? '이 건물에 배치됨' : S.draft[p.id] ? (S.streamer ? '다른 건물에서 옮기기' : `${CAT[S.draft[p.id]].name}에서 옮기기`) : '여기에 보내기'}</span></div></button>`;
    }).join('')}</div>` : ''}`, (sh, close) => {
    $$('[data-p]', sh).forEach(btn => btn.onclick = () => {
      const id = btn.dataset.p;
      if (S.draft[id] === bid) { delete S.draft[id]; A.play('remove'); } else { S.draft[id] = bid; A.play('place'); }
      sendDraft(); close(); updateGame();
    });
  });
}
function confirmOrders() {
  if (!planning()) return;
  const mine = myPieces();
  if (!mine.some(p => S.draft[p.id])) { toast('최소 1곳은 배치해야 해요 (어떤 말이든)'); A.play('deny'); return; }
  const M = S.v.match;
  if (M.ambush) { const ace = mine.find(p => p.kind === 'ace' && needs(p) && !S.draft[p.id]); if (ace) { toast('잠복 보너스 턴: 에이스를 꼭 배치해야 해요'); A.play('deny'); S.sel = ace.id; updateGame(); return; } }
  else if (M.side === 'T' && mine.some(p => p.kind === 'ace') && !mine.some(p => p.kind === 'ace' && S.draft[p.id])) toast('에이스 잠복 → 다음 턴 털이 ×1.5 (다음 턴은 에이스 필수)');
  S.net.send({ t: 'submit', place: S.draft }); A.play('confirm'); S.sel = null;
}

// ── 화면 갱신 ──
function updateGame() {
  const v = S.v, M = v.match; if (!M || !M.buildings || !$('.game')) return;
  const side = M.side, ph = v.room.phase;
  // HUD
  const hearts = Array.from({ length: M.maxLives }, (_, i) => `<i class="${i < M.lives ? '' : 'lost'}"></i>`).join('');
  $('#hud').innerHTML = `
    <div class="l"><b>${M.half === 1 ? '전반' : '후반'} · ${M.turn || 1}/${M.turns}턴</b>${esc(v.cfg?.label || '')}${M.round ? ` · R${M.round}/${v.series?.total || ''}` : ''}</div>
    <div class="timer" id="timer"><svg viewBox="0 0 58 58"><circle class="bg" cx="29" cy="29" r="25"/><circle class="fg" id="tfg" cx="29" cy="29" r="25" stroke-dasharray="157.1" stroke-dashoffset="0"/></svg><span id="tnum">–</span></div>
    <div class="r"><div class="lives" title="도둑 목숨">${hearts}</div><div class="res">${side === 'T' ? `쉐도우 ${'◆'.repeat(M.shadowsLeft)}${'<i>◇</i>'.repeat(Math.max(0, M.maxShadows - M.shadowsLeft))}` : M.maxExtra ? `추가 해커 ${'●'.repeat(M.extraLeft)}${'<i>○</i>'.repeat(Math.max(0, M.maxExtra - M.extraLeft))}` : ''}</div><div class="loot ${M.loot == null && !M.solo ? 'hidden' : ''}">${M.solo ? `내 점수 ${fmt(M.me?.score || 0)}` : M.loot == null ? '피해액 ???' : `₩ ${fmt(M.loot)}억`}</div></div>`;
  const ctrlNick = v.members.find(m => m.id === M.ctrl)?.nick || '';
  const myKinds = M.ctrl && M.ctrl !== v.me ? `이번 턴 지휘: ${ctrlNick}` : [...new Set(myPieces().map(p => PIECE_NAME[p.kind]))].join(' · ') + (v.room.mode === 'team' && (v.order?.A?.length > 1 || v.order?.B?.length > 1) && !M.solo ? ' · 이번 턴 내가 지휘' : M.solo ? ' · 개인전' : '');
  $('#rolebar').className = 'rolebar ' + side;
  if (side === 'S') $('#rolebar').innerHTML = `<b>👁 관전 중</b><span>도둑: ${esc(TEAM_NAME[M.thievesTeam])} · 경찰: ${esc(TEAM_NAME[M.thievesTeam === 'A' ? 'B' : 'A'])}</span><span class="rt">관전자 ${(v.specs || []).length}명 · 작전 장면 비공개</span>`;
  else $('#rolebar').innerHTML = `<b>${side === 'T' ? '도둑팀 CA$H' : '경찰팀 CATCH'}</b><span>${esc(myKinds)}</span><span class="rt">${M.ambush ? '<b class="amb">잠복 보너스 ×1.5 · 에이스 필수</b> · ' : ''}${side === 'T' ? `쉐도우 ${M.shadowsLeft}회 남음` : M.solo ? `순위 ${rankOf(v.me)}/${v.members.length}` : `추가 해커 사용권 ${M.extraLeft}회`}${ph === 'plan' ? (M.mover === side ? (isReady() ? ' · 확정 완료' : ' · 우리 차례') : ' · 상대 차례') : ''}</span>`;

  // 스트리밍 모드: 내가 작전 짜는 동안(배치·잠금 전) 위치 정보 가림
  document.body.classList.toggle('plan-mine', ['plan', 'intel', 'locking'].includes(ph) && side !== 'S');
  // 관전: 작전(배치·잠금) 중에는 지도를 가림
  document.body.classList.toggle('spectating', side === 'S');
  const cover = $('#specCover');
  if (cover) {
    const hide = side === 'S' && ['plan', 'intel', 'locking'].includes(ph);
    cover.hidden = !hide;
    if (hide) cover.innerHTML = `<div><b>🔒 작전 중</b><span>${ph === 'plan' ? `${M.mover === 'T' ? '도둑' : '경찰'}팀이 몰래 배치하고 있어요` : ph === 'intel' ? '감시 모니터 분석 중' : '작전 잠금 · 곧 공개'}</span><small>관전자에게는 배치 장면이 보이지 않아요. 결과 공개 때 다시 보여요.</small></div>`;
  }
  // 지도
  const placed = { ...M.drafts, ...M.orders, ...(planning() ? S.draft : {}) };
  const selP = planning() && S.sel ? myPieces().find(p => p.id === S.sel) : null;
  const last = M.history[M.history.length - 1];
  const revealOn = ph === 'reveal' && last && last.turn === M.turn;
  for (const b of M.buildings) {
    const el = $(`.bld[data-id="${b.id}"]`), lab = $(`.lab[data-id="${b.id}"]`); if (!el || !lab) continue;
    const c = CAT[b.id];
    const vNow = side === 'T' ? baseValue(b.id) * mulOf(b.visits) : baseValue(b.id);
    $('.plate', lab).innerHTML = `<span>${c.name}</span><small class="${side === 'P' ? 'p' : ''}">₩ ${fmt(vNow)}억${side === 'T' && b.visits ? ` · ${b.visits}회` : ''}${side === 'P' && b.alarms ? ` · 경보${b.alarms}` : ''}</small>`;
    lab.classList.toggle('hot', !!(planning() && S.sel && placed[S.sel] === b.id));
    const marks = [];
    if (!revealOn && M.alarmsLast.includes(b.id)) marks.push(`<span class="mk alarm">${side === 'P' ? '경보' : '털고 나옴'}</span>`);
    if (side === 'P' && M.lockedLast.includes(b.id) && !M.pieces.some(p => p.state === 'cctv' && p.pos === b.id)) marks.push('<span class="mk lock">락다운 쉼</span>');
    if (side === 'P' && M.pieces.some(p => p.kind === 'hacker' && p.state === 'cctv' && p.pos === b.id) && !revealOn) marks.push('<span class="mk cctv">CCTV</span>');
    if (selP && selP.last === b.id) marks.push('<span class="mk last">직전 위치</span>');
    $('.marks', lab).innerHTML = marks.join('');
    // 토큰
    let toks = [];
    if (revealOn) {
      const mv = side === 'T' ? last.thiefMoves : last.policeMoves;
      for (const m of mv) if (m.b === b.id) toks.push({ kind: m.kind === 'lock' || m.kind === 'cctv' ? 'hacker' : m.kind });
      if (side === 'T') for (const s of last.saw) if (s.b === b.id) toks.push({ kind: s.what === 'swat' ? 'swat' : 'hacker', enemy: true });
      if (side === 'P') for (const e of last.events) if (e.b === b.id && e.result !== 'alarm') toks.push({ kind: /ace/.test(e.result) ? 'ace' : 'shadow', enemy: true });
    } else if (ph === 'plan' || ph === 'locking') {
      for (const p of M.pieces) {
        if (p.kind === 'hacker' && p.state === 'cctv' && p.pos === b.id) toks.push({ kind: 'hacker', fixed: true });
        else if (placed[p.id] === b.id) toks.push({ kind: p.kind, draft: !M.orders[p.id], mate: p.owner !== v.me ? (v.members.find(m => m.id === p.owner)?.nick || '')[0] : '' });
      }
    }
    $('.tokens', lab).innerHTML = toks.map(t => `<span class="tk ${t.draft ? 'draft' : ''}" style="background-image:url(${TOKEN[t.kind]});width:var(--tk);height:var(--tk)">${t.mate ? `<span class="o">${esc(t.mate)}</span>` : t.fixed ? '<span class="o">👁</span>' : t.enemy ? '<span class="o">!</span>' : ''}</span>`).join('');
    // 선택한 말 기준 하이라이트
    el.classList.toggle('legal', !!selP && !canPlace(selP, b.id));
    el.classList.toggle('illegal', !!selP && !!canPlace(selP, b.id) && placed[selP.id] !== b.id);
    el.classList.toggle('sel', !!selP && placed[selP.id] === b.id);
  }

  // 트레이
  const sidePieces = M.pieces;
  $('#tray').innerHTML = sidePieces.map(p => {
    const mine = p.owner === v.me; const at = (mine && planning() ? S.draft : placed)[p.id];
    let status = p.kind === 'hacker' && p.state === 'cctv' ? `CCTV 고정 · ${CAT[p.pos].name}` : at ? `→ ${CAT[at].name}` : p.kind === 'shadow' ? `선택 · ${M.shadowsLeft}회 남음` : p.extra ? `선택 · ${M.extraLeft}회 남음` : '미배치';
    if (!mine) status = (v.members.find(m => m.id === p.owner)?.nick || '팀원') + ' · ' + status;
    return `<button class="pc ${S.sel === p.id ? 'on' : ''} ${at ? 'placed' : ''} ${!needs(p) ? 'fixed' : ''} ${mine ? '' : 'mate'}" data-pc="${p.id}" ${mine ? '' : 'disabled'}><img src="${TOKEN[p.kind]}" alt=""><div><b>${p.extra ? '추가 해커' : PIECE_NAME[p.kind]}${p.kind === 'hacker' && needs(p) ? ' (락다운)' : ''}</b><span class="smask-t">${esc(status)}</span></div></button>`;
  }).join('');
  $$('[data-pc]').forEach(b => b.onclick = () => {
    if (!planning()) return;
    const p = myPieces().find(x => x.id === b.dataset.pc); if (!p) return;
    if (!needs(p)) { toast('해커는 이번 턴 CCTV로 제자리에 고정돼요'); A.play('deny'); return; }
    S.sel = S.sel === p.id ? null : p.id; A.play('select'); updateGame();
  });

  // 확정 버튼 / 준비 상태
  const btn = $('#confirmBtn');
  btn.className = 'btn ' + (side === 'T' ? 'gold' : 'blue');
  if (ph === 'plan' && M.mover !== side) { btn.disabled = true; btn.textContent = M.mover === 'T' ? '도둑이 움직이는 중…' : '경찰이 배치하는 중…'; }
  else if (ph === 'plan' && M.ctrl && M.ctrl !== v.me) { btn.disabled = true; btn.textContent = `이번 턴은 ${v.members.find(m => m.id === M.ctrl)?.nick || '팀원'} 차례`; }
  else if (ph === 'plan') { btn.disabled = isReady(); btn.textContent = isReady() ? '확정 완료 · 상대 기다리는 중' : M.step === 1 ? '작전 확정 (선공)' : '작전 확정 (후공)'; }
  else { btn.disabled = true; btn.textContent = ph === 'reveal' ? '작전 공개 중' : ph === 'locking' ? '판정 중' : ph === 'intel' ? '감시 신호 분석 중' : ph === 'intro' ? '곧 시작' : '대기'; }
  const wm = $('#waitmover');
  if (wm) {
    const on = ph === 'plan' && M.mover !== side;
    wm.hidden = !on;
    const wk = `${M.turn}-${M.step}`;
    if (on && wm.dataset.k !== wk) {
      wm.dataset.k = wk;
      wm.innerHTML = `<i></i><div><b></b><span></span></div>`;
      typeIn($('b', wm), M.mover === 'T' ? '도둑이 움직이고 있다' : '경찰이 출동 준비 중', { speed: 45 })
        .then(() => typeIn($('span', wm), M.step === 1 ? '상대가 먼저 둡니다 · 끝나면 몇 곳인지 공개돼요' : `상대 ${M.intel?.count ?? '?'}곳 확인됨 · 이번엔 상대가 후공`, { speed: 22 }));
    }
  }
  $('#readyline').innerHTML = v.members.length > 4
    ? `<span class="${v.members.every(m => M.ready[m.id]) ? 'ok' : ''}">준비 ${v.members.filter(m => M.ready[m.id]).length}/${v.members.length}</span>`
    : v.members.map(m => `<span class="${M.ready[m.id] ? 'ok' : ''}">${M.ready[m.id] ? '✓' : '…'}${esc(m.nick)}</span>`).join('');
  renderIntel();
}
function rankOf(id) { const sc = S.v.match.scores || {}; const arr = Object.entries(sc).sort((a, b) => b[1].score - a[1].score); return arr.findIndex(x => x[0] === id) + 1 || '-'; }
const myTeamSize = () => { const me = meM(); return me ? S.v.members.filter(m => m.team === me.team).length : 0; };
const nickOf = id => (S.v.members.find(m => m.id === id)?.nick || '');
function renderIntel() {
  const M = S.v.match, box = $('#intel'); if (!box) return;
  if (S.v.room.phase === 'reveal') { box.innerHTML = ''; return; }
  const last = M.history[M.history.length - 1]; if (!last) { box.innerHTML = `<div class="it">${M.side === 'T' ? '경찰 위치는 보이지 않아요. 비싼 곳일수록 지킬 확률이 높아요.' : '경보가 울린 곳을 보고 도둑의 다음 수를 읽으세요.'}</div>`; return; }
  box.innerHTML = `<div class="it">${last.turn}턴 결과</div>` + steps(last, M.side).map(s => `<div class="it ${s.cls}">${esc(s.short)}</div>`).join('');
}

// ───────────────────────── 공개 연출 ─────────────────────────
const ORD = ['첫', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
const nightName = n => `${ORD[n - 1] || n} 번째 밤`;
const nightClock = n => `${String((20 + n) % 24).padStart(2, '0')}:00`;
const wait = ms => new Promise(r => setTimeout(r, ms));

// rank: 낮을수록 먼저 (큰 사건은 마지막에)
function steps(rec, side) {
  const N = b => CAT[b].name; const out = [];
  if (side === 'T') for (const e of rec.events) {
    const k = e.kind, b = e.b;
    if (e.result === 'clear' && k === 'ace') out.push({ b, rank: 5, cls: 'g', kicker: '금고 개방', title: e.bonus ? '잠복 털기 ×1.5' : '털기 성공', text: `${N(b)}에서 ${fmt(e.gain)}억을 챙겼다${e.bonus ? ' (잠복 보너스 ×1.5)' : ''}. 뒤에서 경보가 울린다`, short: `${N(b)} +${fmt(e.gain)}억`, img: FIG.ace, side: 'l', sfx: [['coins', 0], ['alarm', 700]], fx: 'fx-steal', particles: 'coins' });
    if (e.result === 'clear' && k === 'shadow') out.push({ b, rank: 1, cls: 'v', kicker: '교란 작전', title: '가짜 경보', text: `쉐도우가 ${N(b)}에서 경찰을 끌어냈다`, short: `${N(b)} 쉐도우 가짜 경보`, img: FIG.shadow, side: 'r', sfx: [['fake', 0], ['shadow', 900]], fx: 'fx-alarm', particles: 'smoke' });
    if (e.result === 'caught') out.push({ b, rank: 9, cls: 'r', kicker: '매복', title: k === 'ace' ? '에이스 체포' : '쉐도우 제압', text: `${N(b)}에 스와트가 기다리고 있었다 · ${k === 'ace' ? '목숨 -1' : S.v.cfg?.shadowHit ? '도둑 목숨 -1' : '팀 목숨은 그대로'}`, short: `${N(b)} 스와트에 ${k === 'ace' ? '체포' : '제압'}`, img: k === 'ace' ? FIG.caught : FIG.swat, side: 'c', sfx: [['arrest', 0]], fx: 'fx-alarm', strobe: true, shake: true, big: true });
    if (e.result === 'locked') out.push({ b, rank: 6, cls: 'b', kicker: '보안 시스템', title: '락다운', text: k === 'ace' ? `${N(b)} 문이 잠겼다. 털지 못하고 얼굴이 노출됐다` : `쉐도우가 ${N(b)}에서 정체를 들켰다 (생존)`, short: `${N(b)} 락다운 · ${PIECE_NAME[k]} 노출`, img: FIG.hacker, side: 'r', sfx: [['lockdown', 0], ['dome', 300]], fx: 'fx-lock', shake: true });
    if (e.result === 'cctv') out.push({ b, rank: 4, cls: 'c', kicker: '● REC', title: 'CCTV 포착', text: k === 'ace' ? `털기는 성공(+${fmt(e.gain)}억). 하지만 얼굴이 찍혔다` : `쉐도우가 ${N(b)} 카메라에 찍혔다`, short: `${N(b)} CCTV · ${PIECE_NAME[k]} 노출${k === 'ace' ? ` +${fmt(e.gain)}억` : ''}`, img: k === 'ace' ? FIG.ace : FIG.shadow, side: 'l', sfx: k === 'ace' ? [['glitch', 0], ['coins', 500], ['alarm', 1100]] : [['glitch', 0]], fx: 'fx-cctv', rec: true, particles: k === 'ace' ? 'coins' : null });
  }
  else for (const e of rec.events) {
    const b = e.b;
    if (e.result === 'alarm') out.push({ b, rank: 2, cls: 'r', kicker: '긴급 신고', title: '경보 발생', text: `${N(b)}. 진짜 에이스일까, 쉐도우일까?`, short: `${N(b)} 경보`, bimg: CAT[b].img, side: 'c', sfx: [['alarm', 0]], fx: 'fx-alarm' });
    if (e.result === 'arrest_ace') out.push({ b, rank: 9, cls: 'b', kicker: '현장 검거', title: '에이스 체포', text: `${N(b)}에서 진짜를 잡았다 · 도둑 목숨 -1`, short: `${N(b)} 에이스 체포`, img: FIG.caught, side: 'c', sfx: [['arrest', 0]], fx: 'fx-alarm', strobe: true, shake: true, big: true });
    if (e.result === 'arrest_shadow') out.push({ b, rank: 8, cls: 'v', kicker: '현장 검거', title: '쉐도우 제압', text: `${N(b)}의 쉐도우를 잡았다 · ${S.v.cfg?.shadowHit ? '도둑 목숨 -1' : '가짜라 도둑 목숨은 그대로'}`, short: `${N(b)} 쉐도우 제압`, img: FIG.shadow, side: 'c', sfx: [['arrest', 0], ['shadow', 1000]], fx: 'fx-alarm', strobe: true, shake: true, particles: 'smoke' });
    if (e.result === 'lock_ace') out.push({ b, rank: 7, cls: 'c', kicker: '해커 작전', title: '락다운 성공', text: `${N(b)}에서 에이스를 막았다. 한 푼도 못 가져갔다`, short: `${N(b)} 에이스 차단`, img: FIG.hacker, side: 'r', sfx: [['lockdown', 0], ['dome', 300]], fx: 'fx-lock', shake: true });
    if (e.result === 'lock_shadow') out.push({ b, rank: 3, cls: 'v', kicker: '해커 작전', title: '락다운', text: `${N(b)}에 온 건 쉐도우였다`, short: `${N(b)} 쉐도우 확인`, img: FIG.shadow, side: 'r', sfx: [['lockdown', 0], ['shadow', 800]], fx: 'fx-lock', particles: 'smoke' });
    if (e.result === 'cctv_ace') out.push({ b, rank: 5, cls: 'r', kicker: '● REC', title: 'CCTV: 에이스', text: `${N(b)}가 털렸다. 진짜 얼굴이 찍혔다`, short: `${N(b)} CCTV 에이스 · 털림`, img: FIG.ace, side: 'l', sfx: [['glitch', 0], ['alarm', 800]], fx: 'fx-cctv', rec: true });
    if (e.result === 'cctv_shadow') out.push({ b, rank: 2, cls: 'v', kicker: '● REC', title: 'CCTV: 쉐도우', text: `${N(b)} 경보는 가짜였다`, short: `${N(b)} CCTV 쉐도우`, img: FIG.shadow, side: 'l', sfx: [['glitch', 0]], fx: 'fx-cctv', rec: true });
  }
  const sorted = out.sort((a, b) => a.rank - b.rank);
  if (!S.v.match.solo) return sorted;
  // 개인전: 누구 말인지 표시 + 큰 사건 위주로 최대 4개만 연출
  const evOf = s => rec.events.find(e => e.b === s.b);
  for (const s of sorted) { const e = evOf(s); if (e?.owner) { s.kicker = `${nickOf(e.owner)}${e.owner === S.v.me ? ' (나)' : ''} · ${s.kicker}`; s.mine = e.owner === S.v.me; } }
  let pick = sorted.filter(s => s.mine || s.rank >= 6);
  if (!pick.length) pick = sorted.slice(-2);
  return pick.slice(-4);
}
function clearMapFx() { $$('.bld').forEach(el => el.classList.remove('fx-alarm', 'fx-lock', 'fx-cctv', 'fx-steal', 'fx-focus', 'fx-dim')); }
function cinema(on) { document.body.classList.toggle('cinema', on); A.duck(on); }

// 카메라: 건물로 날아가기 / 원위치
function camTo(bid, z = 2.6, dur) {
  const wrap = $('#mapwrap'), lab = bid && $(`.lab[data-id="${bid}"]`), world = $('#world'); if (!wrap || !world) return;
  world.classList.add('cam'); world.style.transitionDuration = dur ? dur + 's' : '';
  if (!lab) S.pan = { x: 0, y: 0, z: 1 };
  else {
    const x = parseFloat(lab.style.left), y = parseFloat(lab.style.top) - (parseFloat(lab.style.getPropertyValue('--lbh')) || 40) * 0.4;
    S.pan = { x: wrap.clientWidth / 2 - x * z, y: wrap.clientHeight * 0.5 - y * z, z };
  }
  applyPan();
  clearTimeout(camTo.h); camTo.h = setTimeout(() => { world.classList.remove('cam'); world.style.transitionDuration = ''; }, (dur || 1.2) * 1000 + 100);
}
function shake(strong) { const g = $('.game'); if (!g) return; g.classList.remove('shake', 'shake2'); void g.offsetWidth; g.classList.add(strong ? 'shake2' : 'shake'); }
function strobe(ms = 2400) { const st = document.createElement('div'); st.className = 'strobe'; document.body.appendChild(st); setTimeout(() => st.remove(), ms); }
function particles(type, bid) {
  const lab = bid && $(`.lab[data-id="${bid}"]`);
  const r = lab ? lab.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight * 0.4 }; const box = document.createElement('div'); box.className = 'particles'; document.body.appendChild(box);
  const n = type === 'coins' ? 34 : 18;
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'); p.className = type;
    const ang = Math.random() * Math.PI * 2, dist = 60 + Math.random() * 160;
    p.style.left = r.left + 'px'; p.style.top = (r.top - 30) + 'px';
    p.style.setProperty('--dx', Math.cos(ang) * dist + 'px'); p.style.setProperty('--dy', (type === 'coins' ? -Math.abs(Math.sin(ang)) * dist - 40 : Math.sin(ang) * dist * 0.6 - 60) + 'px');
    p.style.animationDelay = (Math.random() * 0.25) + 's'; p.style.setProperty('--s', (0.6 + Math.random() * 0.9).toFixed(2));
    box.appendChild(p);
  }
  setTimeout(() => box.remove(), 2600);
}

// 오버레이 카드
function stage(html, cls = '') { const fx = $('#fx'); fx.className = cls; fx.innerHTML = html; return fx; }
function locTag(bid) {
  const c = CAT[bid];
  return `<div class="loctag"><span class="pin"></span><div><small>${esc(S.v.match.side === 'T' ? '목표 건물' : '신고 지점')}</small><b>${esc(c.name)}</b></div><em>${baseValue(bid)}억</em></div>`;
}
function resultCard(s) {
  const img = s.img ? `<img class="fig ${s.side}" src="${s.img}" alt="">` : s.bimg ? `<img class="fig c bimg" src="img/${s.bimg}.webp" alt="">` : '';
  return `<div class="rcard ${s.cls} ${s.side} ${s.big ? 'big' : ''}">${img}<div class="rtext"><span class="kicker">${esc(s.kicker || '')}</span><h2 data-t="${esc(s.title)}">${esc(s.title)}</h2><p>${esc(s.text)}</p></div>${s.rec ? `<div class="recov"><span>● REC</span><span>CAM-${String(Math.floor(Math.random() * 90 + 10))}</span><span>${nightClock(S.v.match.turn)}:${String(Math.floor(Math.random() * 59)).padStart(2, '0')}</span></div>` : ''}</div>`;
}

async function playReveal() {
  const M = S.v.match, rec = M.history[M.history.length - 1]; if (!rec) return;
  const token = S.phaseKey; const alive = () => S.phaseKey === token && S.screen === 'room';
  const list = steps(rec, M.side);
  $$('.banner').forEach(b => b.remove());
  clearMapFx(); cinema(true); A.setIntensity(1);
  // 1) 오프닝: 정적 → 타이틀 슬램
  stage(`<div class="open-title"><small>${nightClock(M.turn)} · ${nightName(M.turn)}</small><h1>작전 공개</h1><span class="bar"></span></div>`, 'dark');
  A.play('suspense'); A.play('riser', { len: 1.5 });
  await wait(1600); if (!alive()) return;
  A.play('hit'); shake();
  await wait(PACE.revealIntro - 1600 - 300); if (!alive()) return;
  stage('');
  await wait(300); if (!alive()) return;
  // 2) 사건마다: 이동 → 긴장 → 결과
  for (const s of list) {
    clearMapFx(); camTo(s.b, 2.8); A.play('whoosh');
    $$('.bld').forEach(el => el.classList.toggle('fx-dim', el.dataset.id !== s.b));
    stage(locTag(s.b), 'loc');
    await wait(1200); if (!alive()) return;
    $(`.bld[data-id="${s.b}"]`)?.classList.add('fx-focus');
    runIn(s.b, actorsFor(rec, M.side, s.b), s.title, s.cls);
    setTimeout(() => alive() && camTo(s.b, 3.3, 1.7), 50);
    stage(locTag(s.b) + '<div class="suspense"><i></i><i></i><i></i></div>', 'loc tense');
    A.play('heartbeat'); setTimeout(() => alive() && A.play('heartbeat'), 700); A.play('riser', { len: 1.5 });
    await wait(1600); if (!alive()) return;
    $(`.bld[data-id="${s.b}"]`)?.classList.add(s.fx);
    stage(resultCard(s), 'hit ' + s.cls); A.play('hit', { vol: s.big ? 0.85 : 0.65 });
    s.sfx.forEach(([n, d]) => setTimeout(() => alive() && A.play(n), d));
    if (s.strobe) strobe();
    if (s.shake) shake(s.big);
    if (s.particles) particles(s.particles, s.b);
    await wait(PACE.perEvent - 1200 - 1600 - 450); if (!alive()) return;
    $('#fx .rcard')?.classList.add('out');
    await wait(450); if (!alive()) return;
  }
  // 3) 정리 화면
  clearMapFx(); camTo(null); stage('');
  await wait(600); if (!alive()) return;
  const lost = rec.caught, gain = rec.gain;
  const RW = { g: 'gold', r: 'red', b: 'blue', c: 'cyan', v: 'vio' };
  const rows = list.map(x => `<div class="rw ${RW[x.cls] || ''}"><b>${esc(x.title)}</b><span>${esc(CAT[x.b].name)}${x.short.includes('+') ? ' · ' + esc(x.short.slice(x.short.indexOf('+'))) : ''}</span></div>`).join('');
  const hearts = Array.from({ length: M.maxLives }, (_, i) => i < M.lives ? '♥' : '♡').join(' ');
  const nextT = M.turn + 1;
  const nx = M.lives <= 0 ? '도둑 전원 체포' : M.turn >= M.turns ? (M.half === 1 ? '▶ 전반 종료 · 공수교대' : '▶ 작전 종료 · 최종 집계') : `▶ TURN ${nextT} · ${nextT % 2 ? '도둑' : '경찰'} 선공`;
  const myGain = (rec.events || []).filter(e => e.owner === S.v.me).reduce((a, e) => a + (e.gain || 0), 0);
  const board = M.solo ? Object.entries(M.scores || {}).sort((a, b) => b[1].score - a[1].score).slice(0, 8).map(([id, x], i) => `<div class="rk ${id === S.v.me ? 'me' : ''}"><span>${i + 1}</span><b>${esc(nickOf(id))}</b><em>${fmt(x.score)}</em></div>`).join('') : '';
  const cells = M.solo
    ? `<div>이번 턴 내 수익<b class="g">+${fmt(myGain)}</b></div><div>내 점수<b>${fmt(M.me?.score || 0)}</b></div><div>${M.side === 'T' ? '내 목숨' : '도둑 전체 목숨'}<b>${M.side === 'T' ? Array.from({ length: M.maxLives }, (_, i) => i < M.lives ? '♥' : '♡').join(' ') : M.lives}</b></div><div>내 순위<b>${rankOf(S.v.me)} / ${S.v.members.length}</b></div>`
    : M.side === 'T'
    ? `<div>이번 턴<b class="g">+${fmt(gain || 0)}억</b></div><div>누적 탈취<b>${fmt(M.loot)}억</b></div><div>도둑 목숨<b class="${lost ? 'r' : ''}">${hearts}</b></div><div>쉐도우 사용 횟수<b>${M.shadowsLeft}회 남음</b></div>`
    : `<div>체포·제압<b class="${lost ? 'g' : ''}">${lost}</b></div><div>경보<b class="r">${rec.events.filter(e => /alarm|cctv/.test(e.result)).length}</b></div><div>도둑 목숨<b>${hearts}</b></div><div>추가 해커 사용권<b>${M.extraLeft}회 남음</b></div>`;
  crt(`<div class="hd"><span>REPORT // TURN ${M.turn}/${M.turns}</span><span class="rec">● REC</span></div>
    <div class="big">작전 결과 보고</div>
    <div class="sub">도둑 ${rec.counts?.T ?? '?'}곳 · 경찰 ${rec.counts?.P ?? '?'}곳 · ${rec.first === 'T' ? '도둑' : '경찰'} 선공</div>
    ${rec.counts?.byT ? `<div class="byp small">${[['T', '도둑'], ['P', '경찰']].map(([k, l]) => Object.entries(rec.counts['by' + k]).map(([id, n]) => `<div class="bp ${id === S.v.me ? 'me' : ''} ${k === 'P' ? 'red' : ''}"><b>${l} · ${esc(nickOf(id))}</b><span>${n ? '▮'.repeat(n) : '—'}</span><em>${n}곳</em></div>`).join('')).join('')}</div>` : ''}
    <div class="rows">${rows || '<div class="rw dim"><b>—</b><span>잡힌 신호 없음</span></div>'}</div>
    <div class="sm">${cells}</div>
    ${board ? `<div class="board">${board}</div>` : ''}
    <div class="nx">${nx}</div>`, 'report');
  A.play('report');
  if (M.lives <= 0) { await wait(2400); if (!alive()) return; crtOff(); stage(`<div class="open-title red"><small>도둑 목숨 0</small><h1>전원 체포</h1><span class="bar"></span></div>`, 'dark'); A.play('hit'); A.play('siren', { len: 3.6 }); strobe(3000); shake(true); }
  await wait(PACE.revealOutro - 900); if (!alive()) return;
  crtOff(); stage(''); cinema(false);
}

// ───────────────────────── 감시 모니터 (CRT) ─────────────────────────
function crt(html, cls = '') {
  $$('.crtwrap').forEach(x => x.remove());
  const w = document.createElement('div'); w.className = 'crtwrap ' + cls;
  w.innerHTML = `<div class="crt"><div class="scr">${html}</div><span class="brand">CA$H✕CATCH SURVEILLANCE</span><span class="led"></span></div>`;
  document.body.appendChild(w); return w;
}
function crtOff() { $$('.crtwrap').forEach(w => { w.classList.add('out'); setTimeout(() => w.remove(), 350); }); }
async function showIntel() {
  const M = S.v.match, I = M.intel; if (!I) return;
  const token = S.phaseKey; const alive = () => S.phaseKey === token;
  const red = I.side === 'P', mine = I.side === M.side;
  const aces = S.v.cfg.aces || 1;
  const shUsed = I.side === 'T' ? Math.max(0, I.count - aces) : 0;
  const left = I.side === 'T' ? M.shadowsLeft : M.extraLeft; // 이번 턴 사용분은 공개 뒤에 차감
  const total = I.side === 'T' ? M.maxShadows : M.maxExtra;
  const sub = M.solo ? (I.side === 'T' ? '도둑 4명의 신호 — 에이스인지 쉐도우인지는 모름' : '경찰 출동 신호 — 스와트·해커 구분 불가') : true ? (I.side === 'T' ? '에이스일까, 쉐도우일까? 개수만 잡혔다' : '스와트일까, 해커일까? 개수만 잡혔다') : I.side === 'T'
    ? (shUsed ? `쉐도우 ${shUsed} 사용 — 어느 쪽이 진짜 에이스?` : '쉐도우 없음 — 에이스 단독 잠입')
    : (I.extra ? '추가 해커 사용! — 스와트·해커 구분 불가' : '추가 해커 없음 — 스와트·해커 구분 불가');
  const bar = Array.from({ length: total }, (_, i) => `<s class="${i < left ? 'f' : ''}"></s>`).join('');
  const w = crt(`
    <div class="hd"><span>INTEL // TURN ${M.turn}/${M.turns}</span><span class="rec">● REC</span></div>
    <div class="big">${I.side === 'T' ? '도둑 잠입 신호 감지' : '경찰 출동 신호 감지'}</div>
    <div class="sub">${sub}</div>
    <div class="radar ${red ? 'red' : ''}"></div>
    <div class="cnt ${red ? 'red' : ''}"><span id="crtCnt">0</span><small>곳</small></div>
    ${I.by ? `<div class="byp">${Object.entries(I.by).map(([id, n]) => `<div class="bp ${id === S.v.me ? 'me' : ''} ${red ? 'red' : ''}"><b>${esc(nickOf(id))}${id === S.v.me ? ' (나)' : ''}</b><span>${n ? '▮'.repeat(n) : '—'}</span><em>${n}곳</em></div>`).join('')}</div>` : ''}
    <div class="bls" ${I.by ? 'hidden' : ''}>${Array.from({ length: I.count }, (_, i) => `<div class="bl ${red ? 'red' : ''}" style="animation-delay:${0.9 + i * 0.35}s"><span>?</span><i>${I.side === 'T' ? '신호' : '유닛'} ${i + 1}</i></div>`).join('')}</div>
    <div class="loc">LOCATION ▒▒▒▒▒▒ 암호화됨</div>
    <div class="ft"><span>${I.side === 'T' ? 'SUSPECTS' : 'UNITS'}: ${I.count}</span><span>${M.solo ? '개인전' : `${I.side === 'T' ? `쉐도우 ${left}회 남음` : `추가 해커 사용권 ${left}회 남음`}`}</span></div>
    <div class="nx">${M.side === 'S' ? '▶ 다른 팀이 이 정보만 보고 배치합니다' : mine ? '▶ 상대가 이 정보만 보고 배치합니다' : '▶ 이제 우리 차례 · 추리해서 배치하세요'}</div>`, 'cintel');
  cinema(true); A.play('glitch'); A.play('suspense'); setTimeout(() => alive() && A.play('scan'), 900);
  const el = $('#crtCnt', w);
  for (let i = 0; i < 6; i++) { await wait(110); if (!alive()) return; el.textContent = Math.floor(Math.random() * 9); A.play('data'); }
  el.textContent = I.count; A.play('hit'); w.querySelector('.cnt').classList.add('hit');
  for (let i = 0; i < I.count; i++) { await wait(350); if (!alive()) return; A.play('place'); }
  await wait(Math.max(400, PACE.intel - 1400 - I.count * 350 - 500)); if (!alive()) return;
  crtOff(); cinema(false);
}

function nightfall() {
  const M = S.v.match;
  const b = banner(`<div class="night"><span class="moon"></span><small>${nightClock(M.turn)}</small><h1></h1><p></p></div>`, 'nightfall');
  const line = M.side === 'T' ? '어디를 털까. 경찰은 어디서 기다릴까.' : '도둑은 어디로 갈까. 경보는 진짜일까.';
  typeIn($('h1', b), nightName(M.turn), { speed: 70 }).then(() => typeIn($('p', b), line, { speed: 30 }));
  setTimeout(() => A.play('heartbeat'), 600);
  setTimeout(() => { b.classList.add('out'); setTimeout(() => b.remove(), 500); }, PACE.nightfall - 400);
}
function showLocking() {
  if ($('.banner.locking')) return;
  cinema(true);
  const b = banner(`<div class="lockseq"><div class="dial"><i></i></div><h1>작전 잠금</h1><p>모든 배치가 봉인됐습니다</p></div>`, 'locking');
  A.play('vault'); setTimeout(() => A.play('riser', { len: 1.6 }), 700);
  setTimeout(() => { b.classList.add('out'); setTimeout(() => b.remove(), 400); }, PACE.lock - 300);
}

function banner(html, cls = '') {
  $$('.banner').forEach(b => b.remove());
  const b = document.createElement('div'); b.className = 'banner ' + cls; b.innerHTML = `<div class="inner">${html}</div>`; document.body.appendChild(b); return b;
}
async function showIntro() {
  const M = S.v.match, side = M.side; stage(''); cinema(true);
  const token = S.phaseKey; const alive = () => S.phaseKey === token;
  const kinds = S.v.room.mode === 'team' && myTeamSize() > 1 ? '' : [...new Set(myPieces().map(p => PIECE_NAME[p.kind]))].join(', ');
  const goal = side === 'T' ? `${M.turns}번의 밤 동안 최대한 많이 털어라. 목숨은 ${M.maxLives}개, 쉐도우는 ${M.maxShadows}회.` : `${M.turns}번의 밤 동안 도둑을 잡거나 막아라. 경보는 진짜일 수도, 가짜일 수도 있다.`;
  const b = banner(`<div class="half typing">${M.round ? `ROUND ${M.round}/${S.v.series?.total || ''} · ` : ''}${M.half === 1 ? 'FIRST HALF · 전반전' : 'SECOND HALF · 후반전'}</div>
    <div class="figs stage1">${side === 'T' ? `<img src="${FIG.ace}" alt=""><img src="${FIG.shadow}" alt="">` : `<img src="${FIG.swat}" alt=""><img src="${FIG.hacker}" alt="">`}</div>
    <h1 class="${side}" data-t=""></h1>
    <p class="typed"></p>`, 'intro ' + side);
  A.play('siren', { len: 3.4, far: true }); A.play('suspense');
  await wait(1300); if (!alive()) return;
  await typeIn($('h1', b), side === 'T' ? '당신은 도둑팀' : side === 'S' ? '관전 모드' : '당신은 경찰팀', { speed: 90, attr: 'data-t' }); if (!alive()) return;
  await wait(250); if (!alive()) return;
  if (side === 'S') { await typeIn($('p', b), '작전(배치) 장면은 볼 수 없어요. 감시 모니터 개수와 공개된 결과만 보여요.', { speed: 32 }); await wait(Math.max(600, PACE.intro - 4000)); if (alive()) { stage(''); $$('.banner').forEach(x => x.remove()); cinema(false); } return; }
  const lead = M.solo ? (side === 'T' ? '개인전. 내 에이스·쉐도우만 움직인다. 옆의 도둑도 점수 경쟁자. ' : '개인전. 내 스와트·해커만 움직인다. 잡을수록 내 점수. ') : kinds ? `${kinds} 담당. ` : '팀원끼리 한 턴씩 돌아가며 지휘. ';
  await typeIn($('p', b), lead + goal, { speed: 32 }); if (!alive()) return;
  await wait(Math.max(600, PACE.intro - 1300 - 250 - 3200));
  b.classList.add('out'); setTimeout(() => b.remove(), 500); cinema(false);
}
async function countUp(el, to, ms = 1600) {
  const t0 = performance.now();
  return new Promise(res => { const f = () => { const k = Math.min(1, (performance.now() - t0) / ms); el.textContent = fmt(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); else res(); }; f(); });
}
async function showHalftime() {
  const M = S.v.match, r = M.results[0]; stage(''); cinema(true);
  const token = S.phaseKey; const alive = () => S.phaseKey === token;
  const thief = r.thieves, me = meM();
  const b = banner(`<div class="half">전반 종료</div>
    <p class="stage1">전반 도둑 ${TEAM_NAME[thief]}${me?.team === thief ? ' (우리 팀)' : ''}</p>
    <div class="bigmoney stage1"><span id="htMoney">0</span>억</div>
    <p class="stage2">${r.eliminated ? `${r.survived}턴 버티고 전원 체포` : '8번의 밤을 끝까지 살아남았다'}</p>
    <div class="swap-wrap stage3"><div class="swap-logo"><span class="cash">CA$H</span><span class="catch">CATCH</span></div></div>
    <p class="stage3">공수교대. ${TEAM_NAME[thief]}는 이제 경찰이 되어 이 금액을 지켜야 한다</p>`, 'halftime');
  A.play('hit'); A.play('riser', { len: 1.6 });
  await wait(600); if (!alive()) return;
  A.play('coins'); await countUp($('#htMoney'), r.loot, 1800); A.play('hit', { vol: 0.7 }); shake();
  await wait(2200); if (!alive()) return;
  A.play('swap');
  await wait(PACE.halftime - 600 - 1800 - 2200 - 700);
  b.classList.add('out'); setTimeout(() => b.remove(), 500); cinema(false);
}
// ── 라운드 결과 / 시리즈 최종 결과 ──
async function showSeries(final) {
  const v = S.v, M = v.match, Sr = v.series, me = meM(), host = v.room.hostId === v.me, kind = Sr.kind;
  const token = S.phaseKey; const alive = () => S.phaseKey === token;
  stage(''); cinema(true); $$('.banner').forEach(b => b.remove());
  const last = Sr.rounds[Sr.rounds.length - 1] || {};
  const nick = id => esc(nickOf(id)) + (id === v.me ? ' (나)' : '');
  let body = '', title = '';
  if (kind === 'team') {
    const w = final ? Sr.winner : last.winner;
    title = final ? (!w ? '무승부' : me?.team ? (w === me.team ? '시리즈 승리' : '시리즈 패배') : `${TEAM_NAME[w]} 우승`) : (!w ? `R${last.round} 무승부` : `R${last.round} · ${TEAM_NAME[w]} 승리`);
    body = `<div class="vs"><div class="t ${Sr.wins.A > Sr.wins.B ? 'win' : ''}">${TEAM_NAME.A}${me?.team === 'A' ? ' (우리)' : ''}<b>${Sr.wins.A}승</b>${fmt(Sr.loot.A)}억</div><div class="x">✕</div><div class="t ${Sr.wins.B > Sr.wins.A ? 'win' : ''}">${TEAM_NAME.B}${me?.team === 'B' ? ' (우리)' : ''}<b>${Sr.wins.B}승</b>${fmt(Sr.loot.B)}억</div></div>
      <div class="tl">${Array.from({ length: Sr.total }, (_, i) => { const r = Sr.rounds[i]; return !r ? '<span class="n">·</span>' : `<span class="${r.winner === 'A' ? 'g' : r.winner === 'B' ? 'r' : ''}">${r.winner || '무'}</span>`; }).join('')}</div>
      <p class="sub" style="margin-top:8px">먼저 ${Math.floor(Sr.total / 2) + 1}승 하면 우승 · 동률이면 누적 털이 금액</p>`;
  } else {
    const pts = Object.entries(Sr.points).sort((x, y) => y[1] - x[1]);
    const gained = Object.fromEntries((last.ranking || []).map((r, i) => [r.id, ROUND_POINTS[i] ?? 1]));
    const outNow = new Set(last.out || []);
    const outAll = new Map((Sr.out || []).map(o => [o.id, o.round]));
    if (final) title = kind === 'tour' ? `🏆 ${nickOf(Sr.winner)} 우승` : `🏆 ${nickOf(Sr.winner)} 우승`;
    else title = `R${last.round} 결과`;
    const rows = (kind === 'tour' && !final)
      ? (last.ranking || []).map((r, i) => `<div class="rk ${r.id === v.me ? 'me' : ''} ${outNow.has(r.id) ? 'out' : ''}" style="animation-delay:${0.15 + i * 0.1}s"><span>${i + 1}</span><b>${nick(r.id)}</b><em>${outNow.has(r.id) ? '탈락' : '생존'} · ${fmt(r.score)}</em></div>`).join('')
      : pts.map(([id, p], i) => `<div class="rk ${id === v.me ? 'me' : ''} ${outAll.has(id) ? 'out' : ''}" style="animation-delay:${0.15 + i * 0.1}s"><span>${i === 0 && final ? '👑' : i + 1}</span><b>${nick(id)}</b><em>${p}점${gained[id] && !final ? ` (+${gained[id]})` : ''}${outAll.has(id) ? ` · R${outAll.get(id)} 탈락` : ''}</em></div>`).join('');
    body = `<div class="board ${final ? 'final' : ''}">${rows}</div>
      <p class="sub" style="margin-top:8px">${kind === 'tour' ? `라운드마다 하위권 탈락 · 남은 인원 ${Sr.alive.length}명` : '라운드 순위 점수: 1등 10 · 2등 7 · 3등 5 · 4등 4 …'}</p>`;
  }
  const w = crt(`<div class="hd"><span>${final ? 'SERIES COMPLETE' : `ROUND ${last.round}/${Sr.total}`}</span><span class="rec">● REC</span></div>
    <div class="big final ${final && ((kind === 'team' && Sr.winner === me?.team) || Sr.winner === v.me) ? 'win' : ''}">${esc(title)}</div>
    ${body}
    ${final ? `<div class="btns">${host ? '<button id="againBtn" class="gold">한 판 더</button>' : '<button disabled>방장 대기</button>'}<button id="outBtn">로비로</button></div>`
      : `<div class="nx" id="nextIn">▶ 다음 라운드 준비 중…</div>`}`, final ? 'ending' : 'report');
  if (final) {
    $('#againBtn', w) && ($('#againBtn', w).onclick = () => { A.play('confirm'); S.net.send({ t: 'again' }); crtOff(); cinema(false); });
    $('#outBtn', w).onclick = () => { w.remove(); cinema(false); leaveRoom(); };
  }
  A.play('report'); await wait(700); if (!alive()) return;
  $('.big.final', w)?.classList.add('show'); A.play('hit');
  if (final) { const won = (kind === 'team' && Sr.winner === me?.team) || Sr.winner === v.me; A.play(won ? 'win' : 'lose'); if (won) particles('coins', null); return; }
  const tick = () => { if (!alive() || !$('#nextIn')) return; const s = Math.max(0, Math.ceil(((M.phaseEnd || 0) - now()) / 1000)); $('#nextIn').textContent = `▶ R${last.round + 1} 시작까지 ${s}초`; if (s > 0) setTimeout(tick, 400); };
  tick();
}
async function showEnd() {
  const M = S.v.match, me = meM(), host = S.v.room.hostId === S.v.me; stage(''); cinema(true);
  $$('.banner').forEach(b => b.remove());
  if (M.solo && M.ranking) {
    const myRank = M.ranking.findIndex(r => r.id === S.v.me) + 1;
    const w = crt(`<div class="hd"><span>MISSION COMPLETE // 개인전</span><span class="rec">● REC</span></div>
      <div class="big final ${myRank === 1 ? 'win' : myRank > 4 ? 'lose' : ''}">${myRank ? myRank + '위' : '종료'}</div>
      <div class="sub">도둑일 때 턴 금액 + 경찰일 때 체포·락다운 점수</div>
      <div class="board final">${M.ranking.map((r, i) => `<div class="rk ${r.id === S.v.me ? 'me' : ''}" style="animation-delay:${0.2 + i * 0.12}s"><span>${i === 0 ? '👑' : i + 1}</span><b>${esc(nickOf(r.id))}</b><em>${fmt(r.score)}</em></div>`).join('')}</div>
      <div class="btns">${host ? '<button id="againBtn" class="gold">한 판 더</button>' : '<button disabled>방장 대기</button>'}<button id="outBtn">로비로</button></div>`, 'ending');
    $('#againBtn', w) && ($('#againBtn', w).onclick = () => { A.play('confirm'); S.net.send({ t: 'again' }); crtOff(); cinema(false); });
    $('#outBtn', w).onclick = () => { w.remove(); cinema(false); leaveRoom(); };
    A.play('suspense'); await wait(1300); $('.big.final', w)?.classList.add('show'); A.play('hit'); shake(true);
    A.play(myRank === 1 ? 'win' : myRank <= 4 ? 'boom' : 'lose'); if (myRank === 1) particles('coins', null);
    return;
  }
  const res = M.results; const win = M.winner;
  const title = !win ? '무승부' : !me ? `${TEAM_NAME[win]} 승리` : win === me?.team ? '승리' : '패배';
  const tname = t => TEAM_NAME[t] + (me?.team === t ? ' (우리)' : '');
  const box = r => `<div class="t ${win === r.thieves ? 'win' : ''}">${esc(tname(r.thieves))}<b><span data-to="${r.loot}">0</span>억</b>${win === r.thieves ? 'WINNER' : r.eliminated ? `${r.survived}턴 후 전원 체포` : '8턴 생존'}</div>`;
  const tl = r => `<div class="tlh">${esc(tname(r.thieves))} · ${r.half === 1 ? '전반' : '후반'} 도둑</div><div class="tl">${Array.from({ length: M.turns }, (_, i) => { const x = r.log?.[i]; if (!x) return '<span class="n">·</span>'; if (x.caught) return '<span class="r">체포</span>'; if (x.gain) return `<span class="g">+${fmt(x.gain)}</span>`; if (x.locked) return '<span>락다운</span>'; return '<span>0</span>'; }).join('')}</div>`;
  const mineR = res.find(r => r.thieves === me?.team) || res[0];
  const st = mineR?.stats || {};
  const w = crt(`<div class="hd"><span>MISSION COMPLETE // ${M.turns} NIGHTS</span><span class="rec">● REC</span></div>
    <div class="big final ${title === '승리' ? 'win' : title === '패배' ? 'lose' : ''}">${title}</div>
    <div class="sub">공수교대 후 두 팀의 탈취 금액 비교</div>
    <div class="vs">${res[0] ? box(res[0]) : ''}<div class="x">✕</div>${res[1] ? box(res[1]) : ''}</div>
    ${res.map(tl).join('')}
    <div class="sm"><div>우리 팀 체포당함<b>${st.caught ?? 0}회</b></div><div>쉐도우 사용<b>${st.shadows ?? 0}회</b></div><div>최고 털이<b>${st.best ? esc(CAT[st.best.b].name) + ' ' + fmt(st.best.gain) + '억' : '없음'}</b></div><div>상대 추가 해커<b>${st.extras ?? 0}회</b></div></div>
    <div class="btns">${host ? '<button id="againBtn" class="gold">한 판 더</button>' : '<button disabled>방장 대기</button>'}<button id="outBtn">로비로</button></div>`, 'ending');
  $('#againBtn', w) && ($('#againBtn', w).onclick = () => { A.play('confirm'); S.net.send({ t: 'again' }); crtOff(); cinema(false); });
  $('#outBtn', w).onclick = () => { w.remove(); cinema(false); leaveRoom(); };
  A.play('suspense');
  for (const sp of $$('[data-to]', w)) { await wait(500); A.play('coins'); await countUp(sp, +sp.dataset.to, 1300); A.play('boom'); }
  A.play('riser', { len: 1.6 }); await wait(1600);
  $('.big.final', w)?.classList.add('show'); shake(true);
  A.play('hit'); A.play(!win ? 'boom' : win === me?.team ? 'win' : 'lose');
  if (win === me?.team) particles('coins', null);
}

// ───────────────────────── 타이머 루프 ─────────────────────────
setInterval(() => {
  if (S.screen !== 'room' || !S.v?.match?.phaseEnd) return;
  const M = S.v.match, ph = S.v.room.phase;
  const tnum = $('#tnum'), tfg = $('#tfg'), tw = $('#timer'); if (!tnum) return;
  const rem = Math.max(0, M.phaseEnd - now());
  const total = (S.v.cfg?.time || 30) * 1000;
  if (ph === 'plan' && M.mover !== M.side) { const k = Math.floor(rem / 3000); if (k !== S.scanK) { S.scanK = k; A.play('scan'); } }
  if (ph === 'plan') {
    const r2 = Math.min(rem, total);
    const sec = Math.ceil(r2 / 1000); tnum.textContent = sec;
    tfg.style.strokeDashoffset = 157.1 * (1 - r2 / total);
    tw.classList.toggle('urgent', sec <= 5);
    if (sec !== S.lastTick && sec <= 10 && sec > 0) { S.lastTick = sec; A.play('tick', { urgent: sec <= 5 }); if (sec <= 5) A.play('heartbeat'); A.setIntensity(1); }
  } else { tnum.textContent = ph === 'reveal' ? '!' : ph === 'locking' ? '🔒' : ph === 'intel' ? '?' : '·'; tfg.style.strokeDashoffset = 0; tw.classList.remove('urgent'); }
}, 200);

// ───────────────────────── 마이크 ─────────────────────────
function setMicUi(on) { const b = $('#micBtn'); b.classList.toggle('on', on); b.setAttribute('aria-label', on ? '마이크 끄기' : '마이크 켜기'); }
async function toggleMic() {
  A.init();
  if (!S.voice || !S.voice.supported) { toast('음성 대화는 온라인 서버에 접속했을 때 쓸 수 있어요'); A.play('deny'); return; }
  try { const on = await S.voice.toggle(); A.init(); setMicUi(on); A.play(on ? 'select' : 'remove'); toast(on ? '마이크 켜짐 · 같은 팀에게만 들려요' : '마이크 꺼짐'); }
  catch { toast('마이크 권한을 허용해 주세요'); A.play('deny'); }
}

// ───────────────────────── 시작 ─────────────────────────
A.setMusicFile('music/cold_case_protocol.mp3', ['music/glass_circuit_atlas.mp3', 'music/mirror_key.mp3', 'music/glass_tactics.mp3']);
document.addEventListener('pointerdown', () => A.init());
bindSettings();
if (!watchOnly) renderTitle();
S.net.detect().then(online => {
  setConn();
  if (!watchOnly) return;
  if (online && watchRoom) joinRoom(watchRoom, true);
  else renderLobby();
});
setConn();
