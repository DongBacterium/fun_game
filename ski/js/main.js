// 입력, 화면 전환, 말풍선. 규칙은 sim.js, 그림은 view.js, 글은 data.js
import { Sim } from './sim.js';
import { View, HERO } from './view.js';
import { redrawSigns } from './world.js';
import { cx } from './terrain.js';
import { SECTIONS, FINISH, VILLAINS, ORDER, ENDINGS, ENDING_ORDER, RANKS, BASE_CHAT, OUTFITS, LIFT_TALK, LIFT_OUCH, LAW_EXTRA, CRASH_CHAT, DAYS, BASE_TALK, BOARDS, APPEAL } from './data.js';
import * as snd from './audio.js';
const { sfx, song } = snd, $ = id => document.getElementById(id), pick = a => a[Math.random() * a.length | 0];
const fmt = n => Math.round(n).toLocaleString('ko-KR');

// ── 저장 ──
const KEY = 'ski-nostop-v1'; let save = { best: 0, plays: 0, met: {}, ends: {}, mute: false, wear: 'puffer' };
try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } };

const view = new View($('c')); let sim = new Sim(1), mode = 'title', slow = 1, crash = null, acc = 0, hold = 0;

{ // 표지판은 캔버스 그림이라 글꼴이 도착하면 다시 그린다
  const all = [...SECTIONS.map(c => c.name), ...BOARDS.flat(), '여기서멈추세요노천탕리프트줄10년지기매점주차장서울168km다음휴게소42km(주)눈사람상사동계워크숍'].join('');
  Promise.all([document.fonts.load('40px "Gasoek One"', all), document.fonts.load('800 40px "Gothic A1"', all)]).then(redrawSigns, () => { });
}

// ── 입력 ──
const keys = new Set(), touch = new Map();
const dir = () => { let d = 0; if (keys.has('ArrowLeft') || keys.has('KeyA')) d--; if (keys.has('ArrowRight') || keys.has('KeyD')) d++; if (touch.size) { const t = [...touch.values()].at(-1); d = t; } return d; };
function shout(real) { if (mode === 'run' && sim.shout()) { view.shoutK = 1.2; if (real !== true) sfx.shout(); save.yelled = (save.yelled || 0) + 1; $('coach').hidden = true; $('shout').classList.add('cd'); pop(pick(['비켜요오오!', '비켜주세요오!', '죄송합니다아!', '저 못 멈춰요오!']), 'yell'); } }
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code) && !(document.activeElement?.tagName === 'BUTTON' && e.code === 'Space' && mode !== 'run')) e.preventDefault();
  if (e.repeat) return; keys.add(e.code);
  if (e.code === 'Escape') { if (!$('book').hidden) closeBook(); else if (mode === 'run') pause(!paused); return; }
  if (!$('book').hidden) return; if (paused) { if (e.code === 'Space' || e.code === 'Enter') pause(false); return; }
  if (e.code === 'KeyM') toggleMute();
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') { if (crash) skip(); else if (mode === 'run') shout(); }
  if (e.code === 'Enter' && crash && document.activeElement !== $('appeal')) appeal();
  if ((e.code === 'Space' || e.code === 'Enter') && document.activeElement?.tagName !== 'BUTTON') { if (mode === 'title') begin(); else if (mode === 'end' && !$('report').hidden && performance.now() - reportAt > 900) begin(); }
});
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); touch.clear(); if (mode === 'run' && !crash && !window.__bot) pause(true); });
const pad = $('c'), side = e => e.clientX < innerWidth / 2 ? -1 : 1;
pad.addEventListener('pointerdown', e => { e.preventDefault(); if (crash) return skip(); touch.set(e.pointerId, side(e)); pad.setPointerCapture?.(e.pointerId); $('hint').classList.add('off'); });
pad.addEventListener('pointermove', e => { if (touch.has(e.pointerId)) touch.set(e.pointerId, side(e)); });
for (const t of ['pointerup', 'pointercancel']) pad.addEventListener(t, e => touch.delete(e.pointerId));
addEventListener('contextmenu', e => e.preventDefault());
$('appeal').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); appeal(); }); $('appeal').addEventListener('click', appeal);
$('shout').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (crash) skip(); else shout(); });
let paused = false; function pause(p) { paused = p; $('pause').hidden = !p; song.duck = p ? .25 : 1; if (p) { keys.clear(); touch.clear(); snd.ride(0, 0, false); } }
$('resume').onclick = () => pause(false); $('quit').onclick = () => { pause(false); leaveDuel(); toTitle(); }; $('pbtn').onclick = () => mode === 'run' && pause(true);
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === 'run') pause(true); snd.suspend(); } else snd.resume(); });

