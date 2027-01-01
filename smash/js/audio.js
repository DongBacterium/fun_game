// 모든 소리는 WebAudio로 즉석 합성한다. 음원 파일 없음.
let ac, out, noiseBuf, brownBuf, on = true;
const loops = {};
export const audio = {
  get on() { return on; },
  set(v) { on = v; if (out) out.gain.setTargetAtTime(v ? .8 : 0, ac.currentTime, .03); },
  start() {
    if (ac) { ac.resume(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5;
    out = ac.createGain(); out.gain.value = on ? .8 : 0; out.connect(comp).connect(ac.destination);
    const n = ac.sampleRate * 2;
    noiseBuf = ac.createBuffer(1, n, ac.sampleRate); brownBuf = ac.createBuffer(1, n, ac.sampleRate);
    const a = noiseBuf.getChannelData(0), b = brownBuf.getChannelData(0); let l = 0;
    for (let i = 0; i < n; i++) { a[i] = Math.random() * 2 - 1; l = (l + .03 * a[i]) / 1.03; b[i] = l * 3.6; }
  },
  get ctx() { return ac; }, get out() { return out; },
};
const R = (a, b) => a + Math.random() * (b - a);
function env(g, t, peak, dur, att = .002) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + att + dur); }
function noise(type, f0, f1, q, peak, dur, at = 0, brown) {
  if (!ac) return; const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = brown ? brownBuf : noiseBuf; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  env(g, t, peak, dur); s.connect(f).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + dur + .1);
}
function tone(type, f0, f1, peak, dur, at = 0, att = .002) {
  if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
  env(g, t, peak, dur, att); o.connect(g).connect(out); o.start(t); o.stop(t + dur + .1);
}
const last = {};
const gate = (k, ms) => { const n = performance.now(); if (n - (last[k] || 0) < ms) return false; last[k] = n; return true; };
export const sfx = {
  whoosh() { noise('bandpass', 500, 1600, 1.2, .18, .12); },
  hit(p = 1) { noise('lowpass', 1800, 200, .8, .8 * p, .12); tone('sine', 190, 52, .8 * p, .16); tone('square', 320, 90, .12, .05); },
  glass(p = 1) {
    if (!gate('glass', 45)) return;
    noise('highpass', 2600, 5200, .7, .42 * p, .26);
    for (let i = 0; i < 7 * p; i++) tone('sine', R(2200, 6800), R(2000, 6000), R(.03, .09), R(.08, .34), R(0, .28));
  },
  clack() { if (gate('clack', 30)) { tone('square', R(260, 520), 120, .07, .04); noise('bandpass', R(900, 2200), 700, 2, .14, .04); } },
  click() { tone('square', 1500, 900, .05, .02); },
  shot() { noise('lowpass', 4200, 400, .9, .55, .09); tone('sawtooth', 240, 50, .3, .07); tone('sine', R(3000, 4200), 2600, .03, .12, .04); },
  boom(p = 1) { noise('lowpass', 900, 60, .6, 1.1 * p, .9 * p, 0, true); noise('lowpass', 3000, 200, .5, .6, .25); tone('sine', 120, 26, 1 * p, .7 * p); sfx.glass(1); },
  nuke() { noise('lowpass', 420, 30, .5, 1.6, 5, 0, true); noise('bandpass', 1800, 90, .5, .7, 2.2); tone('sine', 70, 18, 1.2, 4); },
  siren(d = 1.5) { if (!ac) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; for (let i = 0; i <= d / .5; i++) o.frequency.linearRampToValueAtTime(i % 2 ? 760 : 430, t + i * .5); g.gain.value = .07; g.gain.setTargetAtTime(0, t + d, .05); o.connect(g).connect(out); o.start(); o.stop(t + d + .3); },
  fall(d = .9) { tone('sine', 1700, 260, .16, d); },
  zap() { if (!gate('zap', 60)) return; for (let i = 0; i < 4; i++) { tone('sawtooth', R(80, 900), R(60, 2000), .13, .03, i * .03); noise('bandpass', R(2000, 6000), 1500, 3, .2, .03, i * .035); } },
  plasma() { tone('square', 1400, 160, .16, .2); tone('sine', 900, 90, .3, .24); },
  squeak() { if (gate('sq', 120)) tone('sine', R(1300, 1700), R(2300, 2800), .12, .09); },
  meow() { if (!ac || !gate('meow', 500)) return; const t = ac.currentTime, o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(), k = R(.9, 1.2); o.type = 'sawtooth'; f.type = 'bandpass'; f.Q.value = 2.4; for (const [d, v, c] of [[0, 480, 800], [.12, 760, 1900], [.3, 700, 1500], [.52, 400, 700]]) { o.frequency.linearRampToValueAtTime(v * k, t + d + .01); f.frequency.linearRampToValueAtTime(c, t + d + .01); } env(g, t, .5, .5, .06); o.connect(f).connect(g).connect(out); o.start(); o.stop(t + .7); },
  scratch() { for (let i = 0; i < 3; i++) noise('bandpass', R(2400, 3600), 1300, 4, .22, .13, i * .03); },
  pour() { if (gate('pour', 70)) { tone('sine', R(300, 700), R(700, 1100), .05, .06); noise('bandpass', 900, 600, 1.2, .07, .1); } },
  munch() { if (gate('munch', 80)) noise('bandpass', R(1200, 2600), 900, 5, .12, .03); },
  tape() { noise('highpass', 1800, 3600, 1, .28, .22); },
  pop() { tone('sine', 420, 980, .2, .08); },
  ding() { tone('triangle', 880, 880, .18, .25); tone('triangle', 1320, 1320, .15, .4, .09); },
  err() { tone('triangle', 330, 330, .2, .14); tone('triangle', 233, 233, .2, .3, .13); },
  sticker() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, .15, .22, i * .07)); },
  cash() { tone('square', 1800, 1800, .05, .05); tone('sine', 2640, 2640, .14, .4, .05); },
  boot() { [261.6, 392, 523.3, 659.3, 784].forEach((f, i) => { tone('triangle', f, f, .14, 1.5 - i * .12, i * .13, .02); tone('sine', f / 2, f / 2, .1, 1.5, i * .13, .03); }); },
  off() { tone('sawtooth', 300, 20, .2, .8); },
  blip(p) { if (gate('blip', 38)) tone('triangle', p, p * 1.15, .07, .045); },
  // 반복음: loop('saw', true/false)
  loop(name, play) {
    if (!ac) return;
    if (play === !!loops[name]) return;
    if (!play) { const l = loops[name]; delete loops[name]; l.g.gain.setTargetAtTime(0, ac.currentTime, .04); setTimeout(() => l.n.forEach(x => { try { x.stop(); } catch { } }), 250); return; }
    const g = ac.createGain(), n = []; g.gain.value = 0;
    const osc = (type, f, v, lf, ld) => { const o = ac.createOscillator(), k = ac.createGain(); o.type = type; o.frequency.value = f; k.gain.value = v; o.connect(k).connect(g); o.start(); n.push(o); if (lf) { const l = ac.createOscillator(), d = ac.createGain(); l.frequency.value = lf; d.gain.value = ld; l.connect(d).connect(o.frequency); l.start(); n.push(l); } };
    const nz = (type, f, q, v, brown) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), k = ac.createGain(); s.buffer = brown ? brownBuf : noiseBuf; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; k.gain.value = v; s.connect(b).connect(k).connect(g); s.start(); n.push(s); };
    let v = 1;
    if (name === 'saw') { osc('sawtooth', 92, .22, 23, 26); osc('square', 47, .12, 9, 6); nz('bandpass', 3200, 1.5, .12); }
    if (name === 'sawidle') { osc('sawtooth', 48, .12, 11, 9); osc('square', 24, .07); }
    if (name === 'fire') { nz('lowpass', 750, .7, .9, true); nz('bandpass', 2300, .8, .13); }
    if (name === 'laser') { osc('sawtooth', 660, .05, 31, 30); osc('sine', 1320, .07, 6, 40); osc('square', 110, .07); }
    if (name === 'ufo') { osc('sine', 420, .13, 5.5, 90); osc('sine', 634, .07, 5.2, 130); }
    if (name === 'magnet') { osc('sine', 62, .4, 3, 6); osc('sawtooth', 124, .05, 2, 8); }
    if (name === 'hole') { osc('sine', 38, .6, .7, 12); nz('bandpass', 260, 3, .5, true); }
    g.connect(out); g.gain.setTargetAtTime(v, ac.currentTime, .03); loops[name] = { g, n };
  },
  stopAll() { for (const k of Object.keys(loops)) sfx.loop(k, false); },
};

