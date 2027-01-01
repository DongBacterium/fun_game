// 장소. 색과 지형 종류만 바꾸면 새 지점이 된다. g 는 중력 배수.
import * as T from '../vendor/three.js';
import { toon } from './character.js';

export const PLACES = {
  valley: { name: '강촌 계곡점', sky: ['#2f9fd6', '#bfeaf2'], fog: '#bfeaf2', sun: '#fff3d6', amb: '#a8d4e0', ground: '#4f9e4a', water: '#2fb4c8', wall: 'rock', wallC: ['#b98d62', '#a3774f', '#c9a176'], tree: '#2f7d46', deck: '#b9793f' },
  city: { name: '도심 크레인점', sky: ['#f29a5b', '#ffe2b0'], fog: '#ffd9a8', sun: '#ffe0b0', amb: '#d8a6a0', ground: '#5c5f70', wall: 'city', wallC: ['#c65d4b', '#3f6c8f', '#e0b04a', '#7a5a86'], deck: '#e0a92a' },
  sea: { name: '절벽 바다점', sky: ['#1277c4', '#a6e6f5'], fog: '#a6e6f5', sun: '#ffffff', amb: '#9ac8ea', ground: '#1587b8', water: '#1587b8', wall: 'rock', wallC: ['#e9dcc0', '#d6c39d', '#f2e9d5'], tree: '#4ba36a', deck: '#f0e4cf', birds: 1 },
  park: { name: '야간 놀이공원점', sky: ['#1d1548', '#7b3f9c'], fog: '#5a3488', sun: '#ffd0f0', amb: '#7c62c8', ground: '#2d2266', wall: 'park', wallC: ['#ff5f8f', '#ffc93c', '#38d6c8', '#7f6bff'], deck: '#ff5f8f', stars: 1 },
  haunted: { name: '안개 다리점', sky: ['#27404a', '#9fb9b4'], fog: '#8fa9a6', fogNear: 9, fogFar: 42, sun: '#d8f0e6', amb: '#6d8d90', ground: '#3b4d49', wall: 'rock', wallC: ['#5e6c6a', '#4d5a59', '#70807c'], tree: '#33433e', dead: 1, deck: '#6d5a48' },
  volcano: { name: '활화산점', sky: ['#3a0f1e', '#f0602d'], fog: '#b9402a', sun: '#ffc890', amb: '#d0705a', ground: '#ff7a1f', water: '#ffb02e', glow: 1, wall: 'rock', wallC: ['#7a4650', '#64363f', '#8e5257'], tree: '#2b181d', dead: 1, deck: '#8c4a33' },
  moon: { name: '달 지점', sky: ['#05060f', '#1b2340'], fog: '#1b2340', sun: '#ffffff', amb: '#6b7596', ground: '#b9bcc8', wall: 'rock', wallC: ['#a4a8b6', '#8d91a1', '#c2c5d0'], deck: '#dfe3ee', stars: 1, earth: 1, g: .42 },
};
export const GROUND = -34;

const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export function skyTexture(a, b) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 256);
  l.addColorStop(0, a); l.addColorStop(.75, b); l.addColorStop(1, b); g.fillStyle = l; g.fillRect(0, 0, 4, 256);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
function signTexture(lines, bg, fg) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 512, 256); g.strokeStyle = fg; g.lineWidth = 12; g.strokeRect(14, 14, 484, 228); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((s, i) => { g.font = `${lines.length > 1 ? (i ? 54 : 92) : 120}px "Black Han Sans"`; g.fillText(s, 256, lines.length > 1 ? 98 + i * 90 : 132, 450); });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

