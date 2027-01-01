// 소리는 전부 즉석에서 만든다. 음원 파일 없음.
let ac, out, music, wind, windG, scrape, scrapeG, noiseB, timer; export let muted = false;
const now = () => ac.currentTime;
export function start() {
  if (ac) { ac.resume?.(); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination); out = ac.createGain(); out.gain.value = muted ? 0 : .8; out.connect(comp);
  music = ac.createGain(); music.gain.value = .3; music.connect(out);
  noiseB = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const loop = (type, f, q) => { const n = ac.createBufferSource(); n.buffer = noiseB; n.loop = true; const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = ac.createGain(); g.gain.value = 0; n.connect(b).connect(g).connect(out); n.start(); return [b, g]; };
  [wind, windG] = loop('bandpass', 500, .6); [scrape, scrapeG] = loop('highpass', 2600, .5);
  next = now() + .1; timer = setInterval(tick, 60);
}
export function mute(m) { muted = m; if (out) out.gain.setTargetAtTime(m ? 0 : .8, now(), .02); }
export const suspend = () => ac?.suspend?.(), resume = () => ac?.resume?.();
export function ride(v, turn, on) { if (!ac) return; const t = now(); windG.gain.setTargetAtTime(on ? Math.min(.22, v * .007) : .015, t, .15); wind.frequency.setTargetAtTime(300 + v * 32, t, .15); scrapeG.gain.setTargetAtTime(on ? turn * .1 : 0, t, .05); }
function tone(f, t, l, type = 'square', g = .2, to = f, dest = out) { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + l); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.001, t + l); o.connect(a).connect(dest); o.start(t); o.stop(t + l + .02); }
function noise(t, l, f, g = .3, type = 'lowpass', dest = out) { const n = ac.createBufferSource(); n.buffer = noiseB; const b = ac.createBiquadFilter(), a = ac.createGain(); b.type = type; b.frequency.value = f; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.001, t + l); n.connect(b).connect(a).connect(dest); n.start(t, Math.random()); n.stop(t + l); }
// 사람 목소리 비슷한 것: 톱니파를 모음 포먼트로 거른다. pts = [[시간, 음높이, 모음, 크기]]
const VOW = { a: [850, 1250, 2700], i: [300, 2250, 3000], o: [480, 850, 2500], u: [340, 760, 2300], e: [560, 1800, 2550], y: [480, 1500, 2500] };
function voice(pts, len, vol = .5, rough = 0) {
  if (!ac) return; const t = now(), o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; const vib = ac.createOscillator(), vg = ac.createGain(); vib.frequency.value = rough ? 38 : 7; vg.gain.value = rough || 9; vib.connect(vg).connect(o.frequency); g.gain.setValueAtTime(0, t);
  const F = [0, 1, 2].map(i => { const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = [6, 9, 10][i]; const a = ac.createGain(); a.gain.value = [1, .7, .35][i] * vol * 2.2; g.connect(b).connect(a).connect(out); return b; });
  for (const [k, f, v, a] of pts) { o.frequency.linearRampToValueAtTime(f, t + k); g.gain.linearRampToValueAtTime(a, t + k + .02); VOW[v].forEach((x, i) => F[i].frequency.linearRampToValueAtTime(x, t + k + .02)); }
  g.gain.linearRampToValueAtTime(0, t + len); o.connect(g); o.start(t); vib.start(t); o.stop(t + len + .05); vib.stop(t + len + .05);
}
const R = (a, b) => a + Math.random() * (b - a);
export const sfx = {
  shout() { const k = R(.95, 1.1); voice([[0, 330 * k, 'i', .9], [.1, 350 * k, 'i', .2], [.13, 430 * k, 'y', 1], [.25, 440 * k, 'y', .3], [.28, 560 * k, 'o', 1], [.62, 470 * k, 'o', .8]], .72, .55); },
  scream() { const k = R(.9, 1.15); voice([[0, 420 * k, 'u', .8], [.1, 720 * k, 'a', 1], [.5, 790 * k, 'a', 1], [1.15, 300 * k, 'a', .6]], 1.25, .5); },
  talk(pitch = 1) { const p = 210 * pitch, v = 'aioue'; const a = []; for (let i = 0; i < 4; i++) { a.push([i * .09, p * R(.9, 1.3), v[Math.random() * 5 | 0], .7], [i * .09 + .06, p, 'e', .15]); } voice(a, .4, .32); },
  gorani() { voice([[0, 520, 'e', 1], [.08, 1050, 'a', 1], [.5, 900, 'e', 1], [.62, 1150, 'a', 1], [1.1, 480, 'e', .5]], 1.2, .4, 160); },
  hit(big = 1) { if (!ac) return; const t = now(); noise(t, .4, 900, 2.6 * big); noise(t, .08, 3500, 1.4 * big, 'bandpass'); tone(170, t, .34, 'sine', 1.5 * big, 38); tone(900, t, .1, 'triangle', .6, 300); },
  thud(v) { if (!ac) return; noise(now(), .16, 420, Math.min(1.6, v * .18)); },
  near(n) { if (!ac) return; const t = now(), f = 520 * 2 ** (Math.min(n, 12) * 2 / 12); noise(t, .24, 1800, .6, 'bandpass'); tone(f, t, .13, 'triangle', .5); tone(f * 1.5, t + .07, .2, 'triangle', .45); },
  jump() { if (!ac) return; tone(260, now(), .35, 'triangle', .7, 900); },
  land() { if (!ac) return; noise(now(), .25, 900, 1.6); },
  net() { if (!ac) return; tone(190, now(), .25, 'triangle', .9, 90); },
  gavel(ok) { if (!ac) return; const t = now(); for (const k of [0, .17]) { noise(t + k, .07, 1500, .5); tone(260, t + k, .09, 'triangle', .5, 150); } if (ok) [523, 659, 784, 1047].forEach((f, i) => tone(f, t + .32 + i * .07, .2, 'triangle', .22)); else [330, 311, 294, 262].forEach((f, i) => tone(f, t + .32 + i * .14, i === 3 ? .5 : .16, 'sawtooth', .1)); },
  heal() { if (!ac) return; const t = now(); [392, 523, 659, 784].forEach((f, i) => tone(f, t + i * .06, .25, 'sine', .25)); noise(t, .5, 5200, .12, 'highpass'); },
  warn() { if (!ac) return; const t = now(); for (let i = 0; i < 3; i++) tone(880, t + i * .13, .08, 'square', .1); voice([[0, 300, 'i', .6], [.12, 500, 'y', .9], [.3, 620, 'o', 1], [1, 560, 'o', .7]], 1.1, .28); },
  strike() { if (!ac) return; const t = now(); for (let i = 0; i < 12; i++) { noise(t + .05 + i * .07 * R(.5, 1.2), .09, R(900, 2600), .4, 'bandpass'); tone(R(300, 800), t + .05 + i * .07, .06, 'triangle', .2); } },
  splash() { if (!ac) return; const t = now(); noise(t + .3, 1.1, 1400, .8); tone(300, t + .3, .4, 'sine', .3, 70); },
  tap() { if (!ac) return; tone(700, now(), .06, 'triangle', .2, 900); },
};
// ── 뽕짝. 코스가 쉬워질수록(=어려워질수록) 빨라지고 반음씩 올라간다 ──
let next = 0, step = 0; export const song = { on: false, level: 0, duck: 1 };
const BASS = [[45, 52], [45, 52], [50, 57], [45, 52], [53, 48], [43, 50], [40, 47], [45, 52]], CH = [[57, 60, 64], [57, 60, 64], [57, 62, 65], [57, 60, 64], [57, 60, 65], [55, 59, 62], [56, 59, 62], [57, 60, 64]];
const MEL = '69 . 69 72 76 . 74 72 | 74 . 72 69 . . 67 69 | 74 . 74 77 76 . 74 72 | 76 . . . . . 76 79 | 81 . 79 77 76 . 74 72 | 74 . 76 74 71 . 67 71 | 76 . 74 71 68 . 71 74 | 72 . 69 . 69 . . .'.replace(/\| /g, '').split(' ');
const hz = n => 440 * 2 ** ((n - 69) / 12);
function tick() {
  if (!ac || ac.state !== 'running') return; music.gain.setTargetAtTime(song.on ? .3 * song.duck : 0, now(), .1);
  if (next < now() - .3) next = now() + .05;
  const len = 60 / (136 + song.level * 9) / 2;
  while (next < now() + .2) {
    if (song.on) { const b = (step >> 3) % 8, i = step & 7, tr = song.level, t = next;
      if (i % 2 === 0) { tone(hz(BASS[b][(i >> 1) % 2] + tr), t, len * 1.5, 'triangle', .75, undefined, music); if (i % 4 === 0) { tone(120, t, .12, 'sine', .8, 45, music); } else noise(t, .1, 1900, .3, 'bandpass', music); }
      else { for (const n of CH[b]) tone(hz(n + tr), t, len * .55, 'sawtooth', .085, undefined, music); noise(t, .04, 7000, .16, 'highpass', music); }
      const m = MEL[step % 64]; if (m !== '.') { let h = 1; while (MEL[(step + h) % 64] === '.' && h < 4) h++; const f = hz(+m + tr); tone(f * .97, t, len * h * .95, 'square', .13, f, music); tone(f * 2, t, len * h * .7, 'triangle', .09, undefined, music); }
      step++; }
    next += len;
  }
}
