// 화면 전체를 덮는 투명 3D 레이어: 무기, 파티클, 유리 조각, 폭발.
// 좌표는 모두 "컴퓨터 화면 기준 px, y는 아래로"로 받고 안에서만 3D로 바꾼다.
import { T } from './models.js';
export const S = { W: 1, H: 1, ox: 0, oy: 0, vw: 1, vh: 1, shake: 0, time: 0, slow: 0, calm: matchMedia('(prefers-reduced-motion: reduce)').matches };
export const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const pick = a => a[Math.random() * a.length | 0];
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const $ = s => document.querySelector(s);
export let renderer, scene, camera;
const FOV = 38;
export function fitCamera(cam, w, h, cx, cy) {
  cam.aspect = w / h; cam.fov = FOV; const d = h / 2 / Math.tan(FOV * Math.PI / 360);
  cam.near = 20; cam.far = d + 1400; cam.position.set(cx, -cy, d); cam.lookAt(cx, -cy, 0); cam.updateProjectionMatrix(); return d;
}
export function addLights(sc) {
  sc.add(new T.HemisphereLight(0xffffff, 0x8a7a9a, 1.7)); const l = new T.DirectionalLight(0xffffff, 2.2); l.position.set(-.5, .9, 1); sc.add(l);
}
// ---------- 파티클 ----------
const N = 2600, P = { i: 0 };
const pos = new Float32Array(N * 3), col = new Float32Array(N * 4), prm = new Float32Array(N * 4); // size, rot, type, add
const st = Array.from({ length: N }, () => null);
function atlas() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), s = 128;
  const cell = (i, f) => { g.save(); g.translate((i % 4) * s + s / 2, (i >> 2) * s + s / 2); f(); g.restore(); };
  const rad = (r, a) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r); a.forEach(([o, v]) => q.addColorStop(o, `rgba(255,255,255,${v})`)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); };
  cell(0, () => rad(60, [[0, 1], [.3, .6], [1, 0]]));
  cell(1, () => { for (let i = 0; i < 9; i++) { g.save(); const a = i * .7; g.translate(Math.cos(a) * 22, Math.sin(a) * 22); rad(36, [[0, .5], [.6, .35], [1, 0]]); g.restore(); } });
  cell(2, () => { g.scale(.72, 1); rad(58, [[0, 1], [.45, .75], [1, 0]]); });
  cell(3, () => { g.scale(1, .13); rad(60, [[0, 1], [.5, .9], [1, 0]]); });
  cell(4, () => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-40, -30); g.lineTo(46, -38); g.lineTo(30, 42); g.lineTo(-48, 20); g.fill(); });
  cell(5, () => { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill(); });
  cell(6, () => { g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 50, 0, 7); g.stroke(); });
  cell(7, () => { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 22 : 60, a = i * Math.PI / 8; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); });
  const t = new T.CanvasTexture(c); t.premultiplyAlpha = false; t.flipY = false; return t;
}
const geo = new T.BufferGeometry();
let points;
function initPoints() {
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('col', new T.BufferAttribute(col, 4)); geo.setAttribute('prm', new T.BufferAttribute(prm, 4));
  const m = new T.ShaderMaterial({
    uniforms: { map: { value: atlas() }, px: { value: 1 }, d: { value: 1000 } }, transparent: true, depthTest: false, depthWrite: false,
    blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec4 col,prm;varying vec4 c;varying vec4 p;uniform float px,d;void main(){c=col;p=prm;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(prm.x*px*d/max(1.,-v.z),1000.);if(col.a<=0.)gl_Position=vec4(9.);}`,
    fragmentShader: `uniform sampler2D map;varying vec4 c;varying vec4 p;void main(){vec2 u=gl_PointCoord-.5;float s=sin(p.y),k=cos(p.y);u=vec2(u.x*k+u.y*s,-u.x*s+u.y*k);if(max(abs(u.x),abs(u.y))>.5)discard;u+=.5;float a=texture2D(map,(vec2(mod(p.z,4.),floor(p.z/4.))+u)*.25).a*c.a;gl_FragColor=vec4(c.rgb*a,a*(1.-p.w));}`,
  });
  points = new T.Points(geo, m); points.frustumCulled = false; points.renderOrder = 50; scene.add(points);
}
export const K = { glow: 0, smoke: 1, flame: 2, streak: 3, chip: 4, drop: 5, ring: 6, star: 7 };
const ADD = new Set([0, 2, 3, 6]), tc = new T.Color(), cols = {};
export function part(type, x, y, o = {}) {
  const i = P.i = (P.i + 1) % N, c = cols[o.c ?? 0xffffff] ||= (tc.set(o.c ?? 0xffffff), tc.convertLinearToSRGB(), [tc.r, tc.g, tc.b]);
  st[i] = { type, x, y, z: o.z || 4, vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0, t: 0, life: o.life || .6, s0: o.s0 ?? o.s ?? 20, s1: o.s1 ?? o.s ?? 20, c, c2: o.c2 !== undefined ? cols[o.c2] ||= (tc.set(o.c2), tc.convertLinearToSRGB(), [tc.r, tc.g, tc.b]) : c, g: o.g || 0, drag: o.drag || 0, rot: o.rot ?? rnd(6.28), vr: o.vr || 0, a: o.a ?? 1, add: o.add ?? (ADD.has(type) ? 1 : 0), bounce: o.bounce, along: type === 3 };
}
function stepParts(dt) {
  for (let i = 0; i < N; i++) {
    const p = st[i]; if (!p) continue; p.t += dt;
    if (p.t >= p.life) { st[i] = null; col[i * 4 + 3] = 0; continue; }
    const k = p.t / p.life, d = Math.exp(-p.drag * dt); p.vx *= d; p.vy = p.vy * d + p.g * dt; p.vz *= d; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.vr * dt;
    if (p.bounce && p.y > S.H - 4 && p.vy > 0) { p.y = S.H - 4; p.vy *= -.35; p.vx *= .6; p.vr *= .4; }
    pos[i * 3] = p.x; pos[i * 3 + 1] = -p.y; pos[i * 3 + 2] = p.z;
    const q = i * 4; for (let j = 0; j < 3; j++) col[q + j] = p.c[j] + (p.c2[j] - p.c[j]) * k;
    col[q + 3] = p.a * (k < .1 ? k * 10 : 1) * (1 - Math.max(0, (k - .45) / .55)); if (p.type >= 3 && p.type !== 6) col[q + 3] = p.a * (1 - Math.max(0, (k - .7) / .3));
    prm[q] = p.s0 + (p.s1 - p.s0) * Math.sqrt(k); prm[q + 1] = p.along ? Math.atan2(p.vy, p.vx) : p.rot; prm[q + 2] = p.type; prm[q + 3] = p.add;
  }
  for (const a of ['position', 'col', 'prm']) geo.attributes[a].needsUpdate = true;
}
// ---------- 유리 조각 ----------
const SN = 260, sh = []; let shards, si = 0; const dm = new T.Object3D(), ZERO = new T.Matrix4().makeScale(0, 0, 0), cc = new T.Color();
function initShards() {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-.5, -.4, 0, .6, -.25, 0, 0, .6, 0]), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]), 3));
  shards = new T.InstancedMesh(g, new T.MeshPhongMaterial({ color: 0xffffff, side: T.DoubleSide, shininess: 120, specular: 0xffffff, transparent: true, opacity: .92 }), SN); shards.frustumCulled = false; shards.renderOrder = 20;
  for (let i = 0; i < SN; i++) { shards.setMatrixAt(i, ZERO); shards.setColorAt(i, cc.set(0xffffff)); } scene.add(shards);
}
const GL = [0xcdf3ff, 0x9fd8ee, 0xffffff, 0x6fb9dd, 0x35708f];
export function glass(x, y, n, pow = 1, colors = GL) {
  for (let k = 0; k < n; k++) {
    const i = si = (si + 1) % SN, a = rnd(6.28), v = rnd(60, 460) * pow;
    sh[i] = { x: x + Math.cos(a) * 12, y: y + Math.sin(a) * 12, z: 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 180 * pow, vz: rnd(40, 620) * pow, rx: rnd(6), ry: rnd(6), rz: rnd(6), wx: rnd(-14, 14), wy: rnd(-14, 14), s: rnd(8, 34), t: 0 };
    shards.setColorAt(i, cc.set(pick(colors)));
  }
  shards.instanceColor.needsUpdate = true;
}
function stepShards(dt) {
  let any = false;
  for (let i = 0; i < SN; i++) {
    const s = sh[i]; if (!s) continue; any = true; s.t += dt; s.vy += 1500 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.rx += s.wx * dt; s.ry += s.wy * dt;
    if (s.y > S.vh + 300 || s.t > 3 || s.z > 900) { sh[i] = null; shards.setMatrixAt(i, ZERO); continue; }
    dm.position.set(s.x, -s.y, s.z); dm.rotation.set(s.rx, s.ry, s.rz); dm.scale.setScalar(s.s); dm.updateMatrix(); shards.setMatrixAt(i, dm.matrix);
  }
  if (any) shards.instanceMatrix.needsUpdate = true;
}
// ---------- 효과 묶음 ----------
export const fx = {
  sparks(x, y, n = 10, c = 0xffd27a, v = 420, dx = 0, dy = 0) { for (let i = 0; i < n; i++) { const a = rnd(6.28), s = rnd(.2, 1) * v; part(K.streak, x, y, { vx: Math.cos(a) * s + dx, vy: Math.sin(a) * s + dy, vz: rnd(200), life: rnd(.15, .5), s0: rnd(18, 40), s1: 6, c, g: 900, drag: 1 }); } },
  chips(x, y, n, cs, v = 300) { for (let i = 0; i < n; i++) { const a = rnd(6.28), s = rnd(.3, 1) * v; part(K.chip, x, y, { vx: Math.cos(a) * s, vy: Math.sin(a) * s - v * .5, vz: rnd(100), life: rnd(.6, 1.6), s: rnd(5, 15), c: pick(cs), g: 1300, vr: rnd(-12, 12), bounce: 1 }); } },
  smoke(x, y, n, c = 0x3a3440, s = 50, up = 50) { for (let i = 0; i < n; i++) part(K.smoke, x + rnd(-s / 3, s / 3), y + rnd(-s / 3, s / 3), { vx: rnd(-30, 30), vy: -rnd(.4, 1.3) * up, life: rnd(.7, 1.9), s0: s * .5, s1: s * rnd(1.4, 2.4), c, a: .5, vr: rnd(-1, 1), drag: .6 }); },
  ring(x, y, s, c = 0xffffff, life = .4) { part(K.ring, x, y, { life, s0: s * .15, s1: s, c, a: .9 }); },
  flash(x, y, s, c = 0xfff2c4, life = .16) { part(K.glow, x, y, { life, s0: s, s1: s * .7, c, z: 30 }); },
  boom(x, y, r) {
    fx.flash(x, y, r * 4.2, 0xffe9ae, .22); fx.ring(x, y, r * 4.4, 0xffb060, .28);
    for (let i = 0; i < 34; i++) { const a = rnd(6.28), v = rnd(.3, 1) * r * 5; part(K.flame, x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rnd(300), life: rnd(.25, .7), s0: r * .5, s1: r * rnd(.9, 1.7), c: pick([0xffd24a, 0xff8a1e, 0xfff0b8]), c2: 0xa01f08, drag: 4.5, a: .8 }); }
    for (let i = 0; i < 16; i++) { const a = rnd(6.28), v = rnd(r * 2.2); part(K.smoke, x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: rnd(1, 2.3), s0: r * .5, s1: r * 1.9, c: pick([0x2a2430, 0x46394a, 0x5b4a48]), a: .6, drag: 2, vr: rnd(-1, 1) }); }
    fx.sparks(x, y, 26, 0xffc04a, r * 9); glass(x, y, 30, 1.5); S.shake = Math.max(S.shake, r * .16);
  },
  arc(x0, y0, x1, y1, c = 0xa8e8ff) { let x = x0, y = y0; const n = 9; for (let i = 1; i <= n; i++) { const k = i / n, nx = x0 + (x1 - x0) * k + (i < n ? rnd(-22, 22) : 0), ny = y0 + (y1 - y0) * k + (i < n ? rnd(-22, 22) : 0), l = Math.hypot(nx - x, ny - y); part(K.streak, (x + nx) / 2, (y + ny) / 2, { vx: (nx - x) * .01, vy: (ny - y) * .01, life: .1, s: l * 1.5, c, a: 1 }); x = nx; y = ny; } fx.flash(x1, y1, 60, c, .1); },
};
// ---------- 만화 의성어 ----------
const wl = $('#words'); let lastWord = 0;
export function word(x, y, list, c = '#ffd84a', size = 0, force) {
  const n = performance.now(); if (!force && n - lastWord < 150) return; lastWord = n;
  const e = document.createElement('div'); e.className = 'word'; e.textContent = Array.isArray(list) ? pick(list) : list; e.style.cssText = `left:${clamp(x + S.ox + rnd(-50, 50), 90, S.vw - 90)}px;top:${clamp(y + S.oy - 60, 60, S.vh - 30)}px;color:${c};--r:${rnd(-16, 16)}deg;${size ? `font-size:${size}px` : ''}`;
  wl.append(e); setTimeout(() => e.remove(), 640); while (wl.childElementCount > 7) wl.firstChild.remove();
}
// ---------- 수명 ----------
export function initStage() {
  renderer = new T.WebGLRenderer({ canvas: $('#fx'), alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0, 0); scene = new T.Scene(); camera = new T.PerspectiveCamera(); addLights(scene); initPoints(); initShards();
}
export function resizeStage() {
  const r = $('#screen').getBoundingClientRect(); Object.assign(S, { W: r.width, H: r.height, ox: r.left, oy: r.top, vw: innerWidth, vh: innerHeight });
  const pr = Math.min(devicePixelRatio || 1, 1.5) * (S.low ? .66 : 1); renderer.setPixelRatio(pr); renderer.setSize(S.vw, S.vh, false);
  points.material.uniforms.d.value = fitCamera(camera, S.vw, S.vh, S.vw / 2 - S.ox, S.vh / 2 - S.oy); points.material.uniforms.px.value = pr;
}
export function stepStage(dt) { stepParts(dt); stepShards(dt); }
export function renderStage() { renderer.render(scene, camera); }
// 모델을 아이콘 그림으로 굽는다.
export function bake(obj, view, size = 160) {
  const sc = new T.Scene(); addLights(sc); const p = new T.Group(); p.add(obj); p.rotation.set(...view); sc.add(p); p.updateMatrixWorld(true);
  const b = new T.Box3().setFromObject(p), c = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3()), r = Math.max(s.x, s.y) / 2 * 1.06;
  const cam = new T.OrthographicCamera(-r, r, r, -r, 1, 2000); cam.position.set(c.x, c.y, c.z + 900); renderer.setPixelRatio(1); renderer.setSize(size, size, false); renderer.render(sc, cam);
  const k = document.createElement('canvas'); k.width = k.height = size; k.getContext('2d').drawImage(renderer.domElement, 0, 0); return k.toDataURL();
}
