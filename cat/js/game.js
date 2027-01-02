// 게임 진행: 평화 → 예고 → 감시. 누르고 있으면 사고, 떼면 고양이.
const Game = (() => {
  const $ = id => document.getElementById(id), I = Ink, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const cv = $('cv'), ctx = cv.getContext('2d'), SCR = ['title', 'intro', 'list', 'result', 'fail', 'pause', 'ending', 'maker'];
  const PAW = c => `<svg viewBox="0 0 40 40" style="stroke-width:3"><g fill="${c}"><ellipse cx="20" cy="27" rx="10" ry="8"/><ellipse cx="8" cy="17" rx="4" ry="5"/><ellipse cx="15.500" cy="9" rx="4" ry="5"/><ellipse cx="24.500" cy="9" rx="4" ry="5"/><ellipse cx="32" cy="17" rx="4" ry="5"/></g></svg>`;
  const KEY = 'cat-did-it.v1'; let save = { stars: {}, skip: {}, clips: {}, hat: null, hot: false, best: 0, muted: false }; try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { } };
  const BLAME = '고양이가 했어요', PAT = 4.2, GONE = 1.9;

  let mode = 'title', sc = Scenes.list[0], idx = 0, S, run, down = false, W = 0, H = 0, dpr = 1, last = 0, clock = 0, endless = null, V = { l: -380, r: 380, t: 0, b: 1040, s: 1 };
  const newS = () => ({ state: 'away', k: 0, t: 0, open: 0, hold: 0, pop: 1, face: 'neutral', caught: 0 });
  const newRun = () => ({ p: 0, lives: 3, dur: 2.2, el: 0, pat: 1, gone: 0, perfect: 0, caughtN: 0, looks: 0, luck: 0, onos: [], think: null, held: 0, say: null, cap: null, shake: 0, floats: [], sfx: 0, sig: 0, idle: 0, started: false, revived: false, asked: false, replied: false, dbl: false, zoom: 0 });
  S = newS(); run = newRun();

  // ── 화면 전환 ──
  const show = m => { mode = m; $('pad').hidden = !['play', 'caught'].includes(m); $('why').hidden = m !== 'why'; SCR.forEach(x => $(x).hidden = x !== m); $('hud').hidden = !['play', 'intro', 'caught', 'finale', 'why'].includes(m); };
  const blameText = () => sc.blameText || BLAME;
  const home = () => { endless = null; down = false; sc = Scenes.list[0]; S = newS(); run = newRun(); Snd.music('title'); Snd.tempo(1); Snd.hush(false); labels(); show('title'); };
  const speed = () => endless ? 1 + endless.n * .07 : save.hot ? 1.35 : 1;
  function load(i) {
    idx = i; sc = Scenes.list[i]; const keep = endless ? run.lives : 3, rev = endless && run.revived; S = newS(); run = newRun(); run.lives = keep; run.revived = rev; down = false;
    run.dur = rnd(...sc.gap) * .8 + .6; $('iNo').textContent = endless ? `무한 발뺌 ${endless.n + 1}번째` : `${save.hot ? '매운맛 ' : ''}사건 ${i + 1}`; $('iTitle').textContent = sc.title; $('iText').textContent = sc.intro; const hw = sc.how || [['꾹 누르기', sc.verb], ['손 떼기', blameText() + '!']]; $('iHowA').textContent = hw[0][0]; $('iVerb').textContent = hw[0][1]; $('iHowB').textContent = hw[1][0]; $('iBlame').textContent = hw[1][1]; $('iPress').textContent = sc.lift ? '톡톡 눌러서 시작' : sc.quiz ? '눌러서 시작' : '꾹 눌러서 시작';
    $('iTip').textContent = sc.tip || '';
    $('goalName').textContent = sc.goal; $('padT').textContent = sc.verb; $('padS').textContent = sc.padHint ? sc.padHint : sc.quiz ? '초록일 때 누르세요' : `떼면 "${blameText()}"`; hud(true); Snd.music(sc.music); Snd.hush(false); show('intro');
  }
  let hl = -1, hp = '', pc = ''; function hud(force) { if (force || hl !== run.lives) { hl = run.lives; $('lives').innerHTML = [0, 1, 2].map(i => `<span class="${i < hl ? '' : 'off'}">${PAW('#ff9a3d')}</span>`).join(''); } const t = sc.fmt ? sc.fmt(run.p) : Math.floor(run.p * 100) + '%'; if (t !== hp || force) { hp = t; $('goalPct').textContent = t; $('goalBar').style.width = run.p * 100 + '%'; } $('goal').className = S.hold > 1.6 ? 'fast' : ''; const learn = !sc.quiz && !sc.lift && idx === 0 && !endless && run.looks < 2, st = sc.lift ? mode === 'play' && S.lift > 70 ? 'off' : '' : sc.quiz ? mode === 'play' && run.qs !== 'ask' ? 'warn' : '' : mode !== 'play' ? '' : S.state === 'look' ? 'warn' : S.chance ? 'luck' : learn && S.state === 'tell' && !run.fake && down ? 'off' : down ? 'on' : ''; if (st !== pc || force) { pc = st; $('pad').className = st; $('padT').textContent = st === 'off' ? sc.lift ? '얼른 올려!' : '지금 손 떼!' : st === 'warn' && learn ? '누르지 마!' : sc.verb; } }
  const say = (txt, d = 1.3) => run.say = { txt, t: 0, d }, cap = (txt, d = 1.3, size = 78) => run.cap = { txt, t: 0, d, size }, VAR = ['고양이가 또 했어요', '이번에도 고양이가', '얘가 원래 이래요', '저는 말렸어요', '제가 봤어요. 얘예요'], float = (txt, x, y, c = '#ffd23e', size = 46) => run.floats.push({ txt, x, y, c, size, t: 0 });

  // ── 규칙 ──
  function enter(st, dur) { S.state = st; S.k = 0; run.el = 0; run.dur = dur; }
  const rndStage = () => { let j; do j = Math.floor(Math.random() * Scenes.list.length); while (j === idx || Scenes.list[j].quiz || Scenes.list[j].lift); return j; };
  const ease = () => (1 - .22 * run.p) / speed();
  const TH = ['또 나야?', '츄르 세 개다', '변호사 불러줘', '난 잤는데', '이 집 나간다', '증거 남긴다', '한숨만 나온다', '집사 잘못 골랐다', '나 어제 목욕했는데', '월급도 안 주면서', '녹음 중이다', '착한 내가 참는다', '이건 좀 심하다', '이모가 보고 싶다'];
  function toAway(quick) {
    const lucky = !quick && !run.caughtNow && sc.chance && run.looks > 0 && run.p > .2 && run.p < .85 && run.luck < (endless ? 1 : 2) && Math.random() < .38; S.chance = lucky;
    enter('away', quick ? .42 : lucky ? 2.9 : rnd(...sc.gap) * ease()); if (lucky) { run.luck++; float(sc.chance, 0, 300, '#8dff9a', 54); run.floats[run.floats.length - 1].d = 1.8; Snd.play('chance'); }
    if (!quick && Math.random() < .5) run.think = { txt: pick(sc.think && Math.random() < .7 ? sc.think : TH), t: 0, d: 2.3 }; run.dbl = !!quick; S.face = 'neutral'; Snd.hush(false); }
  function look() {
    run.noisy = false; run.luckySub = false;     enter('look', rnd(...sc.look) + .35); S.face = 'suspicious'; run.asked = run.replied = false; run.looks++; Snd.hush(true); Snd.play('door');
    if (!down && run.clockRel != null && clock - run.clockRel < .38 && run.held > .5) { run.perfect++; run.p = Math.min(.999, run.p + .035); float('칼발뺌!', -60, 330, '#ffd23e', 84); Snd.play('perfect'); buzz(25); run.shake = .25; }
  }
  const buzz = p => { try { if (!Snd.muted) navigator.vibrate?.(p); } catch (e) { } };
  function caught(why) {
    if (!why && run.p0 != null && run.p - run.p0 > .01) { run.p = run.p0; float('방금 한 건 무효!', 0, 300, '#ff8f8f', 54); run.floats[run.floats.length - 1].d = 1.6; } // 들킨 순간에 쌓은 몫은 사라진다: 계속 누르기만 해서는 못 깬다
    S.chance = false; S.face = 'angry'; S.caught = 1; S.open = 1; S.state = 'look'; run.caughtN++; run.lives--; run.shake = .7; run.cap = null; say(why ? sc.flip ? '집사는 어디 갔어?!' : `그건 ${run.sub}${run.sub === '베개' ? '잖아' : run.sub === '식빵' ? '이잖아' : '잖아'}!!` : pick(sc.no), 2); cap(pick(['아.', '그게 아니라…', '잠깐만요', '억울합니다']), 1.7, 70); Snd.hush(true); Snd.play('caught'); enter('look', 1.75); buzz([60, 40, 120]); mode = 'caught'; hud(true);
  }
  function win() { show('finale'); run.gone = 0; S.chance = false; run.floats = []; run.think = null; down = false; S.hold = 0; run.p = 1; S.pop = 0; enter('look', 3.3); S.face = 'shock'; run.asked = run.replied = false; hud(true); Snd.hush(true); Snd.play('sting'); run.shake = .4; }
  function askWhy() { S.face = 'suspicious'; run.cap = null; say(sc.whyQ ? '한 말씀만 더요!' : pick(['…왜 그랬대?', '고양이가? 왜?', '이유가 뭐래?']), 9); Snd.play('who'); show('why'); $('whyQ').textContent = sc.whyQ || `${sc.flip ? '집사' : '고양이'}가 왜 그랬냐면요…`; $('whyB').innerHTML = ''; sc.why.forEach((w, i) => { const b = document.createElement('button'); b.textContent = `"${w.a}"`; b.onclick = () => choose(i); $('whyB').append(b); }); }
  function choose(i) { run.why = sc.why[i]; run.whyI = i; show('finale'); S.face = 'believe'; run.cap = null; say(run.why.r, 2.2); cap(run.why.a, 1.9, 62); run.el = 0; run.dur = endless ? 1.1 : 2; if (endless || !Snd.tts(run.why.a, { pitch: sc.flip ? 1.9 : 1, rate: 1.15 })) Snd.play('blame', 190); run.replied = true; run.gone = 0; }
  // ── 타이밍 무대: 바늘이 초록 칸에 있을 때 눌러 태연하게 대답한다 ──
  const Q = { zone: n => .32 - n * .03, pos: () => .5 + .5 * Math.sin(run.ph || 0) };
  function ask() { const n = run.q || 0; run.q = n; run.qs = 'ask'; run.qt = 0; run.ph = rnd(0, 6.28); const w = Q.zone(n); run.zc = rnd(.12 + w / 2, .88 - w / 2); S.face = 'suspicious'; S.caught = 0; S.talk = false; run.cap = null; S.open = 1; say(sc.quiz[n].q, 30); Snd.play('who'); Snd.hush(false); hud(true); }
  function answer() {
    if (run.qs !== 'ask' || run.qt < .25) return; const d = Math.abs(Q.pos() - run.zc), w = Q.zone(run.q); run.qt = 0;
    if (d <= w / 2 + .05) { const a = sc.quiz[run.q].a; run.qs = 'ok'; run.q++; run.p = run.q / sc.quiz.length; S.talk = true; S.face = 'believe'; say(pick(sc.ok), 1.5); cap(a, 1.6, 70); if (!Snd.tts(a, { pitch: sc.flip ? 1.9 : 1, rate: 1.2 })) Snd.play('blame', 165 * (sc.blameVoice || 1)); if (d < w * .17) { run.perfect++; float('완벽한 표정!', 0, 330, '#ffd23e', 76); Snd.play('perfect'); buzz(25); } hud(true); }
    else miss(pick(sc.no));
  }
  function miss(txt) { run.qs = 'bad'; run.qt = 0; run.caughtN++; run.lives--; S.face = 'angry'; S.caught = 1; run.shake = .6; say(txt, 1.5); cap(pick(['…땀입니다', '삑!', '아 그게', '목이 말라서요']), 1.5, 70); Snd.hush(true); Snd.play('caught'); buzz([60, 40, 120]); hud(true); }
  function quiz(dt) {
    if (!run.qs) ask(); run.qt += dt; S.open = 1; S.state = 'look'; S.pop = 1; S.beat = Math.abs(Math.sin(clock * (5 + run.q)));
    if (run.qs === 'ask') { const b = Math.floor((run.ph + 1.57) / 3.1416); run.ph += dt * (2.1 + run.q * .42) * speed(); if (Math.floor((run.ph + 1.57) / 3.1416) !== b) Snd.play('key'); if (run.qt > 9) miss('왜 대답을 못 하시죠?!'); }
    else if (run.qs === 'ok' && run.qt > 1.55) run.q >= sc.quiz.length ? (S.talk = false, win()) : ask();
    else if (run.qs === 'bad' && run.qt > 1.6) { S.caught = 0; run.lives <= 0 ? fail() : ask(); }
  }
  // ── 버티기 무대: 톡톡 눌러 흘러내리는 고양이를 받쳐 든다 ──
  const LOW = 165, TOP = -95;
  function hoist(dt) {
    S.open = 1; S.state = 'look'; S.pop = 1; run.qt = (run.qt || 0) + dt;
    if (run.qs === 'bad') { S.lift = Math.min(300, S.lift + 620 * dt); if (run.qt > 1.6) { S.caught = 0; if (run.lives <= 0) return fail(); run.qs = null; } return; }
    if (!run.qs) { run.qs = 'ask'; S.lift = -40; run.vy = 0; S.face = 'neutral'; run.calm = 0; Snd.hush(false); }
    run.vy += (430 + 420 * run.p) * speed() * dt; S.lift += run.vy * dt; if (S.lift < TOP) { S.lift = TOP; run.vy = 190; run.calm = 0; float('콩!', -140, 330, '#fff', 60); Snd.play('hit'); }
    run.p = Math.min(1, run.p + dt / sc.lift); hud(); const k = Math.min(sc.talks.length - 1, Math.floor(run.p * sc.talks.length)); if (k !== run.talk) { run.talk = k; say(sc.talks[k], 2.1); Snd.play('who'); }
    if ((run.calm += dt) > 5) { run.calm = 0; run.perfect++; float('안정적인 자세!', -40, 330, '#ffd23e', 64); Snd.play('perfect'); }
    if (S.lift > LOW) return miss(pick(sc.no)); if (run.p >= 1) { S.lift = 0; win(); }
  }
  function gauge() {
    const g = I.g, x = -330, w = 660, y = Math.min(V.b - 74, 1006), z = Q.zone(run.q), m = x + w * Q.pos(); I.rect(x - 12, y - 32, w + 24, 64, 30, '#fff', 7); I.rect(x, y - 20, w, 40, 18, '#e83b3b', 0); I.rect(x + w * (run.zc - z / 2 - .05), y - 20, w * (z + .1), 40, 4, '#ffd23e', 0); I.rect(x + w * (run.zc - z / 2), y - 20, w * z, 40, 4, '#37c463', 0);
    I.poly([[m, y + 14], [m - 20, y - 50], [m + 20, y - 50]], '#1d1a24', 5, '#fff');
  }
  function press() {
    Snd.init(); if (mode === 'title') { Snd.play('meow'); run.think = { txt: pick(TH), t: 0, d: 2 }; return; } if (mode === 'intro') { show('play'); run.started = true; } if (mode !== 'play') return; if (sc.lift) { if (run.qs !== 'bad') { run.vy = Math.min(run.vy || 0, 0) * .3 - 205; Snd.play('pop'); } return; } if (sc.quiz) { if (run.qs) answer(); return; } down = true; run.held = 0; run.p0 = run.p;
  }
  function release() { if (!down) return; down = false; if (sc.chunk) run.p = Math.floor(run.p * sc.chunk + 1e-6) / sc.chunk; if (mode !== 'play') return; S.pop = 0; run.held = S.hold; S.hold = 0; run.clockRel = clock; Snd.play('pop'); run.burst = 1; const r = run.looks > 1 ? Math.random() : 0; Chars.cf = r < .5 ? null : r < .7 ? 'dead' : r < .87 ? 'smug' : 'shock'; Chars.hf = r > .3 && r < .6 ? 'limp' : null; }

  function update(dt) {
    clock += dt; S.t += dt; S.pop = Math.min(1, S.pop + dt / .16); run.shake = Math.max(0, run.shake - dt);
    run.burst = Math.max(0, (run.burst || 0) - dt / .28); run.onos = run.onos.filter(o => (o.t += dt) < .6); const looking = S.state === 'look'; S.open = clamp(S.open + (looking ? dt / .09 : -dt / .16));
    for (const q of ['say', 'cap', 'think']) if (run[q] && (run[q].t += dt) > run[q].d) run[q] = null; run.floats = run.floats.filter(f => (f.t += dt / (f.d || 1)) < 1);
    if (mode === 'title' || mode === 'ending' || mode === 'maker') { S.hold = 0; return; }
    if (mode === 'why') { S.pop = 1; if (run.say) run.say.t = Math.min(run.say.t, .5); return; }
    if (!['play', 'caught', 'finale'].includes(mode)) return;
    if (mode === 'play' && sc.lift) return hoist(dt); if (mode === 'play' && sc.quiz) return quiz(dt);
    run.el += dt; S.k = clamp(run.el / run.dur);
    if (mode === 'caught') { if (run.el > run.dur) { S.caught = 0; down = false; S.hold = 0; S.pop = 0; run.pat = 1; run.gone = 0; if (run.lives <= 0) return fail(); mode = 'play'; toAway(); } return; }
    if (mode === 'finale') {
      if (!run.asked && run.el > .25) { run.asked = true; say(sc.ask[1] || sc.ask[0], 1.3); Snd.play('who'); }
      if (!run.replied && run.el > (endless ? .8 : 1.25)) { run.replied = true; Chars.cf = Chars.hf = null; cap(blameText(), 2.2, 104); if (endless || !Snd.tts(blameText(), { pitch: sc.flip ? 1.9 : 1 })) Snd.play('blame', 165 * (sc.blameVoice || 1)); S.pop = 0; run.zoom = 1; }
      if (!run.why) { if (run.el > (endless ? 2 : 2.7)) { snap(); endless ? choose(Math.floor(Math.random() * 3)) : askWhy(); } return; }
      if (run.el > run.dur) result(); return;
    }
    if (down) { // 사고 치는 중
      S.hold += dt; const m = 1 + clamp(S.hold / 2.4) * 1.25; run.p += dt / sc.time * m * (endless ? 1.9 : 1) * (S.chance ? 1.7 : 1); run.pat = clamp(run.pat + dt / 1.7);
      if ((run.sfx -= dt) <= 0) { run.sfx = sc.every / (.75 + m * .25); Snd.play(sc.sfx, S.hold); if (clock - (run.onoT || 0) > .24) { run.onoT = clock; run.onos.push({ w: pick(sc.ono), x: sc.onoAt[0] + rnd(-95, 95), y: sc.onoAt[1] + rnd(-60, 50), r: rnd(-.3, .3), s: 30 + m * 13, t: 0 }); } }
      if (sc.loud && S.hold > sc.loud && S.state === 'away' && !S.chance && !run.dbl) { S.k = 1; run.noisy = true; float('뿌아아앙!', 60, 560, '#d9f26a', 96); }
      if (run.p >= 1) { if (endless) { S.open = 1; } return win(); }
    } else if (!run.gone) { run.pat -= dt / (sc.pat || PAT) * (looking ? .45 : 1); if (run.pat <= 0) { run.pat = 0; run.gone = GONE; run.sub = pick(['무', '베개', '식빵']); S.pop = 0; Snd.play('hiss'); float(sc.flip ? '김집사 탈주!' : '억울이 탈주!', -40, 420, '#ff9a3d', 66); } }
    if (run.gone && !(looking && !sc.flip)) { run.gone -= dt; if (run.gone <= 0) { run.gone = 0; run.pat = .7; S.pop = 0; } }
    hud(); Snd.tempo((1 + run.p * .35) * (S.hold > 1.6 ? 1.12 : 1));
    if (S.state === 'away') { if (sc.idle && (run.idle -= dt) <= 0) { run.idle = sc.idle[1]; Snd.play(sc.idle[0]); } if (S.k >= 1) { enter('tell', run.dbl ? .5 : rnd(...sc.tell) * ease()); run.sig = 0; if (run.noisy) { run.dur = .75; S.hold = 0; } S.chance = false; run.fake = !run.noisy && !run.dbl && run.looks > 0 && Math.random() < sc.fake; if (!sc.idle) float(run.fake && sc.fakeText ? sc.fakeText : sc.tellText, 40, 250, '#fff', 50); else float(sc.tellText, 40, 250, '#fff', 44); if (run.fake && sc.fakeText) Snd.play('bell'); } }
    else if (S.state === 'tell') { if (sc.signal[0] && !(run.fake && sc.fakeText) && (run.sig -= dt) <= 0) { run.sig = sc.signal[1]; Snd.play(sc.signal[0]); } if (S.k >= 1) { if (run.fake) { float(pick(['…아니네', '휴', '속았다']), 40, 300, '#fff', 46); toAway(); } else look(); } }
    else if (looking) {
      if (down && run.el > .14) return caught(); if (run.gone && (sc.flip ? run.el > .14 : run.el > 1.05 && !run.luckySub)) { if (!sc.flip && Math.random() < .5) { run.luckySub = true; say(`…고양이가 ${{ 무: '하얘졌네', 베개: '푹신해졌네', 식빵: '노릇노릇하네' }[run.sub]}`, 1.3); } else return caught(true); }
      if (!run.asked && run.el > .1) { run.asked = true; say(pick(sc.ask), .95); Snd.play('who'); }
      if (!run.replied && run.el > .55) { run.replied = true; cap(run.gone ? '고양이가… 했어요?' : !sc.flip && run.looks > 2 && Math.random() < .35 ? pick(VAR) : blameText(), 1.25); Snd.play('blame', 165 * (sc.blameVoice || 1)); }
      if (run.el > run.dur - .3) S.face = 'believe';
      if (S.k >= 1) { if (!run.luckySub) say(pick(sc.ok), 1.35); Snd.play('phew'); toAway(Math.random() < sc.dbl && !run.dbl && run.looks > 1); }
    }
  }

  // ── 결과 ──
  const shot = document.createElement('canvas'); shot.width = 720; shot.height = 440;
  function snap() { const g = shot.getContext('2d'), k = V.s * dpr, w = 720 * k, h = 440 * k; draw(g2 => 0, true); try { g.drawImage(cv, W * dpr / 2 - w / 2, (V.oy + 262 * V.s) * dpr, w, h, 0, 0, 720, 440); } catch (e) { } }
  function result() {
    if (endless) { endless.n++; if (endless.n > save.best) { save.best = endless.n; store(); } load(rndStage()); return; }
    const st = [1, run.caughtN === 0, run.perfect >= 2].map(Number), n = st.reduce((a, b) => a + b); save.stars[sc.id] = Math.max(save.stars[sc.id] || 0, n); store();
    $('rDate').textContent = new Date().toLocaleDateString('ko-KR') + ' 호외'; const w = run.why; $('rH').textContent = w.h; $('rS').textContent = w.s; $('rQ').textContent = w.q; const c0 = clipCount(); (save.clips[sc.id] = save.clips[sc.id] || [])[run.whyI] = 1; const c1 = clipCount(), hat = Object.values(Chars.HATS).find(h => h.need > c0 && h.need <= c1); $('rNew').textContent = hat ? `꾸미기 "${hat.name}" 열림! 사건 기록에서 입혀 보세요` : c1 > c0 ? `새 기사 스크랩! ${c1}/${Scenes.list.length * 3}` : ''; store(); $('rPic').getContext('2d').drawImage(shot, 0, 0);
    $('rStars').innerHTML = [['발뺌 성공', st[0]], ['한 번도 안 걸림', st[1]], [`${sc.lift ? '안정적인 자세' : sc.quiz ? '완벽한 표정' : '칼발뺌'} ${Math.min(2, run.perfect)}/2`, st[2]]].map(([a, b]) => `<div class="${b ? '' : 'off'}">${PAW(b ? '#e83b3b' : '#bbb')}<br>${a}</div>`).join('');
    $('bNext').textContent = idx + 1 < Scenes.list.length ? '다음 사고' : '그 후 이야기'; show('result'); Snd.play('paper'); setTimeout(() => Snd.play('win'), 350);
  }
  const EXC = ['방금 건 고양이가 눌렀어요', '렉이었어요. 고양이가 공유기 밟음', '손이 아니라 꼬리였어요', '제 폰인데 고양이가 했어요'];
  const fails = {};
  function fail() { Snd.hush(false); show('fail'); $('fH').textContent = endless ? `${endless.n}건 발뺌!` : '현행범 체포'; $('fP').textContent = endless ? `칭호: ${endless.n < 3 ? '초보 집사' : endless.n < 6 ? '능구렁이 집사' : endless.n < 10 ? '발뺌 장인' : endless.n < 16 ? '발뺌 9단' : '고양이 그 자체'} (최고 ${save.best}건)` : run.revived ? '"또 고양이 탓이면 진짜 화낸다"' : `"${sc.who} 앞에서 고양이 탓은 세 번까지"`; fails[sc.id] = (fails[sc.id] || 0) + 1; $('bBrag').hidden = !endless || !endless.n; if (endless) { S.pop = 1; snap(); } $('bSkip').hidden = !!endless || fails[sc.id] < 2; $('bRevive').hidden = run.revived; $('bRevive').textContent = `"${pick(EXC)}"`; }
  function ending() { show('ending'); Snd.music('title'); $('roll').innerHTML = `<b>그 후</b>억울이는 대통령 표창을 받았다.\n노벨 평화상 후보에도 올랐다.\n\n김집사는 아직도\n"제가 안 했어요"라고 말한다.\n\n아무도 믿지 않는다.\n\n<b>만든 이</b>기획  고양이\n그림  고양이\n음악  고양이\n목소리  고양이\n\n<b>오타와 버그</b>고양이가 했어요\n\n<b>특별 출연</b>김집사, 엄마, 누나\n엘리베이터 승객 세 분\n국왕 폐하\n박만복 부장 (모발 12가닥)\n외계인 (삐)\n\n<b>다치지 않은 것</b>고양이 전원\n\n<b>다친 것</b>케이크, 달, 적금\n\n<b>고마워요</b>츄르 사러 갑니다`; const r = $('roll'); r.style.animation = 'none'; r.offsetWidth; r.style.animation = ''; }
  const shareText = () => endless ? `고양이가 ${save.best}건 했어요\nhttps://dongbacterium.github.io/fun_game/cat/` : `[억울일보] ${run.why ? run.why.h : sc.why[0].h}\n제가 안 그랬어요. 고양이가 했어요.\nhttps://dongbacterium.github.io/fun_game/cat/`;

  // ── 그리기 ──
  let cap2 = 2, slow = 0; // 느린 기기에서는 해상도를 낮춰 부드러움을 지킨다
  function resize() { W = innerWidth; H = innerHeight; dpr = Math.min(cap2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; const land = W > H, top = land ? 70 : 0, h = land ? 940 : 1040, s = Math.min(W / 760, H / h); V.s = s; V.ox = W / 2; V.oy = (H - h * s) * (land ? 1 : H - h * s < 260 ? .2 : .42) - top * s; V.l = -W / 2 / s; V.r = W / 2 / s; V.t = -V.oy / s; V.b = (H - V.oy) / s; }
  function draw(_, clean) {
    const g = ctx; I.begin(g, clock); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.save(); g.translate(V.ox, V.oy); g.scale(V.s, V.s);
    if (run.shake > 0 && !clean) g.translate(Math.sin(clock * 90) * run.shake * 22, Math.cos(clock * 77) * run.shake * 16);
    if (mode === 'title') titleArt(); else if (mode === 'ending') endArt(); else {
      const z = mode === 'finale' && run.replied ? 1 + Math.min(.12, (run.el - 1.25) * .5) : 1; if (z > 1 && !clean) { g.translate(-80, 560); g.scale(z, z); g.translate(80, -560); }
      sc.back(V, S, run.p); sc.obs(S, run.p); if (run.burst > 0 && !clean) { for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + .2, r = 210 + (1 - run.burst) * 130, q = r + 190 * run.burst, x = -95, y = 640; g.globalAlpha = run.burst; I.poly([[x + Math.cos(a - .05) * r, y + Math.sin(a - .05) * r], [x + Math.cos(a) * q, y + Math.sin(a) * q], [x + Math.cos(a + .05) * r, y + Math.sin(a + .05) * r]], '#fff', 4); } g.globalAlpha = 1; } const act = mode !== 'maker' && (down || (run.gone > 0 && sc.flip) || S.caught || !run.started) && mode !== 'finale' || (mode === 'finale' && !run.replied && false);
      if (act && sc.cat && !run.gone) I.at(sc.cat[0], sc.cat[1] - 0, () => 0);
      Chars.force = S.caught ? 'shock' : null; Chars.sub = run.gone > 0 ? run.sub : null; if (act) sc.act(run.p, S); else sc.hide(run.p, S); Chars.force = null;
      Chars.sub = null; sc.front(V, S, run.p); if (act && sc.cat && !run.gone) Chars.catSit(sc.cat[0] + 14, sc.cat[1], { t: S.t, s: .9, face: S.caught ? 'smug' : S.hold > 2 ? 'shock' : 'dead', look: [1, -.3] });
      if (!clean) overlay(act);
    }
    g.restore();
  }
  function overlay(act) {
    const g = I.g; if (S.caught) { g.globalAlpha = .18; I.flat(V.l, V.t, V.r - V.l, V.b - V.t, '#ff0000'); g.globalAlpha = 1; }
    if (mode === 'play' && sc.quiz && run.qs === 'ask') gauge();
    if (mode === 'play' && !sc.quiz && !sc.lift && !run.gone && !act && !sc.flip | 0 && run.pat < .98) { const x = -330, y = 690; I.rect(x - 19, y - 130, 38, 190, 16, '#fff'); const h = 176 * run.pat; I.rect(x - 12, y + 53 - h, 24, h, 10, run.pat < .3 ? '#e83b3b' : '#ff9a3d', 0); I.text('인내심', x + 6, y + 88, 28, '#fff', { stroke: I.INK, sw: 8 }); }
    if (S.state === 'tell' && mode === 'play' && Math.floor(S.t * 10) % 2) I.text('!', -330, 250, 150, '#e83b3b', { stroke: '#fff', sw: 18 });
    if (run.think && act && sc.cat && !run.gone && !run.cap && mode === 'play') { const q = run.think, e = Math.min(1, q.t * 7), w = Math.max(170, q.txt.length * 31 + 50), x = sc.cat[0] + 14, y = sc.cat[1]; g.globalAlpha = Math.min(1, (q.d - q.t) * 4); I.oval(x, y + 14, 8, 7, '#fff', 4); I.oval(x + 10, y + 34, 12, 10, '#fff', 4); I.at(Math.max(x + 20, -366 + w / 2), y + 80, () => { I.rect(-w / 2, -32, w, 62, 30, '#fff', 6); I.text(q.txt, 0, 1, 33); }, { s: .5 + .5 * e }); g.globalAlpha = 1; }
    if (S.chance && mode === 'play') { g.globalAlpha = .5 + .3 * Math.sin(S.t * 18); g.lineWidth = 22; g.strokeStyle = '#57e06a'; g.strokeRect(V.l + 8, V.t + 8, V.r - V.l - 16, V.b - V.t - 16); g.globalAlpha = 1; }
    for (const o of run.onos) { const e = Math.min(1, o.t * 12); g.globalAlpha = o.t > .4 ? (.6 - o.t) / .2 : 1; I.text(o.w, o.x, o.y - o.t * 90, o.s * (.5 + .5 * e), '#fff', { stroke: I.INK, sw: 10, rot: o.r }); g.globalAlpha = 1; }
    for (const f of run.floats) { const k = f.t, e = Math.min(1, k * 8); g.globalAlpha = k > .7 ? (1 - k) / .3 : 1; I.text(f.txt, f.x, f.y - k * 40, Math.min(f.size, 700 / (f.txt.length * .8)) * (1.5 - .5 * e), f.c, { stroke: I.INK, sw: 13, rot: -.05 }); g.globalAlpha = 1; }
    if (run.say) { const e = Math.min(1, run.say.t * 9); const land = W > H, yy = land ? V.t + 66 / V.s + 84 : 128, L = sc.bx ? -1 : 1; Props.bubble(L * (land ? -110 : 30), yy, run.say.txt, { tx: L * 120, dx: L * (land ? 60 : 20), size: fit(run.say.txt, 46, 620), s: .6 + .4 * e + Math.sin(e * 3.14) * .12 }); }
    if (run.cap) { const e = Math.min(1, run.cap.t * 9), sz = fit(run.cap.txt, run.cap.size, 720); I.text(run.cap.txt, 0, Math.min(V.b - 70, 985), sz * (1.7 - .7 * e), '#fff', { stroke: I.INK, sw: sz * .24, font: "'Black Han Sans'" }); }
  }
  const fit = (t, s, w) => Math.min(s, w / (t.length * .86));
  function endArt() { // 왕좌의 억울이와 부채질하는 김집사
    const t = S.t, up = V.t < -120 ? -V.t * .55 : 0; Props.room(V, '#8a2436', '#5b1a2c', 760 - up, Props.stripes('#96293d', 60)); I.g.translate(W > H ? -330 : 0, -up);
    I.blob([[-150, 300], [-120, 190], [-60, 230], [0, 150], [60, 230], [120, 190], [150, 300], [160, 760], [-160, 760]], '#ffc928'); I.rect(-112, 300, 224, 400, 30, '#e83b3b'); for (const s of [-1, 1]) I.rect(s * 165 - 28, 560, 56, 210, 20, '#ffc928'); I.rect(-190, 700, 380, 90, 18, '#ffc928');
    Chars.catSit(0, 712, { t, s: 1.35, face: 'smug', noHat: 1, wear: () => Chars.HATS.crown.draw(t) });
    const a = Math.sin(t * 2.4) * .22; Chars.person(-250, 700, { t, s: .82, hood: 1, face: 'limp', look: [1, -.3], armR: [130, -20 + a * 90], armL: [-60, 180], long: 200 }); I.at(-144, 684 + a * 74, () => { I.limb([[0, 0], [20, -60]], 9, '#8d5830'); for (let i = -2; i < 3; i++) I.blob([[20, -60], [0 + i * 26, -130], [20 + i * 34, -170], [40 + i * 26, -130]], i % 2 ? '#9be88f' : '#57b36a', 5); }, { rot: .5 + a });
    I.rect(150, 790 - 110, 170, 110, 8, '#fff'); I.text('츄르 1톤', 235, 736, 36, '#e02b35');
  }
  function titleArt() {
    Props.room(V, '#ffd23e', '#ff8d6b', 800, Props.stripes('#ffdb62')); if (W > H) I.g.translate(-230, 30); I.oval(0, 920, 330, 62, '#ff7a55', 0);
    for (let i = 0; i < 7; i++) { const x = -290 + i * 97 + I.hash(i, 1) * 20, y = 880 + I.hash(i, 2) * 30; I.poly([[x - 30, y], [x - 8, y - 42 - I.hash(i, 3) * 14], [x + 16, y - 12], [x + 34, y - 34], [x + 30, y + 8]], ['#8fd6ff', '#fff', '#8fd6ff'][i % 3], 5); }
    if (run.think) { const q = run.think; I.at(190, 330, () => { const w = q.txt.length * 29 + 50; I.rect(-w / 2, -32, w, 62, 30, '#fff', 5); I.text(q.txt, 0, 1, 31); }, { s: Math.min(1, q.t * 7), a: Math.min(1, (q.d - q.t) * 4) }); }
    Chars.blame(0, 490, { t: S.t, pop: 1, hood: 1, shirt: '#4a78c4', cs: 1.22, prop: () => { I.blob([[-22, 20], [-34, -30], [-14, -66], [24, -66], [10, -36], [30, -18], [10, 20]], '#8fd6ff', 6); } });
  }

  // ── 입력 ──
  const clipCount = () => Scenes.list.reduce((a, s) => a + (save.clips[s.id] || []).filter(Boolean).length, 0);
  function hats() { const n = clipCount(), box = $('hats'); box.innerHTML = ''; for (const [k, h] of [[null, { name: '맨머리', need: 0 }], ...Object.entries(Chars.HATS)]) { const b = document.createElement('button'), c = document.createElement('canvas'); c.width = c.height = 150; const g = c.getContext('2d'); Ink.begin(g, 0); g.translate(75, 96); g.scale(.58, .58); Chars.hat = k; Chars.catHead({ t: 0, face: 'uk' }); b.append(c, h.name); if (n < h.need) { b.disabled = true; b.lastChild.textContent = `기사 ${h.need}개`; } b.className = save.hat === k ? 'sel' : ''; b.onclick = () => { save.hat = Chars.hat = k; store(); Snd.play('meow', 1.2); hats(); }; box.append(b); } Chars.hat = save.hat; }
  // ── 내 실수도 고양이 탓: 직접 쓰는 억울일보 ──
  const SUBS = ['현장에서 주황색 털 3가닥 발견', '주인 "나는 정말 몰랐다"', '목격자 "꼬리를 똑똑히 봤다"', '전문가 "고양이라면 가능하다"', '고양이 측 "변호사와 말하라냥"', '발 도장 대조 결과 99.9% 일치', '이웃 주민 "평소엔 조용한 고양이"'];
  let mk = { i: 0, s: 0 };
  function maker() { show('maker'); stage(); preview(); }
  function stage() { const c = Scenes.list.filter(s => !s.flip && !s.quiz && !s.lift); sc = c[mk.i % c.length]; S = newS(); run = newRun(); S.state = 'look'; S.open = 1; S.face = 'believe'; run.p = 1; Chars.cf = Chars.hf = null; snap(); }
  function preview() { const t = $('mText').value.trim() || $('mText').placeholder, n = $('mName').value.trim() || $('mName').placeholder; Paper.draw($('mPic'), { h: `"${t}" 범인은 고양이`, s: SUBS[mk.s % SUBS.length], q: `"제가 안 그랬어요. 고양이가 했어요" ${n}`, photo: shot }); }
  const sent = { shared: '보냈어요', saved: '사진으로 저장했어요', fail: '저장 실패. 고양이가…', cancel: '' };
  async function out(btn, cv, text) { const t = btn.textContent, r = sent[await Paper.send(cv, text)]; if (!r) return; btn.textContent = r; setTimeout(() => btn.textContent = t, 1700); }
  const done = s => save.stars[s.id] || save.skip[s.id], unlocked = i => i === 0 || done(Scenes.list[i - 1]) || done(Scenes.list[i]);
  const labels = () => { const ni = Scenes.list.findIndex(s => !done(s)); $('bStart').textContent = ni > 0 ? `이어서 사고 치기 ${ni + 1}/${Scenes.list.length}` : '사고 치러 가기'; const t = Snd.muted ? '소리 켜기' : '소리 끄기'; $('bMute').textContent = $('bMute2').textContent = t; $('bEndless').textContent = save.best ? `무한 발뺌 ${save.best}건` : '무한 발뺌'; };
  const mute = () => { Snd.init(); Snd.mute(!Snd.muted); save.muted = Snd.muted; store(); labels(); };
  const on = (id, f) => $(id).addEventListener('click', e => { Snd.init(); Snd.play('pop'); f(e); });
  const pause = () => { if (mode !== 'play') return; down = false; S.hold = 0; show('pause'); Snd.hush(true); };
  let pid = -1; cv.addEventListener('pointerdown', e => { e.preventDefault(); if (down) return; pid = e.pointerId; press(); }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { if (e.pointerId === pid) release(); }); addEventListener('blur', () => { release(); pause(); });
  addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('visibilitychange', () => { if (document.hidden) { release(); pause(); } Snd.suspend(document.hidden); });
  addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.repeat) { if (e.code === 'Space' && mode !== 'title') e.preventDefault(); return; } if (e.code === 'Escape') return mode === 'play' ? pause() : 0; if (e.code !== 'Space' && e.code !== 'Enter') return; if (document.activeElement && document.activeElement.tagName === 'BUTTON' && !['play', 'intro'].includes(mode)) return; e.preventDefault(); document.activeElement?.blur?.(); if (mode === 'title') { Snd.init(); start(); } else if (mode === 'result') next(); else if (mode === 'pause') $('bResume').click(); else press(); });
  addEventListener('keyup', e => { if (e.code === 'Space' || e.code === 'Enter') release(); });
  const start = () => { endless = null; let i = Scenes.list.findIndex(s => !done(s)); load(i < 0 ? 0 : i); }, next = () => idx + 1 < Scenes.list.length ? load(idx + 1) : ending();
  on('bStart', start); on('bNext', next); on('bAgain', () => load(idx)); on('bRetry', () => { if (endless) { endless = { n: 0 }; run.lives = 3; run.revived = false; load(rndStage()); } else load(idx); });
  on('bSkip', () => { save.skip[sc.id] = 1; store(); next(); }); on('bEndless', () => { endless = { n: 0 }; run = newRun(); load(rndStage()); }); on('bMute', mute); on('bMute2', mute); on('bPause', pause);
  on('bResume', () => { show('play'); if (!sc.quiz && !sc.lift) toAway(); }); on('bRevive', () => { run.revived = true; run.lives = 1; S.caught = 0; show('play'); hud(true); if (sc.quiz || sc.lift) { run.qs = null; return; } toAway(); S.pop = 0; Snd.play('meow'); });
  on('bList', () => { $('grid').innerHTML = ''; Scenes.list.forEach((s, i) => { const b = document.createElement('button'), n = save.stars[s.id] || 0; b.style.background = s.color; b.disabled = !unlocked(i); b.innerHTML = `<span></span><div class="paws">${[0, 1, 2].map(k => `<i class="${k < n ? '' : 'off'}">${PAW('#ffd23e')}</i>`).join('')}</div>`; b.firstChild.textContent = b.disabled ? '???' : s.title; b.onclick = () => { Snd.play('pop'); load(i); }; $('grid').append(b); }); $('bHot').hidden = !Scenes.list.every(s => save.stars[s.id]); $('bHot').textContent = save.hot ? '순한맛으로 돌아가기' : '매운맛 켜기 (눈치가 빨라져요)'; let cn = 0; $('clips').innerHTML = ''; Scenes.list.forEach((s, i) => s.why.forEach((w, k) => { const d = document.createElement('div'), got = save.clips[s.id] && save.clips[s.id][k]; cn += got ? 1 : 0; if (!unlocked(i)) return; d.className = got ? '' : 'no'; d.textContent = got ? w.h : `${s.title}: 아직 못 쓴 기사`; $('clips').append(d); })); $('clipN').textContent = `${cn}/${Scenes.list.length * 3}`; hats(); show('list'); });
  on('bShare', e => { const c = document.createElement('canvas'), w = run.why; Paper.draw(c, { h: w.h, s: w.s, q: w.q, photo: shot }); out(e.target, c, shareText()); });
  on('bBrag', e => { const c = document.createElement('canvas'), n = endless.n; Paper.draw(c, { h: `${n}건 발뺌한 집사 검거`, s: `마지막 현장은 "${sc.title}"`, q: '"전부 고양이가 했어요. 진짜예요" 김집사', photo: shot }); out(e.target, c, `나는 ${n}건까지 고양이 탓으로 넘겼다. 너는?\nhttps://dongbacterium.github.io/fun_game/cat/`); });
  on('bHot', e => { save.hot = !save.hot; store(); e.target.textContent = save.hot ? '순한맛으로 돌아가기' : '매운맛 켜기 (눈치가 빨라져요)'; });
  on('bMaker', maker); on('bPhoto', () => { mk.i++; stage(); preview(); }); on('bSub', () => { mk.s++; preview(); }); on('bSend', e => out(e.target, $('mPic'), '제가 안 그랬어요. 고양이가 했어요.')); for (const k of ['mText', 'mName']) $(k).addEventListener('input', preview); $('mForm').addEventListener('submit', e => { e.preventDefault(); document.activeElement.blur(); });
  document.querySelectorAll('[data-home]').forEach(b => b.addEventListener('click', home)); addEventListener('resize', resize);
  const ios = (/iPhone|iPad/.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) && !navigator.standalone; if (ios) $('bInstall').hidden = false;
  let bip; addEventListener('beforeinstallprompt', e => { e.preventDefault(); bip = e; $('bInstall').hidden = false; }); on('bInstall', async () => { if (!bip) { $('bInstall').textContent = '공유 버튼에서 "홈 화면에 추가"'; return; } bip.prompt(); await bip.userChoice; bip = null; $('bInstall').hidden = true; });
  if ('serviceWorker' in navigator && location.protocol === 'https:' && /github\.io$/.test(location.hostname)) navigator.serviceWorker.register('./sw.js').catch(() => { });

  function frame(now) { if (now - last > 27 && now - last < 120 && !document.hidden) { if (++slow > 50 && cap2 > 1) { cap2 -= .5; slow = 0; resize(); } } else slow = Math.max(0, slow - .5); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (!Game.manual) { if (mode !== 'pause') update(dt); draw(); } requestAnimationFrame(frame); }
  { const all = JSON.stringify(Scenes.list.map(s => [s, String(s.back), String(s.obs), String(s.front)])) + '일이삼사0123456789%만원카드인내심칼발뺌탈주렉공유기' + BLAME; for (const f of ['40px Jua', "40px 'Black Han Sans'", "800 20px 'Nanum Myeongjo'"]) document.fonts?.load(f, all).catch(() => { }); }
  Chars.hat = save.hat; Snd.mute(save.muted); resize(); home(); requestAnimationFrame(frame);
  return { load, press, release, update, draw, home, snap, ending, win, get S() { return S; }, get run() { return run; }, get mode() { return mode; }, get sc() { return sc; }, get V() { return V; }, set endless(v) { endless = v; }, save, manual: false };
})();
window.Game = Game;
