// 소리도 전부 합성한다.
let ac, master, music, noiseBuf, muted = false, wind, loopT, step = 0, tempo = 1;
const now = () => ac.currentTime;
export function initAudio() {
  if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  try { ac = new C(); } catch { return; }
  const comp = ac.createDynamicsCompressor(); master = ac.createGain(); master.gain.value = muted ? 0 : 0.8; master.connect(comp); comp.connect(ac.destination);
  music = ac.createGain(); music.gain.value = 0.2; music.connect(master);
  noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const n = ac.createBufferSource(); n.buffer = noiseBuf; n.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 500; f.Q.value = 0.7; const g = ac.createGain(); g.gain.value = 0; n.connect(f).connect(g).connect(master); n.start(); wind = { f, g };
  loopT = now() + 0.1; setInterval(seq, 60);
}
export function setMuted(m) { muted = m; if (ac) master.gain.setTargetAtTime(m ? 0 : 0.8, now(), 0.02); }
export function setWind(v) { if (!ac) return; wind.g.gain.setTargetAtTime(Math.min(0.35, v * 0.35), now(), 0.05); wind.f.frequency.setTargetAtTime(300 + v * 1100, now(), 0.05); }
function osc(type, f0, f1, dur, vol = 0.3, t0 = 0, out = master) { if (!ac) return; const t = now() + t0, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02); return o; }
function noise(dur, f0, f1, vol = 0.4, t0 = 0, type = 'lowpass', q = 1) { if (!ac) return; const t = now() + t0, n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = noiseBuf; n.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); n.connect(f).connect(g).connect(master); n.start(t, Math.random()); n.stop(t + dur + 0.02); }
let yell;
export function scream(pitch = 1) { // "으아아아"
  if (!ac) return; hush(); const t = now(), o = ac.createOscillator(), v = ac.createOscillator(), vg = ac.createGain(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(300 * pitch, t); o.frequency.linearRampToValueAtTime(560 * pitch, t + 0.25); o.frequency.linearRampToValueAtTime(330 * pitch, t + 3.5); v.frequency.value = 9; vg.gain.value = 22 * pitch; v.connect(vg).connect(o.frequency);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.17, t + 0.06); g.gain.linearRampToValueAtTime(0.1, t + 3.5);
  for (const [f, q, a] of [[850, 7, 1], [1250, 8, 0.7], [2800, 9, 0.35]]) { const b = ac.createBiquadFilter(), bg = ac.createGain(); b.type = 'bandpass'; b.frequency.value = f * (0.85 + pitch * 0.15); b.Q.value = q; bg.gain.value = a * 2; o.connect(b).connect(bg).connect(g); } g.connect(master); o.start(); v.start(); yell = { o, v, g };
}
export function hush() { if (!yell) return; const t = now(); yell.g.gain.cancelScheduledValues(t); yell.g.gain.setTargetAtTime(0, t, 0.03); yell.o.stop(t + 0.2); yell.v.stop(t + 0.2); yell = null; }
export const sfx = {
  click: () => osc('triangle', 700, 1000, 0.07, 0.25), jump: () => { osc('sine', 260, 720, 0.18, 0.3); },
  boing: () => { if (!ac) return; const o = osc('triangle', 190, 90, 0.6, 0.45), l = ac.createOscillator(), g = ac.createGain(); l.frequency.value = 17; g.gain.value = 60; l.connect(g).connect(o.frequency); l.start(); l.stop(now() + 0.6); },
  splash: () => { noise(0.45, 2600, 300, 0.55); osc('sine', 260, 70, 0.25, 0.4); for (let i = 0; i < 4; i++) osc('sine', 500 + Math.random() * 500, 1200, 0.07, 0.12, 0.12 + i * 0.07); },
  thud: () => osc('sine', 130, 45, 0.25, 0.6), splat: () => { noise(0.25, 900, 120, 0.8); osc('sine', 160, 40, 0.3, 0.6); },
  seed: n => osc('triangle', 880 * 2 ** ((n % 8) * 2 / 12), 1400 * 2 ** ((n % 8) * 2 / 12), 0.13, 0.22),
  slurp: () => { noise(0.85, 400, 3400, 0.45, 0, 'bandpass', 4); for (let i = 0; i < 10; i++) osc('sawtooth', 110 + i * 22, 170 + i * 30, 0.05, 0.05, i * 0.08); },
  crunch: () => { for (let i = 0; i < 6; i++) noise(0.07, 3200, 900, 0.5, i * 0.13 + Math.random() * 0.03, 'bandpass', 1.4); },
  good: n => [0, 4, 7, 12].slice(0, n + 1).forEach((s, i) => osc('triangle', 523 * 2 ** (s / 12), 523 * 2 ** (s / 12), 0.28, 0.25, i * 0.09)),
  bad: () => [[330, 0], [294, 0.17], [220, 0.34]].forEach(([f, t]) => osc('square', f, f * 0.94, 0.26, 0.1, t)),
  pour: () => noise(0.7, 700, 500, 0.5), bite: () => { noise(0.09, 3500, 900, 0.7); noise(0.09, 3000, 800, 0.6, 0.13); }, fly: () => { osc('sawtooth', 210, 260, 0.5, 0.13); }, ping: () => osc('sine', 1320, 1320, 0.16, 0.2),
};
// 뿅뿅거리는 배경음. 코스마다 음높이와 빠르기가 조금 다르다.
let key = 0; export function setTune(c) { key = [0, 3, -2, 5, -4, -5, 7][c] || 0; tempo = [1, 1.05, 1.02, 0.96, 1, 1.15, 0.85][c] || 1; }
const BASS = [0, 7, 0, 7, 5, 12, 5, 12, 9, 4, 9, 4, 7, 2, 7, 11], MEL = [12, null, 16, 14, 12, null, 9, null, 17, null, 16, 14, 12, 14, 16, null, 21, null, 19, 16, 12, null, 16, null, 14, 16, 14, 11, 7, null, null, null];
function seq() { if (muted || document.hidden) { loopT = now() + 0.1; return; } if (loopT < now() - 0.5) loopT = now(); while (loopT < now() + 0.15) { const d = loopT - now(), b = 0.2 / tempo, hz = s => 220 * 2 ** ((s + key) / 12); if (step % 2 === 0) osc('triangle', hz(BASS[(step >> 1) % 16] - 12), hz(BASS[(step >> 1) % 16] - 12), 0.22, 0.6, d, music); else osc('square', hz(BASS[(step >> 1) % 16] + 4), hz(BASS[(step >> 1) % 16] + 4), 0.06, 0.12, d, music); const m = MEL[step % 32]; if (m !== null && step % 128 > 31) osc('square', hz(m), hz(m), 0.16, 0.16, d, music); step++; loopT += b; } }
