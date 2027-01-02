import * as T from '../vendor/three.js';
import { CUSTOMERS, ME, byId, script, changeMind } from './customers.js';
import { DAYS } from './days.js';
import { Person, makeHand, part, toon } from './character.js';
import { buildPlace, skyTexture, GROUND } from './places.js';
import { Sound, Music, sfx, speak, scream, vowelOf } from './audio.js';

const $ = id => document.getElementById(id);
const show = (id, v = true) => { $(id).hidden = !v; };
const rng = (() => { const f = Math.random; return { f, int: (a, b) => a + Math.floor(f() * (b - a + 1)), pick: a => a[Math.floor(f() * a.length)], range: (a, b) => a + f() * (b - a), shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } }; })();

// ───── 저장 ─────
const KEY = 'bungee2.save';
const save = Object.assign({ day: 0, best: 0, pics: {}, stars: {}, mute: false, cleared: false, seen: false }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };

// ───── 무대 ─────
const renderer = new T.WebGLRenderer({ canvas: $('c'), antialias: true, preserveDrawingBuffer: false });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(42, 1, .1, 220), photoCam = new T.PerspectiveCamera(40, 1, .1, 220);
const hemi = new T.HemisphereLight('#fff', '#888', 1.9), sun = new T.DirectionalLight('#fff', 2.1);
sun.position.set(-5, 9, 7); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -4, right: 6, top: 5, bottom: -4, near: 1, far: 30 }); sun.shadow.bias = -.002;
scene.add(hemi, sun, sun.target);
const hand = makeHand(); scene.add(hand);
const extraHands = [];
let place = null, W = 1, H = 1;
function setPlace(id) {
  if (place?.id === id) return;
  if (place) { scene.remove(place.group); place.group.traverse(o => { o.geometry?.dispose(); [o.material].flat().forEach(m => { m?.map?.dispose(); m?.dispose(); }); }); scene.background?.dispose?.(); }
  place = { id, ...buildPlace(id) }; const P = place.P; scene.add(place.group);
  scene.background = skyTexture(...P.sky); scene.fog = new T.Fog(P.fog, P.fogNear || 24, P.fogFar || 95);
  hemi.color.set(P.sun); hemi.groundColor.set(P.amb); sun.color.set(P.sun);
}
// 느린 기기에서는 해상도를 낮추고, 그래도 느리면 그림자를 끈다
let quality = 2, slow = 0, frames = 0;
function tune(ms) { if (document.hidden || ms > 400) return; slow += ms; if (++frames < 90) return; const avg = slow / frames; slow = frames = 0; if (avg < 26) return; if (quality > 1) { quality = quality > 1.5 ? 1.4 : 1; resize(); } else if (sun.castShadow) sun.castShadow = false; }
function resize() { W = innerWidth; H = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, quality)); renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

// 줄
const ROPE_N = 26, ROPE_S = 6, ropeGeo = new T.BufferGeometry();
{ const idx = []; for (let i = 0; i < ROPE_N - 1; i++) for (let k = 0; k < ROPE_S; k++) { const a = i * ROPE_S + k, b = i * ROPE_S + (k + 1) % ROPE_S; idx.push(a, b, a + ROPE_S, b, b + ROPE_S, a + ROPE_S); } ropeGeo.setIndex(idx); ropeGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(ROPE_N * ROPE_S * 3), 3)); }
const rope = new T.Mesh(ropeGeo, new T.MeshBasicMaterial({ color: '#e2321f' })); rope.frustumCulled = false; scene.add(rope);
const ANCHOR = new T.Vector3(-.5, .02, .55), v1 = new T.Vector3(), v2 = new T.Vector3();
function drawRope(end, slack) {
  const p = ropeGeo.attributes.position.array, r = .045;
  for (let i = 0; i < ROPE_N; i++) {
    const t = i / (ROPE_N - 1); v1.lerpVectors(ANCHOR, end, t); v1.y -= Math.sin(t * Math.PI) * slack; if (slack > .1) v1.x -= Math.sin(t * Math.PI * 2) * slack * .12;
    for (let k = 0; k < ROPE_S; k++) { const a = k / ROPE_S * 6.283; p.set([v1.x + Math.cos(a) * r, v1.y + (slack > .5 ? Math.sin(a) * r : 0), v1.z + Math.sin(a) * r], (i * ROPE_S + k) * 3); }
  }
  ropeGeo.attributes.position.needsUpdate = true;
}

