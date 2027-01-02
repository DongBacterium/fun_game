import { Sim, NOODLES, DT, SURF, FH, FLOOR, bowlX, flyPos, jugOn, biteExt, biteWarn, XLIM } from './sim.js';
import { SAUCES, SKEYS, FOODS, FKEYS, TASTE, GUESTS, REACT, FAILS, COURSES, ORDERS, HATS, makeEndless } from './data.js';
import { T, makeFood, wearHat, makeBowl, makeGuest, makeFly, makeJug, makeBite, makeSteam, makeWind, makeSeed, makeWorld, makePlatform, Noodle, label } from './models.js';
import * as A from './audio.js';

const $ = id => document.getElementById(id), pick = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- 저장 ----------
const KEY = 'jjikmuk-bungee-v1';
let save = { stars: {}, dex: {}, best: 0, seeds: 0, mute: false, hat: '', hats: {}, daily: {}, skip: {} };
try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };
const nextOrder = () => { let i = ORDERS.findIndex((_, i) => !save.stars[i] && !save.skip[i]); if (i < 0) i = ORDERS.findIndex((_, i) => !save.stars[i]); return i < 0 ? 0 : i; };

// ---------- 화면 ----------
let R; try { R = new T.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' }); } catch (e) { $('load').textContent = '이 브라우저에서는 3D 화면을 켤 수 없어요. 크롬이나 사파리 최신 버전으로 열어 주세요.'; throw e; }
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, 0.5, 160);
{ // 소스가 반짝이도록 간단한 조명 방을 환경맵으로
  const s = new T.Scene(), box = new T.Mesh(new T.BoxGeometry(20, 20, 20), new T.MeshBasicMaterial({ color: 0x6a645e, side: T.BackSide })); s.add(box);
  for (const [x, y, z, w, h, v] of [[0, 9, 0, 9, 9, 5], [-9, 3, 4, 5, 8, 2.5], [9, 2, 2, 4, 8, 2], [0, 4, 9, 7, 3, 3]]) { const m = new T.Mesh(new T.BoxGeometry(w, 0.3, h), new T.MeshBasicMaterial({ color: new T.Color(v, v, v) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); m.rotateX(Math.PI / 2); s.add(m); }
  const p = new T.PMREMGenerator(R); scene.environment = p.fromScene(s, 0.04).texture; p.dispose();
}
const hemi = new T.HemisphereLight(0xffffff, 0x9a6f55, 0.35), sun = new T.DirectionalLight(0xfff2dd, 2.1); scene.add(hemi, sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 13, bottom: -13, near: 1, far: 60 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.04;
let W = 1, Hh = 1, ratio = Math.min(devicePixelRatio || 1, 2), dist = 26;
function resize() { W = innerWidth; Hh = innerHeight; R.setPixelRatio(ratio); R.setSize(W, Hh, false); cam.aspect = W / Hh; dist = clamp(6.3 / (Math.tan(25 * Math.PI / 180) * cam.aspect), 23, 40); cam.updateProjectionMatrix(); }
addEventListener('resize', () => { resize(); if (screen === 'title') titleText(); }); resize();

// ---------- 한 판의 무대 ----------
let stage = null, sim = null, food = null, guest = null, lv = null, mode = 'course', idx = 0, screen = 'title';
const platform = makePlatform(), noodle = new Noodle(); scene.add(platform, noodle.g);
const bits = []; // 소스 방울과 부스러기
{ const g = new T.SphereGeometry(0.16, 8, 6); for (let i = 0; i < 70; i++) { const m = new T.Mesh(g, new T.MeshStandardMaterial({ roughness: 0.25 })); m.visible = false; scene.add(m); bits.push({ m, v: new T.Vector3(), life: 0 }); } }
let bi = 0; const burst = (x, y, z, col, n, sp = 7, up = 8) => { for (let i = 0; i < n; i++) { const b = bits[bi++ % bits.length], a = Math.random() * 6.28, s = Math.random() * sp; b.m.position.set(x + Math.cos(a), y, z + Math.sin(a)); b.v.set(Math.cos(a) * s, up * (0.4 + Math.random() * 0.8), Math.sin(a) * s); b.m.material.color.set(col); b.life = 1.1; b.m.visible = true; b.m.scale.setScalar(0.6 + Math.random() * 1.3); } };
const trash = o => o.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material) { if (m.material.map) m.material.map.dispose(); } });
const nowTag = label('지금 떼!', { bg: '#1fa84f', fg: '#fff', h: 1.5 }); nowTag.material.depthTest = false; nowTag.visible = false; scene.add(nowTag);

function buildStage(level, startDip = 0) {
  if (stage) { scene.remove(stage.g); trash(stage.g); }
  lv = level; const c = COURSES[lv.c], g = new T.Group(); stage = { g, bowls: [], hz: [], seeds: [], coat: [0, 0] };
  const cv = document.createElement('canvas'); cv.width = 4; cv.height = 256; const x = cv.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#' + new T.Color(c.sky).getHexString()); gr.addColorStop(1, '#' + new T.Color(c.sky2).getHexString()); x.fillStyle = gr; x.fillRect(0, 0, 4, 256);
  if (scene.background && scene.background.dispose) scene.background.dispose(); scene.background = new T.CanvasTexture(cv); scene.background.colorSpace = T.SRGBColorSpace; scene.fog = new T.Fog(c.sky2, 42, 95);
  g.add(makeWorld(c, lv.c, lv.H));
  for (const b of lv.bowls) { const o = makeBowl(SAUCES[b.s]); g.add(o.g); stage.bowls.push(o); }
  for (const h of lv.hz || []) { let o; if (h.t === 'fly') o = makeFly(); if (h.t === 'jug') o = makeJug(); if (h.t === 'bite') o = makeBite(h.side); if (h.t === 'steam') o = makeSteam(); if (h.t === 'wind') o = makeWind();
    if (h.t === 'bite') { const t = label('한입만~', { h: 1.3, bg: '#fff' }); o.tag = t; g.add(t); } g.add(o); stage.hz.push(o); }
  for (const s of lv.seeds || []) { const m = makeSeed(); m.position.set(s[0], s[1], 0); g.add(m); stage.seeds.push(m); }
  guest = makeGuest(GUESTS[lv.guest]); guest.g.position.set(0, lv.H + 6.6, -7); guest.g.scale.setScalar(0.92); g.add(guest.g);
  platform.position.set(0, lv.H, 0);
  food = makeFood(lv.food); wearHat(food, lv.food, save.hat); g.add(food.root); g.add(food.ghost); scene.add(g);
  newSim(startDip);
}
function newSim(startDip = 0, keep = []) {
  sim = new Sim(lv, FOODS[lv.food], SAUCES); acc = 0; slurp = null; dead = null; runT = 0;
  if (startDip) { sim.dip = startDip; sim.results = keep; sim.anchor = sim.y = Math.min(lv.H, lv.reel || 20); }
  food.root.visible = true; food.body.scale.setScalar(1); food.body.rotation.set(0, 0, 0); stage.coat = [keep[0]?.coat || 0, keep[1]?.coat || 0]; paint();
  stage.seeds.forEach(m => m.visible = true); hud();
}
function paint() { // 지금까지 묻은 소스를 음식에 칠한다
  const rs = sim.results, a = [...rs.map(r => [r.sauce, r.coat])]; if (sim.inBowl >= 0) a.push([lv.bowls[sim.inBowl].s, sim.maxDepth / FH]);
  const u = food.U, last = a.at(-1), prev = a.at(-2); u.c1.value = prev ? prev[1] * FH : 0; if (prev) u.k1.value.set(SAUCES[prev[0]].color); u.c2.value = last ? last[1] * FH : 0; if (last) u.k2.value.set(SAUCES[last[0]].color);
}
const want = () => lv.dips[Math.min(sim.dip, lv.dips.length - 1)];

