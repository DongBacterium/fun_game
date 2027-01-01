// 인스턴싱 그리기 도구. 사람과 소품을 전부 기본 도형 몇 개로 그려서 드로콜을 아낀다.
import * as T from '../vendor/three.module.min.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const m = new T.Matrix4(), q = new T.Quaternion(), q2 = new T.Quaternion(), s = V(), p = V(), d = V(), UP = V(0, 1, 0), c = new T.Color(), e = new T.Euler();
const colors = new Map();
const col = h => { let k = colors.get(h); if (!k) colors.set(h, k = new T.Color(h)); return k; };

export class Kit {
  constructor(scene) {
    const mk = (geo, n, mat) => { const i = new T.InstancedMesh(geo, mat || new T.MeshStandardMaterial({ roughness: 0.72 }), n); i.castShadow = true; i.receiveShadow = true; i.frustumCulled = false; i.setColorAt(0, c); i.count = 0; i.n = n; scene.add(i); return i; };
    this.c = mk(new T.CapsuleGeometry(0.5, 1, 4, 10), 1400);
    this.s = mk(new T.SphereGeometry(1, 14, 10), 1800);
    this.b = mk(new T.BoxGeometry(1, 1, 1), 1400);
    this.y = mk(new T.CylinderGeometry(1, 1, 1, 16), 500);
    this.k = mk(new T.ConeGeometry(1, 1, 12), 120);
    this.g = mk(new T.SphereGeometry(1, 10, 8), 200, new T.MeshBasicMaterial()); this.g.castShadow = false;   // 빛나는 것
    this.p = mk(new T.SphereGeometry(1, 7, 5), 300, new T.MeshStandardMaterial({ roughness: 1, emissive: 0xaab8d8, emissiveIntensity: .55 })); this.p.castShadow = false;   // 눈가루
    this.all = [this.p, this.c, this.s, this.b, this.y, this.k, this.g];
  }
  begin() { for (const i of this.all) i.count = 0; }
  end() { for (const i of this.all) { i.instanceMatrix.needsUpdate = true; i.instanceColor.needsUpdate = true; } }
  put(i, color) { if (i.count >= i.n) return; i.setMatrixAt(i.count, m); i.setColorAt(i.count++, col(color)); }
  cap(a, b, r, color) {
    d.subVectors(b, a); const l = d.length() || 1e-4; p.addVectors(a, b).multiplyScalar(0.5); q.setFromUnitVectors(UP, d.multiplyScalar(1 / l));
    m.compose(p, q, s.set(r * 2, (l + 2 * r) / 2, r * 2)); this.put(this.c, color);
  }
  rod(a, b, r, color) { d.subVectors(b, a); const l = d.length() || 1e-4; p.addVectors(a, b).multiplyScalar(0.5); q.setFromUnitVectors(UP, d.multiplyScalar(1 / l)); m.compose(p, q, s.set(r, l, r)); this.put(this.y, color); }
  shape(kind, pos, quat, sx, sy, sz, color) { m.compose(pos, quat, s.set(sx, sy, sz)); this.put(this[kind], color); }
}

// 땅 위의 한 점에 놓인 지역 좌표계. yaw 0 = 아래쪽(내리막)을 본다. x 오른쪽, y 위, z 앞
export class Frame {
  constructor(kit) { this.kit = kit; this.o = V(); this.q = new T.Quaternion(); this.t = V(); }
  set(o, yaw = 0, pitch = 0, roll = 0) { this.o.copy(o); this.q.setFromEuler(e.set(pitch, Math.PI - yaw, roll, 'YXZ')); return this; }
  at(x, y, z, out = V()) { return out.set(-x, y, z).applyQuaternion(this.q).add(this.o); }
  draw(k, x, y, z, sx, sy, sz, color, rx = 0, ry = 0, rz = 0) {
    this.at(x, y, z, this.t); q2.setFromEuler(e.set(rx, ry, rz)).premultiply(this.q);
    this.kit.shape(k, this.t, q2, sx, sy, sz, color);
  }
  box(...a) { this.draw('b', ...a); } sph(...a) { this.draw('s', ...a); } cyl(...a) { this.draw('y', ...a); } cone(...a) { this.draw('k', ...a); } glow(...a) { this.draw('g', ...a); }
}