// ───── 손님 한 명 ─────
const YAW = -.95, props = [];
const geoEgg = new T.SphereGeometry(.13, 14, 12), geoPaper = new T.BoxGeometry(.34, .44, .012), geoTal = new T.BoxGeometry(.25, .5, .012), geoBill = new T.BoxGeometry(.4, .19, .012);
class Jumper {
  constructor(c) {
    this.c = c; this.people = [new Person(c.look)]; if (c.look2) this.people.push(new Person(c.look2));
    this.g = new T.Group(); scene.add(this.g);
    this.people.forEach((p, i) => { this.g.add(p.root); p.base = this.people.length > 1 ? (i ? .42 : -.42) : 0; p.root.position.set(p.base * 1.15, 0, -p.base * .7); p.root.rotation.y = YAW; });
    this.x = 4.6; this.y = 0; this.vx = this.vy = 0; this.th = 0; this.vth = 0; this.state = 'walk'; this.ft = 0; this.gag = 0; this.taut = false; this.min = 0;
    this.sync();
  }
  get p() { return this.people[0]; }
  each(f) { this.people.forEach(f); }
  mood(m) { this.each(p => p.mood = m); }
  pose(m) { this.each(p => p.pose = m); }
  sync() { this.g.position.set(this.x, this.y, 0); this.g.rotation.z = this.th; }
  center(out) { const h = .95 * (this.c.look.scale || 1); return out.set(this.x - Math.sin(this.th) * h, this.y + Math.cos(this.th) * h, 0); }
  headPos(out) { const h = 1.95 * (this.c.look.scale || 1); return out.set(this.x - Math.sin(this.th) * h, this.y + Math.cos(this.th) * h, 0); }
  push(power) { this.state = 'fall'; this.vx = -4.2 * power; this.vy = 1.7; this.vth = 3.1; this.ft = 0; this.each(p => { p.fall = 1; p.mood = 'scream'; p.fade(1); }); }
  update(dt) {
    if (this.state === 'walk') { this.x += (0 - this.x) * Math.min(1, dt * 4.2); this.pose(this.x > .25 ? 'run' : 'idle'); if (this.x < .05) { this.x = 0; this.state = 'stand'; } }
    else if (this.state === 'leave') { this.x += dt * 4.4; this.each(p => { p.root.rotation.y = 1.9; p.pose = 'run'; }); }
    else if (this.state === 'fall') {
      this.ft += dt; const G = 15 * (place.P.g || 1), L = 12.5, steps = Math.max(1, Math.ceil(dt / .008)), h = dt / steps;
      for (let i = 0; i < steps; i++) {
        this.vy -= G * h; const dx = this.x - ANCHOR.x, dy = this.y - ANCHOR.y, d = Math.hypot(dx, dy);
        if (d > L) { const k = 8.5 * (place.P.g || 1) * (d - L); this.vx -= k * dx / d * h; this.vy -= k * dy / d * h; if (!this.taut) { this.taut = true; sfx.boing(); } } else if (d < L - 2) this.taut = false;
        const dr = Math.exp(-h * .22); this.vx *= dr; this.vy *= dr; this.x += this.vx * h; this.y += this.vy * h;
        const tgt = d > L * .8 ? Math.PI + Math.atan2(dx, -dy) * .6 : this.ft < .5 ? 1.7 : 2.3; this.vth += ((tgt - this.th) * 26 - this.vth * 5.5) * h; this.th += this.vth * h;
      }
      if (this.y < GROUND + 2.6) { this.y = GROUND + 2.6; this.vy = Math.abs(this.vy) * .5; }
      const ry = .25; this.each(p => { p.root.rotation.y += (ry - p.root.rotation.y) * Math.min(1, dt * 7); });
      this.min = Math.min(this.min, this.y); this.updateGag(dt);
    }
    this.each(p => p.update(dt)); this.sync();
  }
  // 명장면
  startGag() {
    const g = this.c.gag, p = this.p, P = p.parts; this.gag = 1; this.gagT = 0; sfx.gag();
    if (S.ok && S.mode !== 'vs' && !S.photo) label('찰칵', 'cam now'); setTimeout(() => act.classList.remove('now'), 1400); const face = g.face || (g.type ? 'scream' : 'scream'); this.each(q => q.mood = face);
    if (!g.type && P[g.part]) { const o = P[g.part]; o.visible = true; scene.attach(o); if (g.part === 'teeth') o.scale.multiplyScalar(1.5); if (g.part !== 'beard') o.scale.multiplyScalar(1.45); this.toss(o, .25, -1.5, 1.1); }
    if (g.type === 'spawn') for (let i = 0; i < g.n; i++) { const col = g.spawn === 'egg' ? '#fff3dc' : g.spawn === 'paper' ? '#ffffff' : g.spawn === 'talisman' ? '#ffd84d' : '#5fb56a'; const o = part(g.spawn === 'egg' ? geoEgg : g.spawn === 'paper' ? geoPaper : g.spawn === 'talisman' ? geoTal : geoBill, toon(col), 1); if (g.spawn === 'talisman') for (const e of [[.2, .12], [.02, .2], [.14, -.1]]) { const k = new T.Mesh(new T.BoxGeometry(e[0], .035, .03), toon('#d5281f')); k.position.y = e[1]; o.add(k); } if (g.spawn === 'egg') o.scale.y = 1.3; this.center(o.position); o.position.x += rng.range(-.3, .3); o.position.z = rng.range(-.2, .5); scene.add(o); const a = i / g.n * 6.283 + rng.range(-.3, .3), q = rng.range(1.2, 2.9); this.toss(o, Math.sin(a) * q, Math.cos(a) * q, rng.range(.1, 1.2)); }
    if (g.type === 'shout') { const s = textSprite(g.text); this.sprite = s; scene.add(s); }
    if (g.type === 'spring') { const pts = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 12; pts.push(new T.Vector3(Math.cos(a) * .15, i / 90, Math.sin(a) * .15)); } const s = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 160, .03, 6), toon('#ffc800')); s.position.y = 1.15; p.body.add(s); this.spring = s; }
    if (g.type === 'tongue') { P.tongue.visible = true; const f = new T.Group(); f.add(part(new T.SphereGeometry(.09, 12, 10), toon('#2b2b33'), 1)); for (const s of [-1, 1]) { const w = new T.Mesh(new T.CircleGeometry(.11, 12), new T.MeshBasicMaterial({ color: '#dff6ff', side: T.DoubleSide, transparent: true, opacity: .85 })); w.position.set(s * .1, .1, 0); w.rotation.y = s * .7; f.add(w); } p.head.add(f); this.fly = f; }
    if (g.type === 'hairflip') p.flip = 1;
  }
  toss(o, up, side, z) { props.push({ o, j: this, v: new T.Vector3(side, up, z), w: new T.Vector3(rng.range(-5, 5), rng.range(-5, 5), rng.range(-5, 5)), t: 0 }); }
  updateGag(dt) {
    const g = this.c.gag; if (!this.gag) { if (this.ft >= g.at && !this.noGag) this.startGag(); return; }
    this.gagT += dt; const k = Math.min(1, this.gagT / .14), p = this.p;
    if (this.sprite) { this.headPos(this.sprite.position); this.sprite.position.y -= .45; this.sprite.position.z = .9; const s = k * (1 + Math.sin(this.gagT * 50) * .04); this.sprite.scale.set(2.15 * s, .8 * s, 1); if (this.gagT > .8) this.sprite.visible = false; }
    if (this.spring) { const e = this.gagT < .6 ? k * .75 : Math.max(0, .75 - (this.gagT - .6) * 4); this.spring.scale.y = Math.max(.02, e); p.head.position.y = 1.2 + e + Math.sin(this.gagT * 30) * .05 * e; }
    if (this.fly) { const e = this.gagT < .5 ? k * .85 : Math.max(.01, .85 - (this.gagT - .5) * 6); p.parts.tongue.scale.y = e; this.fly.position.set(0, .18, .45 + e); if (e <= .02) this.fly.visible = p.parts.tongue.visible = false; }
    if (p.flip && p.longHair) { p.longHair.rotation.x = -2.7 * k; p.longHair.position.y = .58 + .27 * k; }
    if (g.type === 'split') this.people.forEach((q, i) => { q.root.position.x += ((i ? .95 : -.95) - q.root.position.x) * Math.min(1, dt * 14); });
  }
  dispose() { scene.remove(this.g); this.people.forEach(p => p.dispose()); if (this.sprite) scene.remove(this.sprite); }
}
function textSprite(text) {
  const c = document.createElement('canvas'); c.width = 768; c.height = 288; const g = c.getContext('2d'); g.translate(384, 144); g.fillStyle = '#fff'; g.strokeStyle = '#1d1712'; g.lineWidth = 12; g.beginPath();
  for (let i = 0; i < 32; i++) { const a = i / 32 * 6.283, r = i % 2 ? .8 : 1; g.lineTo(Math.cos(a) * 368 * r, Math.sin(a) * 132 * r); } g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#e2321f'; g.font = '84px "Black Han Sans"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 4, 540);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false }));
}
function clearProps() { props.splice(0).forEach(p => scene.remove(p.o)); }

