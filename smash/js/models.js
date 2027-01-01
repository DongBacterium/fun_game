// 무기와 등장인물 3D 모델. 전부 기본 도형으로 조립하고 만화 외곽선을 두른다.
import * as T from '../vendor/three.module.min.js';
const ramp = new T.DataTexture(new Uint8Array([120, 120, 120, 255, 195, 195, 195, 255, 255, 255, 255, 255]), 3, 1); ramp.needsUpdate = true;
ramp.minFilter = ramp.magFilter = T.NearestFilter;
const mats = {};
export const mat = (c, o = {}) => mats[c + JSON.stringify(o)] ||= new T.MeshToonMaterial({ color: c, gradientMap: ramp, ...o });
export const glow = c => mats['g' + c] ||= new T.MeshBasicMaterial({ color: c });
const ink = new T.MeshBasicMaterial({ color: 0x17100c, side: T.BackSide });
const geos = {};
export function mesh(g, c, t = 2.2) {
  const m = new T.Mesh(g, c.isMaterial ? c : mat(c));
  if (t) {
    g.boundingBox || g.computeBoundingBox(); const s = g.boundingBox.getSize(new T.Vector3()), k = new T.Vector3(); g.boundingBox.getCenter(k);
    const o = new T.Mesh(g, ink); o.scale.set(1 + 2 * t / Math.max(s.x, 1), 1 + 2 * t / Math.max(s.y, 1), 1 + 2 * t / Math.max(s.z, 1));
    o.position.set(-k.x * (o.scale.x - 1), -k.y * (o.scale.y - 1), -k.z * (o.scale.z - 1)); m.add(o);
  }
  return m;
}
const at = (m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m; };
const box = (w, h, d, c, t) => mesh(geos['b' + [w, h, d]] ||= new T.BoxGeometry(w, h, d), c, t);
const cyl = (a, b, h, c, t, n = 18) => mesh(geos['c' + [a, b, h, n]] ||= new T.CylinderGeometry(a, b, h, n), c, t);
const sph = (r, c, t, n = 20) => mesh(geos['s' + [r, n]] ||= new T.SphereGeometry(r, n, Math.ceil(n * .7)), c, t);
const tor = (r, k, c, t, arc = Math.PI * 2) => mesh(new T.TorusGeometry(r, k, 10, 28, arc), c, t);
const cap = (r, l, c, t) => mesh(new T.CapsuleGeometry(r, l, 5, 14), c, t);
const G = (...a) => { const g = new T.Group(); g.add(...a); return g; };
const X90 = Math.PI / 2;