// ── 사람 ───────────────────────────────────────────
// 점 11개: 0머리 1목 2골반 3팔꿈치L 4손L 5팔꿈치R 6손R 7무릎L 8발L 9무릎R 10발R
const S = Math.sin;
export const POSES = {
  ski: t => [[0, 1.46, .2], [0, 1.1, .12], [0, .64, -.14], [-.36, .9, .12], [-.44, .76, .42], [.36, .9, .12], [.44, .76, .42], [-.2, .4, .14], [-.2, .07, 0], [.2, .4, .14], [.2, .07, 0]],
  plow: t => [[S(t * 3) * .06, 1.4, .24], [S(t * 3) * .05, 1.05, .16], [0, .62, -.2], [-.44, 1, .1], [-.62, .9 + S(t * 9) * .1, .36], [.44, 1, .1], [.62, .9 - S(t * 9) * .1, .36], [-.3, .36, .1], [-.52, .07, 0], [.3, .36, .1], [.52, .07, 0]],
  panic: t => [[S(t * 7) * .07, 1.5, .1], [S(t * 7) * .05, 1.14, .04], [0, .68, -.16], [-.5, 1.25 + S(t * 15) * .16, 0], [-.74, 1.45 + S(t * 15 + .6) * .36, .1], [.5, 1.25 - S(t * 15) * .16, 0], [.74, 1.45 - S(t * 15 + .6) * .36, .1], [-.26, .4, .12], [-.36, .07, 0], [.26, .4, .12], [.36, .07, 0]],
  fly: t => [[0, 1.5, .1], [0, 1.16, 0], [0, .76, -.1], [-.5, 1.3, 0], [-.85, 1.5 + S(t * 24) * .22, 0], [.5, 1.3, 0], [.85, 1.5 - S(t * 24) * .22, 0], [-.3, .5, .3], [-.5, .25 + S(t * 13) * .12, .1], [.3, .5, .3], [.5, .25 - S(t * 13) * .12, .1]],
  sit: t => [[S(t * 1.3) * .05, 1.02, .02], [0, .68, -.03], [0, .24, -.1], [-.33, .5, .1], [-.18, .46, .4], [.33, .5, .1], [.18, .46, .4], [-.2, .48, .42], [-.2, .1, .78], [.2, .48, .42], [.2, .1, .78]],
  lean: t => [[S(t) * .05, .9, -.42], [0, .58, -.36], [0, .22, 0], [-.36, .36, -.44], [-.38, .08, -.62], [.36, .36, -.44], [.38, .08, -.62], [-.18, .45, .5], [-.2, .12, .9], [.18, .45, .5], [.2, .12, .9]],
  getup: t => [[S(t * 8) * .2, 1.15, .3], [S(t * 8) * .15, .85, .2], [0, .5, -.1], [-.5, .9, .2], [-.8, 1 + S(t * 12) * .2, .2], [.5, .9, .2], [.8, 1 - S(t * 12) * .2, .2], [-.2, .45, .3], [-.2, .1, .4], [.2, .45, .3], [.2, .1, .4]],
  stand: t => [[0, 1.6 + S(t * 2) * .01, .02], [0, 1.24, 0], [0, .78, 0], [-.34, 1, 0], [-.36, .74, .1], [.34, 1, 0], [.36, .74, .1], [-.14, .42, .03], [-.15, .07, 0], [.14, .42, .03], [.15, .07, 0]],
  cheer: t => [[0, 1.6, .02], [0, 1.24, 0], [0, .78, 0], [-.34, 1.1, .1], [-.3, .85, .25], [.36, 1.45, .05], [.36, 1.85, .08], [-.16, .42, .03], [-.2, .07, 0], [.16, .42, .03], [.2, .07, 0]],
  hands: t => [[0, 1.6, .02], [0, 1.24, 0], [0, .78, 0], [-.4, 1.5, 0], [-.46, 1.88 + S(t * 9) * .05, 0], [.4, 1.5, 0], [.46, 1.88 - S(t * 9) * .05, 0], [-.16, .42, .03], [-.2, .07, 0], [.16, .42, .03], [.2, .07, 0]],
  walk: t => { const a = S(t * 4); return [[0, 1.5, .25], [0, 1.16, .16], [0, .74, 0], [-.36, .95, .1 + a * .2], [-.4, .85, .4 + a * .25], [.36, .95, .1 - a * .2], [.4, .85, .4 - a * .25], [-.14, .42, .12 + a * .18], [-.15, .07 + Math.max(0, a) * .14, a * .3], [.14, .42, .12 - a * .18], [.15, .07 + Math.max(0, -a) * .14, -a * .3]]; },
  kneel: t => [[0, 1.2, .1], [0, .88, .03], [0, .44, -.06], [-.3, .78, .25], [-.1, .8 + S(t * 2) * .03, .52], [.3, .78, .25], [.1, .8 + S(t * 2) * .03, .52], [-.16, .1, .05], [-.16, .08, -.4], [.16, .44, .4], [.16, .07, .42]],
  selfie: t => [[S(t * 2) * .05, 1.5, .1], [0, 1.14, .05], [0, .68, -.1], [-.36, .95, .1], [-.3, .85, .3], [.4, 1.3, .2], [.5, 1.62, .55], [-.2, .4, .14], [-.22, .07, 0], [.2, .4, .14], [.22, .07, 0]],
  camera: t => [[0, 1.5, .1], [0, 1.16, .05], [0, .72, -.1], [-.36, 1.2, .2], [-.12, 1.44, .42], [.36, 1.2, .2], [.12, 1.44, .42], [-.22, .4, .1], [-.3, .07, 0], [.22, .4, .1], [.3, .07, 0]],
  hold: t => [[0, 1.46, .2], [0, 1.1, .12], [0, .64, -.14], [-.42, .9, .05], [-.78, .85, .1], [.42, .9, .05], [.78, .85, .1], [-.2, .4, .14], [-.2, .07, 0], [.2, .4, .14], [.2, .07, 0]],
  swing: t => { const a = S(t * 2.4) * 1.5; return [[0, 1.42, .2], [0, 1.1, .14], [0, .74, -.08], [S(a) * .35 - .18, .95, .35], [S(a) * .6, 1.05 - Math.cos(a) * .35, .5], [S(a) * .35 + .18, .95, .35], [S(a) * .6, 1.05 - Math.cos(a) * .35, .52], [-.2, .42, .06], [-.26, .07, 0], [.2, .42, .06], [.26, .07, 0]]; },
  hop: t => { const h = Math.abs(S(t * 7)) * .3; return [[0, 1.5 + h, .2], [0, 1.15 + h, .12], [0, .72 + h, 0], [-.4, 1.3 + h, .2], [-.4, 1.4 + h, .55], [.4, 1.3 + h, .2], [.4, 1.4 + h, .55], [-.14, .42 + h, .15], [-.15, .07 + h, 0], [.14, .42 + h * 1.4, .25], [.15, .2 + h * 1.5, -.1]]; },
  ride: t => [[0, 1.66, .02], [0, 1.3, -.03], [0, .82, -.2], [-.36, 1.15, .15], [-.34, 1.1, .45], [.36, 1.15, .15], [.34, 1.1, .45], [-.22, .72, .2], [-.24, .36, .1], [.22, .72, .2], [.24, .36, .1]],
  crawl: t => { const a = S(t * 3) * .12; return [[a, .62, .62], [0, .66, .26], [0, .6, -.38], [-.3, .36, .36], [-.32 + a, .08, .55], [.3, .36, .36], [.32 + a, .08, .5], [-.18, .12, -.3], [-.2, .1, -.8], [.18, .12, -.3], [.2, .1, -.8]]; },
  toss: t => { const a = Math.max(0, S(t * 5)); return [[0, 1.5, .1 + a * .15], [0, 1.16, .04 + a * .1], [0, .74, -.08], [-.38, 1, .25], [-.3, .9, .5], [.42, 1.35 + a * .1, -.1 + a * .3], [.4, 1.75 - a * .5, -.25 + a * 1.05], [-.18, .42, .2], [-.22, .07, .2], [.18, .42, -.05], [.22, .07, -.2]]; },
  dragged: t => [[0, 1.25, -.25], [0, .98, -.05], [0, .6, -.35], [-.2, .98, .35], [-.08, .95, .75], [.2, .98, .35], [.08, .95, .75], [-.2, .42, .08], [-.2, .07, .35], [.2, .42, .08], [.2, .07, .35]],
  lie: t => [[0, .36, -.75], [0, .32, -.42], [0, .3, .05], [-.3, .36, -.2], [-.12, .5, 0], [.3, .36, -.2], [.12, .5, 0], [-.14, .32, .5], [-.16, .32, .9], [.14, .32, .5], [.16, .32, .9]],
};
const LINKS = [[0, 1], [1, 2], [1, 3], [3, 4], [1, 5], [5, 6], [2, 7], [7, 8], [2, 9], [9, 10]];
const BRACE = [[0, 2, .85], [3, 5, .5], [7, 9, .5], [1, 7, .5], [1, 9, .5]];