// ───── 말풍선 ─────
const bub = $('bubble'), bubT = bub.firstElementChild, bubTail = bub.lastElementChild;
let say = null;
const isSyl = ch => vowelOf(ch) >= 0;
function startBeat(b) {
  say = { b, chars: [...(b.inst ? [b.t] : b.t)], n: 0, t: 0, done: false, hold: 0 };
  bubT.textContent = ''; bub.hidden = b.t === ''; bub.className = ''; void bub.offsetWidth; bub.className = 'pop' + (b.phone ? ' phone' : '') + (b.big ? ' emo' : '') + (b.bar != null ? ' bar' : ''); if (b.bar != null) bub.style.setProperty('--v', b.bar + '%');
  const j = S.j, c = j.c, sp = j.people[b.who || 0];
  j.mood(c.id === 'sleep' ? (b.face || 'nervous') : 'nervous'); if (b.face) sp.mood = b.face;
  j.pose(b.pose || (c.id === 'influ' ? 'selfie' : c.id === 'propose' ? 'phone' : b.face === 'sleep' ? 'sleep' : rng.f() < .3 ? 'spread' : 'idle'));
  if (b.fade != null) S.fade = b.fade; else if (c.id === 'ghost') S.fade = 1;
  S.speaker = sp;
}
// 글자를 하나씩 내보낸다. 다 나온 프레임에 true.
function tickBeat(dt) {
  const s = say; if (!s || s.done) return false; s.t -= dt;
  while (s.t <= 0 && s.n < s.chars.length) {
    const ch = s.chars[s.n++]; bubT.textContent = s.chars.slice(0, s.n).join(''); const c = S.j.c, v = s.b.who ? c.voice2 : s.b.phone ? 320 : c.voice;
    if (s.b.inst) { for (const k of [...ch].slice(0, 1)) if (!isSyl(k)) sfx.tap(); s.t = .02; break; }
    if (isSyl(ch)) { speak(ch, v, c.robot); if (!s.b.phone) S.speaker.mouth = [8, 12, 13, 17, 18].includes(vowelOf(ch)) ? 2 : 1; s.t += .125 / S.speed; } else s.t += (ch === ' ' ? .05 : ch === '…' ? .28 : .03) / S.speed;
    // 끝에 붙은 문장 부호는 마지막 글자와 같이 나와야 공정하다
    while (s.n < s.chars.length && /[!?.,…]/.test(s.chars[s.n])) { if (s.chars[s.n] === '…') s.t += .25 / S.speed; s.n++; bubT.textContent = s.chars.slice(0, s.n).join(''); }
  }
  if (s.n >= s.chars.length) { s.done = true; s.end = .1; return true; }
  return false;
}
function placeBubble(pos) {
  if (bub.hidden) return; v2.copy(pos); v2.y += .25; v2.project(cam); const x = (v2.x + 1) / 2 * W, y = (1 - v2.y) / 2 * H, w = bub.offsetWidth, h = bub.offsetHeight;
  const l = Math.max(8, Math.min(W - w - 8, x - w / 2)), t = Math.max(W > H ? (H < 500 ? 78 : 84) : 158, y - h - 24); bub.style.transform = `translate(${l}px,${t}px)`; bub.style.setProperty('--tail', Math.max(26, Math.min(w - 30, x - l)) + 'px');
}

// ───── 진행 ─────
// mode: title | day | endless | ending
const S = { mode: 'title', phase: 'idle', j: null, speed: 1, lives: 3, fade: 1, ts: 1, handX: 0 };
const act = $('act'), actL = act.firstElementChild;
const label = (t, cls = '') => { actL.textContent = t; act.className = cls; };
const toast = t => { $('toast').textContent = t || ''; show('toast', !!t); };
const hideAll = () => ['title', 'memo', 'report', 'result', 'album', 'viewer', 'credits', 'hud', 'order', 'act', 'duo', 'heckle', 'toast'].forEach(i => show(i, false));
function newJumper(c) { S.j?.dispose(); clearProps(); S.j = new Jumper(c); S.photo = null; S.fade = 1; S.ts = 1; hand.traverse(o => { if (o.material?.userData.glove) o.material.color.set('#ffffff'); }); say = null; bub.hidden = true; S.handT = 0; }
// 가로 화면에서는 다음 손님이 뒤에서 기다린다
let waiter = null;
function setWaiter(c) { if (waiter) { scene.remove(waiter.root); waiter.dispose(); waiter = null; } if (!c || W < H) return; waiter = new Person(c.look); waiter.root.position.set(3.1, 0, -.35); waiter.root.rotation.y = YAW; scene.add(waiter.root); }
function lives() { $('lives').innerHTML = [0, 1, 2].map(i => `<i class="${i < 3 - S.lives ? 'x' : ''}"></i>`).join(''); }