// ---------- HUD ----------
const hex = c => '#' + c.toString(16).padStart(6, '0');
function hud() {
  const t = $('ticket'); t.innerHTML = `<b>${FOODS[lv.food].name}</b>` + (lv.lab ? '<div>아무 소스나 찍어 봐!</div>' : lv.dips.map((d, i) => `<div class="${i < sim.dip ? 'done' : i > sim.dip ? 'next' : ''}"><i style="--c:${hex(SAUCES[d.s].color)};--p:${d.p}%"></i>${SAUCES[d.s].name} ${d.p === 100 ? '푹' : d.p + '%'}</div>`).join(''));
  $('strands').style.setProperty('--n', hex(NOODLES[lv.noodle || 'ramen'].color)); $('strands').innerHTML = [0, 1, 2].map(i => `<i class="${i < sim.strands ? '' : 'off'}"></i>`).join('');
  $('seeds').textContent = lv.seeds?.length ? `깨 ${sim.got}/${lv.seeds.length}` : '';
  $('score').textContent = mode === 'endless' ? `${run.score}점 · 목숨 ${run.life}` : mode === 'bet' ? `${run.n + 1}번 선수` : mode === 'daily' ? `${run.n + 1}/5 · ${run.score}점` : '';
}
function say(text, ms = 1800) { const b = $('bubble'); clearTimeout(say.t); if (!text) return b.classList.remove('on'); b.textContent = text; b.classList.add('on'); say.t = setTimeout(() => b.classList.remove('on'), ms); }
function pop(text, col = '#fff') { const p = $('pop'); p.textContent = text; p.style.color = col; p.classList.remove('on'); void p.offsetWidth; p.classList.add('on'); }
function show(s) { screen = s; document.body.dataset.screen = s; if (s !== 'play') $('tip').textContent = ''; }

