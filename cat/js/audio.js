// 모든 소리는 WebAudio로 즉석에서 만든다. 파일이 하나도 없다.
const Snd = (() => {
  let ac, out, mus, muted = false, step = 0, next = 0, timer = 0, tempo = 1, song = null, duck = 1;
  const init = () => {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); const cmp = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = muted ? 0 : .8; out.connect(cmp); cmp.connect(ac.destination);
    mus = ac.createGain(); mus.gain.value = .5; mus.connect(out);
  };
  const env = (v, t, a, d, dst = out) => { const e = ac.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(v, t + a); e.gain.exponentialRampToValueAtTime(.0001, t + a + d); e.connect(dst); return e; };
  const tone = (f, t, d, { type = 'triangle', v = .2, to, a = .005, dst } = {}) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); o.connect(env(v, t, a, d, dst)); o.start(t); o.stop(t + a + d + .05); };
  let nb; const noise = (t, d, { f = 1000, q = 1, v = .2, type = 'bandpass', to, dst } = {}) => {
    if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const x = nb.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; const b = ac.createBiquadFilter(); b.type = type; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); b.Q.value = q; s.connect(b); b.connect(env(v, t, .004, d, dst)); s.start(t, Math.random() * .5); s.stop(t + d + .05);
  };
  // 포먼트 합성: 모음 공명 주파수로 "고양이가 했어요"를 무표정하게 말한다
  const V = { o: [430, 830, 2500], ya: [760, 1350, 2600], i: [300, 2250, 3000], a: [780, 1300, 2600], e: [520, 1900, 2600], eo: [580, 1000, 2550], yo: [430, 950, 2500], u: [330, 800, 2400], ng: [280, 900, 2200] };
  function say(syl, { p = 150, sp = .135, v = .95 } = {}) {
    if (!ac) return; let t = ac.currentTime + .02; const o = ac.createOscillator(), sum = ac.createGain(); o.type = 'sawtooth'; sum.gain.value = v;
    const end = t + syl.length * sp + .1, fs = [0, 1, 2].map(i => { const b = ac.createBiquadFilter(), k = ac.createGain(); b.type = 'bandpass'; b.Q.value = [6, 10, 12][i]; k.gain.value = [1, .7, .28][i]; o.connect(b); b.connect(k); k.connect(sum); return b; });
    const e = ac.createGain(); e.gain.value = 0; sum.connect(e); e.connect(out);
    syl.forEach(([c, w, q = 1], i) => {
      const s = t + i * sp, L = i === syl.length - 1 ? sp * 1.5 : sp; if (c === 'g') noise(s, .025, { f: 1500, v: .16 }); if (c === 'h') noise(s, .07, { f: 1800, q: .6, v: .14 }); if (c === 's') noise(s - .03, .07, { f: 6000, q: 1.5, v: .1 });
      const on = s + (c ? .03 : 0); e.gain.setTargetAtTime(1, on, .008); e.gain.setTargetAtTime(c || i === syl.length - 1 ? 0 : .6, s + L * .82, .014); o.frequency.setTargetAtTime(p * q, on, .02); V[w].forEach((f, k) => fs[k].frequency.setTargetAtTime(f, on, w[0] === 'y' ? .035 : .014));
    }); e.gain.setTargetAtTime(0, end, .02); o.start(t); o.stop(end + .2);
  }
  const fx = {
    blame: p => say([['g', 'o', 1.05], ['', 'ya', 1.15], ['', 'i', 1.1], ['g', 'a', 1], ['h', 'e', 1.12], ['s', 'eo', .98], ['', 'yo', .85]], { p: p || 165 }),
    who: () => say([['', 'i', .9], ['g', 'eo', 1], ['', 'u', 1], ['g', 'a', 1.5]], { p: 120, sp: .12 }),
    meow: (m = 1) => { const t = ac.currentTime, o = ac.createOscillator(), b = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(420 * m, t); o.frequency.linearRampToValueAtTime(720 * m, t + .12); o.frequency.linearRampToValueAtTime(380 * m, t + .5); b.type = 'bandpass'; b.Q.value = 3; b.frequency.setValueAtTime(700, t); b.frequency.linearRampToValueAtTime(1900, t + .16); b.frequency.linearRampToValueAtTime(700, t + .5); o.connect(b); b.connect(env(.55, t, .05, .5)); o.start(t); o.stop(t + .6); },
    hiss: () => { const t = ac.currentTime; noise(t, .5, { f: 4500, q: .7, v: .4 }); fx.meow(1.5); },
    step: () => { const t = ac.currentTime; tone(95, t, .12, { to: 48, type: 'sine', v: .8 }); noise(t, .05, { f: 300, v: .25 }); },
    door: () => { const t = ac.currentTime; noise(t, .1, { f: 500, v: .7 }); tone(140, t, .18, { to: 60, v: .6 }); },
    sting: () => { const t = ac.currentTime;[196, 207, 293].forEach(f => tone(f, t, .5, { type: 'sawtooth', v: .1 })); },
    caught: () => { const t = ac.currentTime;[392, 370, 349, 262].forEach((f, i) => tone(f, t + i * .17, i === 3 ? .6 : .16, { type: 'square', v: .13, to: i === 3 ? 180 : f })); noise(t, .2, { f: 900, v: .4 }); },
    perfect: () => { const t = ac.currentTime;[784, 1047, 1568].forEach((f, i) => tone(f, t + i * .06, .25, { v: .2 })); },
    phew: () => noise(ac.currentTime, .35, { f: 1400, to: 500, q: 1, v: .18 }),
    win: () => { const t = ac.currentTime;[523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, t + i * .11, .25, { type: 'square', v: .1 })); },
    stamp: () => { const t = ac.currentTime; tone(110, t, .2, { to: 40, type: 'sine', v: 1 }); noise(t, .08, { f: 800, v: .5 }); },
    pop: () => tone(500, ac.currentTime, .08, { to: 900, v: .2 }),
    munch: () => { const t = ac.currentTime; noise(t, .06, { f: 1700, q: 1.4, v: .6 }); noise(t + .09, .05, { f: 1100, q: 1.4, v: .45 }); },
    key: () => noise(ac.currentTime, .025, { f: 2600 + Math.random() * 900, q: 3, v: .35 }),
    hit: () => { const t = ac.currentTime; noise(t, .12, { f: 600, v: .45 }); tone(220, t, .12, { to: 90, type: 'square', v: .1 }); },
    drum: () => { const t = ac.currentTime, k = fx.beat = ((fx.beat ?? -1) + 1) % 4; if (k % 2 === 0) { tone(150, t, .16, { to: 45, type: 'sine', v: .8 }); noise(t, .02, { f: 1800, v: .2 }); } else { noise(t, .13, { f: 2200, q: .6, v: .45 }); tone(210, t, .07, { to: 150, v: .2 }); } noise(t, .04, { f: 8000, q: 1, v: .16 }); if (k === 3) noise(t + .09, .3, { f: 6500, q: .5, v: .16 }); },
    broom: () => { const t = ac.currentTime;[0, .13, .26].forEach(d => { tone(120, t + d, .09, { to: 62, type: 'square', v: .28 }); noise(t + d, .04, { f: 500, v: .5 }); }); },
    pluck: () => tone(700 + Math.random() * 300, ac.currentTime, .09, { to: 1500, type: 'sine', v: .35 }),
    stick: () => { const t = ac.currentTime; noise(t, .07, { f: 3200, q: .8, v: .3 }); tone(300, t + .03, .05, { v: .15 }); },
    draw: () => noise(ac.currentTime, .11, { f: 3800, to: 2200, q: 4, v: .25 }),
    cash: () => { const t = ac.currentTime; tone(1320, t, .1, { type: 'square', v: .07 }); tone(1760, t + .07, .2, { type: 'square', v: .07 }); },
    crash: () => { const t = ac.currentTime; noise(t, .3, { f: 5000, q: .5, v: .35 });[2100, 3300, 2700].forEach((f, i) => tone(f, t + i * .03, .2, { type: 'sine', v: .1 })); },
    snore: () => { const t = ac.currentTime; noise(t, .75, { f: 240, to: 130, q: 1.6, v: 2.6 }); tone(62, t, .6, { type: 'sawtooth', to: 48, v: .12, a: .15 }); },
    chalk: () => { const t = ac.currentTime; for (let i = 0; i < 2; i++) noise(t + i * .1, .05, { f: 2900, q: 3, v: .6 }); },
    gavel: () => { const t = ac.currentTime;[0, .2].forEach(d => { tone(420, t + d, .09, { to: 180, type: 'square', v: .3 }); noise(t + d, .05, { f: 1200, v: .5 }); }); },
    ping: () => { const t = ac.currentTime; tone(880, t, .12, { v: .2 }); tone(1175, t + .09, .2, { v: .2 }); },
    ufo: () => { const t = ac.currentTime; for (let i = 0; i < 4; i++) tone(500, t + i * .12, .1, { to: 900, type: 'sine', v: .2 }); },
    paper: () => noise(ac.currentTime, .22, { f: 2400, to: 5000, q: .6, v: .2 }),
    bell: () => { const t = ac.currentTime; tone(988, t, .35, { type: 'sine', v: .3 }); tone(784, t + .25, .5, { type: 'sine', v: .3 }); },
    fart: (h = 0) => { const t = ac.currentTime, o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), b = ac.createBiquadFilter(), f = 75 + Math.random() * 30 + h * 16; o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * (.7 + Math.random() * .5), t + .28); l.frequency.value = 26 + Math.random() * 14; lg.gain.value = 26; l.connect(lg); lg.connect(o.frequency); b.type = 'lowpass'; b.frequency.value = 420 + h * 220; b.Q.value = 4; o.connect(b); b.connect(env(.3 + Math.min(.35, h * .12), t, .015, .3)); o.start(t); l.start(t); o.stop(t + .36); l.stop(t + .36); },
    trumpet: () => { const t = ac.currentTime;[523, 523, 784].forEach((f, i) => tone(f, t + i * .11, i === 2 ? .25 : .08, { type: 'sawtooth', v: .17 })); },
    chance: () => { const t = ac.currentTime;[659, 784, 988, 1319].forEach((f, i) => tone(f, t + i * .05, .14, { type: 'square', v: .08 })); },
    purr: () => { const t = ac.currentTime; for (let i = 0; i < 9; i++) noise(t + i * .045, .03, { f: 180, q: 1, v: .7 }); },
    thunk: () => { const t = ac.currentTime; tone(160, t, .1, { to: 70, type: 'square', v: .22 }); noise(t, .04, { f: 1400, v: .3 }); tone(880, t + .09, .09, { v: .12 }); },
    siren: () => tone(600, ac.currentTime, .5, { to: 950, type: 'triangle', v: .2 }),
  };
  // 까치발 걷는 듯한 피치카토 배경음악
  const SONGS = {
    sneak: { b: [45, 0, 52, 0, 45, 0, 51, 0, 43, 0, 50, 0, 44, 0, 51, 0], m: [0, 0, 69, 0, 72, 71, 0, 69, 0, 0, 68, 0, 71, 0, 64, 0, 0, 0, 69, 0, 72, 74, 0, 75, 74, 0, 72, 0, 68, 0, 0, 0], bpm: 112 },
    space: { b: [41, 0, 0, 48, 0, 0, 53, 0, 39, 0, 0, 46, 0, 0, 51, 0], m: [72, 0, 77, 0, 79, 0, 0, 84, 0, 0, 82, 0, 77, 0, 0, 0], bpm: 104 },
    court: { b: [38, 0, 45, 0, 38, 0, 46, 0, 37, 0, 45, 0, 36, 0, 45, 0], m: [62, 0, 65, 64, 0, 62, 0, 61, 0, 0, 69, 0, 67, 65, 64, 0], bpm: 100 },
    title: { b: [48, 0, 55, 0, 52, 0, 55, 0, 53, 0, 57, 0, 55, 0, 59, 0], m: [76, 0, 0, 79, 0, 76, 72, 0, 0, 74, 77, 0, 74, 0, 71, 0, 72, 0, 76, 0, 79, 0, 84, 0, 0, 81, 79, 0, 74, 0, 0, 0], bpm: 120 },
  };
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  const tick = () => {
    if (!ac || !song || ac.state !== 'running') return; const s = SONGS[song]; if (next < ac.currentTime) next = ac.currentTime + .05;
    while (next < ac.currentTime + .15) { const b = s.b[step % s.b.length], m = s.m[step % s.m.length]; if (b) tone(hz(b), next, .16, { v: .5, dst: mus }); if (m) tone(hz(m), next, .12, { type: 'square', v: .07, dst: mus }); if (step % 4 === 2) noise(next, .03, { f: 7000, v: .09, dst: mus }); step++; next += 60 / (s.bpm * tempo) / 2; }
  };
  // 기기에 한국어 음성이 있으면 진짜 기계 목소리로 읽는다. 없으면 합성음.
  let vo = null; const voices = () => { try { vo = speechSynthesis.getVoices().find(v => /^ko/i.test(v.lang)) || null; } catch (e) { } }; try { voices(); speechSynthesis.onvoiceschanged = voices; } catch (e) { }
  const tts = (txt, { pitch = 1, rate = 1.05 } = {}) => { if (muted || !vo) return false; try { const u = new SpeechSynthesisUtterance(txt); u.voice = vo; u.lang = vo.lang; u.pitch = pitch; u.rate = rate; speechSynthesis.cancel(); speechSynthesis.speak(u); return true; } catch (e) { return false; } };
  return {
    tts, init, play: (k, ...a) => { if (ac && !muted && ac.state === 'running') try { fx[k](...a); } catch (e) { console.warn(k, e); } },
    music: n => { if (song !== n) { song = n; step = 0; } if (!timer) timer = setInterval(tick, 40); }, tempo: v => tempo = v,
    hush: v => { if (ac) mus.gain.setTargetAtTime(v ? 0.0001 : .5, ac.currentTime, v ? .01 : .15); },
    mute: v => { muted = v; if (ac) out.gain.value = v ? 0 : .8; }, get muted() { return muted; },
    suspend: v => { if (ac) v ? ac.suspend() : ac.resume(); }, names: Object.keys(fx),
  };
})();