function goTitle() { 
  S.mode = 'title'; S.phase = 'idle'; hideAll(); show('title'); setPlace(DAYS[Math.min(save.day, DAYS.length - 1)].place);
  $('go').textContent = save.cleared ? '다시 출근하기' : save.day ? `${save.day + 1}일차 출근` : '출근하기';
  const ok = save.day >= 2 || save.cleared; $('endless').disabled = !ok; $('endless').textContent = ok ? (save.best ? `무한 근무 ${save.best}명` : '무한 근무') : '무한 근무 (3일차부터)';
  $('cnt').textContent = `${Object.keys(save.pics).length}/${CUSTOMERS.length + 1}`;
  newJumper(rng.pick(CUSTOMERS.filter(c => !['mute', 'ghost', 'robot'].includes(c.id)))); S.queue = []; S.wait = 1; S.speed = 1; setWaiter(null); Music.level(.5);
}
function startDay(d) {
  S.mode = 'day'; S.day = d; S.list = DAYS[d].who.map(id => byId[id]); S.i = 0; S.lives = 3; S.stars = []; S.got = []; hideAll(); setPlace(DAYS[d].place);
  $('mDay').textContent = `${d + 1}일차`; $('mPlace').textContent = place.P.name; $('mText').textContent = DAYS[d].memo; const top = save.cleared ? DAYS.length - 1 : save.day; $('mPrev').disabled = d === 0; $('mNext').disabled = d >= top; $('mPick').hidden = top === 0; $('mBest').textContent = save.stars[d] ? `최고 별점 ${save.stars[d].toFixed(1)}` : '첫 근무'; show('memo'); S.phase = 'idle'; S.j?.dispose(); S.j = null; clearProps(); bub.hidden = true; Music.level(.5);
}
function startEndless() { S.mode = 'endless'; S.i = 0; S.lives = 3; S.stars = []; S.got = []; S.last = null; S.bag = []; hideAll(); next(); }
const SIDE = ['빨강', '파랑'], SIDE_C = ['#e2321f', '#1668c9'];
function startVs() { S.mode = 'vs'; S.i = 0; S.lives = 3; S.score = [0, 0]; S.stars = []; S.got = []; S.last = null; S.bag = []; hideAll(); next(); }
function vsEnd() { const w = S.score[0] > S.score[1] ? 0 : 1; sfx.good(); summary('둘이서 대결', `${SIDE[w]} 승리!`, `최종 점수 <b>${S.score[0]} : ${S.score[1]}</b><span>${SIDE[1 - w]}님, 번데기에 낚이지 마세요.</span>`, '한 판 더', startVs); }
function next() {
  if (S.mode === 'vs' && Math.max(...S.score) >= 5) return vsEnd();
  if (S.mode === 'day') { if (S.lives <= 0) return dayEnd(false); if (S.i >= S.list.length) return S.day === DAYS.length - 1 ? startEnding() : dayEnd(true); }
  if (S.mode === 'endless' && S.lives <= 0) return endlessEnd();
  let c; hideAll(); show('hud');
  if (S.mode === 'day') { c = S.list[S.i]; S.lv = Math.min(4, Math.floor(S.day * .55 + S.i * .25)); S.speed = 1 + S.day * .05; S.limit = 1.25 - S.day * .05; $('where').textContent = `${S.day + 1}일차 ${S.i + 1}/${S.list.length}`; }
  else { if (S.i % 5 === 0) { let p; do p = rng.pick(DAYS).place; while (p === place.id); setPlace(p); } if (!S.bag.length) S.bag = rng.shuffle(CUSTOMERS).filter(x => x.id !== S.last); c = S.bag.pop(); S.last = c.id; S.lv = Math.min(4, 1 + Math.floor(S.i / 5)); S.speed = Math.min(1.7, 1 + S.i * .025); S.limit = Math.max(.6, 1.1 - S.i * .02); $('where').textContent = `${S.i}명 밀었음`; }
  if (S.mode === 'vs') { S.lv = rng.int(1, 3); S.speed = 1.1; S.limit = 1.6; $('where').textContent = `빨강 ${S.score[0]} : ${S.score[1]} 파랑`; }
  lives(); show('lives', S.mode !== 'vs'); newJumper(c); S.heck = (S.mode === 'day' && S.day >= 3 || S.mode === 'endless' && S.i >= 5) && rng.f() < .5 ? rng.range(.5, 2.4) : 0; setWaiter(S.mode === 'day' ? S.list[S.i + 1] : rng.pick(CUSTOMERS.filter(x => x !== c))); S.tut = S.mode === 'day' && S.day === 0 && S.i === 0 && !save.seen; if (S.tut) S.limit = 4;
  $('who').textContent = `${c.name}, ${c.tag}`; $('sig').textContent = c.rule[0]; $('how').textContent = c.rule[1]; show('order'); show(S.mode === 'vs' ? 'duo' : 'act'); label('기다려', 'wait'); S.phase = 'enter'; S.t = 0; S.sigAt = 0; Music.level(.14);
}
function beginTalk() {
  const c = S.j.c; S.phase = 'talk'; S.queue = script(c, rng, S.lv); S.rule = c.rule[0]; const flip = S.mode === 'day' ? (S.day === 4 ? 1 : S.day > 4 ? .4 : 0) : S.mode === 'endless' ? (S.i >= 8 ? .3 : 0) : .2; if (rng.f() < flip) S.queue = changeMind(c, rng) || S.queue; if (S.tut) S.queue = [{ t: '잠깐만요' }, { t: '번데기!' }, { t: '번지!', sig: true }]; S.wait = .15; label('밀기');
}
// 뒷줄 손님의 훼방. 진짜 신호와 같은 말을 하기도 하지만 세지 않는다.
function heckle(dt) {
  if (!$('heckle').hidden) { S.heckT -= dt; if (S.heckT <= 0) show('heckle', false); }
  if (!S.heck || S.sigAt) return; S.heck -= dt; if (S.heck > 0) return; S.heck = 0;
  const sg = S.j.c.sig[0], w = typeof sg === 'string' ? sg : sg.t, own = w && !['ghost', 'mute', 'robot'].includes(S.j.c.id) && rng.f() < .55, t = own ? w : rng.pick(['빨리 좀 밀어요!', '그냥 밀어!', '나부터 해요!', '해 지겠다!', '밀어! 밀어!']);
  $('heckle').innerHTML = '<small>뒷줄 손님</small>'; $('heckle').append(t); show('heckle'); S.heckT = 1.1; [...t].filter(isSyl).slice(0, 4).forEach((ch, i) => setTimeout(() => speak(ch, 210, 0, .6), i * 110));
}
function talk(dt) {
  heckle(dt); S.beat = (S.beat || 0) - dt; if (S.beat <= 0) { S.beat = .95; sfx.heart(); }
  if (S.sigAt) { S.sigT += dt; if (S.sigT > S.limit) late(); else { const s = S.speaker; s.mouth = S.sigT < .15 ? s.mouth : 0; } return; }
  if (say && !say.done) { if (tickBeat(dt)) { if (say.b.change) { S.rule = say.b.change; $('sig').textContent = S.rule; $('order').className = ''; void $('order').offsetWidth; $('order').className = 'flip'; sfx.stamp(); S.heck = 0; } if (say.b.sig) { S.sigAt = performance.now(); S.sigT = 0; if (S.tut) { label('지금!', 'now'); toast(''); } } else S.wait = (say.b.hold || rng.range(.4, 1.15)) / S.speed; } return; }
  S.speaker && (S.speaker.mouth = 0); S.wait -= dt; if (S.wait > 0) return;
  const b = S.queue.shift(); if (b) { startBeat(b); if (S.tut) toast(b.sig ? '' : b.t === '번데기!' ? '번데기는 번지가 아닙니다' : '아직 밀지 마세요'); }
}
function doPush(time) {
  const j = S.j, real = S.sigAt > 0; S.rt = real ? Math.max(.05, (time - S.sigAt) / 1000) : 0; S.ok = real; S.handT = .0001; S.phase = 'push'; S.t = 0; label('', 'down'); toast(''); S.hit = false; Music.level(0);
}
function impact() {
  const j = S.j; show('heckle', false); S.hit = true; S.phase = 'fall'; S.t = 0; S.shake = .35; S.stop = .07; sfx.push(); navigator.vibrate?.(S.ok ? 30 : [40, 40, 90]); j.noGag = !S.ok; j.push(1); bub.hidden = true; say = null; S.fade = 1;
  S.hush = scream(j.c.voice, 2.3, j.c.robot); if (j.c.voice2) scream(j.c.voice2, 2); sfx.wind(); Music.level(.3); show('order', false);
  if (S.mode === 'vs') { show('duo', false); return; }
  if (S.ok) { label('찰칵', 'cam'); toast(save.seen ? '' : `${j.c.gag.name} 순간을 찍으세요`); S.combo = (S.combo || 0) + 1; if (S.combo >= 3) toast(`${S.combo}명 연속 성공`); } else { show('act', false); S.combo = 0; }
}
function shoot() {
  if (S.photo) return; const j = S.j, g = j.gag && j.gagT < .62; const N = Math.min(W, H);
  j.center(v1); j.headPos(v2); v1.lerp(v2, .55); const pz = j.people.length > 1 ? 4.9 : 4.1; photoCam.position.set(v1.x - .4, v1.y + .35, pz); photoCam.lookAt(v1.x, v1.y, 0);
  const pr = renderer.getPixelRatio(); renderer.setScissorTest(true); renderer.setViewport(0, 0, N, N); renderer.setScissor(0, 0, N, N); hand.visible = false; renderer.render(scene, photoCam); hand.visible = true;
  const c = document.createElement('canvas'); c.width = c.height = 400; c.getContext('2d').drawImage(renderer.domElement, 0, (H - N) * pr, N * pr, N * pr, 0, 0, 400, 400);
  renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H);
  const cap = g ? j.c.gag.name : !j.gag ? rng.pick(['너무 빨랐다', '아직 여유 있음', '출발이 좋다']) : rng.pick(['한발 늦음', '이미 끝난 일', '그냥 비명']);
  S.photo = { url: c.toDataURL('image/jpeg', .82), cap, hit: g }; $('flash').className = ''; void $('flash').offsetWidth; $('flash').className = 'on'; sfx.shutter(); if (g) setTimeout(sfx.good, 120);
  const id = j.c.id; if (g) { S.got.push(S.photo.url); S.fresh = !save.pics[id]; save.pics[id] = S.photo.url; store(); }
  S.photoT = 0; show('act', false); toast('');
}
function late() {
  show('heckle', false); show('duo', false);
  S.phase = 'late'; S.t = 0; S.ok = false; S.rt = -1; S.fade = 1; startBeat({ t: rng.pick(['역시 안 할래요', '생각해 보니 무섭네', '환불해 주세요']) }); S.j.state = 'leave'; label('늦었다', 'wait'); S.combo = 0; toast(''); Music.level(0); sfx.bad();
}
function vsReport() {
  const c = S.j.c, w = S.rt < 0 ? -1 : S.ok ? S.who : 1 - S.who; S.phase = 'report'; S.t = 0; toast(''); show('order', false); show('duo', false); bub.hidden = true; S.hush?.(); S.i++; if (w >= 0) { S.score[w]++; S.ok ? sfx.good() : sfx.bad(); }
  $('where').textContent = `빨강 ${S.score[0]} : ${S.score[1]} 파랑`; $('stars').textContent = ''; $('rHead').textContent = w < 0 ? '둘 다 늦었어요' : `${SIDE[w]} 1점!`; $('rText').textContent = `“${rng.pick(S.rt < 0 ? c.rev.late : S.ok ? c.rev.good : c.rev.early)}”`; $('rTime').textContent = S.rt < 0 ? '' : S.ok ? `반응 ${S.rt.toFixed(2)}초` : `${SIDE[S.who]}이 너무 일찍 밀었어요`; $('stampMark').textContent = S.rt < 0 ? '무효' : S.ok ? '' : '성급'; shotUI(); show('report'); Music.level(.4);
}
function shotUI() { const ph = S.photo; $('shot').hidden = !ph; if (ph) { $('shot').style.backgroundImage = `url(${ph.url})`; $('shot').innerHTML = '<b></b>'; $('shot').firstChild.textContent = ph.cap; } $('report').querySelector('.slip').classList.toggle('nopic', !ph); }
function report() {
  if (S.mode === 'vs') return vsReport();
  const c = S.j.c, R = c.rev; S.phase = 'report'; S.t = 0; toast(''); show('act', false); show('order', false); bub.hidden = true; S.hush?.(); S.i++;
  let st = 0, head, stamp = '';
  if (S.ok) { const r = S.rt; st = r < .36 ? 5 : r < .5 ? 4 : r < .75 ? 3 : 2; head = r < .2 ? '미래를 봤나요?' : r < .36 ? '프로의 손' : r < .5 ? '깔끔했어요' : r < .75 ? '무난했어요' : '졸았나요?'; $('rText').textContent = `“${rng.pick(R.good)}”`; $('rTime').textContent = `반응 ${r.toFixed(2)}초`; if (S.photo?.hit) stamp = '명장면'; S.stars.push(st); if (S.tut) { save.seen = true; store(); } Music.level(.4); }
  else { S.lives--; lives(); st = 1; const e = S.rt === 0; head = e ? '너무 일찍 밀었어요' : '너무 늦었어요'; $('rText').textContent = `“${rng.pick(e ? R.early : R.late)}”`; $('rTime').textContent = e ? `진짜 신호: ${S.rule}` : ''; stamp = '민원'; S.stars.push(1); if (e) sfx.bad(); navigator.vibrate?.(80); }
  $('stars').textContent = '★'.repeat(st) + '☆'.repeat(5 - st); $('rHead').textContent = head; $('stampMark').textContent = ''; if (stamp) { $('stampMark').textContent = stamp; setTimeout(sfx.stamp, 260); }
  shotUI(); show('report');
}
function summary(day, head, body, btn, go) {
  hideAll(); bub.hidden = true; S.phase = 'idle'; show('brag', false); $('sDay').textContent = day; $('sHead').textContent = head; $('sBody').innerHTML = body; $('sPics').innerHTML = S.got.map(u => `<img src="${u}" alt="">`).join(''); $('sGo').textContent = btn; $('sGo').onclick = () => { sfx.tap(); go(); }; show('result'); Music.level(.5);
}
function dayEnd(ok) {
  const avg = S.stars.reduce((a, b) => a + b, 0) / (S.stars.length || 1), d = S.day;
  if (ok) { save.day = Math.max(save.day, d + 1); save.stars[d] = Math.max(save.stars[d] || 0, avg); store(); sfx.good(); summary(`${d + 1}일차 끝`, '무사히 퇴근', `오늘의 별점 <b>${avg.toFixed(1)}</b><span>명장면 ${S.got.length}장</span>${d === 1 ? '<span>무한 근무가 열렸어요</span>' : ''}`, `${d + 2}일차 출근`, () => startDay(d + 1)); }
  else summary(`${d + 1}일차`, '해고됐습니다', `민원 <b>3건</b><span>${S.i}번째 손님까지 버텼어요. 사장님이 한 번 더 기회를 준대요.</span>`, '다시 출근', () => startDay(d));
}
function endlessEnd() {
  const n = S.i - 3, rec = n > save.best; if (rec) { save.best = n; store(); sfx.good(); }
  summary('무한 근무', rec ? '신기록!' : '드디어 퇴근', `무사히 민 손님 <b>${n}명</b><span>최고 기록 ${save.best}명</span><span>명장면 ${S.got.length}장</span>`, '한 번 더', startEndless); S.brag = { n, rec }; show('brag');
}

