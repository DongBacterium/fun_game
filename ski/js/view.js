// 게임 상태를 3D 로 그린다. 규칙은 sim.js, 여기는 보이는 것만.
import { T, V, Kit, Frame, Doll, person, posed } from './draw.js';
import { World, W, groundAt, sign } from './world.js';
import { cx, half, slopeAt } from './terrain.js';
import { FINISH } from './data.js';
import { TARGET_S, TARGET_X, TARGETS } from './sim.js';

export const HERO = { top: 0xffc21a, long: true, pants: 0x3567d6, hat: 0xe8352e, pom: 0xffffff, gear: 'plow', skis: 0xff4fa0, glove: 0xe8352e };
const TOPS = [0x2fa7a0, 0xe8604c, 0x5b6ee1, 0xf2f0ea, 0x8e44ad, 0x3b9b4f, 0xef8fb5, 0x30343f, 0x4fc3f7, 0xd9822b], PANTS = [0x2b2f3a, 0x54607a, 0x7b4b3a, 0x1f3b57, 0x8a8f9c], HATS = [0xffffff, 0x2b2f3a, 0xf7d046, 0x35c4b5, 0xe8604c, 0x6e59c9];
const mixlook = (n, o = {}) => ({ top: TOPS[n * 7 % 10], pants: PANTS[n * 3 % 5], hat: HATS[n * 5 % 6], skin: [0xf3c9a5, 0xe8b48c, 0xf7d7ba][n % 3], goggle: n % 2 ? [0xff9f1c, 0x1ecbe1, 0x25262c][n % 3] : 0, ...o });
const WOOD = 0xa9713f, STEEL = 0x8f98a8, DARK = 0x25272f;