// ── 화면 글자 ──
const bubbles = []; let popN = 0;
function bubble(e, text, kind) {
  if (!text) return; let b = bubbles.find(b => b.e === e); if (b) b.el.remove(), bubbles.splice(bubbles.indexOf(b), 1);
  if (bubbles.length > 5) { const o = bubbles.shift(); o.el.remove(); }
  const el = document.createElement('div'); el.className = 'bub ' + kind; el.style.opacity = 0; el.textContent = text; $('bubs').append(el); bubbles.push({ e, el, t: 0, kind, life: kind === 'pass' ? 1.3 : kind === 'ouch' ? 1.5 : 2.4 }); e.talkT = view.t + Math.min(1.4, text.length * .11);
}
const scr = {};
function bubs(dt) {
  const placed = []; for (const b of bubbles) b.d = b.e.head ? view.cam.position.distanceTo(b.e.head) : 999;
  for (const b of [...bubbles].sort((a, b) => a.d - b.d)) {
    b.t += dt; const h = b.e.head, dead = b.t > b.life || !h; if (dead) { if (b.t > b.life) { b.el.remove(); bubbles.splice(bubbles.indexOf(b), 1); } else b.el.style.opacity = 0; continue; }
    view.project(h, scr); const behind = scr.z > 1 || scr.y > innerHeight - 30, k = Math.max(.72, Math.min(1.25, 13 / scr.d + .35)), hw = b.el.offsetWidth * k / 2 + 8;
    let x = scr.x, y = scr.y - 14; if (behind) { if (b.e.type !== 'bullet') { b.el.style.opacity = 0; continue; } x = innerWidth / 2 + (b.e.x - sim.p.x) * 40; y = innerHeight - 150; }
    x = Math.max(hw, Math.min(innerWidth - hw, x)); y = Math.max(128, y); const hh = b.el.offsetHeight * k + 6; for (const o of placed) if (Math.abs(o.x - x) < o.w + hw - 10 && y > o.y - o.h && y - hh < o.y) y = o.y - o.h; placed.push({ x, y, w: hw, h: hh }); b.el.style.opacity = Math.min(1, (b.life - b.t) * 5); b.el.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%) scale(${k})`;
  }
}
function pop(text, cls = '') { const el = document.createElement('div'); el.className = 'pop ' + cls; el.textContent = text; el.style.setProperty('--r', (popN++ % 2 ? 3 : -3) + 'deg'); $('pops').append(el); while ($('pops').children.length > 3) $('pops').firstChild.remove(); setTimeout(() => el.remove(), 1100); }
let chatT; function chat(text) { $('chat').querySelector('p').textContent = text; $('chat').className = 'on'; clearTimeout(chatT); chatT = setTimeout(() => $('chat').className = '', 4200); }
let secT; function section(name, sub) { const s = $('sec'); s.querySelector('b').textContent = name; s.querySelector('span').textContent = sub; s.className = ''; void s.offsetWidth; s.className = 'on'; clearTimeout(secT); secT = setTimeout(() => s.className = '', 2800); }
const HEART = '<svg viewBox="0 0 24 22"><path d="M12 21C5 15 1 11 1 6.500A5.500 5.500 0 0 1 12 4.500 5.500 5.500 0 0 1 23 6.500C23 11 19 15 12 21Z"/></svg>';
function hearts() { $('mental').innerHTML = [0, 1, 2].map(i => `<i class="${i < sim.mental ? '' : 'x'}">${HEART}</i>`).join(''); $('mental').setAttribute('aria-label', `멘탈 ${sim.mental}`); }

// ── 도전장: 같은 코스를 친구에게 보낸다. 서버 없이 주소 뒤에 씨앗과 점수만 붙인다 ──
// #d=씨앗.첫판여부.오늘의스키장.점수.사고수.결말
let duel = null;
function readDuel() {
  const m = /^#d=([0-9a-z]{1,6})\.([01])\.([a-z]*)\.(\d{1,6})\.(\d{1,2})\.([a-z]+)$/.exec(location.hash); if (!m || !Object.hasOwn(ENDINGS, m[6])) return null;
  const day = DAYS.find(d => d.id === m[3]) || null; return { seed: parseInt(m[1], 36), first: m[2] === '1', day, score: +m[4], hits: +m[5], end: m[6] };
}
const dareURL = () => `${location.origin}${location.pathname}#d=${sim.seed.toString(36)}.${sim.first ? 1 : 0}.${sim.day.id || ''}.${Math.max(0, Math.round(sim.score))}.${sim.log.length}.${sim.ending}`;
function paintDuel() {
  $('duel').hidden = !duel; $('lead').hidden = !!duel; $('go').textContent = duel ? '도전장 받고 떠밀리기' : '등 떠밀리기';
  if (duel) $('duel').textContent = `친구의 도전장: ${fmt(duel.score)}점, ${duel.hits ? `사고 ${duel.hits}번` : '무사고'}, 결말 "${ENDINGS[duel.end].name}". 똑같은 코스입니다.`;
}
addEventListener('hashchange', () => { const d = readDuel(); if (d) { duel = d; pause(false); toTitle(); } });

// ── 진행 ──
function begin() {
  snd.start(); sfx.tap(); document.activeElement?.blur?.(); const pool = DAYS.filter(d => d.id !== save.day), first = duel ? duel.first : !save.plays, day = duel ? duel.day : first ? null : pick(pool); save.day = day?.id; sim = new Sim(window.__seed ?? duel?.seed ?? (Math.random() * 1e9 | 0), window.__opt || { day, queue: first ? ['snowman', 'ramen', 'couple', 'ramp', 'couple'] : null }); sim.first = first; view.reset(); mode = 'run'; crash = null; slow = 1; acc = 0; paused = false;
  for (const b of bubbles) b.el.remove(); bubbles.length = 0; save.plays++; photos = []; store(); hearts(); document.body.className = 'run'; $('report').hidden = $('verdict').hidden = true; $('title').hidden = true; $('hud').hidden = false; $('hint').classList.remove('off'); setTimeout(() => $('hint').classList.add('off'), 6000); song.on = true; song.level = 0; sfx.scream(); view.shoutK = 1.3;
}
function toTitle() { mode = 'title'; crash = null; sim = new Sim(1); view.reset(); document.body.className = 'title'; $('title').hidden = false; $('hud').hidden = $('report').hidden = $('verdict').hidden = true; song.on = false; for (const b of bubbles) b.el.remove(); bubbles.length = 0; counts(); paintDuel(); }
const met = (type, f) => { const m = save.met[type] ||= { n: 0, hit: 0, lo: null }; m.n++; if (f != null) { m.hit++; m.lo = m.lo == null ? f : Math.min(m.lo, f); } };
const counts = () => { wear(save.wear); $('cnt').textContent = `${Object.keys(save.met).length}/${ORDER.length}`; $('ecnt').textContent = `${Object.keys(save.ends).length}/${ENDING_ORDER.length}`; $('best').textContent = save.best ? `최고 점수 ${fmt(save.best)}` : ''; };

const on = {
  say({ e, kind, text }) { bubble(e, text, kind); if (kind !== 'pass' && e.type !== 'gorani' && e.type !== 'bullet' && e.type !== 'groomer') sfx.talk(['kids', 'snowman'].includes(e.type) ? 1.9 : ['couple', 'propose'].includes(e.type) ? 1.4 : .8 + (e.id % 4) * .15); },
  section({ i }) { const S = SECTIONS[i]; if (i === 0 && sim.day.name) { section(sim.day.name, '오늘의 스키장: ' + sim.day.sub); } else section(S.name, S.sub); setTimeout(() => mode === 'run' && chat(S.chat), 2600); song.level = i; },
  base() { section('', '부딪혀서 멈출 곳을 고르세요'); chat(BASE_CHAT); song.level = 4; let k = 0; for (const id of ['friend', 'lift', 'store', 'car', 'spa']) setTimeout(() => { const head = view.baseHead(id); if (mode === 'run' && sim.inBase && head) { const e = { type: 'base', head, x: 0 }; bubble(e, BASE_TALK[id], 'hey'); } }, 500 + k++ * 330); },
  behind() { $('behind').className = ''; void $('behind').offsetWidth; $('behind').className = 'on'; sfx.warn(); },
  gorani() { sfx.gorani(); }, jump() { sfx.jump(); pop('어어어', 'yell'); }, land() { sfx.land(); view.puff(view.heroPts[2], 16, 5, .22); view.shake = .35; }, net() { sfx.net(); view.shake = .4; },
  gain({ n, why }) { pop(`${why} +${n}`); },
  near({ e, n, combo, how }) { sfx.near(combo); pop(`${how === 'under' ? '밑으로 통과' : how === 'over' ? '뛰어넘기' : '아찔'}${combo > 1 ? ' ×' + combo : ''} +${n}`, 'near'); met(e.type); navigator.vibrate?.(15); },
  splat({ big }) { sfx.hit(.35); view.shake = .5; pop('퍽!', 'yell'); const n = big ? 9 : 4, el = $('splat'); el.textContent = ''; for (let i = 0; i < n; i++) { const d = document.createElement('i'), z = (big ? 20 : 16) + Math.random() * 16; d.style.cssText = `left:${10 + Math.random() * 75}%;top:${8 + Math.random() * 60}%;width:${z}vmin;height:${z * .86}vmin;border-radius:${40 + Math.random() * 20}% ${45 + Math.random() * 20}% ${40 + Math.random() * 25}% 50%`; el.append(d); } el.className = ''; void el.offsetWidth; el.className = 'on'; },
  heal() { sfx.heal(); hearts(); pop('고기 한 점, 멘탈 회복', 'heal'); },
  snowman({ e }) { sfx.hit(.5); view.onSnowman(e); met('snowman'); setTimeout(() => bubble(e, '내 뽀득이...', 'hey'), 250); },
  crash(c) {
    const same = sim.log.filter(l => l.type === c.type).length, all = (save.met[c.type]?.hit || 0) + 1;
    if (sim.mental <= 0) c.law = pick(LAW_EXTRA.last); else if (same > 1) c.law = pick(LAW_EXTRA.again(same)); else if (all % 5 === 0) c.law = pick(LAW_EXTRA.friend(all)); else if (c.why.some(w => w.startsWith('공중'))) c.law = pick(LAW_EXTRA.air);
    crash = { ...c, t: 0, shown: false }; view.onCrash(c, sim); sfx.hit(); sfx.scream(); slow = .2; document.body.classList.add('crash'); for (const b of bubbles) b.el.remove(); bubbles.length = 0; if (VILLAINS[c.type].ouch) setTimeout(() => crash && bubble(c.e, pick(VILLAINS[c.type].ouch), 'ouch'), 330); met(c.type, c.f); navigator.vibrate?.([60, 40, 120]); song.duck = .35; touch.clear();
    if (c.type === 'kids') c.e.react = 9; if (c.type === 'gorani') sfx.gorani(); if (c.type === 'workshop') sfx.strike();
  },
  resume() { }, shout() { },
  end({ id }) {
    mode = 'end'; endT = 0; endSnap = false; reported = false; document.body.className = 'end'; $('hud').hidden = true; for (const b of bubbles) b.el.remove(); bubbles.length = 0; view.onEnd(id, sim); const E = ENDINGS[id]; sim.score += E.pts; song.duck = .5;
    save.newEnd = !save.ends[id]; save.ends[id] = (save.ends[id] || 0) + 1; slow = ['road', 'stop', 'patrol'].includes(id) ? 1 : .3; section(E.name, ''); if (slow < 1) { sfx.hit(); sfx.scream(); if (id === 'lift') sfx.strike(); if (id === 'spa') sfx.splash(); if (id === 'store') sfx.strike(); }
  },
};
let endSnap = false, endT = 0, reported = false;
// ── 증거 사진: 부딪힌 순간을 찍어 경위서에 붙인다 ──
let photos = [];
function snapshot(label) {
  const c = $('c'), o = document.createElement('canvas'); o.width = 640; o.height = 416; const w = Math.min(c.width, c.height * 400 / 260 * .66), h = w * 260 / 400, q = {}, me = view.focus(); if (me) view.project(me, q); const k = c.width / innerWidth, fx = me ? q.x * k : c.width / 2, fy = me ? q.y * k : c.height * .55, cl = (v, m) => Math.max(0, Math.min(m, v));
  try { o.getContext('2d').drawImage(c, cl(fx - w / 2, c.width - w), cl(fy - h * .55, c.height - h), w, h, 0, 0, 640, 416); photos.push({ src: o.toDataURL('image/jpeg', .8), label }); } catch { }
}
function verdict(c) {
  const V = VILLAINS[c.type], el = $('verdict'); $('vname').textContent = V.name; $('vf').textContent = c.f; $('vo').textContent = 100 - c.f; $('vbar').style.width = c.f + '%'; $('vlaw').textContent = c.law;
  $('vwhy').textContent = [`기본 ${V.f}`, ...c.why].join('  ') + (c.tip && !c.retried ? '  (미리 소리쳤으면 이겼어요)' : ''); $('appeal').hidden = !canAppeal(); $('vstamp').textContent = c.guilty ? (c.f === 100 ? '전부 내 탓' : '내 잘못') : c.f === 0 ? '무과실' : '승소'; el.dataset.win = c.guilty ? '' : '1'; $('vres').textContent = c.guilty ? (c.mental > 0 ? `멘탈 -1, 남은 멘탈 ${c.mental}` : '멘탈이 다 나갔습니다') : `멘탈 그대로, 합의금 +${fmt(c.pay)}점`;
  el.hidden = false; el.classList.remove('in', 'retry'); void el.offsetWidth; el.classList.add('in'); hearts(); setTimeout(() => sfx.gavel(!c.guilty), 180);
}
function skip() { if (crash?.shown && crash.t > (crash.hold || 1.7)) crash.t = 99; }
// ── 재심: 내 잘못으로 나온 판정에 한 판에 한 번 외친다. 결과는 1초쯤 뒤에 나온다 ──
const canAppeal = () => !!crash?.guilty && !sim.appealed && !crash.retried;
function appeal() {
  if (!crash?.shown || !canAppeal() || crash.t > 90) return false;
  crash.retry = sim.appeal(); crash.retried = true; crash.t = .7; crash.hold = 2.5; $('appeal').hidden = true; $('verdict').classList.add('retry'); $('vlaw').textContent = pick(APPEAL.wait) + '...'; $('vres').textContent = ''; pop('이의 있음!', 'yell'); sfx.shout(); return true;
}
function retrial() {
  const r = crash.retry; crash.retry = null; $('verdict').classList.remove('retry'); Object.assign(crash, { f: r.f, pay: r.pay, guilty: r.guilty, mental: r.mental, law: pick(r.win ? APPEAL.win : APPEAL.lose), why: [...crash.why, r.win ? '이의 인정' : '괘씸죄 +10'] }); const m = save.met[crash.type]; if (m?.lo != null) m.lo = Math.min(m.lo, r.f); if (crash.snap && photos.length) photos[photos.length - 1].label = `${VILLAINS[crash.type].name}, 내 과실 ${r.f}`; verdict(crash);
}
function revive() {
  const me = view.me, P = me?.P[2]; if (P) { const s = -P.z; sim.p.s = Math.max(sim.p.s - 4, Math.min(s, FINISH + 40)); sim.p.x = Math.max(-9.5, Math.min(9.5, P.x - cx(sim.p.s))); sim.p.v = 9; }
  view.dolls = view.dolls.filter(d => d !== me); view.me = null; view.tPts = []; $('verdict').hidden = true; view.card = false; document.body.classList.remove('crash'); crash = null; slow = 1; song.duck = 1; sim.resume(); if (sim.mode === 'run') { sfx.tap(); const n = sim.log.length; setTimeout(() => mode === 'run' && !crash && chat(pick(CRASH_CHAT[Math.min(2, n - 1)])), 700); }
}
let reportAt = 0;
function report() {
  reported = true; reportAt = performance.now(); const id = sim.ending, E = ENDINGS[id], sc = Math.round(sim.score), rec = sc > save.best; if (rec) save.best = sc; store(); $('sec').className = '';
  const rank = RANKS.find(r => sc >= r[0])[1]; $('rend').textContent = E.name; $('rline').textContent = E.line; $('rscore').textContent = fmt(sc); $('rduel').hidden = !duel; if (duel) { const d = sc - duel.score; $('rduel').className = d > 0 ? 'win' : ''; $('rduel').textContent = d > 0 ? `친구보다 ${fmt(d)}점 높음. 답장을 보내세요` : d ? `친구보다 ${fmt(-d)}점 낮음. 비밀로 합시다` : '친구와 동점. 둘 다 이상합니다'; } $('rrank').textContent = rank; $('rnew').hidden = !rec; $('rnewend').hidden = !save.newEnd; $('rmeta').textContent = `${sim.day.name ? sim.day.name + ', ' : ''}아찔 ${sim.near}회, 최고 시속 ${Math.round(sim.maxV * 3.6)}km${sim.bonus ? `, 남은 멘탈 ${sim.mental}개${sim.log.length ? '' : '와 무사고'} +${fmt(sim.bonus)}` : ''}`;
  const ul = $('rlog'); ul.textContent = ''; if (!sim.log.length) { const li = document.createElement('li'); li.className = 'clean'; li.textContent = '사고 없음. 백대빵 변호사가 실망했습니다.'; ul.append(li); }
  for (const l of sim.log) { const li = document.createElement('li'); const a = document.createElement('span'), b = document.createElement('b'); a.textContent = VILLAINS[l.type].name + (l.appeal ? (l.appeal === 'win' ? ' (이의 인정)' : ' (이의 기각)') : ''); b.textContent = `${l.f} : ${100 - l.f}`; b.className = l.f >= 50 ? 'bad' : 'good'; li.append(a, b); ul.append(li); }
  $('rpics').textContent = ''; for (const f of photos.slice(-3)) { const g = document.createElement('figure'), i = new Image(), t = document.createElement('figcaption'); i.src = f.src; i.alt = f.label; t.textContent = f.label; g.append(i, t); $('rpics').append(g); }
  $('report').hidden = false; $('copy').textContent = '이미지로 저장'; $('copy').hidden = !!window.claude; counts(); song.duck = .7;
}
// ── 경위서를 이미지 한 장으로 ──
async function card() {
  const o = document.createElement('canvas'), W = o.width = 1080, H = o.height = 1350, g = o.getContext('2d'), F = (z, big) => { g.font = `${big ? 400 : 800} ${z}px ${big ? '"Gasoek One"' : '"Gothic A1"'}, sans-serif`; };
  const text = (t, x, y, z, c, big, al = 'left', max = 940) => { do { F(z, big); z -= 2; } while (g.measureText(t).width > max); g.fillStyle = c; g.textAlign = al; g.fillText(t, x, y); };
  g.fillStyle = '#1f4fd1'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, 1120); g.lineTo(W, 860); g.lineTo(W, H); g.lineTo(0, H); g.fill();
  g.fillStyle = '#fffdf6'; g.fillRect(50, 50, W - 100, H - 170); text('사고 경위서', 90, 140, 64, '#16203f', 1); g.fillRect(90, 165, W - 180, 6); text(ENDINGS[sim.ending].name, 90, 240, 52, '#1f4fd1', 1);
  const pics = photos.slice(-3), im = await Promise.all(pics.map(f => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = f.src; })));
  const spots = im.length === 1 ? [[540, 510, 760, 0]] : im.length === 2 ? [[310, 480, 440, -.05], [770, 520, 440, .04]] : [[540, 405, 440, .02], [300, 640, 420, -.05], [780, 655, 420, .04]];
  im.forEach((i, k) => { if (!i) return; const [x, y, w, r] = spots[k], h = w * .65; g.save(); g.translate(x, y); g.rotate(r); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 20; g.fillStyle = '#fff'; g.fillRect(-w / 2 - 12, -h / 2 - 12, w + 24, h + 62); g.shadowBlur = 0; g.drawImage(i, -w / 2, -h / 2, w, h); text(pics[k].label, 0, h / 2 + 36, 26, '#16203f', 0, 'center', w); g.restore(); });
  let y = 912; const L = sim.log.slice(-4); if (!L.length) text('사고 없음', 90, y, 40, '#1b7f46', 0); for (const l of L) { text(VILLAINS[l.type].name, 90, y, 36, '#16203f', 0); text(`${l.f} : ${100 - l.f}`, 990, y, 40, l.f >= 50 ? '#e8352e' : '#1b7f46', 1, 'right'); y += 50; }
  text(fmt(sim.score) + '점', 90, 1150, 78, '#16203f', 1, 'left', 420); text($('rrank').textContent, 990, 1145, 38, '#e8352e', 0, 'right', 500);
  text('멈추는 법을 안 배웠다', 60, 1278, 50, '#16203f', 1, 'left', 560); text(location.hostname.endsWith('github.io') ? location.host + location.pathname.replace(/index.html$/, '') : '', 1020, 1274, 28, '#1f4fd1', 0, 'right', 420);
  return new Promise(r => o.toBlob(r, 'image/png'));
}
$('copy').onclick = async () => {
  const b = $('copy'); b.textContent = '만드는 중'; const blob = await card(), file = new File([blob], 'ski-report.png', { type: 'image/png' });
  try { if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] }); else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = '사고경위서.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } b.textContent = '저장했어요'; } catch { b.textContent = '이미지로 저장'; }
};
$('go').onclick = begin; $('again').onclick = begin; $('home').onclick = () => { sfx.tap(); leaveDuel(); toTitle(); };
function leaveDuel() { if (!duel) return; duel = null; history.replaceState(null, '', location.pathname); }
let dareT; $('dare').onclick = async () => {
  const url = dareURL(), text = `나 스키장에서 ${fmt(sim.score)}점, ${sim.log.length ? `사고 ${sim.log.length}번` : '무사고'}. 똑같은 코스로 덤벼봐`, say = t => { $('dare').textContent = t; clearTimeout(dareT); dareT = setTimeout(() => $('dare').textContent = '친구에게 도전장', 2500); };
  if (matchMedia('(pointer:coarse)').matches && navigator.share) { try { await navigator.share({ text, url }); say('보냈어요'); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); say('링크를 복사했어요'); } catch { prompt('이 링크를 친구에게 보내세요', url); }
};
function toggleMute() { save.mute = !save.mute; snd.mute(save.mute); store(); paintMute(); } const paintMute = () => document.querySelectorAll('.mute').forEach(b => { b.textContent = save.mute ? '소리 켜기' : '소리 끄기'; });
document.querySelectorAll('.mute').forEach(b => b.onclick = toggleMute); snd.mute(save.mute); paintMute();