// ───── 마지막: 내 차례 ─────
const EXCUSES = ['잠깐만요, 신발 끈', '줄 확인했어요?', '번… 번데기!', '저 직원인데요?', '셋 하면 뛸게요'];
function startEnding() {
  S.mode = 'ending'; hideAll(); setWaiter(null); newJumper(ME); S.k = 0; S.phase = 'enter'; S.t = 0; S.speed = 1; show('order'); $('who').textContent = '사장님이 어깨를 두드립니다'; $('sig').textContent = '이제 네 차례야'; $('how').textContent = ''; show('act'); label('기다려', 'wait'); S.sigAt = 0; Music.level(.1);
}
function endingTap() {
  if (say && !say.done) return; if (S.k < EXCUSES.length) { startBeat({ t: EXCUSES[S.k++] }); S.wait = S.k === EXCUSES.length ? 1 : 1e9; }
}
function endingTick(dt) {
  if (tickBeat(dt)) S.speaker.mouth = 0; if (!say?.done) return; S.wait -= dt;
  if (S.wait <= 0) { if (S.k === EXCUSES.length) { S.k++; startBeat({ t: '하나!' }); S.wait = .12; show('act', false); } else { S.ok = true; S.rt = .1; for (let i = 0; i < 4; i++) { const h = makeHand(['#f5a623', '#8fa3ad', '#f6cfae', '#58b947'][i], ['#fffdf4', '#6d7f88', '#b7468c', '#58b947'][i]); h.userData.o = [(i % 2) * .5 + .2, .75 + i * .25, (i - 1.5) * .45]; scene.add(h); extraHands.push(h); } S.handT = .0001; S.phase = 'push'; S.t = 0; } }
}
function endCredits() { save.cleared = true; save.day = DAYS.length - 1; store(); S.phase = 'credits'; hideAll(); $('cPics').innerHTML = Object.values(save.pics).map(u => `<img src="${u}" alt="">`).join(''); show('credits'); Music.level(.6); sfx.crowd(); }