let sim0;
export class View {
  constructor(canvas) {
    this.hero = HERO;
    const R = this.R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1;
    this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(62, 1, .1, 900); this.world = new World(this.scene);
    this.kit = new Kit(this.scene); this.f = new Frame(this.kit); this.f2 = new Frame(this.kit); this.look = V(); this.ratio = Math.min(devicePixelRatio || 1, 2);
    this.trail = this.mkTrail(); this.banner = sign([['(주)눈사람상사 동계 워크숍', 92, '#fff', .5]], 8.4, 1.1, { bg: '#d6336c', w: 1024, h: 134 }); this.banner.visible = false; this.scene.add(this.banner);
    this.reset(); this.resize();
  }
  reset() { this.dolls = []; this.junk = []; this.puffs = []; this.shake = 0; this.roll = 0; this.lean = 0; this.orbit = 0; this.camInit = false; this.endT = 0; this.tPts = []; this.shoutK = 0; this.gone = new Set(); this.world.hideLabels = false; this.card = false; }
  resize() { const w = innerWidth, h = innerHeight; this.R.setPixelRatio(this.ratio); this.R.setSize(w, h, false); this.cam.aspect = w / h; this.tall = w / h < .8; this.cam.updateProjectionMatrix(); }
  mkTrail() { const N = 240, g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 12), 3)); const ix = []; for (let i = 0; i < N - 1; i++) for (const o of [0, 2]) { const k = i * 4 + o; ix.push(k, k + 1, k + 4, k + 1, k + 5, k + 4); } g.setIndex(ix); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0x8fb0dd, transparent: true, opacity: .5, side: T.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.frustumCulled = false; m.N = N; this.scene.add(m); return m; }
  // ── 효과 ──
  puff(p, n, sp = 3, size = .16, color = 0xffffff) { for (let i = 0; i < n && this.puffs.length < 260; i++) this.puffs.push({ p: p.clone(), v: V((Math.random() - .5) * sp, Math.random() * sp * .8, (Math.random() - .5) * sp), t: 0, l: .4 + Math.random() * .5, z: size * (.5 + Math.random()), color }); }
  fling(p, v, kind, sx, sy, sz, color, life = 5) { this.junk.push({ p: p.clone(), v: v.clone().add(V((Math.random() - .5) * 5, 3 + Math.random() * 4, (Math.random() - .5) * 5)), e: new T.Euler(Math.random() * 6, Math.random() * 6, 0), w: V((Math.random() - .5) * 14, (Math.random() - .5) * 14, (Math.random() - .5) * 14), kind, sx, sy, sz, color, t: 0, life }); }
  doll(key, P, fwd, look, vel, spin) { const d = new Doll(P, fwd, look, vel, spin); d.key = key; this.dolls.push(d); this.gone.add(key); return d; }

  // ── 이벤트 ──
  onCrash(c, sim) {
    const e = c.e, p = sim.p, pos = W(p.s, p.x), fwd = V(0, -slopeAt(p.s), -1).normalize(), vel = fwd.clone().multiplyScalar(Math.min(17, c.v * .7)).add(V(p.vx * .4, 4.6, 0));
    if (e.type === 'bullet') { vel.multiplyScalar(1.25).add(V(0, 4, 0)); }
    if (e.type === 'groomer') vel.multiplyScalar(-.4).add(V(0, 7, 0));
    this.me = this.doll('me', this.heroPts || posed(this.f.set(pos), 'panic', 0), fwd, this.hero, vel, 2);
    this.puff(pos.clone().add(V(0, .6, 0)), 60, 9, .17); this.shake = 1; this.orbit = p.x > 2 ? -.7 : p.x < -2 ? .7 : Math.random() < .5 ? .7 : -.7;
    for (let i = 0; i < 2; i++) this.fling(pos, vel, 'b', .03, 1.2, .03, 0xff4fa0);
    // 맞은 사람들. 아이들은 넘어지지 않는다 (구경한다)
    const q = c.q, tough = ['kids', 'groomer', 'gimbap', 'gorani', 'snowman'];
    if (!tough.includes(e.type) && e.P) {
      e.P.forEach((m, i) => {
        const solo = m.part === q || e.type === 'couple' || e.type === 'propose' || e.type === 'rider' || e.type === 'camp';
        const dist = m.part && q ? Math.abs(m.part.dx - q.dx) + Math.abs(m.part.ds - q.ds) : 0;
        if (!solo && dist > 5 || m.part?.cam || e.type === 'board') return;
        const go = () => { if (this.gone.has(e.id + ':' + i)) return; const side = Math.sign((m.part?.dx ?? 0) + e.x - p.x) || (i % 2 ? 1 : -1); const dd = this.doll(e.id + ':' + i, m.P, m.f, m.L, vel.clone().multiplyScalar(solo ? .55 : .25).add(V(side * (2 + Math.random() * 2), solo ? 2.5 : 1.4, 0)), 1.6); if (i === (e.voice || 0) || m.part === q) dd.ent = e; };
        if (solo || dist < .2) go(); else setTimeout(go, dist * 170);
      });
    }
    const c0 = W(e.s + (q?.ds || 0), e.x + (q?.dx || 0), .7), F = (...a) => this.fling(c0, vel.clone().multiplyScalar(.5), ...a);
    if (e.type === 'ramen') { F('y', .22, .26, .22, 0xe03131); for (let i = 0; i < 16; i++) F('c', .05, .3, .05, 0xffdf7e); for (let i = 0; i < 5; i++) F('y', .09, .02, .09, 0x57a639); F('s', .12, .07, .12, 0xffffff); }
    if (e.type === 'camp') { for (let i = 0; i < 18; i++) F('b', .34, .05, .14, i % 3 ? 0xd9776a : 0xf7d9cc); for (let i = 0; i < 8; i++) F('s', .18, .03, .2, 0x59a83a); F('y', .6, .06, .6, DARK); }
    if (e.type === 'rider') { for (let i = 0; i < 12; i++) { F('c', .18, .26, .18, 0xd98a2b); } F('b', .7, .6, .6, 0xffffff); }
    if (e.type === 'propose') for (let i = 0; i < 12; i++) F(i % 2 ? 'y' : 's', .08, i % 2 ? .25 : .05, .08, i % 2 ? 0xfff2cc : 0xff4d6d);
    if (e.type === 'hiker') { F('b', .5, .6, .3, 0xc2410c); F('y', .1, .36, .1, 0xe9f5df); F('y', .1, .36, .1, 0xe9f5df); }
    if (e.type === 'golfer') for (let i = 0; i < 10; i++) F('s', .09, .09, .09, 0xffffff);
    if (e.type === 'tuber') { F('b', .25, .18, .15, DARK); F('c', .04, .8, .04, DARK); }
    if (e.type === 'sun') { F('k', 1.15, .5, 1.15, 0xff6b6b); F('b', .85, .1, 1.5, 0xf8f9fa); F('b', .85, .1, .8, 0x20c997); F('y', .07, .2, .07, 0x94d82d); }
    if (e.type === 'airpod') for (let i = 0; i < 2; i++) F('c', .1, .18, .1, 0xffffff);
    if (e.type === 'workshop') F('b', .3, .1, .2, DARK);
  }
  onSnowman(e) { const c = W(e.s, e.x, .8); this.puff(c, 50, 7, .24); for (let i = 0; i < 6; i++) this.fling(c, V(0, 2, -7), 's', .3, .3, .3, 0xffffff, 3); this.fling(c, V(0, 4, -7), 'k', .08, .4, .08, 0xff7a1a); this.fling(c, V(0, 5, -7), 'y', .3, .4, .3, 0x25272f); }
  onEnd(id, sim) {
    this.endId = id; this.endT = 0; const p = sim.p, pos = W(p.s, p.x), v = Math.max(9, p.v), vel = V(0, 6, -v * .8); this.orbit = p.x > 2 && p.s < FINISH ? -.55 : .55; this.endX = p.x;
    if (id === 'road' || id === 'stop' || id === 'patrol') { this.dolls = this.dolls.filter(d => d.key !== 'me' || id !== 'patrol'); return; }
    // 목표 지점에 정확히 떨어지도록 포물선을 계산한다 [거리, 좌우, 높이, 체공시간]
    const AIM = { spa: [4, TARGET_X[0], 1, 1], lift: [7, p.x, 1, .55], friend: [5, TARGET_X[2], 1, .5], store: [3.6, TARGET_X[3] + (p.x - TARGET_X[3]) * .5, 2, .6], car: [2.7, TARGET_X[4], 2.2, 1.05] }[id];
    const to = W(TARGET_S + AIM[0], AIM[1], AIM[2]), tt = AIM[3]; vel.copy(to).sub(pos.clone().add(V(0, .8, 0))).divideScalar(tt); vel.y += 6.5 * tt;
    const me = this.me = this.doll('me', this.heroPts, V(0, 0, -1), this.hero, vel, id === 'car' || id === 'spa' ? 1 : 2); this.puff(pos, 30, 7, .17); this.shake = 1;
    const drag = (d, i, k) => { const P = d.P[i], O = d.O[i]; O.lerp(P, k); };
    if (id === 'spa') { const o = W(TARGET_S + 4, TARGET_X[0]); me.extra = d => { for (let i = 0; i < 11; i++) { const P = d.P[i], x = P.x - o.x, z = P.z - o.z, r = Math.hypot(x, z); if (P.y < o.y + .85 && r < 3.6) { me.in = true; drag(d, i, .05); P.y += .0021 * (i < 2 ? 1.5 : .9); } if (me.in && r > 2.7) { P.x = o.x + x / r * 2.7; P.z = o.z + z / r * 2.7; } } }; }
    if (id === 'car') { const o = W(TARGET_S + 2.7, TARGET_X[4]); me.extra = d => { if (d.P[1].y < o.y + 2.3) me.in = true; if (me.in) for (const i of [0, 1, 2]) { d.P[i].x += (o.x - d.P[i].x) * .1; d.P[i].z += (o.z - d.P[i].z) * .1; if (i === 2) d.P[2].y = Math.max(d.P[2].y, o.y + 1.45); if (i === 0) d.P[0].y = Math.min(d.P[0].y, o.y + 1); } if (me.in) for (const i of [7, 8, 9, 10]) d.P[i].y += .0022; }; }
    if (id === 'store') { const o = W(TARGET_S + 3.5, TARGET_X[3]); me.extra = d => { for (let i = 0; i < 11; i++) { const P = d.P[i]; if (P.y > o.y + 2.35) P.y = o.y + 2.35; if (P.z < o.z - .25) { P.z = o.z - .25; drag(d, i, .2); } if (P.z < o.z + .35 && P.y < o.y + 1.72) { P.y = o.y + 1.72; drag(d, i, .25); } } }; }
    if (id === 'friend') setTimeout(() => { const f = this.dolls.find(d => d.key === 'friend0'); if (f) { f.kick(vel.clone().multiplyScalar(.5)); me.extra = d => { for (const i of [4, 6]) { const A = d.P[i], B = f.P[1]; A.lerp(B, .25); B.lerp(A, .04); } }; } }, 160);
    const c = W(TARGET_S + 2, p.x, 1);
    if (id === 'store') { for (let i = 0; i < 26; i++) this.fling(c, V(0, 3, -4), i % 3 ? 'y' : 'b', .17, .24, .17, [0xe03131, 0xffc21a, 0x2f9e44][i % 3]); for (let i = 0; i < 20; i++) this.fling(c, V(0, 4, -3), 'c', .05, .32, .05, 0xffdf7e); }
    if (id === 'friend') for (let i = 0; i < 6; i++) this.fling(c, V(0, 2, -4), 'b', .14, .24, .03, DARK);
    for (const m of this.baseP || []) if (m.id === id && id !== 'spa') { const d = Math.abs(m.x - p.x) + Math.max(0, m.s - TARGET_S) * .7; setTimeout(() => { if (!this.gone.has(m.key)) this.doll(m.key, m.P, m.f, m.L, V((m.x - p.x) * 1.6 + Math.random() - .5, 4, -v * .55), 2); }, d * 95); }
    if (id === 'spa') setTimeout(() => { for (let i = 0; i < 70; i++) this.puff(W(TARGET_S + 4, TARGET_X[0], .8), 1, 11, .2, 0xa8eef0); }, 500);
  }

  // 사람 하나 그리기. e.P 에 기록해 두면 부딪혔을 때 인형이 된다
  man(e, i, s, x, y, yaw, pose, L, o = {}) {
    if (this.gone.has(e.id + ':' + i)) return; const t = this.t + (o.ph ?? i * 1.7 + e.id);
    const f = this.f2.set(W(s, x, y), yaw, slopeAt(s) * Math.cos(yaw) * .9, o.roll || 0), P = posed(f, pose, t, L.k || 1), fw = V(Math.sin(yaw), -Math.cos(yaw) * slopeAt(s) * .9, -Math.cos(yaw)).normalize();
    const talk = e.talkT > this.t ? Math.abs(Math.sin(this.t * 13)) : 0; person(this.kit, P, fw, talk ? { ...L, shout: talk * .7 } : L);
    (e.P ||= [])[i] = { P, f: fw, L, part: o.part }; if (i === (e.voice || 0)) (e.head ||= V()).copy(P[0]); return P;
  }
  entity(e, sim) {
    const A = e.parts, n = e.id, S = q => e.s + q.ds, X = q => e.x + q.dx, f = this.f, seed = n * 3, hit = e.hit && !sim;
    const F = (s, x, y = 0, yaw = 0, pitch) => f.set(W(s, x, y), yaw, pitch ?? -slopeAt(s) * Math.cos(yaw) * -.95, 0);
    switch (e.type) {
      case 'ramen': {
        this.man(e, 0, e.s, e.x, 0, Math.PI, 'sit', e.L ||= mixlook(n, { gear: 'ski', goggle: 0 }), { part: A[0] });
        if (!e.hit) { F(e.s - .62, e.x).cyl(0, .5, 0, .2, .28, .2, 0xe03131); f.cyl(0, .65, 0, .17, .02, .17, 0xffdf7e); for (let i = 0; i < 3; i++) { const k = (this.t * .6 + i / 3) % 1; f.sph(Math.sin(this.t * 3 + i * 2) * .1, .8 + k * 1.1, 0, .05 + k * .06, .05 + k * .06, .05 + k * .06, 0xffffff); } } break;
      }
      case 'seals': e.Ls ||= A.map((_, i) => mixlook(seed + i * 3, { gear: 'board', skis: TOPS[(n + i * 3) % 10] })); e.voice = 2;
        A.forEach((q, i) => this.man(e, i, S(q), X(q), 0, i % 2 ? .3 : -.2, q.up && e.react ? 'getup' : (n + i) % 3 ? 'sit' : 'lean', e.Ls[i], { part: q })); break;
      case 'snail': this.man(e, 0, e.s, e.x, 0, e.vx * .12, 'plow', e.L ||= mixlook(n, { gear: 'plow', pom: 0xffffff, goggle: 0, top: 0x59c26a }), { part: A[0] }); break;
      case 'bullet': this.man(e, 0, e.s, e.x, 0, Math.sin(this.t * 9) * .08, 'fly', e.L ||= mixlook(n, { gear: 'ski', top: 0xe02424, hat: 0x1b1c22, goggle: 0xffd400, skis: 0x111111, shout: 1 }), { part: A[0] }); if (Math.random() < .7) this.puff(W(e.s - .6, e.x, .1), 1, 3, .22); break;
      case 'couple': {
        e.Ls ||= [mixlook(n, { top: 0xff8fab, pants: 0xffffff, hat: 0xff5d8f, pom: 0xffffff, gear: 'ski', goggle: 0 }), mixlook(n + 1, { top: 0xff8fab, pants: 0xffffff, hat: 0xff5d8f, pom: 0xffffff, gear: 'ski', goggle: 0 })];
        const P = [0, 1].map(i => this.man(e, i, S(A[i]), X(A[i]), 0, (i ? -.15 : .15), e.react ? 'panic' : 'hold', e.Ls[i], { part: A[i] }));
        if (!e.react && P[0] && P[1]) { const m = P[0][6].clone().add(P[1][4]).multiplyScalar(.5); m.y -= .1; this.kit.rod(P[0][6], m, .05, 0xff8fab); this.kit.rod(m, P[1][4], .05, 0xff8fab); const h = m.clone(); h.y += 1.1 + Math.sin(this.t * 4) * .1; this.f2.set(h); this.f2.sph(-.1, .08, 0, .15, .15, .09, 0xff2e63); this.f2.sph(.1, .08, 0, .15, .15, .09, 0xff2e63); this.f2.cone(0, -.13, 0, .21, .3, .1, 0xff2e63, Math.PI); } break;
      }
      case 'kids': e.Ls ||= A.map((q, i) => i ? mixlook(i, { k: .66, top: 0xffd60a, hat: 0xffd60a, pom: 0xff7a1a, pants: 0x495057, goggle: 0, gear: 'plow', skis: 0x37b24d }) : mixlook(n, { top: 0xe03131, hat: 0xffffff, goggle: 0x25262c, gear: 'ski' }));
        A.forEach((q, i) => this.man(e, i, S(q), X(q), 0, e.react || e.hit ? Math.PI : e.dir * 1.15, e.react || e.hit ? (i ? 'hands' : 'stand') : 'plow', e.Ls[i], { part: q })); break;
      case 'tuber': { const P = this.man(e, 0, e.s, e.x, 0, Math.PI, 'selfie', e.L ||= mixlook(n, { gear: 'ski', top: 0x845ef7, hat: 0x212529, brim: 1, goggle: 0, skis: 0x20c997 }), { part: A[0] }); if (P) { const a = P[6], b = a.clone().add(V(.1, .62, .75)); this.kit.rod(a, b, .025, DARK); this.f2.set(b); this.f2.box(0, 0, 0, .3, .2, .05, DARK); this.f2.glow(.1, .05, -.04, .03, .03, .03, Math.sin(this.t * 8) > 0 ? 0xff2020 : 0x551111); } break; }
      case 'gimbap': { const r = e.r || 1; const a = (e.roll = (e.roll || 0) + (e.hit ? .02 : .16)); f.set(W(e.s, e.x, r * .95), 0, a); f.sph(0, 0, 0, r, r, r, 0xf3f8ff); for (let i = 0; i < 7; i++) { const b = i * 2.4, c = Math.cos(i * 1.7) * .7; f.sph(c * r, Math.sin(b) * r * .66, Math.cos(b) * r * .66, r * .22, r * .22, r * .22, i % 2 ? 0xdfeafc : 0xffffff); }
        const L = e.L ||= mixlook(n, { goggle: 0 }); f.sph(0, r * .98, .1, .3, .3, .3, L.skin); f.sph(0, r * .98 + .12, 0, .33, .26, .33, L.hat); for (const x of [-1, 1]) { f.sph(x * .11, r + .02, .36, .07, .08, .04, 0xffffff); f.sph(x * .11, r + .02, .395, .03, .04, .02, DARK); f.draw('c', x * r * .95, .1, 0, .22, .5, .22, L.top, 0, 0, x * 1.4); f.box(x * .35, -r * 1.05, .1, .14, 1.3, .05, 0x1971c2, .5 * x); } f.sph(0, r - .13, .37, .07, .09, .04, 0x6b1f22); (e.head ||= V()).copy(W(e.s, e.x, r * 2)); if (!e.hit) this.puff(W(e.s + .5, e.x, .1), 1, 3, .2); break; }
      case 'board': { const q = A[1]; e.voice = 1; f.set(W(e.s, e.x, .1), e.dir * .6, slopeAt(e.s)); f.box(0, .04, 0, .32, .06, 1.55, 0xff3d7f); f.box(0, .1, .3, .36, .12, .2, DARK); f.box(0, .1, -.3, .36, .12, .2, DARK); if (Math.random() < .5) this.puff(W(e.s - .6, e.x, .1), 1, 2, .12); this.man(e, 1, S(q), X(q), 0, 0, 'hop', e.L ||= mixlook(n, { top: 0xff3d7f, goggle: 0 }), { part: q }); break; }
      case 'hiker': { const P = this.man(e, 0, e.s, e.x, 0, Math.PI, 'walk', e.L ||= mixlook(n, { top: 0xe8590c, pants: 0x364fc7, hat: 0x2b8a3e, brim: 1, goggle: 0 }), { part: A[0] }); if (P) { for (const i of [4, 6]) this.kit.rod(P[i], P[i].clone().add(V(0, -.85, .12)), .022, STEEL); this.f2.set(P[1], Math.PI); this.f2.box(0, -.2, -.38, .5, .62, .3, 0xd6336c); this.f2.cyl(.3, -.1, -.38, .09, .36, .09, 0xe9f5df); } break; }
      case 'rider': if (e.wait) { e.head = null; break; } { const d = e.dir, yaw = d * Math.PI / 2, gone = this.gone.has(n + ':0'); f.set(W(e.s, e.x, gone ? .2 : 0), yaw, 0, gone ? 1.35 : d * .06);
        f.cyl(0, .32, .72, .32, .13, .32, DARK, 0, 0, Math.PI / 2); f.cyl(0, .32, -.68, .32, .13, .32, DARK, 0, 0, Math.PI / 2); f.box(0, .45, 0, .34, .2, 1, 0x12b886); f.box(0, .75, -.25, .32, .16, .7, DARK); f.box(0, .8, .55, .4, .6, .12, 0x12b886, -.25); f.cap ? 0 : 0; f.draw('c', 0, 1.12, .48, .08, .42, .08, DARK, 0, 0, Math.PI / 2); f.glow(0, .85, .66, .1, .1, .06, 0xfff3bf);
        if (!e.hit) { f.box(0, 1.15, -.72, .66, .6, .6, 0xffffff); f.box(0, 1.15, -.72, .68, .2, .62, 0xe8590c); }
        this.man(e, 0, e.s, e.x, 0, yaw, 'ride', e.L ||= mixlook(n, { top: 0x12b886, hat: 0x12b886, goggle: DARK }), { part: A[0] }); if (Math.random() < .6 && !e.hit) this.puff(W(e.s, e.x - d * .9, .15), 1, 3, .2); } break;
      case 'camp': { F(e.s, e.x).box(0, .04, .3, 4.2, .05, 3.2, 0x4dabf7); for (let i = -3; i < 4; i++) f.box(i * .6, .05, .3, .22, .05, 3.2, 0xffffff); if (!e.hit) { f.cyl(0, .3, 0, .5, .36, .5, DARK); f.cyl(0, .5, 0, .62, .05, .62, 0x495057); for (let i = 0; i < 7; i++) f.box(Math.cos(i * .9) * .34, .55, Math.sin(i * .9) * .34, .3, .05, .13, i % 2 ? 0xd9776a : 0xf2b8a6, 0, i); for (let i = 0; i < 4; i++) { const k = (this.t * .5 + i / 4) % 1; f.sph(Math.sin(this.t * 2 + i) * .2, .7 + k * 2.4, 0, .1 + k * .2, .1 + k * .2, .1 + k * .2, 0xe9ecef); } }
        e.Ls ||= [mixlook(n, { goggle: 0, top: 0x5c940d, hat: 0xf7d046, brim: 1 }), mixlook(n + 1, { goggle: 0, hat: 0, hair: 0x3b2a22, top: 0xc2255c }), mixlook(n + 2, { goggle: 0, k: .7, pom: 0xffffff })]; [[1, Math.PI / 2], [2, -Math.PI / 2], [3, 0]].forEach(([k, yw], i) => this.man(e, i, S(A[k]), X(A[k]), .05, yw, 'sit', e.Ls[i], { part: A[k] })); break; }
      case 'propose': { F(e.s, e.x, .02); if (!e.hit) for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, hx = 16 * Math.sin(a) ** 3 * .135, hz = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * -.135; f.cyl(hx, .12, hz, .07, .24, .07, 0xfff2cc); f.glow(hx, .32 + Math.sin(this.t * 14 + i) * .02, hz, .05, .1, .05, 0xffa94d); }
        this.man(e, 0, S(A[0]), X(A[0]), 0, Math.PI / 2, 'kneel', e.Ls0 ||= mixlook(n, { top: 0x212529, pants: 0x212529, hat: 0, hair: 0x1b1310, goggle: 0 }), { part: A[0] }); this.man(e, 1, S(A[1]), X(A[1]), 0, -Math.PI / 2, e.react ? 'panic' : 'stand', e.Ls1 ||= mixlook(n + 1, { top: 0xffffff, long: 1, pants: 0xced4da, hat: 0xff8fab, pom: 0xffffff, goggle: 0 }), { part: A[1] }); if (!e.hit) { f.box(-.02, .85, 0, .14, .1, .14, 0xc2255c); f.glow(-.02, .94, 0, .04, .04, .04, 0xffffff); } break; }
      case 'workshop': { const j = e.jump || 0; e.voice = 3; e.Ls ||= A.map((q, i) => mixlook(seed + i, q.cam ? { top: 0x495057, goggle: 0 } : { top: 0xd6336c, hat: i === 3 ? 0 : 0xffffff, skin: 0xf3c9a5, goggle: 0, pants: 0x343a40, gear: i % 2 ? 'ski' : '' }));
        A.forEach((q, i) => this.man(e, i, S(q), X(q), q.cam ? 0 : j, q.cam ? Math.PI : 0, q.cam ? 'camera' : j > .1 ? 'hands' : 'cheer', e.Ls[i], { part: q })); this.banner.visible = !e.hit; if (!e.hit) { W(e.s - .5, e.x, 2.75 + j, this.banner.position); this.banner.rotation.y = 0; for (const x of [-4.2, 4.2]) this.kit.rod(W(e.s - .5, e.x + x, j), W(e.s - .5, e.x + x, 3.3 + j), .05, WOOD); } const c = A[7]; f.set(W(S(c), X(c), 1.45), Math.PI); f.box(0, 0, .5, .34, .24, .2, DARK); f.cyl(0, 0, .66, .09, .16, .09, STEEL, Math.PI / 2); if (Math.sin(this.t * 2.3) > .98) f.glow(0, .2, .6, .3, .3, .3, 0xffffff); break; }
      case 'gorani': { if (e.wait) { e.head = null; break; } const fr = e.react && e.react < 2.2, a = fr ? 0 : Math.sin(this.t * 15), hop = fr || e.hit ? 0 : Math.abs(a) * .35; f.set(W(e.s, e.x, hop + (e.hit ? .1 : 0)), fr ? Math.PI : e.dir * 1.57, 0, e.hit ? 1.2 : 0); const B = 0xa8743c; f.sph(0, .85, 0, .3, .34, .62, B); f.sph(0, .7, .05, .24, .24, .5, 0xe8d2ac); f.draw('c', 0, 1.2, .55, .22, .4, .22, B, .5); f.sph(0, 1.55, .76, .19, .19, .27, B); f.sph(0, 1.49, .98, .09, .09, .09, DARK); for (const x of [-1, 1]) { f.sph(x * .17, 1.78, .66, .07, .18, .04, B); f.sph(x * .15, 1.62, .85, .08, .1, .07, 0xffffff); f.sph(x * .17, 1.62, .9, .045, .06, .045, DARK); f.cone(x * .06, 1.36, .95, .025, .14, .025, 0xffffff, Math.PI); f.draw('c', x * .15, .35, .38 + a * .22, .1, .36, .1, 0x7c5227, a * .6); f.draw('c', x * .15, .35, -.38 - a * .22, .1, .36, .1, 0x7c5227, -a * .6); } f.sph(0, 1, -.62, .1, .12, .1, 0xffffff); (e.head ||= V()).copy(W(e.s, e.x, 1.9)); break; }
      case 'golfer': { const P = this.man(e, 0, e.s, e.x, 0, Math.PI, 'swing', e.L ||= mixlook(n, { top: 0xffffff, pants: 0xf59f00, hat: 0xffffff, brim: 1, goggle: 0 }), { part: A[0], ph: n }); if (P) { const h = P[4], d = V().subVectors(h, P[1]).normalize(); this.kit.rod(h, h.clone().addScaledVector(d, .95), .03, STEEL); this.f2.set(h.clone().addScaledVector(d, .98)); this.f2.sph(0, 0, 0, .12, .09, .09, DARK); } F(e.s, e.x).cyl(1.5, .25, .6, .2, .5, .2, 0x2b8a3e); for (let i = 0; i < 5; i++) f.sph(.5 + i * .22, .08, .8 - i % 2 * .2, .07, .07, .07, 0xffffff); break; }
      case 'groomer': { f.set(W(e.s, e.x, 0), Math.PI, slopeAt(e.s) * -1); f.box(-1.5, .55, 0, .85, 1.05, 4.6, DARK); f.box(1.5, .55, 0, .85, 1.05, 4.6, DARK); for (let i = 0; i < 9; i++) for (const x of [-1.5, 1.5]) f.box(x, 1.1, -2.1 + ((i * .5 + this.t * 1.5) % 4.4), .9, .08, .16, STEEL); f.box(0, 1.3, -.2, 2.6, 1, 3.8, 0xe8590c); f.box(0, 2.4, .6, 2.3, 1.5, 1.7, 0xe8590c); f.box(0, 2.5, 1.43, 2, 1, .1, 0x1f3b57); f.box(0, .75, 2.9, 5.2, 1.3, .3, 0xfab005, .25); for (const x of [-.8, 0, .8]) { f.glow(x, 3.3, 1.3, .16, .16, .12, 0xfff3bf); } f.glow(-.9, 3.4, .2, .15, .2, .15, Math.sin(this.t * 9) > 0 ? 0xffc400 : 0x8a5a00); (e.head ||= V()).copy(W(e.s, e.x, 3.6)); break; }
      case 'airpod': e.Ls ||= A.map((_, i) => mixlook(seed + i * 5, { goggle: 0 })); e.voice = 1; A.forEach((q, i) => this.man(e, i, S(q), X(q), 0, Math.PI + (i % 2 ? .5 : -.4), e.react && !i ? 'hands' : 'crawl', e.Ls[i], { part: q })); if (!e.hit && Math.sin(this.t * 4) > .6) { F(e.s + 1.5, e.x + .6, .1); f.glow(0, .06, 0, .09, .09, .09, 0xffffff); f.glow(0, .06, 0, .3, .015, .015, 0xffffff); f.glow(0, .06, 0, .015, .3, .015, 0xffffff); } break;
      case 'dogs': { const ld = e.lead ?? e.dir, yaw = Math.atan2(ld, .25), P = this.man(e, 0, e.s, e.x, 0, yaw, 'dragged', e.L ||= mixlook(n, { top: 0x7048e8, goggle: 0, pom: 0xffffff }), { part: A[0] }); const c = this.focus();
        for (let i = 1; i < 4; i++) { let s1 = S(A[i]), x1 = X(A[i]), yw = yaw; if (e.hit && c) { const a = i * 2.1 + this.t * 1.4; s1 = -c.z + Math.cos(a) * 1.5; x1 = c.x - cx(s1) + Math.sin(a) * 1.5; yw = -a; } const g = this.t * 14 + i * 2, hop = Math.abs(Math.sin(g)) * .14, B = [0, 0xf4f1ea, 0xc98b4a, 0x4a4f5c][i]; f.set(W(s1, x1, hop), yw, slopeAt(s1) * Math.cos(yw) * .9); f.sph(0, .5, 0, .2, .21, .4, B); f.sph(0, .76, .42, .2, .19, .2, B); f.sph(0, .7, .62, .1, .09, .12, 0xf4f1ea); f.sph(0, .74, .73, .04, .035, .03, DARK); f.sph(0, .62, .68, .05, .07, .03, 0xff6b81); for (const x of [-1, 1]) { f.sph(x * .15, .9, .38, .06, .13, .06, B === 0xf4f1ea ? 0xc98b4a : B); f.sph(x * .08, .8, .59, .035, .04, .02, DARK); f.draw('c', x * .12, .2, .24 + Math.sin(g) * .1, .06, .2, .06, B, Math.sin(g) * .6); f.draw('c', x * .12, .2, -.26 - Math.sin(g) * .1, .06, .2, .06, B, -Math.sin(g) * .6); } f.draw('c', Math.sin(this.t * 20) * .1, .72, -.42, .05, .18, .05, B, -.5); if (P && !e.hit) this.kit.rod(P[4], f.at(0, .68, .28), .018, 0xe03131); } break; }
      case 'fight': { e.Ls ||= A.map((_, i) => mixlook(seed + i, { goggle: 0, top: i < 2 ? 0xe03131 : 0x1971c2, pom: 0xffffff })); const me = this.here; A.forEach((q, i) => { const sd = i < 2 ? 1 : -1, yw = e.react && me ? Math.atan2(sim0.p.x - X(q), sim0.p.s - S(q)) : sd * Math.PI / 2; this.man(e, i, S(q), X(q), 0, yw, 'toss', e.Ls[i], { part: q }); });
        if (!e.hit) { for (const sd of [-1, 1]) { F(e.s, e.x + sd * 4.1); for (let i = 0; i < 4; i++) f.box(0, .25 + (i > 2 ? .45 : 0), -.9 + (i % 3) * .75 + (i > 2 ? .4 : 0), .5, .45, .7, 0xf1f6ff); } for (let i = 0; i < 6; i++) { const k = (this.t * .9 + i * .29) % 1, d = i % 2 ? 1 : -1; let a = W(e.s + (i - 2.5) * .5, e.x - d * 4.6, 1.5), b = W(e.s + (i - 2.5) * .5, e.x + d * 4.6, 1); if (e.react && me) b = me.clone().add(V(0, 1.2, 0)); a.lerp(b, k); a.y += Math.sin(k * 3.14) * 1.6; ID && this.kit.shape('s', a, ID, .17, .17, .17, 0xffffff); } } break; }
      case 'sun': { F(e.s, e.x); if (!e.hit) { f.box(0, .32, .2, .85, .1, 1.5, 0xf8f9fa); f.box(0, .55, -.72, .85, .1, .8, 0x20c997, .8); for (const x of [-.36, .36]) for (const z of [-.5, .8]) f.box(x, .14, z, .07, .34, .07, WOOD); f.cyl(.95, 1.1, -.2, .035, 2.3, .035, 0xffffff); f.cone(.95, 2.3, -.2, 1.15, .5, 1.15, 0xff6b6b); f.cone(.95, 2.36, -.2, .8, .42, .8, 0xffffff); f.cyl(-.75, .2, .2, .22, .4, .22, WOOD); f.cyl(-.75, .5, .2, .07, .2, .07, 0x94d82d); } this.man(e, 0, e.s - .1, e.x, .3, Math.PI, 'lean', e.L ||= mixlook(n, { top: 0xff922b, pants: 0xf3c9a5, hat: 0xe9c46a, brim: 1, goggle: 0x16181d, glove: 0xf3c9a5 }), { part: A[0] }); break; }
      case 'snowman': { const q = A[0], k = A[1]; e.voice = 0; if (q.on) { F(e.s, e.x); f.sph(0, .5, 0, .62, .56, .62, 0xffffff); f.sph(0, 1.25, 0, .42, .4, .42, 0xffffff); f.cone(0, 1.27, -.55, .07, .4, .07, 0xff7a1a, -Math.PI / 2); for (const x of [-.14, .14]) f.sph(x, 1.4, -.37, .05, .05, .04, DARK); f.cyl(0, 1.7, 0, .28, .36, .28, DARK); f.cyl(0, 1.55, 0, .45, .05, .45, DARK); f.cyl(0, .98, 0, .36, .12, .36, 0xe03131); } this.man(e, 0, S(k), X(k), 0, e.hit ? .6 : Math.PI - .9, e.hit ? 'hands' : 'cheer', e.L ||= mixlook(n, { k: .66, top: 0x4dabf7, hat: 0xe03131, pom: 0xffffff, goggle: 0, shout: 0 }), { part: k }); break; }
      case 'ramp': { F(e.s, e.x); f.box(0, .32, 0, 3.2, .18, 2.9, 0x1971c2, -.36); f.box(0, .44, .2, .5, .1, 2.2, 0xffffff, -.36); for (const x of [-1.7, 1.7]) { f.cyl(x, .8, 1, .05, 1.7, .05, 0xffffff); f.box(x + .28, 1.5, 1, .5, .34, .03, 0xffc21a); } break; }
    }
  }
  // 리프트, 조명탑, 구경꾼
  scenery(s, t) {
    const f = this.f, K = this.kit, step = 60, y0 = 8.5;
    for (let k = Math.floor((s - 30) / step); k * step < Math.min(s + 200, FINISH + 40); k++) { if (k < 0) continue; const z = k * step, x = half(z) + 4.2; const a = W(z, x, -1), b = W(z, x, y0); K.rod(a, b, .2, STEEL); f.set(b); f.box(0, 0, 0, 3, .25, .3, STEEL); if (z < FINISH) { const c = W(z + step, x, y0); for (const d of [-1.3, 1.3]) K.rod(b.clone().add(V(d, 0, 0)), c.clone().add(V(d, 0, 0)), .03, DARK); } }
    const sp = 20, off = (t * 2.2) % sp; this.riders = [];
    for (let k = Math.floor((s - 20) / sp); k * sp < Math.min(s + 130, FINISH); k++) { const z = k * sp - off; if (z < 1) continue; const a0 = Math.floor(z / step) * step, u = (z - a0) / step, xA = half(a0) + 4.2, xB = half(a0 + step) + 4.2, A = W(a0, xA, y0), B = W(a0 + step, xB, y0), c = A.lerp(B, u); c.x -= 1.3; K.rod(c, c.clone().add(V(0, -1.5, 0)), .04, STEEL); f.set(c, Math.PI); f.box(0, -1.9, 0, 1.5, .1, .5, 0xe03131); f.box(0, -1.5, -.25, 1.5, .7, .08, 0xe03131); const h = (k * 7 + Math.floor(t * 2.2 / sp) * 7) % 11; if (h % 4) { const ff = this.f2.set(c.clone().add(V(0, -2.1, 0)), Math.PI), P = posed(ff, 'sit', t + k); person(K, P, V(0, 0, 1), mixlook(Math.abs(h) + 2, { gear: 'ski' })); this.riders.push({ k, p: P[0].clone() }); } }
    const night = this.world.night; let g = 0;
    for (let k = Math.floor((s - 10) / 45); g < 10 && k * 45 < s + 190; k++) { const z = k * 45 + 20; if (z < 0 || z > FINISH + 90) continue; const x = -(half(z) + 1.8), a = W(z, x, 0), b = W(z, x, 7.5); K.rod(a, b, .11, 0x5f6b80); f.set(b, Math.PI / 2, .5); f.box(0, 0, .3, 1.2, .5, .25, DARK); f.glow(0, 0, .46, .5, .18, .05, night > .2 ? 0xfff6d5 : 0xc9d3e0); const sp = this.world.glows[g++]; sp.position.copy(b); sp.material.opacity = night * .8; sp.visible = night > .05; }
    for (; g < 10; g++) this.world.glows[g].visible = false;
  }
  basePeople(t) {
    const out = this.baseP = [], put = (id, key, s, x, yaw, pose, L, y = 0) => { if (this.gone.has(key)) { return; } const P = posed(this.f2.set(W(s, x, y), yaw), pose, t + s + x, L.k || 1), f = V(Math.sin(yaw), 0, -Math.cos(yaw)); person(this.kit, P, f, L); out.push({ id, key, s, x, P, f, L }); };
    const f = this.f, s = TARGET_S, [xs, xl, xf, xm, xc] = TARGET_X;
    // 노천탕
    f.set(W(s + 4, xs)); f.cyl(0, .35, 0, 3.6, .8, 3.6, 0x8d8378); f.cyl(0, .66, 0, 3.2, .3, 3.2, 0x38d9c9); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; f.sph(Math.cos(a) * 3.5, .6, Math.sin(a) * 3.5, .6, .45, .6, i % 2 ? 0x6d655d : 0x9b9187); } for (let i = 0; i < 8; i++) { const k = (t * .35 + i / 8) % 1; f.draw('p', Math.sin(i * 2.3) * 2, 1 + k * 3, Math.cos(i * 1.9) * 2, .25 - k * .2, .3 - k * .2, .25 - k * .2, 0xffffff); }
    for (let i = 0; i < 3; i++) put('spa', 'spa' + i, s + 5.2 - i * .8, xs + (i - 1) * 1.7, Math.PI, 'sit', mixlook(i + 3, { top: 0xf3c9a5, skin: 0xf3c9a5, hat: 0xffffff, goggle: 0, glove: 0xf3c9a5 }), .15);
    // 리프트 줄 (볼링핀 대형)
    let n = 0; for (let r = 0; r < 5; r++) for (let i = 0; i <= r; i++) put('lift', 'lift' + n, s + 1 + r * 1.25, xl + (i - r / 2) * 1.25, .0 + (n % 3 - 1) * .3, 'stand', mixlook(n++ * 3 + 1, { gear: n % 2 ? 'ski' : '' }));
    f.set(W(s + 13, xl)); f.box(0, 2, 0, 6, .4, 4, 0xe0861a); for (const x of [-2.6, 2.6]) f.box(x, 1, 0, .4, 2, .4, STEEL); f.cyl(0, 2.8, 0, 1.8, .3, 1.8, STEEL);
    // 친구
    put('friend', 'friend0', s + 1, xf, Math.PI, 'selfie', { top: 0x212529, long: 1, pants: 0x868e96, hat: 0x37b24d, brim: 1, skin: 0xe8b48c }); f.set(W(s + 1, xf)); f.cone(0, 3.3 + Math.sin(t * 6) * .25, 0, .6, 1, .6, 0xff2e63, Math.PI);
    // 매점
    f.set(W(s + 4.4, xm)); f.box(0, 1.4, 1, 5, 2.8, 3, 0xffe3a3); f.box(0, 3, .6, 5.8, .35, 4.4, 0xc92a2a); f.box(0, 1, -.9, 4.6, 1, .5, WOOD); for (let i = 0; i < 7; i++) f.cyl(-1.8 + i * .6, 1.65, -.9, .17, .28, .17, [0xe03131, 0xffc21a, 0x2f9e44][i % 3]); f.box(0, 2.1, -.53, 4.2, .9, .1, 0x5c3b23); f.glow(0, 2.68, -1.2, 2.3, .06, .06, 0xfff3bf);
    put('store', 'store0', s + .6, xm + .8, .3, 'cheer', mixlook(8, { goggle: 0 })); put('store', 'store1', s + .9, xm - 1, -.2, 'stand', mixlook(5, { goggle: 0 }));
    // 자동차
    for (const [d, c] of [[0, 0xf1f3f5], [3.6, 0x364fc7]]) { f.set(W(s + 2.5, xc + d)); f.box(0, .65, 0, 2, .7, 4.4, c); f.box(0, 1.25, -.2, 1.75, .65, 2.3, 0x1f2937); f.box(0, 1.6, -.2, 1.7, .08, 2.1, c); f.box(0, 1.66, -.2, 1, .06, .9, DARK); for (const x of [-1, 1]) for (const z of [-1.4, 1.4]) f.cyl(x, .36, z, .36, .25, .36, DARK, 0, 0, Math.PI / 2); for (const x of [-.7, .7]) f.glow(x, .7, -2.2, .2, .12, .05, 0xff5050); }
  }

  // ── 매 프레임 ──
  frame(sim, dt, real, mode) {
    this.t = (this.t || 0) + dt; const t = this.t, p = sim.p, K = this.kit, f = this.f; K.begin(); this.banner.visible = false;
    const run = mode === 'run', s = mode === 'end' && this.endId === 'road' ? (p.s += Math.max(12, p.v) * dt, p.x += -p.x * dt, p.s) : p.s;
    this.shoutK = Math.max(0, this.shoutK - dt * 1.3);
    if (s < FINISH) this.scenery(s, t); else this.scenery(s, t);
    if (s > FINISH - 150) this.basePeople(t);
    sim0 = sim; for (const e of sim.ents) this.entity(e);
    // 나
    const me = this.dolls.find(d => d.key === 'me'); const pos = this.here = W(s, p.x, p.y), sl = slopeAt(s);
    this.lean += ((p.vx || 0) * .05 - this.lean) * Math.min(1, dt * 10);
    const fwd = V(Math.sin(this.lean * .9), -sl * (p.y > 0 ? .2 : 1), -Math.cos(this.lean * .9)).normalize();
    if (!me) {
      const look = { ...this.hero, shout: Math.max(this.shoutK, .25 + Math.min(.5, p.v / 50)) };
      if (mode === 'end' && this.endId === 'patrol') {                            // 썰매 하산
        p.s += 5 * dt; f.set(W(p.s, p.x, .05), 0, sl); f.box(0, .2, 0, .9, .16, 2.3, 0xe03131); f.box(0, .5, .05, .72, .3, 1.7, 0xffd43b); person(K, posed(this.f2.set(W(p.s, p.x, .2), Math.PI, -sl), 'lie', t), V(0, 1, 0), { ...this.hero, gear: '', long: 0 });
        const P = posed(this.f2.set(W(p.s + 2.6, p.x), 0), 'ski', t); person(K, P, V(0, -sl, -1).normalize(), { top: 0xe03131, pants: 0x212529, hat: 0xffffff, goggle: 0x25262c, gear: 'ski', skis: 0xffffff }); this.f2.set(P[1]); this.f2.box(0, -.15, -.26, .3, .09, .03, 0xffffff); this.f2.box(0, -.15, -.26, .09, .3, .03, 0xffffff); for (const x of [-.35, .35]) K.rod(W(p.s + 1, p.x + x, .35), P[x < 0 ? 4 : 6], .03, STEEL);
      } else if (!(sim.inv > 0 && run && Math.sin(t * 40) > .3)) {
        const pose = mode === 'end' && this.endId === 'stop' ? 'hands' : mode === 'title' ? 'plow' : p.y > .15 ? 'fly' : 'panic';
        if (p.y > .15) this.roll += dt * 7.5; else this.roll = 0; f.set(pos, this.lean * .9, p.y > 0 ? 0 : sl * .85, -this.lean * .28); const P = this.heroPts = posed(f, pose, t);
        if (this.roll) { const c = P[2].clone(), ax = V(1, 0, 0); for (const v of P) v.sub(c).applyAxisAngle(ax, -Math.min(this.roll, 6.283)).add(c); } person(K, P, this.roll ? fwd.clone().applyAxisAngle(V(1, 0, 0), -Math.min(this.roll, 6.283)) : fwd, look);
      }
    }
    if (mode === 'title' || (run && sim.t < 5)) { const d = mode === 'title' ? 0 : sim.t ** 2 * 3.4, P = posed(this.f2.set(W(mode === 'title' ? -1.5 : d - 1, mode === 'title' ? .75 : .75 + Math.min(1.6, d * .6)), 0), mode === 'title' ? 'camera' : 'ski', t); person(K, P, mode === 'title' ? V(-.1, 0, -1) : V(0, -sl, -1).normalize(), { top: 0x212529, long: 1, pants: 0x868e96, hat: 0x37b24d, brim: 1, skin: 0xe8b48c, gear: 'ski', skis: 0x37b24d }); this.friendHead = P[0]; }
    // 눈보라와 자국
    if (run && p.y <= 0 && p.v > 3) { const k = Math.abs(p.vx) / 9; if (Math.random() < .35 + k) this.puff(W(s - .5, p.x + (Math.random() - .5) * .8 - p.vx * .04, .12), 1 + Math.round(k), 2.5 + k * 3.5, .13 + k * .1); }
    if (p.y <= 0 && (run || this.endId === 'road') && (!this.tPts.length || s - this.tPts.at(-1)[0] > .45)) { this.tPts.push([s, p.x]); if (this.tPts.length > this.trail.N) this.tPts.shift(); const a = this.trail.geometry.attributes.position; this.tPts.forEach(([ts, tx], i) => { [-.43, -.28, .28, .43].forEach((d, j) => { const v = W(ts, tx + d, .03); a.setXYZ(i * 4 + j, v.x, v.y, v.z); }); }); a.needsUpdate = true; this.trail.geometry.setDrawRange(0, Math.max(0, (this.tPts.length - 1) * 12)); } if (!this.tPts.length) this.trail.geometry.setDrawRange(0, 0);
    let thud = 0; for (const d of this.dolls) { const h = d.step(dt, solid); if (d.key === 'me') thud = h; if (d.ent) (d.ent.head ||= V()).copy(d.P[0]); if (h > 3) this.puff(d.P[2], 3, 3, .2); person(K, d.P, d.f, d.L, true); } this.dolls = this.dolls.filter(d => d.key === 'me' || -d.P[2].z > s - 30); this.thud = thud;
    for (const j of this.junk) { j.t += dt; j.v.y -= 13 * dt; j.p.addScaledVector(j.v, dt); const g = solid(j.p.x, j.p.z) + .06; if (j.p.y < g) { j.p.y = g; j.v.y *= -.35; j.v.x *= .7; j.v.z *= .7; j.w.multiplyScalar(.6); } j.e.x += j.w.x * dt; j.e.y += j.w.y * dt; K.shape(j.kind, j.p, new T.Quaternion().setFromEuler(j.e), j.sx, j.sy, j.sz, j.color); } this.junk = this.junk.filter(j => j.t < j.life);
    for (const q of this.puffs) { q.t += dt; q.v.y -= 6 * dt; q.p.addScaledVector(q.v, dt); const k = q.z * (1 - q.t / q.l); if (k > 0) K.shape('p', q.p, ID, k, k, k, q.color); } this.puffs = this.puffs.filter(q => q.t < q.l);
    K.end(); this.camera(sim, s, pos, me, real, mode, dt); this.world.scene.fog.near = sim.day.fog ? 14 : 50; this.world.scene.fog.far = sim.day.fog || 210; this.world.storm = !!sim.day.fog; this.world.update(Math.max(0, s), p.x, this.cam.position, t); this.R.render(this.scene, this.cam);
  }
  camera(sim, s, pos, me, dt, mode) {
    const p = sim.p, c = this.cam, tall = this.tall, want = V(), look = V(); let fov = tall ? 68 : mode === 'run' && !me ? 50 : 58, k = 1 - Math.exp(-dt * 9);
    if (mode === 'title') { const a = Math.sin(this.t * .25) * .25 + .35; want.copy(W(0, 0)).add(V(Math.sin(a) * (tall ? 7 : 5.6), 1.7, -Math.cos(a) * (tall ? 7 : 5.6))); look.copy(W(0, 0, tall ? .95 : 1)).add(V(tall ? 0 : 1.9 * Math.cos(a), 0, tall ? 0 : 1.9 * Math.sin(a))); k = this.camInit ? .05 : 1; }
    else if (mode === 'end' && this.endId !== 'road') { this.endT += dt; this.world.hideLabels = true; const o = me ? me.P[2] : pos.clone().add(V(0, .9, 0)), a = this.orbit + this.endT * .22 * Math.sign(this.orbit), r = tall ? 9 : 6.8; want.set(o.x + Math.sin(a) * r, Math.max(o.y, W(-o.z, o.x - cx(-o.z)).y + .9) + 3.6, o.z + Math.cos(a) * r); look.copy(o); if (tall) look.y -= 3.2; else look.x += 1.5; k = 1 - Math.exp(-dt * 3); }
    else if (me) { const o = me.P[2], r = tall ? 7 : 5.8; this.orbit += Math.sign(this.orbit) * dt * .35; want.set(o.x + Math.sin(this.orbit) * r, o.y + 2.2, o.z + Math.cos(this.orbit) * r); look.copy(o); look.y += (tall ? -.7 : .3) - (this.card ? (tall ? 1.1 : innerHeight <= 520 ? .3 : 1.3) : 0); if (this.card && innerHeight <= 520 && !tall) { look.x -= Math.cos(this.orbit) * 2; look.z += Math.sin(this.orbit) * 2; } /* 가로 폰: 판정문이 왼쪽이라 사람은 오른쪽에 */ k = 1 - Math.exp(-dt * 5); }
    else { const back = tall ? 7.6 : 6.6, up = tall ? 4.5 : 3.5; W(s - back, p.x * .86, 0, want); want.y = Math.max(want.y, W(s, p.x).y + back * .25) + up + p.y * .4; W(s + 11, p.x * .72, tall ? -.4 : .9, look); fov += Math.min(16, p.v * .55); k = this.camInit ? 1 - Math.exp(-dt * 16) : 1; }
    if (mode !== 'title' && -want.z < FINISH) { const c0 = cx(-want.z), m = half(-want.z) + .5; want.x = Math.max(c0 - m, Math.min(c0 + m, want.x)); }   // 나무 속으로 들어가지 않게
    const g = groundAt(want.x, want.z) + .7; if (want.y < g) want.y = g;
    if (mode === 'run' && !me) { c.position.z = want.z; c.position.x += (want.x - c.position.x) * k; c.position.y += (want.y - c.position.y) * Math.min(1, k * 1.6); } else c.position.lerp(want, k);
    if (!this.camInit) { c.position.copy(want); this.look.copy(look); this.camInit = true; }
    if (mode === 'run' && !me) { this.look.z = look.z; this.look.x += (look.x - this.look.x) * k; this.look.y += (look.y - this.look.y) * Math.min(1, k * 1.6); } else this.look.lerp(look, Math.min(1, k * 1.6));
    c.lookAt(this.look); if (this.shake > 0) { this.shake -= dt * 2; const q = Math.max(0, this.shake) ** 2 * .05; c.rotation.x += (Math.random() - .5) * q; c.rotation.z += (Math.random() - .5) * q * 2; }
    if (mode === 'run' && !me) c.rotateZ(-(p.vx || 0) * .004); if (Math.abs(c.fov - fov) > .05) { c.fov += (fov - c.fov) * Math.min(1, dt * 4); c.updateProjectionMatrix(); }
  }
  focus() { const d = this.dolls.find(d => d.key === 'me'); return d ? d.P[2] : this.here; }
  baseHead(id) { const m = (this.baseP || []).find(m => m.id === id); return m ? m.P[0] : id === 'car' ? W(TARGET_S + 2, TARGET_X[4], 2.4) : null; }
  riderAt(k) { return this.riders?.find(r => r.k === k)?.p || null; }
  pickRider() { const c = this.cam, q = V(), ok = (this.riders || []).filter(r => { q.copy(r.p).project(c); return q.z < 1 && Math.abs(q.x) < .9 && Math.abs(q.y) < .95 && c.position.distanceTo(r.p) < 75; }); return ok.length ? ok[0].k : null; }
  project(v, out) { const q = V().copy(v).project(this.cam); out.x = (q.x * .5 + .5) * innerWidth; out.y = (-q.y * .5 + .5) * innerHeight; out.z = q.z; out.d = this.cam.position.distanceTo(v); return out; }
}
const ID = new T.Quaternion();
// 고속도로는 눈보다 조금 높다
const solid = (x, z) => groundAt(x, z) + (-z > TARGET_S + 20 && Math.abs(x - cx(-z)) < 5 ? .34 : 0);