// ── 옷장 ──
const owned = () => OUTFITS.filter(o => !o.need || save.ends[o.need]);
function wear(id) { const o = owned().find(o => o.id === id) || OUTFITS[0]; save.wear = o.id; view.hero = { ...HERO, ...o.look }; $('wearn').textContent = o.name; $('wearc').textContent = `${owned().length}/${OUTFITS.length}`; }
$('wear').onclick = () => { const L = owned(), i = L.findIndex(o => o.id === save.wear); sfx.tap(); if (L.length < 2) { $('wearn').textContent = '결말을 보면 옷이 생겨요'; setTimeout(() => wear(save.wear), 1800); return; } wear(L[(i + 1) % L.length].id); store(); };

// ── 진짜 목소리: 마이크 크기만 재서 소리치기로 쓴다. 녹음도 전송도 하지 않는다 ──
let mic = null;
async function toggleMic() {
  const b = $('micn'); if (mic) { mic.stream.getTracks().forEach(t => t.stop()); mic.ac.close(); mic = null; b.textContent = '꺼짐'; return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false } });
    const ac = new (window.AudioContext || window.webkitAudioContext)(), an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(stream).connect(an); mic = { stream, ac, an, buf: new Float32Array(1024), floor: .02, hot: 0 }; b.textContent = '켜짐, 실제로 외치세요';
  } catch { b.textContent = '마이크를 쓸 수 없어요'; }
}
$('mic').onclick = () => { sfx.tap(); toggleMic(); }; if (!navigator.mediaDevices?.getUserMedia || window.claude) $('mic').hidden = true;
function listen() {
  if (!mic) return; mic.an.getFloatTimeDomainData(mic.buf); let e = 0; for (const v of mic.buf) e += v * v; e = Math.sqrt(e / mic.buf.length);
  const loud = e > Math.max(.09, mic.floor * 3.2); mic.floor += (Math.min(e, .2) - mic.floor) * .01; mic.hot = loud ? mic.hot + 1 : 0; if (mic.hot === 3) { if (mode === 'run' && !crash) shout(true); else if (crash && !appeal()) skip(); }
}