// ───── 입력 ─────
function tap(time) {
  Sound.init(); Music.start();
  if (S.phase === 'talk' && S.mode === 'vs') return;
  if (S.phase === 'talk') return S.mode === 'ending' ? endingTap() : doPush(time);
  if (S.phase === 'fall' && S.ok && S.t > .22 && S.mode !== 'vs') return shoot();
  if (S.phase === 'report' && S.t > .45) { sfx.tap(); return next(); }
}
function duoTap(i, time) { Sound.init(); if (S.mode !== 'vs' || S.phase !== 'talk') return; S.who = i; hand.traverse(o => { if (o.isMesh && !o.userData.ink && o.material.userData.glove) o.material.color.set(SIDE_C[i]); }); $('d' + i).classList.add('down'); setTimeout(() => $('d' + i).classList.remove('down'), 200); doPush(time); }
[0, 1].forEach(i => $('d' + i).addEventListener('pointerdown', e => { e.preventDefault(); duoTap(i, e.timeStamp); }));
addEventListener('keydown', e => { if (!e.repeat && (e.code === 'KeyA' || e.code === 'KeyL')) duoTap(e.code === 'KeyA' ? 0 : 1, e.timeStamp); });
$('c').addEventListener('pointerdown', e => { e.preventDefault(); tap(e.timeStamp); });
act.addEventListener('pointerdown', e => { e.preventDefault(); tap(e.timeStamp); });
$('report').addEventListener('pointerdown', e => tap(e.timeStamp));
addEventListener('keydown', e => { if (e.repeat || !(e.code === 'Space' || e.code === 'Enter')) return; if (document.activeElement?.tagName === 'BUTTON' && document.activeElement !== act && S.phase === 'idle') return; e.preventDefault(); if (S.phase === 'idle') { const b = !$('memo').hidden ? $('mGo') : !$('result').hidden ? $('sGo') : !$('title').hidden ? $('go') : null; b?.click(); } else if (S.phase === 'credits') $('cGo').click(); else tap(e.timeStamp); });
const click = (id, f) => $(id).addEventListener('click', () => { Sound.init(); Music.start(); sfx.tap(); document.activeElement?.blur(); f(); });
click('go', () => startDay(save.cleared ? 0 : Math.min(save.day, DAYS.length - 1))); click('endless', startEndless); click('vs', startVs); click('mGo', next); click('mPrev', () => startDay(S.day - 1)); click('mNext', () => startDay(S.day + 1)); click('sHome', goTitle); click('cGo', () => { extraHands.splice(0).forEach(h => scene.remove(h)); goTitle(); }); click('quit', goTitle);
const sndUI = () => { $('snd').classList.toggle('off', save.mute); Sound.mute(save.mute); }; click('snd', () => { save.mute = !save.mute; store(); sndUI(); }); sndUI();
document.addEventListener('visibilitychange', () => Sound.pause(document.hidden));