export function buildPlace(id) {
  const P = PLACES[id], g = new T.Group(), r = rnd(id.length * 7919 + 13), inst = (geo, mat, list) => {
    const m = new T.InstancedMesh(geo, mat, list.length), o = new T.Object3D(), c = new T.Color();
    list.forEach((e, i) => { o.position.set(...e.p); o.rotation.set(...(e.r || [0, 0, 0])); o.scale.set(...(e.s || [1, 1, 1])); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (e.c) m.setColorAt(i, c.set(e.c)); });
    m.frustumCulled = false; g.add(m); return m;
  };
  // 바닥과 물
  const ground = new T.Mesh(new T.PlaneGeometry(400, 400), P.glow ? new T.MeshBasicMaterial({ color: P.ground }) : toon(P.ground)); ground.rotation.x = -Math.PI / 2; ground.position.y = GROUND; g.add(ground);
  if (P.water) { const w = new T.Mesh(new T.PlaneGeometry(400, id === 'sea' ? 400 : 16), new T.MeshBasicMaterial({ color: P.water })); w.rotation.x = -Math.PI / 2; w.position.set(0, GROUND + .05, 0); g.add(w);
    const foam = []; for (let i = 0; i < 40; i++) foam.push({ p: [(r() - .5) * 70, GROUND + .1, (r() - .5) * 15], s: [1 + r() * 4, 1, .12 + r() * .15] });
    inst(new T.BoxGeometry(1, .02, 1), new T.MeshBasicMaterial({ color: P.glow ? '#fff0a0' : '#ffffff', transparent: true, opacity: .6 }), foam); }
  // 뒤쪽 벽 (떨어질 때 속도감을 만든다)
  if (P.wall === 'rock') {
    const rocks = [], trees = [], trunks = [];
    for (let y = GROUND; y < -3; y += 3.2) for (let x = -34; x < 34; x += 5) { if (id === 'sea' && ![-29, -14, -9, 6, 21].includes(x)) continue; const k = (y - GROUND) / -GROUND; rocks.push({ p: [x + r() * 2, y + r(), -17 - k * 5 - r() * 3], s: [6 + r() * 2, 3.6 + r(), 6], r: [r() * .2, r() * .5, r() * .15], c: P.wallC[(r() * P.wallC.length) | 0] }); if (r() < .42) trees.push({ x: x + r() * 3, y: y + 2.2, z: -13.6 - k * 4 }); }
    inst(new T.BoxGeometry(1, 1, 1), toon('#fff'), rocks);
    if (id !== 'sea') for (let i = 0; i < 60; i++) trees.push({ x: (r() - .5) * 90, y: -2 + r(), z: -22 - r() * 22, big: 1 });
    if (id !== 'moon') {
      const cones = []; for (const t of trees) { const s = (t.big ? 1.5 : .8) + r() * .6; trunks.push({ p: [t.x, t.y + s * .5, t.z], s: [.15 * s, 1.4 * s, .15 * s] }); if (P.dead) { for (let i = 0; i < 2; i++) trunks.push({ p: [t.x + (i - .5) * .5 * s, t.y + s * (1 + i * .2), t.z], s: [.08 * s, 1 * s, .08 * s], r: [0, 0, i ? -.8 : .8] }); } else for (let i = 0; i < 2; i++) cones.push({ p: [t.x, t.y + s * (1.2 + i * .8), t.z], s: [s * (1 - i * .25), s * 1.3, s * (1 - i * .25)] }); }
      if (cones.length) inst(new T.ConeGeometry(.8, 1, 7), toon(P.tree), cones); inst(new T.CylinderGeometry(1, 1, 1, 6), toon('#5d4030'), trunks);
    } else { const cr = []; for (let i = 0; i < 40; i++) cr.push({ p: [(r() - .5) * 80, GROUND + .1, -14 + r() * 24], s: [1 + r() * 2, 1, 1 + r() * 2], r: [-Math.PI / 2, 0, 0] }); inst(new T.RingGeometry(.6, 1, 18), toon('#8f93a4'), cr); }
    const top = new T.Mesh(new T.BoxGeometry(160, 2, 40), toon(id === 'moon' ? '#c8cbd6' : P.glow ? '#3a2229' : P.tree)); top.position.set(0, -3, -40); if (id !== 'sea') g.add(top);
    if (P.glow) { const falls = []; for (let i = 0; i < 9; i++) falls.push({ p: [-26 + i * 6.3 + r() * 2, GROUND + 15, -12.6 - r()], s: [.5 + r() * 1.1, 30, .3], r: [-.16, 0, 0], c: i % 2 ? '#ffb02e' : '#ff7a1f' }); inst(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial(), falls); }
  }
  if (P.wall === 'city' || P.wall === 'park') {
    const b = [], w = []; const park = P.wall === 'park';
    for (let i = 0; i < 46; i++) { const h = 16 + r() * (park ? 14 : 34), z = -14 - r() * 26, x = -36 + i * 1.6, ww = 4 + r() * 3; b.push({ p: [x, GROUND + h / 2, z], s: [ww, h, 5], c: park ? '#3b2a80' : P.wallC[i % 4] }); for (let y = 2; y < h - 1; y += 2.2) for (let k = -1; k <= 1; k++) if (r() < .7) w.push({ p: [x + k * ww * .28, GROUND + y, z + 2.53], s: [.75, 1, .05], c: park ? P.wallC[(r() * 4) | 0] : (r() < .6 ? '#fff1c2' : '#39435c') }); }
    inst(new T.BoxGeometry(1, 1, 1), toon('#fff'), b); inst(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial(), w);
    if (park) { const wheel = new T.Group(); wheel.position.set(-7, -6, -20); wheel.add(new T.Mesh(new T.TorusGeometry(8, .25, 8, 48), new T.MeshBasicMaterial({ color: '#ffc93c' }))); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, c = new T.Mesh(new T.SphereGeometry(.9, 12, 10), new T.MeshBasicMaterial({ color: P.wallC[i % 4] })); c.position.set(Math.cos(a) * 8, Math.sin(a) * 8, 0); const s = new T.Mesh(new T.BoxGeometry(8, .12, .12), new T.MeshBasicMaterial({ color: '#fff' })); s.position.set(Math.cos(a) * 4, Math.sin(a) * 4, 0); s.rotation.z = a; wheel.add(c, s); } g.add(wheel); g.userData.spin = wheel; }
  }
  // 먼 산, 구름, 별
  const hills = []; if (!P.stars && id !== 'city') for (let i = 0; i < 12; i++) hills.push({ p: [-66 + i * 12, -8, -62 - r() * 10], s: [13 + r() * 6, 18 + r() * 14, 10] });
  if (hills.length && id !== 'sea') inst(new T.ConeGeometry(1, 1, 6), new T.MeshBasicMaterial({ color: new T.Color(P.fog).lerp(new T.Color(P.sky[0]), .35), fog: false }), hills);
  if (P.stars) { const s = []; for (let i = 0; i < 130; i++) s.push({ p: [(r() - .5) * 130, -5 + r() * 60, -75], s: Array(3).fill(.1 + r() * .2) }); inst(new T.OctahedronGeometry(1), new T.MeshBasicMaterial({ color: '#fff', fog: false }), s); }
  else { const c = []; for (let i = 0; i < 9; i++) { const x = (r() - .5) * 80, y = 9 + r() * 20, z = -50 - r() * 8; for (let k = 0; k < 4; k++) c.push({ p: [x + k * 2.2 - 3, y + Math.sin(k * 1.4) * .8, z], s: [2.4, 1.3 + (k % 2) * .5, 1.5] }); } const m = new T.MeshBasicMaterial({ color: P.glow ? '#a23f31' : P.dead ? '#7f9c9a' : id === 'city' ? '#fff0d4' : '#f4fbff', fog: false }); g.userData.cloud = inst(new T.SphereGeometry(1, 12, 9), m, c); }
  if (P.earth) { const e = new T.Group(); e.position.set(-7, 12, -60); e.add(new T.Mesh(new T.SphereGeometry(6, 28, 20), new T.MeshBasicMaterial({ color: '#3f9be8', fog: false }))); for (let i = 0; i < 7; i++) { const b = new T.Mesh(new T.SphereGeometry(1.9, 12, 9), new T.MeshBasicMaterial({ color: i % 2 ? '#57c06a' : '#ffffff', fog: false })); b.position.setFromSphericalCoords(4.5, .6 + r() * 2, (r() - .5) * 2); e.add(b); } g.add(e); }
  // 점프대
  const deckM = toon(P.deck), dark = toon('#1d1712'), yel = toon('#ffc800');
  const deck = new T.Mesh(new T.BoxGeometry(9, .3, 3), deckM); deck.position.set(3.95, -.15, 0); deck.receiveShadow = true; g.add(deck);
  for (let i = 0; i < 12; i++) { const l = new T.Mesh(new T.BoxGeometry(.03, .31, 3.01), new T.MeshBasicMaterial({ color: '#0003', transparent: true, opacity: .25 })); l.position.set(.3 + i * .72, -.149, 0); g.add(l); }
  for (let i = 0; i < 8; i++) { const s = new T.Mesh(new T.BoxGeometry(.06, .32, .376), i % 2 ? dark : yel); s.position.set(-.56, -.15, -1.315 + i * .376); g.add(s); }
  for (const x of [1.7, 4, 6.3]) { const p = new T.Mesh(new T.CylinderGeometry(.05, .05, 1.1), yel); p.position.set(x, .5, -1.4); g.add(p); }
  const rail = new T.Mesh(new T.CylinderGeometry(.05, .05, 5), yel); rail.rotation.z = Math.PI / 2; rail.position.set(4.1, 1.02, -1.4); g.add(rail);
  for (const z of [-1, 1]) { const b = new T.Mesh(new T.BoxGeometry(.3, 34, .3), deckM); b.position.set(6.5, -17, z); g.add(b); }
  const sign = new T.Group(); const board = new T.Mesh(new T.BoxGeometry(1.5, .75, .06), [dark, dark, dark, dark, new T.MeshBasicMaterial({ map: signTexture(['뛰는 곳', '밀지 마시오'], '#ffc800', '#1d1712') }), dark]); board.position.y = 1.5; const pole = new T.Mesh(new T.CylinderGeometry(.045, .045, 1.4), dark); pole.position.y = .6; sign.add(pole, board); sign.position.set(1.35, 0, -1.25); sign.rotation.set(0, -.5, -.05); g.add(sign);
  // 높이 표지
  [10, 20, 30].forEach((n, i) => { const s = new T.Mesh(new T.PlaneGeometry(3.2, 1.6), new T.MeshBasicMaterial({ map: signTexture([`${n}m`], '#fff8e6', '#1d1712') })); s.position.set(i % 2 ? 1.5 : -5.5, -n + 1, -9.5); g.add(s); });
  return { group: g, P };
}