// ---------- 진행 ----------
let run = { score: 0, life: 3, n: 0, combo: 0 }, acc = 0, slurp = null, dead = null, runT = 0, ts = 1, shake = 0, fov = 50, ghostOk = false, clock = 0, pan = 0;
function startOrder(i) { mode = 'course'; idx = i; A.setTune(ORDERS[i].c); buildStage(ORDERS[i]); show('play'); $('tip').textContent = i === 1 && matchMedia('(pointer:fine)').matches ? '누른 채로 끌거나 방향키로 움직여요' : lv.tip || ''; pan = 1; say(GUESTS[lv.guest].hi, 2200); }
function startEndless() { mode = 'endless'; run = { score: 0, life: 3, n: 0, combo: 0 }; nextEndless(); }
function nextEndless() { lv = makeEndless(run.n, Math.random); A.setTune(lv.c); buildStage(lv); show('play'); pan = 1; say(pick(FOODS[lv.food].scare), 1800); }
// 오늘의 주문: 날짜가 씨앗이라 모두에게 같은 주문 다섯 개가 나온다
const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
function dayRnd(seed) { let a = seed * 2654435761 >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function startDaily() { mode = 'daily'; run = { score: 0, n: 0, marks: [], foods: [], day: today(), life: 1, combo: 0 }; nextDaily(); }
function nextDaily() { const r = dayRnd(run.day * 10 + run.n); do lv = makeEndless([1, 4, 7, 11, 16][run.n], r); while (run.foods.includes(lv.food)); run.foods.push(lv.food); delete lv.time; lv.c = (run.day + run.n) % 7; A.setTune(lv.c); buildStage(lv); show('play'); pan = 1; say(run.n ? pick(FOODS[lv.food].scare) : '오늘의 주문 다섯 개!', 1800); }
function dailyNext(st, title, text) {
  const add = st ? (st * 100 + lv.H + sim.got * 20) * sim.results.length + sim.strands * 15 : 0; run.score += add; run.marks.push(st); run.n++;
  if (run.n < 5) return result({ stars: st || null, title, text, sub: `+${add}점`, go: '다음 주문', goFn: nextDaily });
  const old = save.daily.d === run.day ? save.daily.s : 0, best = Math.max(old, run.score); save.daily = { d: run.day, s: best }; store(); const marks = run.marks.map(m => ['💥', '🥉', '🥈', '🥇'][m]).join(''), md = `${Math.floor(run.day / 100) % 100}월 ${run.day % 100}일`;
  result({ stars: null, title: `${run.score}점`, text: `${md} 주문 ${marks}`, sub: old ? `오늘 최고 ${best}점` : '내일은 다른 주문이 나와요', go: '한 번 더', goFn: startDaily, altT: '자랑하기', altFn: async () => { const t = `찍먹 번지 ${md} ${marks} ${run.score}점`; try { await navigator.clipboard.writeText(t + (location.hostname.endsWith('github.io') ? ' ' + location.href.split('#')[0] : '')); $('r-alt').textContent = '복사됨!'; } catch { $('r-sub').textContent = t; } } });
}
// 설거지 내기: 폰 하나로 돌아가며 한 번씩. 막판에 그림자가 사라져서 감으로 떼야 한다
function openBet() { $('s-title').textContent = '설거지 내기'; $('s-body').innerHTML = '<div class="bet"><p>폰을 돌려 가며 한 번씩 뛰어요. 주문에서 가장 멀리 찍은 사람이 설거지! 막판에는 그림자가 사라지니 감으로 떼세요.</p>' + [2, 3, 4].map(n => `<button data-bet="${n}">${n}명</button>`).join('') + '</div>'; show('sheet'); }
function startBet(n) { const l = makeEndless(1, Math.random); run = { score: 0, n: 0, total: n, res: [], lv: { ...l, c: Math.random() * 7 | 0, H: 34, hz: [], time: 0, noodle: pick(['ramen', 'jjol', 'udon']) } }; mode = 'bet'; nextBet(); }
function nextBet() { lv = run.lv; A.setTune(lv.c); buildStage(lv); show('play'); pan = 1; say(`${run.n + 1}번 선수 차례!`, 2200); $('tip').textContent = `${run.n + 1}번 선수, 준비되면 꾹 눌러요`; }
function betNext(got) {
  const want = lv.dips[0].p, err = got == null ? 999 : Math.abs(got - want), me = ++run.n; run.res.push({ me, got, err });
  const line = r => `${r.me}번 선수: ${r.got == null ? '그릇에도 못 들어감' : `${r.got}% (${r.err ? r.err + '% 차이' : '정확!'})`}`;
  if (run.n < run.total) return result({ stars: null, title: got == null ? '그릇 밖!' : `${got}%`, text: `주문은 ${want}%. ${err <= 5 ? '이건 이기기 힘들다!' : err <= 20 ? '나쁘지 않은데?' : '고무장갑 준비하세요.'}`, sub: '다음 사람에게 폰을 넘겨 주세요', go: `${run.n + 1}번 선수 뛰기`, goFn: nextBet });
  const rank = [...run.res].sort((a, b) => a.err - b.err), worst = rank.filter(r => r.err === rank.at(-1).err), all = worst.length === run.total; guest.mood = 'happy'; guest.tint = null;
  result({ stars: null, title: all ? '무승부! 다 같이 설거지' : `${worst.map(r => r.me).join(', ')}번 선수 설거지 당첨!`, text: `주문은 ${SAUCES[lv.dips[0].s].name} ${want}%`, sub: rank.map(line).join('\n'), go: '한 판 더', goFn: () => startBet(run.total) });
}
function startLab(f) {
  mode = 'lab'; const un = SKEYS.filter(s => !save.dex[f + s]), pool = [...un.sort(() => Math.random() - 0.5), ...SKEYS.filter(s => save.dex[f + s]).sort(() => Math.random() - 0.5)].slice(0, 3);
  A.setTune(3); buildStage({ c: FKEYS.indexOf(f) % 5, food: f, guest: pick(Object.keys(GUESTS).slice(0, 7)), H: 30, lab: true, dips: [{ free: true }], bowls: pool.map((s, i) => ({ s, x: (i - 1) * 4 })), seeds: [] }); show('play'); pan = 1; say(pick(FOODS[f].scare), 2000);
}
function toTitle() { A.hush(); mode = 'course'; idx = nextOrder(); A.setTune(ORDERS[idx].c); buildStage(ORDERS[idx]); say(''); show('title'); titleText(); }
let footTop = 600; function titleText() { requestAnimationFrame(() => { const r = document.querySelector('.foot').getBoundingClientRect(); if (r.top) footTop = r.top; document.body.style.setProperty('--say', `${Hh - footTop + 40 + 2.8 * Hh / (2 * dist * 0.72 * Math.tan(25 * Math.PI / 180))}px`); }); const done = Object.keys(save.stars).length; $('go').innerHTML = done >= ORDERS.length ? '처음부터 다시<small>찍먹의 왕, 돌아오다</small>' : `${done ? '이어서' : ''} 뛰어내리기<small>${COURSES[ORDERS[idx].c].name} ${idx % 5 + 1}번째 주문</small>`; $('b-snd').textContent = save.mute ? '소리 켜기' : '소리 끄기'; $('b-endless').textContent = save.best ? `끝없는 주문 ${save.best}점` : '끝없는 주문'; $('b-daily').textContent = save.daily.d === today() ? `오늘의 주문 ${save.daily.s}점` : '오늘의 주문'; }

const STAR = on => `<svg viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.9l-6.4 3.5L7 14.3 1.7 9.3l7.2-.9z" fill="${on ? '#ffc21f' : '#e6ddd3'}" stroke="${on ? '#b36a00' : '#cfc3b6'}" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
let fails = 0, failIdx = -1, primary = null, alt = null, shownAt = 0;
function result({ stars, title, text, sub = '', go, goFn, altT = '메뉴', altFn = toTitle }) {
  $('stars').innerHTML = stars == null ? '' : [1, 2, 3].map(i => STAR(i <= stars)).join(''); $('r-title').textContent = title; $('r-text').textContent = text; $('r-sub').textContent = sub; $('r-go').textContent = go; $('r-alt').textContent = altT; primary = goFn; alt = altFn; shownAt = performance.now(); show('result');
}
const tasteLine = (f, s) => TASTE[f][SKEYS.indexOf(s)];
function learn(f, s) { const k = f + s, fresh = !save.dex[k]; save.dex[k] = 1; return fresh; }
function served() {
  const rs = sim.results, st = sim.stars(), last = rs.at(-1), line = tasteLine(lv.food, last.sauce); let fresh = false; rs.forEach(r => fresh = learn(lv.food, r.sauce) || fresh);
  const pct = rs.map(r => `${SAUCES[r.sauce].name} ${Math.round(Math.min(r.coat, 1.34) * 100)}%`).join(', '), note = (fresh ? '맛 도감에 새로 적었어요. ' : '');
  guest.tint = last.tag === 'toosalty' ? 0xff4a2a : last.tag === 'toobland' ? 0xe8ecf2 : line[0] === '0' ? 0x86c65a : null;
  guest.mood = st >= 2 ? 'happy' : st === 1 ? 'meh' : 'bad';
  if (mode === 'bet') { store(); A.sfx.good(st); return betNext(Math.round(last.coat * 100)); }
  if (mode === 'lab') { guest.mood = line[0] === '2' ? 'happy' : line[0] === '1' ? 'meh' : 'bad'; A.sfx.good(+line[0]); save.seeds += sim.got; store(); const left = SKEYS.filter(s => !save.dex[lv.food + s]).length; result({ stars: null, title: ['괴식!', '의외로 괜찮다!', '이게 정석!'][+line[0]], text: line.slice(1), sub: `${FOODS[lv.food].name} + ${SAUCES[last.sauce].name}. ` + (left ? `${FOODS[lv.food].name} 궁합 ${left}개 남음` : `${FOODS[lv.food].name} 궁합을 다 모았다!`), go: left ? '또 찍어 보기' : '다른 음식', goFn: () => left ? startLab(lv.food) : startLab(FKEYS[(FKEYS.indexOf(lv.food) + 1) % FKEYS.length]), altT: '도감', altFn: openDex }); return; }
  if (st > 0) {
    A.sfx.good(st); save.seeds += sim.got; const head = pick(REACT[['', last.err < 0 ? 'bland' : 'salty', 'good', 'perfect'][st]]);
    if (mode === 'daily') { store(); return dailyNext(st, head, line.slice(1)); }
    if (mode === 'endless') { run.combo = st === 3 ? run.combo + 1 : 0; const add = (st * 100 + lv.H + sim.got * 20) * (1 + Math.min(run.combo, 9) * 0.1) * rs.length | 0; run.score += add; run.n++; if (run.score > save.best) save.best = run.score; store(); result({ stars: st, title: head, text: line.slice(1), sub: `${pct}. +${add}점` + (run.combo > 1 ? `, 완벽 ${run.combo}번 연속` : ''), go: '다음 손님', goFn: nextEndless, altT: '그만' }); return; }
    save.stars[idx] = Math.max(save.stars[idx] || 0, st); store(); const end = idx === 29; if (end) for (const c of [0xffd23f, 0x3dff7e, 0xff5fa2, 0x49b8ff]) burst(0, lv.H + 7, 1, c, 16, 9, 11);
    result({ stars: st, title: end ? '찍먹의 승리!' : head, text: end ? '부먹 대마왕이 조용히 간장을 찍었다. 달나라 식당이 열렸어요!' : line.slice(1), sub: note + pct, go: end ? '축하 받기' : !ORDERS[idx + 1] ? '집에 가기' : ORDERS[idx + 1].c !== lv.c ? '다음 코스로' : '다음 주문', goFn: () => end || !ORDERS[idx + 1] ? toTitle() : startOrder(idx + 1), altT: '다시', altFn: () => startOrder(idx) }); return;
  }
  store(); lose(pick(REACT[last.tag] || REACT.wrong), last.tag === 'wrong' ? line.slice(1) : `${SAUCES[last.sauce].name} ${want().p}% 주문에 ${Math.round(last.coat * 100)}%`, last.tag === 'wrong' ? note + `주문은 ${SAUCES[want().s].name}이었어요` : '');
}
function lose(title, text, sub = '') {
  guest.mood = 'bad'; A.sfx.bad();
  if (mode === 'bet') return betNext(null);
  if (mode === 'daily') return dailyNext(0, title, text);
  if (mode === 'endless') { run.life--; run.combo = 0; run.n++; if (run.life <= 0) { const rec = run.score >= save.best && run.score > 0; result({ stars: null, title: rec ? '최고 기록!' : '장사 끝', text: `손님 ${run.n}명, ${run.score}점`, sub: `${title} ${text}`, go: '다시 장사', goFn: startEndless }); store(); return; } result({ stars: null, title, text, sub: `목숨 ${run.life}개 남음`, go: '다음 손님', goFn: nextEndless, altT: '그만' }); return; }
  if (mode === 'lab') { result({ stars: null, title, text, sub, go: '다시 뛰기', goFn: () => startLab(lv.food) }); return; }
  fails = failIdx === idx ? fails + 1 : 1; failIdx = idx; const stuck = fails >= 3 && !save.stars[idx] && ORDERS[idx + 1]; // 세 번 막히면 건너뛸 수 있다
  const good = sim.results.filter(r => r.stars > 0), sd = good.length; // 이미 성공한 찍기는 남겨 준다
  result({ stars: null, title, text, sub: sub || (sd ? '앞에서 찍은 건 그대로 남아 있어요' : ''), go: '다시 뛰기', goFn: () => { newSim(sd, good); guest.mood = 'wait'; guest.tint = null; show('play'); $('tip').textContent = lv.tip || ''; say(pick(FOODS[lv.food].scare), 1500); }, ...(stuck ? { altT: '건너뛰기', altFn: () => { save.skip[idx] = 1; store(); startOrder(idx + 1); } } : {}) });
}

// ---------- 입력 ----------
let held = false, px0 = 0, x0 = 0; const keys = new Set();
function down(x) { A.initAudio(); if (screen !== 'play' || slurp || dead) return; if (pan > 0) { pan = 0; } held = true; px0 = x; x0 = sim.x; if (sim.press()) { $('tip').textContent = mode === 'course' && !idx && !save.stars[0] ? '초록색이 되면 손을 떼요!' : ''; } }
function up() { if (!held) return; held = false; if (screen === 'play') sim.release(); }
const cv = $('view');
cv.addEventListener('pointerdown', e => { if (held) return; cv.setPointerCapture?.(e.pointerId); down(e.clientX); });
cv.addEventListener('pointermove', e => { if (held && screen === 'play') sim.steer(x0 + (e.clientX - px0) * (2 * dist * Math.tan(25 * Math.PI / 180) / Hh) * 1.5); });
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, up); addEventListener('blur', () => { keys.clear(); up(); }); cv.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  const act = e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowDown';
  if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(e.code)) { keys.add(e.code); if (screen === 'play') e.preventDefault(); return; }
  if (e.code === 'Escape') { if (screen === 'sheet' || screen === 'play') toTitle(); return; }
  if (!act || e.repeat) { if (act && screen === 'play') e.preventDefault(); return; }
  if (e.target.closest?.('button') && screen !== 'play') return; if (screen === 'play') { e.preventDefault(); document.activeElement?.blur?.(); down(0); } else if (screen === 'result' && performance.now() - shownAt > 350) { e.preventDefault(); A.sfx.click(); primary?.(); } else if (screen === 'title') { e.preventDefault(); $('go').click(); }
});
addEventListener('keyup', e => { keys.delete(e.code); if (['Space', 'Enter', 'ArrowDown'].includes(e.code)) up(); });
const on = (id, f) => $(id).addEventListener('click', e => { A.initAudio(); A.sfx.click(); e.currentTarget.blur(); f(); });
on('go', () => startOrder(nextOrder())); on('b-endless', startEndless); on('b-daily', startDaily); on('b-hat', openHats); on('b-bet', openBet); on('b-course', openCourse); on('b-dex', openDex); on('pause', toTitle); on('s-close', toTitle);
on('b-snd', () => { save.mute = !save.mute; A.setMuted(save.mute); store(); titleText(); }); on('r-go', () => { if (performance.now() - shownAt > 250) primary?.(); }); on('r-alt', () => alt?.());

// ---------- 코스와 도감 ----------
function openCourse() {
  $('s-title').textContent = '코스'; const last = Object.keys(save.stars).length ? nextOrder() || ORDERS.length : 0;
  $('s-body').innerHTML = COURSES.map((c, ci) => `<div class="course" style="--k:${hex(ci === 3 ? 0xe8648f : ci === 5 ? 0x6a1030 : ci === 6 ? 0x4b3fae : c.table)}"><h3>${c.name}</h3><p>${c.sub}</p><div class="orders">${ORDERS.map((o, i) => o.c !== ci ? '' : `<button data-i="${i}" ${i > last ? 'disabled' : ''} aria-label="${i % 5 + 1}번째 주문, 별 ${save.stars[i] || 0}개">${i % 5 + 1}<small>${'★'.repeat(save.stars[i] || 0)}</small></button>`).join('')}</div></div>`).join('');
  $('s-body').scrollTop = 0; show('sheet');
}
function openDex() {
  const n = Object.keys(save.dex).length; $('s-title').textContent = `맛 도감 ${n}/${FKEYS.length * SKEYS.length}`;
  $('s-body').innerHTML = `<div class="dex"><div id="dex-say">${n ? '색깔 칸을 누르면 맛을 다시 볼 수 있어요.' : '아직 비어 있어요. 아무 음식이나 아무 소스에 찍어 보세요.'}</div>` + FKEYS.map(f => `<h3>${FOODS[f].name}<button data-lab="${f}">찍어 보기</button></h3><div class="cells">${SKEYS.map(s => save.dex[f + s] ? `<button data-d="${f},${s}" style="--c:${hex(SAUCES[s].color)}" aria-label="${SAUCES[s].name}"></button>` : '<button class="no" disabled aria-label="아직 모름">?</button>').join('')}</div>`).join('') + '</div>';
  $('s-body').scrollTop = 0; show('sheet');
}
function openHats(msg) {
  $('s-title').textContent = `꾸미기 · 깨 ${save.seeds}`;
  $('s-body').innerHTML = `<p class="look">${typeof msg === 'string' ? msg : '번지하면서 모은 깨로 살 수 있어요. 모든 음식이 쓰고 뛰어요.'}</p><div class="hats">` + HATS.map((h, i) => { const own = !h.cost || save.hats[h.k], on = (save.hat || '') === h.k; return `<button data-hat="${i}" class="${on ? 'on' : !own && save.seeds < h.cost ? 'poor' : ''}">${h.name}<small>${on ? '착용 중' : own ? '쓰기' : `깨 ${h.cost}`}</small></button>`; }).join('') + '</div>'; show('sheet');
}
function wear(i) { const h = HATS[i]; if (h.cost && !save.hats[h.k]) { if (save.seeds < h.cost) return openHats(`깨가 ${h.cost - save.seeds}개 모자라요.`); save.seeds -= h.cost; save.hats[h.k] = 1; A.sfx.good(3); } save.hat = h.k; store(); openHats(h.k ? `${h.name} 착용! 첫 화면에서 볼 수 있어요.` : '가볍게 뛰기로 했다.'); }
$('s-body').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; A.sfx.click(); if (b.dataset.i) startOrder(+b.dataset.i); if (b.dataset.bet) startBet(+b.dataset.bet); if (b.dataset.hat) wear(+b.dataset.hat); if (b.dataset.lab) startLab(b.dataset.lab); if (b.dataset.d) { const [f, s] = b.dataset.d.split(','), l = tasteLine(f, s); $('dex-say').textContent = `${FOODS[f].name} + ${SAUCES[s].name} (${['괴식', '의외', '정석'][+l[0]]}): ${l.slice(1)}`; } });

// ---------- 사건 ----------
const buzz = v => { try { navigator.vibrate?.(v); } catch {} };
const shakeBy = v => { if (!calm) shake = Math.max(shake, v); };
function events() {
  for (const e of sim.events.splice(0)) {
    if (e.type === 'jump') { A.sfx.jump(); A.scream(FOODS[lv.food].pitch); pop(sim.catches || sim.dip || Math.random() < 0.4 ? '번지!' : pick(['으아아!', '엄마야!', '나 간다!', '살려 줘!', '유언은 찍먹!'])); say(''); }
    if (e.type === 'let') { A.scream(FOODS[lv.food].pitch); }
    if (e.type === 'chicken') { A.hush(); say(pick(['아직 마음의 준비가…', '방금 건 연습이야.', '신발 끈 좀 묶고.', '높이만 확인해 본 거야.']), 1500); }
    if (e.type === 'catch') { A.hush(); A.sfx.boing(); buzz(25); hud(); }
    if (e.type === 'splash') { buzz(40); const b = lv.bowls[e.b]; A.hush(); A.sfx.splash(); burst(sim.x, SURF + 0.3, 0, SAUCES[b.s].color, 22, 4, 5 + e.v * 0.35); shakeBy(0.35); stage.bowls[e.b].ripple = 1; }
    if (e.type === 'thud') { A.sfx.thud(); shakeBy(0.5); }
    if (e.type === 'seed') { A.sfx.seed(sim.got); hud(); stage.seeds[sim.seeds.findIndex(s => s.x === e.x && s.y === e.y)].visible = false; burst(e.x, e.y, 0, 0xffe28a, 5, 3, 3); }
    if (e.type === 'dipped') { paint(); if (e.coat > 0.95) say(pick(['꼬르륵…', '앞이 안 보여!', '완전 잠수!']), 900); else if (e.stars) say(pick(['어푸!', '앗 차거!', '딱 좋은 온도네.', '발만 담갔어.']), 900); if (sim.state !== 'done') { A.sfx.ping(); pop(e.stars === 3 ? '완벽!' : e.stars === 2 ? '좋아!' : '아슬!', '#ffe14d'); hud(); } }
    if (e.type === 'served') { slurp = { t: 0, x: sim.x, y: sim.y, bit: false }; A.sfx.slurp(); if (lv.dips.length === 1 && sim.stars() === 3 && !lv.lab && mode !== 'bet') pop('완벽!', '#ffe14d'); }
    if (e.type === 'fail') { A.hush(); dead = { why: e.why, t: 0, x: sim.x, y: sim.y }; pop(FAILS[e.why][0], '#ffb0a0'); shakeBy(0.6); ({ splat: A.sfx.splat, fly: A.sfx.fly, pour: A.sfx.pour, bite: A.sfx.bite }[e.why] || A.sfx.bad)(); if (e.why === 'splat') burst(sim.x, 0.3, 0, 0xf0c070, 16, 6, 5); if (e.why === 'pour') burst(sim.x, sim.y + 2, 0, 0xe8821a, 22, 5, 5); }
  }
}

// ---------- 매 프레임 ----------
const tintC = new T.Color(), camP = new T.Vector3(0, 40, 26), look = new T.Vector3(0, 36, 0), v1 = new T.Vector3(), v2 = new T.Vector3(); let snap = true;
function frame(dt) {
  clock += dt; if (!sim) return; let ghost = null;
  if (screen === 'play' && !dead && !slurp) {
    if (keys.size) { const d = (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0); sim.steer(sim.tx + d * dt * 11); }
    if (sim.state === 'fall') ghost = sim.predict();
    const near = ghost && ghost.y < SURF + 3.5, slow = mode === 'bet' ? 0.45 : mode === 'endless' ? 0.28 + Math.min(0.14, run.n * 0.007) : COURSES[lv.c].slow; ts += ((near ? slow : 1) - ts) * (1 - Math.exp(-dt * 14));
    acc += dt * ts; while (acc >= DT) { acc -= DT; sim.step(); if (sim.state === 'done') break; }
    if (sim.inBowl >= 0) paint(); if (lv.time && sim.state !== 'done') { if (sim.diveTime > 0) runT += dt; if (runT > lv.time) sim.fail('time'); }
    events(); if (sim.state === 'hang' && sim.strands && sim.idle > 0.9 && sim.inBowl < 0) $('tip').textContent = '다시 누르면 더 내려가요';
  } else if (screen !== 'play') { sim.t += dt; if (!sim.diveTime) sim.bt += dt; }
  $('timer').style.display = lv.time ? 'block' : 'none'; if (lv.time) $('timer').firstChild.style.transform = `scaleX(${clamp(1 - runT / lv.time, 0, 1)})`;
  const t = sim.t, f = food, falling = sim.state === 'fall', top = lv.H;
  // 음식
  let fx = sim.x, fy = sim.y, fz = 0, tilt = -sim.vx * 0.035, scare = falling || sim.state === 'hang';
  if (slurp) {
    slurp.t += dt; const u = clamp(slurp.t / 0.95, 0, 1), e = u * u * u; fx = slurp.x * (1 - e); fy = slurp.y + (top + 3.7 - slurp.y) * e; fz = -2.6 * Math.max(0, (u - 0.75) * 4); f.body.scale.setScalar(u > 0.8 ? 1 - (u - 0.8) * 3 : 1); tilt = Math.sin(u * 20) * 0.15; f.root.visible = u < 1; guest.mouthOpen = u < 1 ? 0.3 + u : 0.2 + Math.abs(Math.sin(slurp.t * 11)) * 0.5;
    if (u >= 1 && !slurp.bit) { slurp.bit = true; A.sfx.crunch(); burst(0, top + 4.6, -2, 0xf3c56b, 16, 4, 3); } if (slurp.t > 1.75 && !slurp.end) { slurp.end = true; served(); } if (slurp.end) guest.mouthOpen = 0.15;
  }
  if (dead) {
    dead.t += dt; const u = dead.t; if (dead.why === 'splat') { fy = 0; f.body.scale.set(1.5, 0.16, 1.5); } if (dead.why === 'fly') { fx = dead.x + Math.sin(u * 7) * 1.2 + u * 6; fy = dead.y + u * 7; tilt = Math.sin(u * 20) * 0.5; } if (dead.why === 'pour') { f.U.c2.value = Math.min(3, u * 9); f.U.k2.value.set(0xe8821a); fy = dead.y - u * 1.5; tilt = Math.sin(u * 5) * 0.2; }
    if (dead.why === 'bite') { const h = (lv.hz || []).find(h => h.t === 'bite' && Math.abs(h.y - dead.y - 1.1) < 2.5); fx = dead.x + (h ? h.side : 1) * u * u * 14; dead.side = h; } if (dead.why === 'time') fy = dead.y;
    if (u > 1.25 && !dead.end) { dead.end = true; const d = FAILS[dead.why]; if (sim.results.some(r => r.stars)) store(); lose(d[0], pick(d[1])); }
  }
  const idleShiver = sim.state === 'ready' && screen !== 'result' ? Math.sin(clock * 45) * 0.03 : 0;
  f.root.position.set(fx + idleShiver, fy, fz); f.body.rotation.z += (tilt - f.body.rotation.z) * Math.min(1, dt * 12);
  if (!slurp && !(dead && dead.why === 'splat')) { const s = clamp(1 - sim.vy * 0.008, 0.85, 1.16) + (sim.state === 'ready' ? Math.sin(clock * 5) * 0.025 : 0); f.body.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); }
  f.arms.forEach((a, i) => { const s = i ? 1 : -1; const target = falling ? 2.5 + Math.sin(clock * 32 + i) * 0.5 : sim.state === 'hang' ? 2.1 + Math.sin(clock * 9) * 0.2 : 0.5 + Math.sin(clock * 30) * 0.06; a.rotation.z += (s * target - a.rotation.z) * Math.min(1, dt * 18); });
  const es = scare ? 1.35 : 1, blink = !scare && Math.sin(clock * 1.7) > 0.985 ? 0.1 : 1; f.eyes.forEach(e => { e.scale.set(es, es * (sim.inBowl >= 0 ? 0.15 : blink), es); e.pupil.position.set(0, screen === 'result' ? 0 : scare ? -0.03 : -0.1, 0.14); }); f.mouth.scale.set(falling ? 1.15 : 0.9, falling ? 1.25 : 0.4, 0.4);
  if (f.hat?.cape) { const p = f.hat.cape.geometry.attributes.position, lift = falling ? 1.5 : 0.25; for (let i = 0; i < p.count; i++) { const u = -Math.min(0, p.getY(i)) / 1.9; p.setZ(i, -u * 0.3 + Math.sin(clock * (falling ? 22 : 4) + u * 5 + p.getX(i)) * 0.16 * u); } p.needsUpdate = true; f.hat.rotation.x += ((falling ? lift + 0.9 : lift) - f.hat.rotation.x) * Math.min(1, dt * 8); }
  f.U.tm.value = clock; f.U.goal.value = lv.lab || slurp || dead || screen === 'title' ? -1 : want().p / 100 * FH; f.update();
  // 유령: 지금 떼면 내려갈 자리
  ghostOk = false; f.ghost.visible = !!ghost && ghost.y < top - 4 && !(mode === 'bet' && ghost.y < SURF + 4); if (f.ghost.visible) { f.ghost.position.set(ghost.x, ghost.y, 0); const w = want(), ok = ghost.b >= 0 && (w.free ? ghost.coat > 0.1 && ghost.coat < 1.2 : lv.bowls[ghost.b].s === w.s && Math.abs(ghost.coat - w.p / 100) < 0.15); ghostOk = ok; f.ghost.mat.color.set(ok ? 0x2fff74 : 0xffffff); f.ghost.mat.opacity = ok ? 0.75 : 0.42; }
  nowTag.visible = ghostOk && mode !== 'endless' && lv.c < 2; if (nowTag.visible) nowTag.position.set(ghost.x, SURF + 2.6, 2);
  // 그릇
  stage.bowls.forEach((o, i) => { const b = lv.bowls[i], w = want(), mine = !lv.lab && b.s === w.s; o.g.position.x = bowlX(b, sim.bt); o.mk.visible = mine && !dead && !slurp; o.mk.position.y = Math.max(FLOOR, SURF - (w.p || 0) / 100 * FH); o.arrow.visible = mine && lv.c < 4 && !dead && !slurp && sim.y > 9; o.arrow.position.y = SURF + 2.3 + Math.sin(clock * 6) * 0.35; o.arrow.rotation.y = clock * 2; o.ripple *= Math.exp(-dt * 2.5); o.top.position.y = SURF + Math.sin(clock * 22) * 0.12 * o.ripple; });
  // 빌런
  (lv.hz || []).forEach((h, i) => { const o = stage.hz[i];
    if (h.t === 'fly') { const [x, y] = flyPos(h, t); o.position.set(x, y, 0); o.rotation.y = Math.cos(h.sp * t + (h.ph || 0)) > 0 ? 1 : -1; o.wl.rotation.z = Math.sin(clock * 70) * 0.7; o.wr.rotation.z = -o.wl.rotation.z; if (dead && dead.why === 'fly' && Math.abs(h.y - dead.y - 1.1) < 2.5) o.position.set(fx, fy + 2.5, 0); }
    if (h.t === 'jug') { const on = jugOn(h, t), p = (t + (h.ph || 0)) % (h.on + h.off), soon = p > h.on + h.off - 0.5; o.position.set(h.x, h.y, -2.2); o.piv.rotation.z += ((on ? -0.75 : soon ? -0.35 : 0) - o.piv.rotation.z) * Math.min(1, dt * 14); const len = h.y - (lv.bowls.some(b => Math.abs(bowlX(b, sim.bt) - h.x) < 1.6) ? SURF : 0.1); o.stream.visible = on; const u = clamp(p / 0.22, 0, 1); o.stream.scale.set(1 + Math.sin(clock * 30) * 0.06, len * u, 1); o.stream.position.set(0, -len * u / 2, 2.2); o.warn.visible = !on; o.warn.scale.y = len; o.warn.position.set(0, -len / 2, 1.6); o.warn.material.opacity = soon ? 0.34 : 0.13; }
    if (h.t === 'bite') { const e = dead && dead.side === h ? clamp(1 - dead.t * 1.2, 0, 1) : biteExt(h, t), w = biteWarn(h, t), tip = h.side * (XLIM + 2 - (XLIM + 2 - h.reach) * e); o.position.set(tip + (w ? -h.side * 1.2 + Math.sin(clock * 50) * 0.1 : 0), h.y, 0); const a = e > 0.6 ? 0.03 : 0.13; o.arm.sticks[0].rotation.z = -a; o.arm.sticks[1].rotation.z = a; o.tag.visible = w || e > 0.3; o.tag.position.set(h.side * 4.8, h.y + 2, 1); }
    if (h.t === 'steam') for (const p of o.p) { const u = (p.k + clock * 0.35) % 1; p.position.set(h.x + Math.sin(u * 9 + p.k * 20) * h.w * 0.6, h.y0 + (h.y1 - h.y0) * u, -0.6); p.scale.setScalar(0.5 + Math.sin(u * 3.14) * 1.1); }
    if (h.t === 'wind') { const d = Math.sign(h.f); for (const p of o.p) { const u = (p.k * 7.3 + clock * 0.9 * p.s) % 1; p.position.set(d * (u * 24 - 12), h.y0 + (h.y1 - h.y0) * p.k, -1 - p.s); } } });
  stage.seeds.forEach((m, i) => { m.rotation.y = clock * 2.5 + i; });
  // 손님
  const gs = guest, m = gs.mood, mo = slurp || dead ? gs.mouthOpen : m === 'wait' ? 0.14 + Math.max(0, Math.sin(clock * 2.2)) * 0.1 : 0.2; gs.g.position.y = top + 6.6 + Math.sin(clock * 1.8) * 0.12; gs.g.rotation.z = m === 'happy' && screen === 'result' ? Math.sin(clock * 9) * 0.08 : m === 'bad' ? Math.sin(clock * 22) * 0.025 : Math.sin(clock) * 0.02; gs.mouth.scale.set(m === 'happy' ? 1.35 : 1, clamp(m === 'happy' && screen === 'result' ? 0.75 : m === 'bad' && screen === 'result' ? (gs.tint ? 0.6 : 0.18) : mo, 0.1, 1.3), 1);
  gs.eyes.forEach(e => { const tx = clamp(fx * 0.05, -0.28, 0.28), ty = screen === 'result' ? 0 : -0.3; e.pupil.position.x += (tx - e.pupil.position.x) * 0.2; e.pupil.position.y += (ty - e.pupil.position.y) * 0.2; e.scale.y = Math.sin(clock * 1.3 + 2) > 0.988 ? 0.08 : m === 'happy' && screen === 'result' ? 0.45 : m === 'bad' ? 1.1 : 1; }); gs.brows.forEach((b, i) => { b.position.y = 2.55 + (m === 'happy' ? 0.35 : m === 'bad' ? -0.45 : 0); if (!gs.boss) b.rotation.z = Math.PI / 2 + (i ? 1 : -1) * (m === 'bad' ? 0.4 : m === 'happy' ? -0.2 : 0); });
  gs.skin.color.lerp(tintC.set(gs.tint ?? gs.base), Math.min(1, dt * 3)); { const out = gs.tint && screen === 'result' ? 1 : 0; gs.tongue.position.z += (0.25 + out * 1.1 - gs.tongue.position.z) * Math.min(1, dt * 8); gs.tongue.position.y = -0.5 - out * 0.35; if (out) gs.eyes.forEach((e, i) => { e.pupil.position.x = Math.cos(clock * 9 + i * 3) * 0.25; e.pupil.position.y = Math.sin(clock * 9 + i * 3) * 0.25; }); }
  // 면발
  const nd = NOODLES[lv.noodle || 'ramen']; noodle.set(nd.color, nd.r * (sim.state === 'hang' ? 0.85 : 1), sim.state === 'hang' ? sim.strands + 1 : sim.strands); v1.set(0, guest.g.position.y - 1.85, -3.3); const br = f.body.rotation.z; v2.set(fx - Math.sin(br) * FH, fy + Math.cos(br) * FH * f.body.scale.y * 0.97, fz); noodle.g.visible = f.root.visible && !(dead && ['bite', 'fly'].includes(dead.why)); noodle.update(v1, v2, sim.state === 'hang' ? 0.02 : slurp ? 0.12 : 0.3 + Math.min(0.5, (top - fy) * 0.01), clock);
  for (const b of bits) if (b.life > 0) { b.life -= dt; b.v.y -= 22 * dt; b.m.position.addScaledVector(b.v, dt); if (b.life <= 0) b.m.visible = false; }
  camera(dt, fx, fy, falling); const sp = falling ? clamp(-sim.vy / 20, 0, 1) : 0; A.setWind(falling ? sp * ts : 0); $('speed').style.opacity = sp > 0.5 && ts > 0.8 ? (sp - 0.5) * 0.55 : 0;
  sun.position.set(camP.x + 9, look.y + 24, 16); sun.target.position.set(0, look.y - 1, 0); R.render(scene, cam);
}
function camera(dt, fx, fy, falling) {
  const top = lv.H; let py, ly, px = fx * 0.25, lx = fx * 0.25, d = dist, rate = 6;
  if (screen === 'title' || (screen === 'result' && !(dead && dead.why === 'splat')) || slurp) { const port = W < Hh; ly = top + (port ? 3.6 : 3.1); py = ly + 1.2; d = dist * (port ? 0.72 : 0.62); if (screen === 'title') { lx = px = 0; if (port) { const u = 2 * d * Math.tan(25 * Math.PI / 180) / Hh; ly = top - (Hh / 2 - footTop + 40) * u; py = ly + 1.2; } else { lx = px = -4.6; ly -= 0.6; } px += Math.sin(clock * 0.4) * 1.5; } else if (screen === 'result') { ly -= port ? 2.2 : 1.6; py -= port ? 1.8 : 1.2; } if (slurp && screen === 'play') { const u = clamp(slurp.t / 0.95, 0, 1); if (u < 0.6) { ly = fy; py = fy + 4; d = dist; } rate = 9; } }
  else if (dead) { ly = Math.max(5, fy + 0.5); py = ly + 4; d = dist * 0.75; if (screen === 'result') ly -= 3; }
  else if (pan > 0) { pan -= dt / 1.9; const u = clamp(1 - pan, 0, 1), e = u < 0.45 ? 0 : (u - 0.45) / 0.55, s = e * e * (3 - 2 * e); ly = 6 + (top - 4 - 6) * s; py = ly + 5; rate = 30; lx = px = 0; }
  else { const ready = sim.state === 'ready' && sim.anchor === top; ly = Math.max(7.5, fy - (ready ? 3 : falling ? 6.2 : 3.6)); py = ly + (ready ? 7 : 5.5); if (fy < 14) d = dist * 0.94; rate = falling ? 9 : 6; }
  const k = snap ? 1 : 1 - Math.exp(-dt * rate); camP.x += (px - camP.x) * k; camP.y += (py - camP.y) * k; camP.z += (d - camP.z) * k; look.x += (lx - look.x) * k; look.y += (ly - look.y) * k; snap = false;
  shake *= Math.exp(-dt * 7); cam.position.set(camP.x + (Math.random() - 0.5) * shake, camP.y + (Math.random() - 0.5) * shake, camP.z); cam.lookAt(look.x, look.y, 0); const ff = calm ? 50 : falling ? 50 + clamp(-sim.vy, 0, 20) * 0.45 : 50; fov += (ff - fov) * (1 - Math.exp(-dt * 6)); if (Math.abs(cam.fov - fov) > 0.02) { cam.fov = fov; cam.updateProjectionMatrix(); }
}
setInterval(() => { if (screen === 'title' && !document.hidden) say(pick(FOODS[lv.food].scare), 2600); }, 6500);
let lastT = 0, slowN = 0; const manual = location.hash === '#test';
function tick(ms) { const dt = Math.min(0.05, (ms - lastT) / 1000 || 0.016); if (ms - lastT > 30 && ms - lastT < 200) slowN++; else slowN = Math.max(0, slowN - 0.5); if (slowN > 50 && ratio > 1) { ratio = Math.max(1, ratio - 0.5); slowN = 0; resize(); } lastT = ms; frame(dt); requestAnimationFrame(tick); }

// ---------- 시작 ----------
A.setMuted(save.mute);
const boot = () => { toTitle(); $('load').remove(); if (!manual) requestAnimationFrame(tick); };
Promise.race([document.fonts ? document.fonts.load('40px Jua', '간장떼') : 0, new Promise(r => setTimeout(r, 1500))]).then(boot, boot);
if (manual) window.G = { frame, startOrder, startLab, startEndless, down, up, openDex, openCourse, openHats, startDaily, startBet, openBet, wear, toTitle, served, SAUCES, get sim() { return sim; }, get screen() { return screen; }, get lv() { return lv; }, get ok() { return ghostOk; }, go: () => primary(), A, save, R, scene, cam, T, get food() { return food; }, get guest() { return guest; } };
let ask = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; $('b-inst').hidden = false; }); on('b-inst', async () => { if (!ask) return; ask.prompt(); await ask.userChoice; ask = null; $('b-inst').hidden = true; });
if ('serviceWorker' in navigator && self === top && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => {});