// ───── 앨범 ─────
const ALL = [...CUSTOMERS, ME]; let viewing = null;
click('openAlbum', () => {
  const g = $('grid'); g.textContent = '';
  for (const c of ALL) { const u = save.pics[c.id], b = document.createElement('button'), p = document.createElement('div'), s = document.createElement('span'); p.className = 'ph'; if (u) p.style.backgroundImage = `url(${u})`; else p.textContent = '?'; s.textContent = u ? c.name : '아직 못 찍음'; b.append(p, u ? c.gag.name : c === ME ? '비밀 손님' : c.name, s); b.disabled = !u; b.onclick = () => view(c); g.append(b); }
  show('album'); show('snd', false);
});
click('aClose', () => { show('album', false); show('snd'); });
function view(c) {
  viewing = c; const g = $('vc').getContext('2d'), im = new Image(); im.onload = () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 720, 860); g.drawImage(im, 36, 36, 648, 648); g.fillStyle = '#1d1712'; g.font = '62px "Black Han Sans"'; g.fillText(c.gag.name, 40, 762, 640); g.font = '32px "Do Hyeon"'; g.fillStyle = '#756a5b'; g.fillText(`${c.name}, ${c.tag}`, 42, 815, 400); g.textAlign = 'right'; g.fillStyle = '#e2321f'; g.fillText('아직 밀지 마세요!', 680, 815); g.textAlign = 'left'; show('viewer'); }; im.src = save.pics[c.id];
}
function brag() {
  viewing = { id: 'record' }; const g = $('vc').getContext('2d'); g.fillStyle = '#ffc800'; g.fillRect(0, 0, 720, 860); g.fillStyle = '#1d1712'; for (let x = -60; x < 760; x += 64) { g.beginPath(); g.moveTo(x, 46); g.lineTo(x + 32, 46); g.lineTo(x + 78, 0); g.lineTo(x + 46, 0); g.fill(); }
  g.font = '46px "Black Han Sans"'; g.fillText('나는 번지점프장에서', 44, 130); g.fillStyle = '#e2321f'; g.font = '170px "Black Han Sans"'; g.fillText(`${S.brag.n}명`, 38, 296); g.fillStyle = '#1d1712'; g.font = '60px "Black Han Sans"'; g.fillText('제때 밀었다', 44, 378);
  const pics = S.got.slice(-3); Promise.all(pics.map(u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = u; }))).then(im => { im.forEach((m, i) => { g.save(); g.translate(132 + i * 228, 560); g.rotate([-.06, .04, -.03][i]); g.fillStyle = '#fff'; g.fillRect(-112, -122, 224, 250); g.drawImage(m, -102, -112, 204, 204); g.restore(); }); g.fillStyle = '#1d1712'; g.fillRect(0, 740, 720, 120); g.fillStyle = '#ffc800'; g.font = '50px "Black Han Sans"'; g.fillText('아직 밀지 마세요!', 40, 802); g.fillStyle = '#fff'; g.font = '25px "Do Hyeon"'; g.fillText('dongbacterium.github.io/fun_game/bungee2', 40, 840); show('viewer'); });
}
click('brag', brag);
let installer; addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; show('inst'); }); click('inst', () => { if (installer) { installer.prompt(); show('inst', false); } else { toast('공유 버튼을 누르고 홈 화면에 추가를 고르세요'); setTimeout(() => S.mode === 'title' && toast(''), 5000); } });
if (/iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone) show('inst');
click('vClose', () => show('viewer', false));
click('vSave', () => $('vc').toBlob(async b => { const f = new File([b], `bungee-${viewing.id}.png`, { type: 'image/png' }); if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } } const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5e3); }));