export function posed(frame, pose, t, scale = 1) {
  return POSES[pose](t).map(([x, y, z]) => frame.at(x * scale, y * scale, z * scale));
}
const u = V(), f = V(), r = V(), a = V(), b = V(), mat = new T.Matrix4(), hq = new T.Quaternion();
// look: {top, pants, hat, skin, k(크기), gear, goggle, pom, shout}
export function person(kit, P, fwd, L, vel) {
  const k = L.k || 1;
  kit.cap(P[1], P[2], .25 * k, L.top); 
  if (L.long) { a.copy(P[2]).lerp(P[7], .45); b.copy(P[2]).lerp(P[9], .45); kit.cap(P[2], a, .22 * k, L.top); kit.cap(P[2], b, .22 * k, L.top); }
  for (const [i, j] of [[1, 3], [3, 4], [1, 5], [5, 6]]) {
    a.copy(P[i]); if (i === 1) { a.lerp(P[j], .3); a.y -= .03 * k; }
    kit.cap(a, P[j], .1 * k, L.top);
  }
  kit.shape('s', P[4], hq.identity(), .12 * k, .12 * k, .12 * k, L.glove || 0x26282e); kit.shape('s', P[6], hq, .12 * k, .12 * k, .12 * k, L.glove || 0x26282e);
  for (const [i, j] of [[2, 7], [7, 8], [2, 9], [9, 10]]) kit.cap(P[i], P[j], .125 * k, L.pants);
  // 머리 방향: 위 = 목에서 머리, 앞 = fwd 를 직교화
  u.subVectors(P[0], P[1]).normalize(); f.copy(fwd).addScaledVector(u, -fwd.dot(u)).normalize(); r.crossVectors(u, f);
  mat.makeBasis(r, u, f); hq.setFromRotationMatrix(mat);
  const at = (x, y, z) => a.copy(P[0]).addScaledVector(r, x * k).addScaledVector(u, y * k).addScaledVector(f, z * k);
  kit.shape('s', P[0], hq, .31 * k, .31 * k, .3 * k, L.skin || 0xf3c9a5);
  if (L.hat) { kit.shape('s', at(0, .1, -.03), hq, .335 * k, .27 * k, .325 * k, L.hat); if (L.pom) kit.shape('s', at(0, .4, -.03), hq, .1 * k, .1 * k, .1 * k, L.pom); if (L.brim) kit.shape('b', at(0, .12, .33), hq, .4 * k, .04 * k, .26 * k, L.hat); }
  else if (L.hair) kit.shape('s', at(0, .09, -.06), hq, .33 * k, .28 * k, .31 * k, L.hair);
  if (L.goggle) { kit.shape('b', at(0, .03, .26), hq, .46 * k, .17 * k, .1 * k, L.goggle); kit.shape('s', at(.09, .06, .31), hq, .05 * k, .03 * k, .02 * k, 0xffffff); }
  else for (const x of [-.11, .11]) { kit.shape('s', at(x, .0, .25), hq, .072 * k, .085 * k, .05 * k, 0xffffff); kit.shape('s', at(x, .0, .295), hq, .036 * k, .045 * k, .02 * k, 0x15161a); }
  const open = L.shout || 0; kit.shape('s', at(0, -.15, .26), hq, (.05 + open * .05) * k, (.02 + open * .1) * k, .05 * k, 0x6b1f22);
  // 장비
  const G = L.gear;
  if (G === 'ski' || G === 'plow') {
    for (const [i, kn, sd] of [[8, 7, 1], [10, 9, -1]]) {
      u.subVectors(P[kn], P[i]).normalize(); if (!vel) u.set(0, 1, 0);
      f.copy(fwd).addScaledVector(u, -fwd.dot(u)).normalize(); r.crossVectors(u, f);
      if (G === 'plow') { f.addScaledVector(r, -sd * .42).normalize(); r.crossVectors(u, f); }
      mat.makeBasis(r, u, f); hq.setFromRotationMatrix(mat);
      a.copy(P[i]).addScaledVector(u, -.05 * k).addScaledVector(f, .12 * k); kit.shape('b', a, hq, .13 * k, .035 * k, 1.5 * k, L.skis || 0xff5a3c);
      a.addScaledVector(f, .78 * k).addScaledVector(u, .05 * k); kit.shape('b', a, hq, .13 * k, .12 * k, .05 * k, L.skis || 0xff5a3c);
      a.copy(P[i]).addScaledVector(u, .05 * k); kit.shape('b', a, hq, .17 * k, .2 * k, .34 * k, 0x2b2d36);
    }
  } else if (G === 'board') {
    a.addVectors(P[8], P[10]).multiplyScalar(.5); u.subVectors(P[7], P[8]).normalize(); r.subVectors(P[10], P[8]).normalize(); f.crossVectors(r, u).normalize(); u.crossVectors(f, r);
    mat.makeBasis(r, u, f); hq.setFromRotationMatrix(mat); a.addScaledVector(u, -.08);
    kit.shape('b', a, hq, 1.5 * k, .05 * k, .3 * k, L.skis || 0x7a4fe0);
  } else for (const i of [8, 10]) { a.copy(P[i]).addScaledVector(fwd, .06 * k); kit.shape('s', a, hq.identity(), .15 * k, .11 * k, .17 * k, 0x33303a); }
}