// 음악 앱: 자작곡 "해바라기 행진곡". broken이 커질수록 늘어지고 음정이 나간다.
const SONG = [72, 76, 79, 76, 74, 77, 81, 77, 72, 76, 79, 84, 83, 79, 74, 0, 69, 72, 76, 72, 71, 74, 79, 74, 72, 79, 76, 74, 72, 67, 72, 0];
const BASS = [48, 55, 50, 57, 48, 55, 43, 50, 45, 52, 43, 50, 48, 43, 48, 48];
export const music = {
  playing: false, step: 0, broken: 0, timer: 0, level: 0,
  toggle() { this.playing = !this.playing; if (this.playing) this.tick(); else clearTimeout(this.timer); return this.playing; },
  stop() { this.playing = false; clearTimeout(this.timer); },
  tick() {
    if (!this.playing) return; const b = this.broken, f = n => 440 * 2 ** ((n - 69 + (b ? R(-b, b) * .55 : 0) - b * 1.5) / 12);
    const n = SONG[this.step % SONG.length];
    if (n && Math.random() > b * .07) { tone(b > 2 ? 'sawtooth' : 'square', f(n), f(n) * (b ? R(.85, 1.08) : 1), .07, .16 + b * .05); this.level = 1; }
    if (this.step % 2 === 0) tone('triangle', f(BASS[(this.step / 2) % 16]), f(BASS[(this.step / 2) % 16]), .2, .22);
    if (this.step % 4 === 2) noise('highpass', 6000, 5000, 1, .05, .04);
    this.step++; this.timer = setTimeout(() => this.tick(), 170 * (1 + b * .22) * (b ? R(.7, 1.5) : 1));
  },
};