// ── 리프트 구경꾼 ──
const gawk = { type: 'lift', head: null, k: -1 }; let gawkT = 9;
function gawkers(dt) {
  if (gawk.k >= 0) gawk.head = view.riderAt(gawk.k);
  if (mode !== 'run' || (gawkT -= dt) > 0) return; gawkT = 11 + Math.random() * 8; gawkSay(LIFT_TALK);
}
function gawkSay(list) { const r = view.pickRider(); if (r == null) return; gawk.k = r; gawk.head = view.riderAt(r); bubble(gawk, pick(list), 'lift'); }

// ── 도감 ──
function openBook(tab) {
  sfx.tap(); const L = $('list'); L.textContent = ''; $('tabv').setAttribute('aria-pressed', tab === 'v'); $('tabe').setAttribute('aria-pressed', tab === 'e');
  const row = (name, text, right, known) => { const li = document.createElement('li'); li.className = known ? '' : 'un'; const d = document.createElement('div'), b = document.createElement('b'), p = document.createElement('p'), r = document.createElement('em'); b.textContent = known ? name : '???'; p.textContent = text; r.textContent = right; d.append(b, p); li.append(d, r); L.append(li); };
  if (tab === 'v') for (const k of ORDER) { const m = save.met[k], V = VILLAINS[k]; row(V.name, m ? V.tip : '아직 못 만났습니다.', m ? (m.hit ? `최저 과실 ${m.lo}` : '충돌 없음') : '', !!m); }
  else for (const k of ENDING_ORDER) { const n = save.ends[k], E = ENDINGS[k]; row(E.name, n ? E.line : k === 'stop' ? '베이스에서 쉬지 않고 좌우로 꺾으면 어떻게 될까요?' : '아직 못 본 결말입니다.', n ? `${n}회` : '', !!n); }
  $('book').hidden = false; L.scrollTop = 0; $('bclose').focus({ preventScroll: true });
}
const closeBook = () => { $('book').hidden = true; }; $('bclose').onclick = closeBook; $('bookb').onclick = () => openBook('v'); $('endb').onclick = () => openBook('e'); $('tabv').onclick = () => openBook('v'); $('tabe').onclick = () => openBook('e'); $('rbook').onclick = () => openBook('e');

