// 소리는 전부 그 자리에서 합성한다. 파일 없음.
let ac, out, music, noiseBuf, on = true;
export const Sound = {
  init() {
    if (ac) { if (ac.state !== 'running') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); out = ac.createGain(); out.gain.value = on ? 1.25 : 0; const c = ac.createDynamicsCompressor(); out.connect(c).connect(ac.destination);
    music = ac.createGain(); music.gain.value = 0; music.connect(out);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  },
  mute(m) { on = !m; if (out) out.gain.setTargetAtTime(on ? 1.25 : 0, ac.currentTime, .02); },
  pause(p) { if (ac) p ? ac.suspend() : ac.resume(); },
};
const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
function tone(type, f0, f1, d, v, t = 0, dest = out) { if (!ac) return; t += ac.currentTime; const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); env(g, t, .006, v, d); o.connect(g).connect(dest); o.start(t); o.stop(t + d + .05); }
function noise(f, q, d, v, t = 0, type = 'bandpass', dest = out) { if (!ac) return; t += ac.currentTime; const s = ac.createBufferSource(); s.buffer = noiseBuf; const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = ac.createGain(); env(g, t, .004, v, d); s.connect(b).connect(g).connect(dest); s.start(t, Math.random() * .5); s.stop(t + d + .05); }