// ───── 카메라와 매 프레임 ─────
const cp = new T.Vector3(-2, 2, 6), ct = new T.Vector3(0, 1, 0), wp = new T.Vector3(), wt = new T.Vector3();
function camera(dt, snap) {
  const j = S.j, port = W / H < 1, need = (port ? Math.min(1, (W / H) / .5) : 1) / (H < 720 ? 1.2 : 1), low = H < 720 ? .16 : 0;
  let k = 7;
  if (j && j.state === 'fall') { j.center(v1); wt.set(v1.x, v1.y + (port ? -.5 : 0), 0); wp.set(v1.x - 1.2, v1.y + 1.3, port ? 8 / need : 7.2); k = 11; if (S.photo) { wp.z -= 2; } wt.y += j.vy * .07; wp.y += j.vy * .03; }
  else if (S.mode === 'title') { port ? (wt.set(-.15, 1.62 + low * 3, 0), wp.set(-2.3, 2, 8.1 / need)) : (wt.set(-1.5, 1.05, 0), wp.set(-3.4, 1.5, 5.4)); }
  else { const c = S.sigAt ? 1 : 0; port ? (wt.set(.05, 1.02 + low, 0), wp.set(-2.2, 1.55, 6.3 / need)) : (wt.set(.1, 1.25 + (H < 500 ? .2 : 0), 0), wp.set(-2, 1.6, H < 500 ? 6.9 : 5.6)); if (c) k = 20; }
  const s = snap ? 1 : 1 - Math.exp(-dt * k); cp.lerp(wp, s); ct.lerp(wt, s); cam.position.copy(cp); cam.lookAt(ct);
  if (S.shake > 0) { S.shake -= dt; const a = S.shake * .35; cam.position.x += rng.range(-a, a); cam.position.y += rng.range(-a, a); }
}
let lastT = 0, time = 0;
function step(raw) {
  time += raw; if (S.stop > 0) { S.stop -= raw; raw = 0.0001; }
  let ts = 1; const j = S.j;
  if (S.phase === 'fall') { if (S.photo) ts = .04; else if (S.ok && j.gag && j.gagT < .5) ts = .42; }
  const dt = raw * ts; S.t += raw;
  if (j) {
    j.update(dt); const f = S.fade; j.each(p => p.fade(p.fadeV + (f - p.fadeV) * Math.min(1, raw * (f === 0 ? 40 : 7))));
    if (S.phase === 'enter' && j.state === 'stand') { if (!S.ruled) { S.ruled = true; S.t = 0; if (S.mode !== 'ending') { startBeat({ t: '' + (j.c.id === 'mute' ? '…' : rng.pick(['안녕하세요', '여기 맞죠?', '높네요'])) }); } } tickBeat(raw); if (S.t > (S.mode === 'ending' ? .6 : S.tut ? 1.6 : 1)) { S.ruled = false; j.each(p => p.mouth = 0); if (S.mode === 'ending') { S.phase = 'talk'; say = null; label('뛰기'); S.wait = 1e9; } else beginTalk(); } }
    else if (S.phase === 'talk') S.mode === 'ending' ? endingTick(raw) : talk(raw);
    else if (S.mode === 'title' && S.phase === 'idle') { if (say && !say.done) { if (tickBeat(raw)) S.wait = 1.4; } else { if (S.speaker) S.speaker.mouth = 0; S.wait -= raw; if (S.wait <= 0) startBeat(script(j.c, rng, 1)[0]); } }
    if (S.phase === 'push') { S.handT += raw; if (S.handT > .055) impact(); }
    if (S.phase === 'fall' && S.mode === 'vs' && S.ok && !S.photo && j.gag && j.gagT > .22) shoot();
    if (S.phase === 'fall') { if (S.photo) { S.photoT += raw; if (S.photoT > .75) S.mode === 'ending' ? endCredits() : report(); } else if (S.t > (S.ok ? 5.2 : 1.7)) S.mode === 'ending' ? endCredits() : report(); }
    if (S.phase === 'late') { tickBeat(raw); if (S.t > 1.5) report(); }
    j.headPos(v1); if (S.speaker && j.people.length > 1 && j.state !== 'fall') v1.x += S.speaker.base * .9; placeBubble(v1);
    if (S.mode === 'title') bub.style.visibility = W / H < 1 ? 'hidden' : ''; else bub.style.visibility = '';
    const r0 = j.p; v1.set(j.x, j.y + .12, .1); const d = v1.distanceTo(ANCHOR); rope.visible = j.state !== 'leave' && j.x < 1.2; if (rope.visible) drawRope(v1, Math.max(0, (12.5 - d)) * (j.state === 'fall' ? .42 * Math.min(1, j.ft * 2) : .03));
  } else rope.visible = false;
  if (waiter) { waiter.pose = !$('heckle').hidden ? 'wave' : 'idle'; waiter.mood = !$('heckle').hidden ? 'angry' : 'nervous'; waiter.shake = .3; waiter.mouth = !$('heckle').hidden && time * 8 % 2 < 1 ? 1 : 0; waiter.update(raw); }
  // 떨어져 나간 소품: 처음엔 손님 곁에 떠 있다가 뒤로 처진다
  for (const p of props) { p.t += dt; const keep = Math.max(0, 1 - Math.max(0, p.t - .45) * 2); p.o.position.x += (p.v.x + p.j.vx * keep) * dt; p.o.position.y += (p.v.y + p.j.vy * keep) * dt; p.o.position.z += p.v.z * dt; p.o.rotation.x += p.w.x * dt; p.o.rotation.y += p.w.y * dt; p.o.rotation.z += p.w.z * dt; }
  // 손
  if (S.phase !== 'push' && S.phase !== 'fall' && S.handT) S.handT = 0;
  const near = S.phase === 'talk' || S.mode === 'title'; let hx = near ? 1.02 + Math.sin(time * 2.2) * .05 : 1.7, hy = 1.02 * (j?.c.look.scale || 1) + Math.sin(time * 1.7) * .03; if (S.sigAt && S.phase === 'talk') hx -= .05;
  if (S.phase === 'push') hx = 1.02 - Math.min(1, S.handT / .055) * .72; if (S.phase === 'fall') hx = S.t < .25 ? -.15 : 1.2;
  if (S.mode === 'ending') hx = 9;
  hand.position.x += (hx - hand.position.x) * Math.min(1, raw * (S.phase === 'push' ? 60 : 12)); hand.position.y = hy; hand.position.z = .12; hand.rotation.z = Math.sin(time * 2.2) * .05;
  for (const h of extraHands) { const o = h.userData.o, tx = S.phase === 'push' ? o[0] : S.phase === 'fall' ? o[0] - .3 : 3; h.position.set((h.userData.x = (h.userData.x ?? 3) + (tx - (h.userData.x ?? 3)) * Math.min(1, raw * 40)), o[1], o[2]); }
  const sp = j?.state === 'fall' && !S.photo ? Math.min(.55, Math.max(0, -j.vy - 7) * .05) : 0; $('speed').style.opacity = sp.toFixed(2);
  if (place.group.userData.spin) place.group.userData.spin.rotation.z += raw * .1;
  camera(raw); 
}
function frame(now) { if (lastT) tune(now - lastT); const raw = Math.min(.05, (now - lastT) / 1000 || .016); lastT = now; step(raw); renderer.render(scene, cam); requestAnimationFrame(frame); }
Promise.all(['Black Han Sans', 'Do Hyeon'].map(f => document.fonts.load(`20px "${f}"`, '번1m'))).catch(() => {}).then(() => { goTitle(); camera(0, true); if (!window.__manual) requestAnimationFrame(frame); window.__ready = true; });
window.__game = { startVs, duoTap, brag, endlessEnd, S, scene, cam, renderer, hand, get place() { return place; }, step, render: () => renderer.render(scene, cam), startDay, next, startEndless, startEnding, tap, save, goTitle, newJumper, byId, setPlace, get say() { return say; } };
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => {});