if (location.pathname.includes('/fun_game/')) $('more').hidden = false;
// ── 앱으로 설치 ──
let ask = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; $('inst').hidden = false; }); addEventListener('appinstalled', () => { $('inst').hidden = true; });
$('inst').onclick = async () => { if (!ask) return; ask.prompt(); await ask.userChoice; ask = null; $('inst').hidden = true; };

// ── 루프 ──
let last = performance.now(), slowFrames = 0, frames = 0;
function loop(t) {
  requestAnimationFrame(loop); const real = Math.min(.05, (t - last) / 1000); const raw = t - last; last = t; if (paused) return; listen(); update(real);
  // 느린 기기면 해상도부터 낮춘다
  if (!window.__bot && mode === 'run') { frames++; if (raw > 24) slowFrames++; if (frames >= 90) { if (slowFrames > 45 && view.ratio > .7) { view.ratio = Math.max(.7, view.ratio * .78); view.resize(); } else if (slowFrames > 60 && view.R.shadowMap.enabled) { view.R.shadowMap.enabled = false; view.world.sun.castShadow = false; } frames = slowFrames = 0; } }
}
function update(real) {
  if (crash) { crash.t += real; if (!crash.gawk && crash.t > .75) { crash.gawk = true; gawkSay(LIFT_OUCH); } slow = crash.t < .6 ? .2 : Math.min(1, slow + real * 2.5); if (!crash.shown && crash.t > 1.3) { crash.shown = true; view.card = true; verdict(crash); } if (crash.retry && crash.t > 1.7) retrial(); if (crash.t > (canAppeal() ? 7 : 5.2)) revive(); }
  else if (mode === 'end') { endT += real; slow = endT < .5 ? slow : Math.min(1, slow + real * 2); if (!reported && endT > (sim.ending === 'road' ? 4 : 3.2)) report(); }
  const dt = real * slow;
  if (mode === 'run') {
    sim.p.dir = crash ? 0 : window.__bot ? window.__bot(sim) : dir(); acc += dt; while (acc >= 1 / 120 && mode === 'run') { acc -= 1 / 120; sim.step(1 / 120); const ev = sim.ev; sim.ev = []; for (const e of ev) on[e.t]?.(e); }
    if (!(save.yelled > 1)) $('coach').hidden = !!crash || sim.shoutCd > 0 || !sim.ents.some(e => (e.type === 'couple' || e.type === 'workshop') && !e.react && e.s - sim.p.s > 9 && e.s - sim.p.s < 42);
    if (!crash?.retry) $('score').textContent = fmt(sim.score); $('prog').style.width = Math.min(100, sim.p.s / FINISH * 100) + '%'; if (sim.shoutCd <= 0) $('shout').classList.remove('cd');
  }
  if (view.thud > 4 && view.thudT !== view.t) sfx.thud(view.thud);
  view.frame(sim, dt, real, mode); gawkers(dt);
  if (crash && !crash.snap && crash.t > .85) { crash.snap = true; snapshot(`${VILLAINS[crash.type].name}, 내 과실 ${crash.f}`); } if (mode === 'end' && !endSnap && endT > 1.1) { endSnap = true; snapshot(ENDINGS[sim.ending].name); } bubs(dt); snd.ride(sim.p.v, Math.min(1, Math.abs(sim.p.vx) / 9), mode === 'run' && !crash && sim.p.y <= 0);
}
addEventListener('resize', () => view.resize());
duel = readDuel(); toTitle(); window.__g = { get sim() { return sim; }, get mode() { return mode; }, get crash() { return crash; }, view, begin, update, set paused(p) { paused = p; } };
const go = () => { view.world.scene && requestAnimationFrame(loop); document.body.classList.add('ready'); };
go();
if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.claude) navigator.serviceWorker.register('./sw.js').catch(() => { });