// 한글 모음을 보고 입 모양(포먼트)을 정해서 말하는 척한다.
const F = { 0: [800, 1300], 1: [550, 1900], 2: [750, 1700], 4: [600, 1000], 5: [480, 2000], 6: [550, 1400], 8: [450, 800], 9: [600, 1100], 11: [450, 1700], 12: [430, 1000], 13: [340, 800], 14: [480, 1100], 16: [330, 2000], 17: [320, 1200], 18: [350, 1400], 19: [360, 2000], 20: [300, 2400] };
export function vowelOf(ch) { const c = ch.charCodeAt(0) - 0xac00; if (c >= 0 && c < 11172) return ((c / 28) | 0) % 21; return ({ a: 0, e: 5, i: 20, o: 8, u: 13, y: 20 })[ch.toLowerCase()] ?? -1; }
export function speak(ch, pitch, robot, loud = 1) {
  if (!ac) return; const v = vowelOf(ch); if (v < 0) return;
  const [f1, f2] = F[v] || F[4], t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = robot ? 'square' : 'sawtooth';
  const p = pitch * (robot ? 1 : .94 + Math.random() * .14); o.frequency.setValueAtTime(p * 1.08, t); o.frequency.linearRampToValueAtTime(p * .95, t + .11); env(g, t, .012, 4.5 * loud, .13);
  for (const [f, q, k] of [[f1, 7, 1], [f2, 9, .6], [2900, 8, .16]]) { const b = ac.createBiquadFilter(), m = ac.createGain(); b.type = 'bandpass'; b.frequency.value = f * (pitch > 220 ? 1.15 : 1); b.Q.value = q; m.gain.value = k; o.connect(b).connect(m).connect(g); }
  g.connect(out); o.start(t); o.stop(t + .16);
}
export function scream(pitch, dur, robot) {
  if (!ac) return () => {}; const t = ac.currentTime, o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), g = ac.createGain(); o.type = robot ? 'square' : 'sawtooth';
  const p = pitch * 2.1; o.frequency.setValueAtTime(p * .8, t); o.frequency.linearRampToValueAtTime(p * 1.35, t + .25); o.frequency.exponentialRampToValueAtTime(p * .62, t + dur); l.frequency.value = 7.5; lg.gain.value = p * .05; l.connect(lg).connect(o.frequency);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.3, t + .06); g.gain.setValueAtTime(.3, t + dur * .6); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  for (const [f, q, k] of [[900, 4, 1], [1400, 6, .7], [3000, 7, .25]]) { const b = ac.createBiquadFilter(), m = ac.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; m.gain.value = k; o.connect(b).connect(m).connect(g); }
  g.connect(out); o.start(t); l.start(t); o.stop(t + dur + .1); l.stop(t + dur + .1);
  return () => { const n = ac.currentTime; g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(.0001, n, .05); };
}
export const sfx = {
  push() { tone('sine', 220, 45, .22, .9); noise(900, .8, .12, .9); noise(200, 1, .18, .7, .01); },
  boing(v = 1) { if (!ac) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(330, t + .5); l.frequency.setValueAtTime(22, t); l.frequency.linearRampToValueAtTime(8, t + .5); lg.gain.value = 45; l.connect(lg).connect(o.frequency); env(g, t, .01, .35 * v, .6); o.connect(g).connect(out); o.start(t); l.start(t); o.stop(t + .7); l.stop(t + .7); },
  wind(d = 1.6) { noise(700, .7, d, .22); },
  shutter() { noise(3200, 1.5, .04, .9); noise(2200, 1.5, .05, .8, .09); tone('square', 1900, 1900, .05, .12, .02); },
  gag() { tone('triangle', 500, 1500, .2, .35); tone('triangle', 900, 2200, .16, .2, .07); },
  stamp() { tone('sine', 150, 50, .14, .9); noise(500, 1, .07, .7); },
  good() { [523, 659, 784, 1047].forEach((f, i) => tone('square', f, f, .12, .13, i * .07)); },
  bad() { [330, 311, 294, 277].forEach((f, i) => tone('sawtooth', f, f * .97, i === 3 ? .5 : .2, .16, i * .2)); },
  heart() { tone('sine', 62, 42, .12, .3); tone('sine', 56, 40, .1, .2, .16); },
  tap() { tone('square', 660, 880, .06, .3); },
  walk() { noise(260, 2, .05, .35); },
  splash() { noise(1200, .5, .5, .5); },
  crowd() { noise(1100, .6, .9, .25); },
};
// 관광버스 뽕짝. 직접 만든 가락 8마디.
const S = [57, 0, 60, 62, 64, 0, 64, 0, 67, 64, 62, 60, 62, 0, 0, 0, 62, 0, 64, 62, 60, 0, 57, 0, 60, 62, 60, 57, 55, 0, 0, 0, 57, 0, 60, 62, 64, 0, 67, 0, 69, 67, 64, 62, 64, 0, 0, 0, 67, 64, 62, 60, 62, 0, 64, 62, 60, 57, 55, 57, 57, 0, 0, 0];
const B = [45, 45, 43, 43, 45, 45, 40, 45];
let step = 0, next = 0, timer, level = 0;
const hz = n => 440 * 2 ** ((n - 69) / 12);
export const Music = {
  start() { if (!ac || timer) return; next = ac.currentTime + .1; timer = setInterval(() => {
    if (ac.state !== 'running') return; if (next < ac.currentTime) next = ac.currentTime + .05;
    while (next < ac.currentTime + .25) { const t = next - ac.currentTime, i = step % 64, b = B[(i / 8) | 0];
      if (i % 4 === 0) tone('triangle', hz(b - (i % 8 ? 5 : 0)), hz(b - (i % 8 ? 5 : 0)), .2, .5, t, music);
      if (i % 4 === 2) { for (const k of [12, 15, 19]) tone('square', hz(b + k), hz(b + k), .07, .07, t, music); noise(2500, 1, .05, .25, t, 'bandpass', music); }
      if (i % 2 === 0) noise(8000, 1, .025, .12, t, 'highpass', music);
      const n = S[i]; if (n) { tone('sawtooth', hz(n + 12), hz(n + 12), .17, .11, t, music); tone('square', hz(n + 12.07), hz(n + 12.07), .15, .05, t, music); }
      next += .135; step++; }
  }, 60); },
  level(v) { level = v; if (ac) music.gain.setTargetAtTime(v, ac.currentTime, .15); },
};
