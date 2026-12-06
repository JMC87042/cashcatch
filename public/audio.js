// 효과음: Wyzowl SFX Kit (CC0, npm @fastmotion/sfx) → public/sfx/*.mp3, 사이렌은 자체 합성
const SFX_VOL = { click: .5, hover: .25, select: .5, place: .6, remove: .5, deny: .6, confirm: .65, tick: .45, typebeep: .3, type: .5,
  vault: .8, lockdown: .8, cctv: .7, glitch: .6, data: .5, scan: .6, granted: .6, whoosh: .6, swap: .8, riser: .6, coins: .7, steal: .75,
  boom: .85, impact: .8, lose_hit: .8, win: .7, lose: .7, join: .5, alarm: .7, shadow: .7, stinger: .8, slam: .8, turn: .7 };
const SFX_FILES = [...Object.keys(SFX_VOL), 'siren', 'siren_far'];
// CA$H ✕ CATCH — 효과음/배경음악 (WebAudio 합성, 외부 파일 없음)
// 나중에 음악 파일로 교체: Audio.setMusicFile('music/lobby.mp3', 'music/game.mp3')

const LS = k => { try { return localStorage.getItem(k); } catch { return null; } };
const LSset = (k, v) => { try { localStorage.setItem(k, v); } catch { } };

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.sfxVol = +(LS('cc_sfx') ?? 0.8);
    this.musicVol = +(LS('cc_music') ?? 0.5);
    this.mood = 'lobby'; this.intensity = 0;
    this.files = null; this.fileEl = null;
  }
  init() {
    // 마이크를 켜면(아이폰 등) 오디오가 잠깐 '중단(interrupted)' 상태가 될 수 있어서 터치할 때마다 다시 깨움
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume().catch(() => { }); if (this.fileEl && this.fileEl.paused && this.files) this.fileEl.play().catch(() => { }); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const ctx = this.ctx = new C();
    this.master = ctx.createDynamicsCompressor();
    this.master.threshold.value = -14; this.master.ratio.value = 4;
    this.master.connect(ctx.destination);
    this.sfxBus = ctx.createGain(); this.sfxBus.gain.value = this.sfxVol; this.sfxBus.connect(this.master);
    this.musicBus = ctx.createGain(); this.musicBus.gain.value = this.musicVol * 0.55; this.musicBus.connect(this.master);
    this.verb = ctx.createConvolver(); this.verb.buffer = this.impulse(2.8, 2.2);
    this.verbOut = ctx.createGain(); this.verbOut.gain.value = 0.5; this.verb.connect(this.verbOut); this.verbOut.connect(this.master);
    this.sfxVerb = ctx.createGain(); this.sfxVerb.gain.value = 0.35; this.sfxVerb.connect(this.verb);
    this.musVerb = ctx.createGain(); this.musVerb.gain.value = 0.45; this.musVerb.connect(this.verb);
    // 음악용 딜레이
    this.delay = ctx.createDelay(1); this.delay.delayTime.value = 60 / 88 * 0.75;
    const fb = ctx.createGain(); fb.gain.value = 0.38; const dl = ctx.createBiquadFilter(); dl.type = 'lowpass'; dl.frequency.value = 2400;
    this.delay.connect(dl); dl.connect(fb); fb.connect(this.delay); dl.connect(this.musVerb); dl.connect(this.musicBus);
    this.noiseBuf = this.makeNoise(2);
    ctx.onstatechange = () => { if (ctx.state !== 'running') ctx.resume().catch(() => { }); };
    // 큰 글자 쾅: 메탈 히트 파일
    this.bufs = {};
    const FILES = [['hit', 'music/hit.mp3'], ['report', 'music/report.mp3'], ...SFX_FILES.map(n => ['f_' + n, 'sfx/' + n + '.mp3'])];
    for (const [k, f] of FILES)
      fetch(f).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(buf => { this.bufs[k] = buf; }).catch(() => { });
    this.startMusic();
  }
  impulse(sec, decay) {
    const ctx = this.ctx, len = ctx.sampleRate * sec, b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
    return b;
  }
  makeNoise(sec) {
    const ctx = this.ctx, len = ctx.sampleRate * sec, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; return b;
  }
  setSfx(v) { this.sfxVol = v; LSset('cc_sfx', v); if (this.sfxBus) this.sfxBus.gain.value = v; }
  setMusic(v) { this.musicVol = v; LSset('cc_music', v); if (this.musicBus) this.musicBus.gain.setTargetAtTime(v * 0.55, this.ctx.currentTime, 0.1); if (this.fileEl) { clearInterval(this.fadeT); this.setFileVol(this.fileVol()); } }

  // ───────── 기본 재료 ─────────
  osc(type, f, t, dur, { gain = 0.3, attack = 0.005, release, dest, detune = 0, verb = 0 } = {}) {
    const ctx = this.ctx, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (release ?? dur));
    o.connect(g); g.connect(dest || this.sfxBus); if (verb) { const v = ctx.createGain(); v.gain.value = verb; g.connect(v); v.connect(this.sfxVerb); }
    o.start(t); o.stop(t + (release ?? dur) + 0.05); return { o, g };
  }
  noise(t, dur, { type = 'bandpass', freq = 1000, q = 1, gain = 0.3, attack = 0.003, dest, freqEnd, verb = 0 } = {}) {
    const ctx = this.ctx, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = this.noiseBuf; s.loop = true; f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (freqEnd) f.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || this.sfxBus); if (verb) { const v = ctx.createGain(); v.gain.value = verb; g.connect(v); v.connect(this.sfxVerb); }
    s.start(t, Math.random()); s.stop(t + dur + 0.05); return { s, f, g };
  }

  // ───────── 효과음 ─────────
  // 사이버 블립: [주파수, 시작(초), 길이] 목록을 짧게 연달아 (띠딕)
  crush() { // 8비트 해커 질감 (비트 깎기 + 고역 강조)
    if (this._crush) return this._crush;
    const ctx = this.ctx, ws = ctx.createWaveShaper(), n = 4096, c = new Float32Array(n), steps = 12;
    for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = Math.round(x * steps) / steps; }
    ws.curve = c; const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 300;
    ws.connect(hp); hp.connect(this.sfxBus); return (this._crush = ws);
  }
  blips(t, seq, { gain = 0.07, type = 'square', verb = 0.15 } = {}) {
    const dest = this.crush();
    for (const [f, d, len = 0.035] of seq) { this.osc(type, f, t + d, len, { gain: gain * 1.2, attack: 0.002, verb, dest }); this.osc('sine', f * 2, t + d, len * 0.8, { gain: gain * 0.35, attack: 0.002 }); }
  }
  fm(t, f, dur, { ratio = 3.5, index = 400, gain = 0.06, fEnd, verb = 0.2 } = {}) { // 디지털 금속성(FM) 톤
    const ctx = this.ctx, car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
    car.type = 'sine'; mod.type = 'square'; car.frequency.setValueAtTime(f, t); mod.frequency.setValueAtTime(f * ratio, t);
    if (fEnd) { car.frequency.exponentialRampToValueAtTime(fEnd, t + dur); mod.frequency.exponentialRampToValueAtTime(fEnd * ratio, t + dur); }
    mg.gain.setValueAtTime(index, t); mg.gain.exponentialRampToValueAtTime(Math.max(1, index * 0.1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    mod.connect(mg); mg.connect(car.frequency); car.connect(g); g.connect(this.crush());
    if (verb) { const v = ctx.createGain(); v.gain.value = verb; g.connect(v); v.connect(this.sfxVerb); }
    car.start(t); mod.start(t); car.stop(t + dur + 0.05); mod.stop(t + dur + 0.05);
  }
  keys(t, n = 6, gap = 0.055) { // 기계식 키보드 타닥
    for (let i = 0; i < n; i++) { const d = i * gap + Math.random() * gap * 0.5; this.noise(t + d, 0.018, { type: 'highpass', freq: 3500 + Math.random() * 2500, gain: 0.12 }); this.noise(t + d, 0.03, { freq: 900, q: 3, gain: 0.06 }); }
  }
  play(name, opt) {
    if (!this.ctx || this.sfxVol <= 0) return;
    const t = this.ctx.currentTime + 0.01;
    // CC0 효과음 파일 우선 (없으면 신스로 대체)
    if (SFX_VOL[name] !== undefined && this.playBuf('f_' + name, t, SFX_VOL[name])) return;
    const fn = this['sfx_' + name]; if (fn) fn.call(this, t, opt || {});
  }
  sfx_click(t) { this.keys(t, 1); this.blips(t, [[2600, 0, 0.016]], { gain: 0.04, verb: 0 }); }
  sfx_hover(t) { this.blips(t, [[3200, 0, 0.012]], { gain: 0.02 }); }
  sfx_select(t) { this.blips(t, [[1760, 0], [2640, 0.045]], { gain: 0.06 }); }
  sfx_place(t) { // 타닥 + 띠딕
    this.keys(t, 2, 0.03);
    this.blips(t + 0.05, [[1320, 0, 0.03], [1980, 0.04, 0.03], [2960, 0.08, 0.05]], { gain: 0.06, verb: 0.25 });
    const { o } = this.osc('sine', 220, t + 0.05, 0.12, { gain: 0.22 }); o.frequency.exponentialRampToValueAtTime(70, t + 0.16);
  }
  sfx_remove(t) { this.blips(t, [[2640, 0], [1760, 0.045], [1100, 0.09, 0.05]], { gain: 0.05 }); }
  sfx_deny(t) { // ACCESS DENIED
    this.fm(t, 160, 0.14, { ratio: 1.41, index: 300, gain: 0.12, verb: 0 }); this.fm(t + 0.16, 130, 0.2, { ratio: 1.41, index: 300, gain: 0.12, verb: 0 });
    this.noise(t, 0.3, { type: 'highpass', freq: 5000, gain: 0.04 });
  }
  sfx_confirm(t) { // 타닥 → ACCESS GRANTED
    this.keys(t, 5, 0.045);
    this.blips(t + 0.26, [[880, 0], [1320, 0.05], [1760, 0.1], [2640, 0.15, 0.07]], { gain: 0.07, verb: 0.3 });
    this.fm(t + 0.42, 1760, 0.45, { ratio: 2, index: 600, gain: 0.05, verb: 0.6 });
    const { o } = this.osc('sine', 180, t + 0.42, 0.25, { gain: 0.3 }); o.frequency.exponentialRampToValueAtTime(60, t + 0.65);
  }
  sfx_tick(t, { urgent } = {}) { this.blips(t, urgent ? [[3520, 0, 0.025], [3520, 0.07, 0.025]] : [[2640, 0, 0.02]], { gain: urgent ? 0.09 : 0.045, verb: 0 }); }
  sfx_whoosh(t) { this.noise(t, 0.7, { freq: 300, freqEnd: 4000, q: 1.5, gain: 0.22, attack: 0.4, verb: 0.5 }); }
  sfx_impact(t) {
    const { o } = this.osc('sine', 110, t, 1.4, { gain: 0.8 }); o.frequency.exponentialRampToValueAtTime(30, t + 1);
    this.noise(t, 0.6, { type: 'lowpass', freq: 900, freqEnd: 120, gain: 0.5, verb: 0.8 });
    this.osc('sawtooth', 55, t, 0.9, { gain: 0.15 });
  }
  sfx_turn(t) { // 턴 시작: 저음 펄스 + 상승
    this.sfx_impact(t);
    this.noise(t + 0.05, 1.2, { freq: 200, freqEnd: 2600, q: 4, gain: 0.08, attack: 1.0 });
    [0, 0.18].forEach(d => this.osc('square', 440, t + d, 0.12, { gain: 0.05, verb: 0.4 }));
  }
  sfx_siren(t, opt = {}) { // 사이렌: 자체 합성 파일 (저작권 없음)
    const { len = 3.4, far = false } = opt, b = this.bufs?.[far ? 'f_siren_far' : 'f_siren'];
    if (!b) return this.sfx_siren_syn(t, opt);
    const src = this.ctx.createBufferSource(), g = this.ctx.createGain(); src.buffer = b;
    const v = far ? 0.45 : 0.6, L = Math.min(len + 0.8, b.duration);
    g.gain.setValueAtTime(v, t); g.gain.setValueAtTime(v, t + L - 0.8); g.gain.linearRampToValueAtTime(0.0001, t + L);
    src.connect(g); g.connect(this.sfxBus); src.start(t); src.stop(t + L + 0.05);
  }
  sfx_siren_syn(t, { len = 3.4, far = false } = {}) { // 진지한 경찰 사이렌 (wail)
    const ctx = this.ctx, out = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = far ? 1600 : 3200;
    out.gain.setValueAtTime(0.0001, t); out.gain.exponentialRampToValueAtTime(far ? 0.12 : 0.22, t + 0.35);
    out.gain.setValueAtTime(far ? 0.12 : 0.22, t + len - 0.6); out.gain.exponentialRampToValueAtTime(0.0001, t + len);
    lp.connect(out); out.connect(this.sfxBus); const v = ctx.createGain(); v.gain.value = 0.9; out.connect(v); v.connect(this.sfxVerb);
    const ws = ctx.createWaveShaper(); const curve = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; curve[i] = Math.tanh(x * 2.2); } ws.curve = curve; ws.connect(lp);
    for (const [type, det, g] of [['sawtooth', 0, 0.35], ['square', 7, 0.18], ['sawtooth', -9, 0.2]]) {
      const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = type; o.detune.value = det; gg.gain.value = g;
      const f = o.frequency; f.setValueAtTime(620, t);
      const cyc = 1.7; let x = t;
      while (x < t + len) { f.linearRampToValueAtTime(1350, x + cyc * 0.55); f.linearRampToValueAtTime(620, x + cyc); x += cyc; }
      o.connect(gg); gg.connect(ws); o.start(t); o.stop(t + len + 0.1);
    }
  }
  sfx_alarm(t) { this.sfx_siren(t, { len: 3.2 }); this.sfx_impact(t); }
  sfx_arrest(t) { // 충격 + 수갑
    if (this.playBuf('f_slam', t, 0.8)) { this.sfx_siren(t + 0.1, { len: 3.6 }); return; }
    this.sfx_impact(t); this.sfx_siren(t + 0.1, { len: 3.6 });
    [0.35, 0.47].forEach(d => { this.noise(t + d, 0.05, { freq: 3800, q: 12, gain: 0.5 }); this.osc('square', 2900, t + d, 0.04, { gain: 0.06 }); });
    this.osc('sawtooth', 73.4, t, 1.6, { gain: 0.2, verb: 0.5 }); this.osc('sawtooth', 77.8, t, 1.6, { gain: 0.15 });
  }
  sfx_steal(t) { // 금고 털기: 동전 + 반짝임
    for (let i = 0; i < 9; i++) { const d = i * 0.055 + Math.random() * 0.02; this.osc('triangle', 2000 + Math.random() * 2600, t + d, 0.25, { gain: 0.08, verb: 0.5 }); this.noise(t + d, 0.04, { freq: 6000, q: 8, gain: 0.08 }); }
    this.osc('sine', 523, t, 0.5, { gain: 0.1, verb: 0.6 }); this.osc('sine', 784, t + 0.08, 0.6, { gain: 0.1, verb: 0.6 });
  }
  sfx_lockdown(t) { // 방화벽 봉쇄: 디지털 경고 → 셔터 다운
    for (let i = 0; i < 4; i++) this.fm(t + i * 0.11, 1200 - i * 180, 0.09, { ratio: 2.5, index: 700, gain: 0.07, verb: 0.2 });
    this.fm(t + 0.45, 600, 0.8, { ratio: 0.5, index: 900, gain: 0.1, fEnd: 70, verb: 0.4 });
    this.osc('sine', 55, t + 0.45, 1.1, { gain: 0.45 }); this.noise(t + 0.45, 0.4, { type: 'lowpass', freq: 500, gain: 0.25 });
  }
  sfx_cctv(t) { // 카메라 포착: 띡 띡 → 해킹 FM → 띠디딕
    this.blips(t, [[1760, 0, 0.04], [1760, 0.14, 0.04]], { gain: 0.06, verb: 0.3 });
    this.fm(t + 0.28, 900, 0.18, { ratio: 3.3, index: 1200, gain: 0.05, fEnd: 2600 });
    this.blips(t + 0.48, [[2349, 0, 0.03], [3136, 0.04, 0.03], [4186, 0.08, 0.08]], { gain: 0.06, verb: 0.35 });
  }
  sfx_shadow(t) { // 연기처럼 사라짐
    this.noise(t, 1.2, { freq: 3000, freqEnd: 200, q: 2, gain: 0.25, attack: 0.05, verb: 0.9 });
    const { o } = this.osc('sine', 300, t, 1.2, { gain: 0.15, verb: 0.8 }); o.frequency.exponentialRampToValueAtTime(70, t + 1.2);
  }
  sfx_fake(t) { this.sfx_siren(t, { len: 2.6, far: true }); }
  sfx_swap(t) { // 공수교대
    this.sfx_impact(t); this.noise(t, 1.6, { freq: 150, freqEnd: 5000, q: 2, gain: 0.18, attack: 1.4, verb: 0.7 });
    [293.7, 349.2, 440, 587.3].forEach((f, i) => this.osc('sawtooth', f, t + 1.5, 1.6, { gain: 0.05, verb: 0.7, detune: i * 3 }));
    this.sfx_impact(t + 1.5);
  }
  sfx_win(t) { [[293.7, 370, 440], [329.6, 415.3, 493.9], [440, 554.4, 659.3]].forEach((ch, i) => ch.forEach(f => this.osc('sawtooth', f, t + i * 0.45, 1.6, { gain: 0.05, attack: 0.05, verb: 0.8 }))); this.sfx_impact(t + 0.9); }
  sfx_lose(t) { [[293.7, 349.2, 440], [277.2, 329.6, 415.3], [220, 261.6, 329.6]].forEach((ch, i) => ch.forEach(f => this.osc('sawtooth', f, t + i * 0.55, 1.8, { gain: 0.05, attack: 0.1, verb: 0.8 }))); this.sfx_impact(t + 1.1); }
  sfx_join(t) { this.blips(t, [[1320, 0], [1760, 0.06], [2640, 0.12, 0.08]], { gain: 0.05, type: 'triangle', verb: 0.4 }); }

  // ───────── 극적 연출용 ─────────
  sfx_heartbeat(t) {
    for (const [d, f, g] of [[0, 62, 0.9], [0.2, 52, 0.7]]) { const { o } = this.osc('sine', f, t + d, 0.22, { gain: g }); o.frequency.exponentialRampToValueAtTime(30, t + d + 0.2); this.noise(t + d, 0.06, { type: 'lowpass', freq: 200, gain: 0.25 }); }
  }
  sfx_riser(t, { len = 1.6 } = {}) {
    this.noise(t, len, { freq: 180, freqEnd: 7000, q: 3, gain: 0.16, attack: len * 0.95, verb: 0.4 });
    const { o, g } = this.osc('sawtooth', 70, t, len, { gain: 0.07, attack: len * 0.9 }); o.frequency.exponentialRampToValueAtTime(420, t + len);
    const o2 = this.osc('sawtooth', 73, t, len, { gain: 0.05, attack: len * 0.9 }).o; o2.frequency.exponentialRampToValueAtTime(445, t + len);
  }
  sfx_boom(t) { // 타이코 + 서브
    const { o } = this.osc('sine', 90, t, 2.2, { gain: 1 }); o.frequency.exponentialRampToValueAtTime(28, t + 1.6);
    this.noise(t, 0.9, { type: 'lowpass', freq: 600, freqEnd: 60, gain: 0.7, verb: 1 });
    this.noise(t, 0.05, { freq: 1800, q: 1, gain: 0.3 });
  }
  sfx_stinger(t) { // 낮은 금관 히트
    for (const [f, d] of [[73.4, 0], [77.8, 4], [110, -3], [146.8, 2]]) { const ctx = this.ctx, o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; lp.type = 'lowpass'; lp.frequency.setValueAtTime(2200, t); lp.frequency.exponentialRampToValueAtTime(300, t + 1.4); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8); o.connect(lp); lp.connect(g); g.connect(this.sfxBus); const v = ctx.createGain(); v.gain.value = 0.6; g.connect(v); v.connect(this.sfxVerb); o.start(t); o.stop(t + 1.9); }
    this.sfx_boom(t);
  }
  sfx_lose_hit(t) { this.sfx_stinger(t); }
  sfx_suspense(t) { // 불협 현악 클러스터
    const ctx = this.ctx, lp = ctx.createBiquadFilter(), g = ctx.createGain(); lp.type = 'lowpass'; lp.frequency.value = 900;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 1.2); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
    lp.connect(g); g.connect(this.sfxBus); const v = ctx.createGain(); v.gain.value = 0.8; g.connect(v); v.connect(this.sfxVerb);
    for (const f of [146.8, 155.6, 220, 233.1]) for (const d of [-6, 6]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 5 + Math.random(); lg.gain.value = 6; lfo.connect(lg); lg.connect(o.detune); o.connect(lp); o.start(t); o.stop(t + 3.3); lfo.start(t); lfo.stop(t + 3.3); }
  }
  sfx_coins(t) {
    for (let i = 0; i < 22; i++) { const d = i * 0.045 + Math.random() * 0.03; this.osc('triangle', 2200 + Math.random() * 3000, t + d, 0.18, { gain: 0.06, verb: 0.5 }); this.noise(t + d, 0.03, { freq: 6500, q: 9, gain: 0.07 }); }
    this.osc('sine', 587, t, 0.7, { gain: 0.1, verb: 0.7 }); this.osc('sine', 880, t + 0.1, 0.8, { gain: 0.09, verb: 0.7 }); this.osc('sine', 1174, t + 0.2, 0.9, { gain: 0.07, verb: 0.7 });
  }
  sfx_vault(t) { // 작전 잠금: 데이터 스캔 → 암호화 완료
    for (let i = 0; i < 10; i++) this.blips(t + i * 0.055, [[900 + ((i * 7) % 5) * 420, 0, 0.025]], { gain: 0.045, verb: 0 });
    const T = t + 0.62;
    this.blips(T, [[1760, 0, 0.05], [2349, 0.06, 0.05], [3520, 0.12, 0.12]], { gain: 0.07, verb: 0.5 });
    const { o } = this.osc('sine', 140, T + 0.12, 0.5, { gain: 0.6 }); o.frequency.exponentialRampToValueAtTime(45, T + 0.55);
    this.noise(T + 0.12, 0.3, { type: 'lowpass', freq: 700, gain: 0.35, verb: 0.5 });
  }
  sfx_glitch(t) { // 해킹 접속: 모뎀 지지직 → 데이터 띠디딕 → 접속음
    this.noise(t, 0.1, { type: 'highpass', freq: 2500, gain: 0.16 });
    this.fm(t + 0.05, 300, 0.35, { ratio: 7.1, index: 1800, gain: 0.05, fEnd: 2400, verb: 0 });
    for (let i = 0; i < 12; i++) { const d = 0.35 + i * 0.04 + Math.random() * 0.015; this.blips(t + d, [[600 + Math.floor(Math.random() * 8) * 330, 0, 0.02]], { gain: 0.04, verb: 0 }); }
    this.keys(t + 0.3, 6, 0.05);
    this.blips(t + 0.9, [[2093, 0, 0.05], [3136, 0.07, 0.1]], { gain: 0.06, type: 'triangle', verb: 0.5 });
  }
  sfx_dome(t) { // 에너지 방어막
    const { o } = this.osc('sawtooth', 55, t, 1.6, { gain: 0.2, attack: 0.05 }); o.frequency.exponentialRampToValueAtTime(110, t + 0.4);
    this.noise(t, 1.4, { freq: 400, freqEnd: 3000, q: 8, gain: 0.12, verb: 0.8 });
    [880, 1320, 1760].forEach((f, i) => this.osc('sine', f, t + 0.2 + i * 0.07, 0.9, { gain: 0.04, verb: 0.9 }));
  }
  playBuf(k, t, vol) { const b = this.bufs?.[k]; if (!b) return false; const src = this.ctx.createBufferSource(), g = this.ctx.createGain(); src.buffer = b; g.gain.value = vol; src.connect(g); g.connect(this.sfxBus); src.start(t); return true; }
  sfx_hit(t, { vol = 0.85 } = {}) { if (!this.playBuf('hit', t, vol)) this.sfx_boom(t); } // 큰 자막 쾅 (파일)
  sfx_report(t, { vol = 0.9 } = {}) { if (!this.playBuf('report', t, vol)) this.sfx_glitch(t); } // 턴 결과 모니터 (파일)
  sfx_typebeep(t) { this.blips(t, [[1900 + Math.floor(Math.random() * 3) * 220, 0, 0.016]], { gain: 0.035, verb: 0 }); }
  sfx_type(t) { this.keys(t, 8, 0.05); }
  sfx_granted(t) { this.blips(t, [[1046, 0, 0.06], [1568, 0.08, 0.06], [2093, 0.16, 0.16]], { gain: 0.07, type: 'triangle', verb: 0.5 }); this.fm(t + 0.16, 2093, 0.5, { ratio: 2, index: 500, gain: 0.04, verb: 0.6 }); }
  sfx_data(t) { // 데이터 처리음
    for (let i = 0; i < 8; i++) this.blips(t + i * 0.04, [[800 + Math.floor(Math.random() * 10) * 260, 0, 0.018]], { gain: 0.035, verb: 0 });
    this.fm(t, 2200, 0.3, { ratio: 5.3, index: 900, gain: 0.025, verb: 0 });
  }
  sfx_scan(t) { // 레이더 스캔 핑
    this.osc('sine', 1568, t, 0.5, { gain: 0.08, verb: 0.8 }); this.osc('sine', 3136, t, 0.15, { gain: 0.03 });
    this.noise(t, 0.4, { freq: 3000, freqEnd: 800, q: 6, gain: 0.04 });
  }
  duck(on) { if (this.musicBus) this.musicBus.gain.setTargetAtTime(this.musicVol * 0.55 * (on ? 0.3 : 1), this.ctx.currentTime, 0.4); this.ducked = on; }

  // ───────── 배경음악 (긴장감, 과하지 않게) ─────────
  setMood(m) { const prev = this.mood; this.mood = m; if (this.files && this.ctx && (prev === 'lobby') !== (m === 'lobby')) this.playFile(); }
  setIntensity(i) { this.intensity = i; }
  // 음악 파일: lobby = 한 곡(반복), game = 여러 곡(무작위로 이어서)
  setMusicFile(lobby, game) { this.files = { lobby, game: [].concat(game) }; if (this.ctx) this.playFile(); }
  fileVol() { return this.musicVol; }
  setFileVol(v) { // 음악 파일 볼륨: 웹오디오 게인으로 조절 (아이폰은 audio.volume을 무시함)
    if (this.fileGain) { this.fileGain.gain.cancelScheduledValues(this.ctx.currentTime); this.fileGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.03); if (this.fileEl) this.fileEl.volume = 1; }
    else if (this.fileEl) this.fileEl.volume = v;
  }
  playFile() {
    if (!this.files) return;
    const lobby = this.mood === 'lobby';
    let src;
    if (lobby) src = this.files.lobby;
    else { const list = this.files.game.filter(x => x !== this.lastGame); src = list[Math.floor(Math.random() * list.length)] || this.files.game[0]; this.lastGame = src; }
    if (!src) return;
    if (!this.fileEl) {
      this.fileEl = new Audio(); this.fileEl.preload = 'auto'; this.fileEl.playsInline = true;
      this.fileEl.addEventListener('ended', () => { if (this.mood !== 'lobby') this.playFile(); });
      try { const src = this.ctx.createMediaElementSource(this.fileEl); this.fileGain = this.ctx.createGain(); this.fileGain.gain.value = 0; src.connect(this.fileGain); this.fileGain.connect(this.master); } catch { this.fileGain = null; }
    }
    const el = this.fileEl;
    if (lobby && el.dataset.src === src && !el.paused) return;
    el.loop = lobby; el.dataset.src = src; el.src = src; el.currentTime = 0;
    this.setFileVol(0); el.play().catch(() => { });
    clearInterval(this.fadeT); let v = 0; const to = () => this.fileVol();
    this.fadeT = setInterval(() => { v = Math.min(to(), v + to() / 15); this.setFileVol(v); if (v >= to()) clearInterval(this.fadeT); }, 80);
  }
  startMusic() {
    if (this.files) return this.playFile();
    const ctx = this.ctx;
    this.bpm = 88; this.step = 0; this.nextT = ctx.currentTime + 0.1;
    // 드론 패드
    this.pad = [];
    const padG = ctx.createGain(); padG.gain.value = 0.0; padG.gain.setTargetAtTime(0.11, ctx.currentTime, 2);
    const padF = ctx.createBiquadFilter(); padF.type = 'lowpass'; padF.frequency.value = 520; padF.Q.value = 3;
    const lfo = ctx.createOscillator(), lfoG = ctx.createGain(); lfo.frequency.value = 0.07; lfoG.gain.value = 260; lfo.connect(lfoG); lfoG.connect(padF.frequency); lfo.start();
    padF.connect(padG); padG.connect(this.musicBus); padG.connect(this.musVerb);
    for (const [f, d] of [[73.42, -8], [73.42, 8], [110, -5], [146.83, 6], [174.6, 0]]) {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; const g = ctx.createGain(); g.gain.value = 0.2; o.connect(g); g.connect(padF); o.start(); this.pad.push(o);
    }
    this.padF = padF;
    this.timer = setInterval(() => this.schedule(), 50);
  }
  schedule() {
    const ctx = this.ctx; if (!ctx) return;
    const s16 = 60 / this.bpm / 4;
    while (this.nextT < ctx.currentTime + 0.15) { this.beat(this.step, this.nextT, s16); this.nextT += s16; this.step++; }
  }
  beat(step, t, s16) {
    const ctx = this.ctx;
    const bar = Math.floor(step / 16), pos = step % 16;
    const inGame = this.mood !== 'lobby'; const I = inGame ? 1 + this.intensity : 0;
    // 진행: Dm - Bb - Gm - A (2마디씩)
    const prog = [[38, 50, 53, 57], [34, 46, 50, 53], [31, 43, 46, 50], [33, 45, 49, 52]];
    const ch = prog[Math.floor(bar / 2) % 4];
    const mtof = n => 440 * Math.pow(2, (n - 69) / 12);
    if (pos === 0 && bar % 2 === 0 && this.pad) { // 패드 루트 이동
      const r = mtof(ch[0] + 12); this.pad[0].frequency.setTargetAtTime(r, t, 0.6); this.pad[1].frequency.setTargetAtTime(r, t, 0.6);
      this.pad[2].frequency.setTargetAtTime(mtof(ch[1] + 7 - 12 + 12), t, 0.8); this.pad[3].frequency.setTargetAtTime(mtof(ch[2]), t, 0.8); this.pad[4].frequency.setTargetAtTime(mtof(ch[3]), t, 0.8);
    }
    const B = this.musicBus;
    // 베이스 오스티나토 (8분음표) — 게임 중
    if (I >= 1 && pos % 2 === 0) {
      const pat = [0, 0, 0, 12, 0, 0, 3, 0];
      const n = ch[0] + 12 + pat[(pos / 2) % 8] - 12;
      const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = 'sawtooth'; o.frequency.value = mtof(n + 12); f.type = 'lowpass'; f.Q.value = 6;
      f.frequency.setValueAtTime(900 + I * 250, t); f.frequency.exponentialRampToValueAtTime(140, t + s16 * 1.6);
      g.gain.setValueAtTime(pos % 8 === 0 ? 0.2 : 0.13, t); g.gain.exponentialRampToValueAtTime(0.0001, t + s16 * 1.9);
      o.connect(f); f.connect(g); g.connect(B); o.start(t); o.stop(t + s16 * 2);
    }
    // 킥/탐
    const kickPat = I >= 2 ? [0, 6, 8, 10, 14] : I >= 1 ? [0, 10] : [0];
    if (kickPat.includes(pos) && (I >= 1 || bar % 2 === 0)) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine';
      o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.3);
      g.gain.setValueAtTime(I ? 0.55 : 0.3, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      o.connect(g); g.connect(B); o.start(t); o.stop(t + 0.5);
    }
    // 스네어 (원거리)
    if (I >= 1 && pos === 12 && bar % 2 === 1) this.noise(t, 0.35, { freq: 1400, q: 0.8, gain: 0.12, dest: B });
    if (I >= 1 && pos === 12 && bar % 2 === 1) this.noise(t, 0.4, { freq: 1600, q: 0.7, gain: 0.06, dest: this.musVerb });
    // 하이햇 시계 소리
    if (I >= 1 && (pos % 2 === 0 || I >= 2)) this.noise(t, 0.03, { type: 'highpass', freq: 7000, gain: pos % 4 === 0 ? 0.05 : 0.025, dest: B });
    // 벨 아르페지오 (가끔)
    if (pos % 3 === 0 && pos < 15 && (bar % 4 === 1 || bar % 4 === 3)) {
      const notes = [ch[1] + 24, ch[2] + 24, ch[3] + 24, ch[2] + 36];
      const n = notes[(pos / 3) % 4];
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = mtof(n);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(I ? 0.045 : 0.035, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      o.connect(g); g.connect(B); g.connect(this.delay); o.start(t); o.stop(t + 1);
    }
    // 4마디마다 깊은 붐 + 역방향 스웰
    if (pos === 0 && bar % 4 === 0 && I >= 1) {
      this.noise(t, s16 * 15, { freq: 300, freqEnd: 2200, q: 2, gain: 0.04, attack: s16 * 14, dest: this.musVerb });
    }
    if (this.padF) this.padF.frequency.setTargetAtTime(inGame ? 700 + I * 250 : 480, t, 1.5);
  }
}

export const Audio2 = new AudioEngine();