// ── 흐물흐물 인형 ─────────────────────────────────────
export class Doll {
  constructor(P, fwd, look, vel, spin = 1) {
    this.P = P.map(v => v.clone()); this.O = P.map((v, i) => v.clone().sub(d.copy(vel).multiplyScalar(1 / 120)).add(V((Math.random() - .5), (Math.random() - .5), (Math.random() - .5)).multiplyScalar(.035 * spin)));
    this.f = fwd.clone(); this.u0 = V().subVectors(P[0], P[1]).normalize(); this.L = { ...look, shout: 1 };
    this.len = LINKS.map(([i, j]) => P[i].distanceTo(P[j])); this.br = BRACE.map(([i, j, k]) => [i, j, P[i].distanceTo(P[j]) * k]); this.acc = 0; this.mu = P[0].z < -1850 ? .13 : .05;
  }
  step(dt, gh) {
    this.acc = Math.min(this.acc + dt, .05); let hit = 0;
    while (this.acc > 1 / 120) {
      this.acc -= 1 / 120;
      for (let i = 0; i < 11; i++) {
        const P = this.P[i], O = this.O[i]; d.subVectors(P, O).multiplyScalar(.999); O.copy(P); P.add(d); P.y -= 13 / 14400;
      }
      for (let n = 0; n < 5; n++) {
        LINKS.forEach(([i, j], k) => this.fix(i, j, this.len[k])); for (const [i, j, l] of this.br) if (this.P[i].distanceTo(this.P[j]) < l) this.fix(i, j, l);
      }
      this.extra?.(this);
      for (let i = 0; i < 11; i++) {
        const P = this.P[i], O = this.O[i], rad = i === 0 ? .28 : i < 3 ? .2 : .09, g = gh(P.x, P.z) + rad;
        if (P.y < g) { const vy = P.y - O.y; if (vy < -.03) hit = Math.max(hit, -vy * 120); P.y = g; O.y = g + vy * .35; O.x += (P.x - O.x) * this.mu; O.z += (P.z - O.z) * this.mu; }
      }
    }
    const nu = a.subVectors(this.P[0], this.P[1]).normalize(); q.setFromUnitVectors(this.u0, nu); this.f.applyQuaternion(q).normalize(); this.u0.copy(nu);
    return hit;
  }
  fix(i, j, l) { const A = this.P[i], B = this.P[j]; d.subVectors(B, A); const L = d.length() || 1e-5; d.multiplyScalar((L - l) / L / 2); A.add(d); B.sub(d); }
  kick(v) { for (const O of this.O) O.addScaledVector(v, -1 / 120); }
}
export { V, T };