// 총기류: +Z가 총구. 원점이 총구 끝.
export const models = {
  // 원점 = 타격면, 손잡이 +Y, 때리는 방향 -Z
  hammer() {
    return G(at(cyl(21, 21, 20, 0x9aa4ad), 0, 0, 10, X90), at(cyl(15, 15, 34, 0x6b747d), 0, 0, 36, X90), at(cyl(22, 18, 18, 0x9aa4ad), 0, 0, 58, X90),
      at(cyl(7.5, 9.5, 165, 0xd98b3a), 0, 88, 36), at(cyl(11, 12, 62, 0xc92f1e), 0, 142, 36));
  },
  mg() {
    const barrels = G(...[0, 1, 2, 3, 4, 5].map(i => at(cyl(4, 4, 74, 0x59636d, 1.5, 10), Math.cos(i * 1.047) * 11, Math.sin(i * 1.047) * 11, -37, X90)), at(cyl(17, 17, 7, 0x353c43), 0, 0, -22, X90), at(cyl(17, 17, 7, 0x353c43), 0, 0, -58, X90));
    const g = G(barrels, at(box(42, 46, 66, 0x3f7a4a), 0, 0, -106), at(box(20, 14, 40, 0x2c3238), 0, 30, -104), at(box(15, 44, 18, 0x2c3238), 0, -38, -120, .25), at(box(26, 34, 32, 0xffc629), -33, -10, -100));
    g.userData.spin = barrels; return g;
  },
  saw() {
    const teeth = G(...Array.from({ length: 22 }, (_, i) => { const u = i / 22, top = u < .5, k = (u % .5) * 2; return at(box(5, 7, 7, 0xe8edf0, 0), 0, top ? 16 : -16, -8 - k * 112); }));
    const g = G(at(box(4, 30, 128, 0xb8c2c9), 0, 0, -66), at(mesh(new T.CylinderGeometry(15, 15, 4, 18), 0xb8c2c9), 0, 0, -3, 0, 0, X90), teeth,
      at(box(46, 54, 70, 0xf06a1d), 0, 2, -164), at(box(50, 14, 40, 0x2c3238), 0, -20, -164), at(tor(25, 5, 0x2c3238, 2, Math.PI), 0, 30, -146, 0, X90), at(cap(8, 44, 0x2c3238), 0, 2, -216, .5), at(cyl(13, 13, 6, 0x2c3238), -25, 4, -164, 0, 0, X90));
    g.userData.teeth = teeth; return g;
  },
  flame() {
    return G(at(cyl(13, 17, 24, 0x2c3238), 0, 0, -12, X90), at(cyl(8, 8, 84, 0xb8c2c9), 0, 0, -62, X90), at(cyl(5, 5, 60, 0x59636d, 1.5), 0, -15, -56, X90), at(cyl(5, 2, 8, glow(0x55c8ff), 0), 0, -15, -22, X90),
      at(box(28, 32, 48, 0xc92f1e), 0, 0, -124), at(cyl(20, 20, 74, 0xffc629), 26, 20, -138, X90), at(sph(20, 0xffc629), 26, 20, -175), at(box(13, 42, 17, 0x2c3238), 0, -34, -128, .3));
  },
  laser() {
    const tip = at(sph(9, glow(0xff3050), 0), 0, 0, -6);
    return G(tip, at(tor(15, 4, 0xff5a7a), 0, 0, -18), at(tor(18, 4, 0xff5a7a), 0, 0, -36), at(tor(21, 4, 0xff5a7a), 0, 0, -54), at(cyl(6, 9, 62, 0xe9eef2), 0, 0, -38, X90), at(sph(30, 0x6a55d8), 0, 0, -94), at(cyl(5, 15, 36, 0xffc629), 0, 32, -106, -.5), at(box(15, 46, 20, 0x4433a8), 0, -40, -104, .3));
  },
  coffee() {
    const m = G(cyl(32, 28, 66, 0xf7f2e6), at(cyl(28, 28, 3, 0x4a2712, 0), 0, 33, 0), at(tor(17, 5, 0xf7f2e6, 2), 36, 0, 0), at(box(30, 20, 2, 0xc92f1e, 0), 0, 0, 30)); return m;
  },
  magnet() {
    return G(at(tor(38, 14, 0xd9281c, 2.4, Math.PI), 0, 12, 0), at(cyl(14, 14, 34, 0xd9281c), 38, -5, 0), at(cyl(14, 14, 34, 0xd9281c), -38, -5, 0), at(cyl(14.5, 14.5, 18, 0xe9eef2), 38, -31, 0), at(cyl(14.5, 14.5, 18, 0xe9eef2), -38, -31, 0));
  },
  bomb() {
    const s = at(sph(5, glow(0xffe28a), 0), 15, 62, 0);
    const g = G(sph(36, 0x2a2733), at(cyl(11, 13, 12, 0x59636d), 7, 36, 0, 0, 0, -.2), at(cyl(2.5, 2.5, 20, 0xe8c68a, 1), 12, 50, 0, 0, 0, -.2), s, at(sph(8, glow(0xffffff), 0), -13, 14, 27)); g.userData.spark = s; return g;
  },
  jar() {
    return G(mesh(new T.CylinderGeometry(30, 32, 62, 18), new T.MeshToonMaterial({ color: 0xcfe9ef, transparent: true, opacity: .5, gradientMap: ramp })), at(cyl(31, 31, 13, 0xc92f1e), 0, 37, 0),
      ...[[-10, -10, 8], [9, 2, 12], [-4, 14, -6], [12, -18, 2], [-14, 4, -4], [2, -20, 14]].map(p => at(sph(7, 0xf2dca6, 1.2, 10), ...p)));
  },
  termite() {
    const g = G(at(sph(6, 0xe9c98b, 1.3, 10), 0, -7), at(sph(4.4, 0xf2dca6, 1.2, 10), 0, 0), at(sph(4.2, 0xc9742e, 1.2, 10), 0, 6.5), at(box(18, 1.6, 1.6, 0x4a2712, 0), 0, 1), at(box(16, 1.6, 1.6, 0x4a2712, 0), 0, -4, 0, 0, 0, .4), at(box(16, 1.6, 1.6, 0x4a2712, 0), 0, 4, 0, 0, 0, -.4)); return g;
  },
  ufo() {
    const lights = G(...Array.from({ length: 8 }, (_, i) => at(sph(5, glow(i % 2 ? 0xffe14a : 0x59ff8a), 0, 8), Math.cos(i * .785) * 53, -3, Math.sin(i * .785) * 53)));
    const al = G(at(sph(13, 0x7be07a, 1.6), 0, 20), at(sph(4, 0x17100c, 0, 10), -5, 22, 10.5), at(sph(4, 0x17100c, 0, 10), 5, 22, 10.5));
    const g = G(at(cyl(30, 62, 15, 0x8a93c9), 0, 3), at(cyl(62, 34, 11, 0x5f68a3), 0, -10), lights, al, at(mesh(new T.SphereGeometry(28, 20, 12, 0, Math.PI * 2, 0, X90), new T.MeshToonMaterial({ color: 0xbdf3ff, transparent: true, opacity: .42, gradientMap: ramp }), 0), 0, 10));
    g.userData.lights = lights; return g;
  },
  cat(L = 210) { // 원점 = 발끝, 팔은 +Y
    const c = 0xf2a649, w = 0xfff4dc;
    return G(at(cap(27, L, c), 0, 35 + L / 2, 16), at(tor(27, 4, 0xd57f26, 0), 0, 118, 16, X90), at(tor(27, 4, 0xd57f26, 0), 0, 158, 16, X90), at(tor(27, 4, 0xd57f26, 0), 0, 198, 16, X90), at(sph(35, w), 0, 24, 14),
      ...[[-21, 2], [0, -6], [21, 2]].map(p => at(sph(14, w), p[0], p[1], 10)), ...[[-21, 2], [0, -6], [21, 2]].map(p => at(sph(6.5, 0xff9fb0, 0), p[0], p[1], 0)), at(sph(13, 0xff9fb0, 0), 0, 22, -14));
  },
  nuke() { // 머리가 -Y
    return G(at(cyl(24, 24, 74, 0xffc629), 0, 0), at(sph(24, 0xffc629), 0, -37), at(cyl(24, 12, 30, 0x2c3238), 0, 50, 0, Math.PI), at(box(64, 26, 4, 0x2c3238), 0, 60), at(box(4, 26, 64, 0x2c3238), 0, 60),
      at(cyl(24.6, 24.6, 9, 0x17100c, 0), 0, 24), at(cyl(24.6, 24.6, 9, 0x17100c, 0), 0, -24), at(sph(11, 0x17100c, 0), 0, 0, 18), at(sph(5, 0xffc629, 0), 0, 0, 27));
  },
  hole() {
    return G(at(sph(30, glow(0x08040f), 0)), at(tor(40, 4, glow(0xb47bff), 0), 0, 0, 0, 1.2, .3), at(tor(52, 2.5, glow(0xff9b4a), 0), 0, 0, 0, 1.25, .25));
  },
  tape() { return G(at(tor(27, 13, 0x3d7a5c)), at(tor(16, 4, 0xe8c68a, 1))); },
  cursor() {
    const s = new T.Shape(); [[0, 0], [0, -74], [17, -58], [30, -86], [43, -80], [30, -53], [52, -52]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y));
    return at(mesh(new T.ExtrudeGeometry(s, { depth: 10, bevelEnabled: false }), 0xffffff, 4), -24, 42);
  },
  hamster() {
    const f = 0xf0a24a, w = 0xfff3dc, p = 0xff9fa8;
    const head = at(G(sph(25, f), at(sph(15, w, 0), 0, -7, 13), at(sph(8, f), -18, 19, -2), at(sph(8, f), 18, 19, -2), at(sph(5, p, 0), -18, 20, 5), at(sph(5, p, 0), 18, 20, 5),
      at(sph(5, 0x1b100a, 0), -10, 3, 21), at(sph(5, 0x1b100a, 0), 10, 3, 21), at(sph(1.8, glow(0xffffff), 0), -8, 5, 25), at(sph(1.8, glow(0xffffff), 0), 12, 5, 25), at(sph(3, p, 0), 0, -3, 27), at(sph(5.5, 0xffb7a0, 0), -17, -6, 17), at(sph(5.5, 0xffb7a0, 0), 17, -6, 17), at(box(6, 6, 2, 0xffffff, .8), 0, -12, 26)), 0, 41, 3);
    const body = G(at(sph(25, f), 0, 11, 0)); body.children[0].scale.set(1, .95, .9);
    const belly = at(sph(17, w, 0), 0, 10, 10); belly.scale.set(1, 1.05, .9);
    const aL = at(sph(7, w), -22, 17, 10), aR = at(sph(7, w), 22, 17, 10), fL = at(sph(8, p), -12, -11, 9), fR = at(sph(8, p), 12, -11, 9);
    const hat = at(G(mesh(new T.SphereGeometry(25, 18, 10, 0, Math.PI * 2, 0, X90), 0xffd21f), at(cyl(29, 29, 3, 0xffd21f, 1.5), 0, 1, 4), at(box(7, 5, 40, 0xffffff, 0), 0, 24, 0)), 0, 53, 1, -.12);
    const bag = at(G(box(30, 22, 11, 0x8a4f25), at(tor(6, 2, 0x17100c, 0, Math.PI), 0, 11)), 34, 2, 8); const tape = at(models.tape(), 32, 14, 16); tape.scale.setScalar(.5); const fix = at(G(at(box(24, 9, 2, 0xffe0c2, 1), 0, 0), at(box(8, 9, 2.4, 0xf2b98c, 0), 0, 0)), -9, 14, 21, 0, 0, .5);
    head.add(fix); hat.visible = bag.visible = tape.visible = fix.visible = false;
    const g = G(body, belly, head, aL, aR, fL, fR, hat, bag, tape); head.add(hat); hat.position.set(0, 11, -2);
    g.userData = { head, aL, aR, fL, fR, hat, bag, tape, fix }; return g;
  },
};
// 걷기/뛰기 포즈
export function poseHamster(h, t, run, talk) {
  const u = h.userData, s = Math.sin(t * (run ? 22 : 5)), a = run ? 1 : .12;
  u.fL.position.set(-12, -11 + Math.max(0, s) * 7 * a, 9 + s * 9 * a); u.fR.position.set(12, -11 + Math.max(0, -s) * 7 * a, 9 - s * 9 * a);
  u.aL.position.set(-22, 17 + s * 6 * a, 10); u.aR.position.set(22, 17 - s * 6 * a, 10);
  u.head.position.y = 41 + Math.abs(s) * 2.5 * a + (talk ? Math.sin(t * 30) * 1.6 : 0); u.head.rotation.z = Math.sin(t * 2.2) * .05;
}
export { T };
