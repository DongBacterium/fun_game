// 산, 하늘, 나무, 리프트, 베이스 광장
import { T, V } from './draw.js';
import { ground, cx, half, H, HALF } from './terrain.js';
import { FINISH, SECTIONS, BOARDS } from './data.js';
import { TARGET_S, TARGET_X } from './sim.js';

const C = h => new T.Color(h);
// 내려갈수록 해가 진다 [s, 하늘위, 지평선, 해, 해세기, 반구위, 반구아래, 반구세기, 눈색]
const SKY = [
  [0, 0x2f83d6, 0xcfe9f7, 0xfff3da, 2.5, 0xcfe4ff, 0xe3edff, 2.1, 0xffffff],
  [760, 0x3d86cf, 0xffe3b8, 0xffd9a0, 2.5, 0xd6e2ff, 0xf3e6e6, 1.9, 0xfffaf2],
  [1200, 0x46529e, 0xff9d7a, 0xff9a63, 2.3, 0xb3b0ee, 0xe8c4d6, 1.9, 0xffeef0],
  [1560, 0x131d4d, 0x4a4f94, 0xdfe3ff, 1.5, 0xaab6ee, 0xb9b6d8, 1.75, 0xeef1ff],
].map(a => [a[0], C(a[1]), C(a[2]), C(a[3]), a[4], C(a[5]), C(a[6]), a[7], C(a[8])]);

const WHITE = C(0xffffff);
const hash = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
export const W = (s, x, y = 0, out = V()) => out.set(x + cx(s), ground(s, x) + y, -s);
export const groundAt = (wx, wz) => ground(-wz, wx - cx(-wz));

const drawn = [];
export const redrawSigns = () => drawn.forEach(f => f());   // 글꼴이 늦게 도착하면 다시 그린다
export function textTex(lines, o = {}) {
  const c = document.createElement('canvas'); c.width = o.w || 512; c.height = o.h || 128; const g = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  const draw = () => {
    g.fillStyle = o.bg || '#fff'; g.fillRect(0, 0, c.width, c.height); g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const [text, size, color, y] of lines) { g.fillStyle = color; let z = size; do { g.font = size >= 80 ? `${z}px "Gasoek One", sans-serif` : `800 ${z}px "Gothic A1", sans-serif`; z -= 2; } while (g.measureText(text).width > c.width * .92); g.fillText(text, c.width / 2, y * c.height); }
    t.needsUpdate = true;
  };
  draw(); drawn.push(draw); return t;
}
export const sign = (lines, w, h, o) => new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: textTex(lines, o), side: T.DoubleSide, fog: o?.fog !== false }));

export class World {
  constructor(scene) {
    this.scene = scene; this.night = 0;
    scene.fog = new T.Fog(0xffffff, 50, 210);
    this.hemi = new T.HemisphereLight(0xffffff, 0xffffff, 1); this.sun = new T.DirectionalLight(0xffffff, 2);
    const sh = this.sun.shadow; this.sun.castShadow = true; sh.mapSize.set(1536, 1536); Object.assign(sh.camera, { left: -26, right: 26, top: 40, bottom: -26, near: 1, far: 140 }); sh.radius = 3; sh.bias = -.0006; sh.normalBias = .05;
    scene.add(this.hemi, this.sun, this.sun.target);
    // 하늘
    this.skyM = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: C(0) }, b: { value: C(0) }, sd: { value: V(.35, .25, -1).normalize() }, sc: { value: C(0) }, n: { value: 0 } },
      vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 v;uniform vec3 a,b,sd,sc;uniform float n;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
      void main(){vec3 d=normalize(v);float k=smoothstep(-.12,.5,d.y);vec3 c=mix(b,a,k);float q=max(0.,dot(d,sd));
      c+=sc*(pow(q,350.)*1.2+pow(q,9.)*.22)*(1.-n*.5);
      vec2 g=floor(d.xz/max(.05,d.y)*60.);c+=step(.992,h(g))*n*smoothstep(.1,.4,d.y)*.9;
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }` });
    this.sky = new T.Mesh(new T.SphereGeometry(400, 24, 16), this.skyM); this.sky.frustumCulled = false; this.sky.renderOrder = -10; scene.add(this.sky);
    // 먼 산
    this.ranges = [[330, 62, .35], [270, 38, .6]].map(([r, h, mixk], n) => {
      const pos = [], cl = [], M = 90; for (let i = 0; i <= M; i++) {
        const a = Math.PI + (i / M) * Math.PI, y = h * (.45 + .3 * Math.sin(i * .5 + n * 2) * Math.sin(i * .23 + n) + .35 * hash(i + n * 50));
        pos.push(Math.cos(a) * r, y, Math.sin(a) * r, Math.cos(a) * r, -170, Math.sin(a) * r); cl.push(1, 1, 1, .3, .3, .3);
      }
      const ix = []; for (let i = 0; i < M; i++) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix);
      const mesh = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { top: { value: C(0) }, low: { value: C(0) } }, vertexShader: 'varying float y;void main(){y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying float y;uniform vec3 top,low;void main(){gl_FragColor=vec4(mix(low,top,smoothstep(${(-h * .5).toFixed(2)},${(h * .75).toFixed(2)},y)),1.);\n#include <colorspace_fragment>\n}` })); mesh.frustumCulled = false; mesh.k = mixk; mesh.renderOrder = -5 + n; scene.add(mesh); return mesh;
    });
    // 땅
    this.nx = 64; this.nz = 120; this.dz = 2; const g = this.geo = new T.PlaneGeometry(1, 1, this.nx, this.nz);
    { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } } this.uvs = g.attributes.uv; g.setAttribute('color', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3));
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 32; i++) { x.fillStyle = i % 2 ? 'rgba(120,150,200,.13)' : 'rgba(255,255,255,0)'; x.fillRect(i * 8, 0, 4, 256); }
    for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(110,140,195,${Math.random() * .12})`; x.fillRect(Math.random() * 256, Math.random() * 256, 2, 3 + Math.random() * 6); }
    const tx = new T.CanvasTexture(c); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
    this.snow = new T.Mesh(g, new T.MeshStandardMaterial({ map: tx, vertexColors: true, roughness: .85 })); this.snow.frustumCulled = false; this.snow.receiveShadow = true; scene.add(this.snow);
    this.last = 1e9;
    // 나무: 원뿔 세 겹
    const parts = []; [[1.9, 2.6, 1.6], [1.5, 2.3, 3.0], [1.0, 2.0, 4.3]].forEach(([r, h, y]) => { const k = new T.ConeGeometry(r, h, 8).toNonIndexed(); k.translate(0, y, 0); parts.push(k); const w = new T.ConeGeometry(r * .66, h * .62, 8).toNonIndexed(); w.translate(0, y + h * .215, 0); w.white = true; parts.push(w); });
    const tr = new T.CylinderGeometry(.22, .28, 1.2, 6).toNonIndexed(); tr.translate(0, .3, 0);
    const P = [], N = [], K = []; const green = C(0x2c6b57), white = C(0xf4f9ff), brown = C(0x6a4a3a);
    for (const k of parts) { const p = k.attributes.position, n = k.attributes.normal; k.computeBoundingBox(); const bb = k.boundingBox; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); const c = k.white ? white : green; K.push(c.r, c.g, c.b); } }
    { const p = tr.attributes.position, n = tr.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); K.push(brown.r, brown.g, brown.b); } }
    const tg = new T.BufferGeometry(); tg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); tg.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); tg.setAttribute('color', new T.Float32BufferAttribute(K, 3));
    this.trees = new T.InstancedMesh(tg, new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, flatShading: true }), 320); this.trees.castShadow = true; this.trees.frustumCulled = false; scene.add(this.trees);
    // 안전그물
    const nc = document.createElement('canvas'); nc.width = nc.height = 64; const nx = nc.getContext('2d'); nx.strokeStyle = '#ff5b2e'; nx.lineWidth = 7; nx.strokeRect(0, 0, 64, 64); nx.beginPath(); nx.moveTo(0, 0); nx.lineTo(64, 64); nx.moveTo(64, 0); nx.lineTo(0, 64); nx.lineWidth = 3; nx.stroke();
    const nt = new T.CanvasTexture(nc); nt.wrapS = nt.wrapT = T.RepeatWrapping; nt.colorSpace = T.SRGBColorSpace;
    this.nets = [-1, 1].map(sd => { const M = this.nz, g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array((M + 1) * 6), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array((M + 1) * 4), 2)); const ix = []; for (let i = 0; i < M; i++) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } g.setIndex(ix); const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: nt, transparent: true, alphaTest: .3, side: T.DoubleSide })); m.frustumCulled = false; m.sd = sd; scene.add(m); return m; });
    // 눈발
    const sp = new Float32Array(900); for (let i = 0; i < 900; i++) sp[i] = (Math.random() - .5) * 40; const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3));
    this.flakes = new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: .13, transparent: true, opacity: .8 })); this.flakes.frustumCulled = false; scene.add(this.flakes);
    // 조명탑 빛
    const gc = document.createElement('canvas'); gc.width = gc.height = 64; const gx = gc.getContext('2d'), gr = gx.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,246,214,1)'); gr.addColorStop(.25, 'rgba(255,232,170,.5)'); gr.addColorStop(1, 'rgba(255,220,140,0)'); gx.fillStyle = gr; gx.fillRect(0, 0, 64, 64);
    const glowT = new T.CanvasTexture(gc);
    this.glows = Array.from({ length: 10 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: glowT, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); s.scale.setScalar(7); scene.add(s); return s; });
    // 코스 표지판
    this.signs = SECTIONS.slice(1).map(c => { const m = sign([[c.name, 92, '#fff', .52]], 9, 2.2, { bg: '#1f4fd1', w: 768, h: 190 }); W(c.from, 0, 6.3, m.position); scene.add(m); m.s = c.from; return m; });
    { const m = sign([['여기서 멈추세요', 92, '#fff', .52]], 16, 3, { bg: '#e2362c', w: 1024, h: 192 }); W(FINISH + 6, 0, 8, m.position); scene.add(m); m.s = FINISH + 6; this.signs.push(m); }
    // 길가 농담 표지판
    BOARDS.forEach(([a, b, bg], i) => { const z = 75 + i * 94; if (z > FINISH - 40) return; const sd = i % 2 ? 1 : -1, g = new T.Group(), m = sign([[a, 104, '#fff', .36], [b, 66, '#fff', .74]], 7.2, 2.7, { bg, w: 768, h: 288 }); m.position.y = 4; g.add(m); for (const x of [-2.8, 2.8]) { const q = new T.Mesh(new T.BoxGeometry(.14, 4.4, .14), new T.MeshStandardMaterial({ color: 0x8a5a34 })); q.position.set(x, 1.5, -.1); g.add(q); } W(z, sd * (half(z) + 4.4), 0, g.position); g.rotation.y = -sd * .22; g.s = z; scene.add(g); this.signs.push(g); });
    this.buildBase();
  }
  buildBase() {
    const g = this.base = new T.Group(); this.scene.add(g);
    const label = { spa: ['노천탕', '#1c8f8a'], lift: ['리프트 줄', '#e0861a'], friend: ['10년지기', '#d6336c'], store: ['매점', '#c92a2a'], car: ['주차장', '#4b4f63'] };
    this.labels = Object.entries(label).map(([id, [t, bg]], i) => { const m = sign([[t, 120, '#fff', .52]], 7, 2.1, { bg, w: 512, h: 154, fog: false }); W(TARGET_S + 2, TARGET_X[i], 5.6, m.position); g.add(m); return m; });
    // 리조트 건물
    const far = TARGET_S + 120; const wall = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ color: 0x3a3357 })); 
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#4a3f6b'; x.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 20; i++) for (let j = 0; j < 9; j++) { x.fillStyle = hash(i * 9 + j) > .35 ? '#ffd98a' : '#2d2747'; x.fillRect(12 + i * 25, 14 + j * 27, 14, 16); }
    const wt = new T.CanvasTexture(c); wt.colorSpace = T.SRGBColorSpace; const wm = new T.MeshBasicMaterial({ map: wt, fog: false });
    for (const [dx, w, h] of [[-46, 50, 26], [46, 54, 32]]) { const b = new T.Mesh(new T.BoxGeometry(w, h, 12), wm); W(far, 0, h / 2 - 6, b.position); b.position.x += dx; g.add(b); const r = new T.Mesh(new T.BoxGeometry(w + 3, 1.6, 15), new T.MeshStandardMaterial({ color: 0xf2f6ff })); r.position.copy(b.position); r.position.y += h / 2; g.add(r); }
    // 고속도로
    const road = new T.BufferGeometry(), rp = [], ru = [], ix = []; for (let i = 0; i <= 200; i++) { const s = TARGET_S + 20 + i * 4; for (const sd of [-5, 5]) { const v = W(s, 0, 0); rp.push(v.x + sd, v.y + .32, v.z); ru.push(sd > 0 ? 1 : 0, i); } if (i < 200) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    road.setAttribute('position', new T.Float32BufferAttribute(rp, 3)); road.setAttribute('uv', new T.Float32BufferAttribute(ru, 2)); road.setIndex(ix); road.computeVertexNormals();
    const rc = document.createElement('canvas'); rc.width = 128; rc.height = 64; const r = rc.getContext('2d'); r.fillStyle = '#3c3f4c'; r.fillRect(0, 0, 128, 64); r.fillStyle = '#fff'; r.fillRect(4, 0, 4, 64); r.fillRect(120, 0, 4, 64); r.fillStyle = '#ffd23c'; r.fillRect(61, 0, 6, 34);
    const rt = new T.CanvasTexture(rc); rt.wrapT = T.RepeatWrapping; rt.colorSpace = T.SRGBColorSpace; const rm = new T.Mesh(road, new T.MeshBasicMaterial({ map: rt, side: T.DoubleSide })); rm.frustumCulled = false; g.add(rm);
    const hs = sign([['서울 168km', 90, '#fff', .34], ['다음 휴게소 42km', 52, '#fff', .74]], 9, 4, { bg: '#0b7a3b', w: 640, h: 284 }); W(TARGET_S + 74, 0, 6.5, hs.position); g.add(hs);
  }
  env(s) { let i = 0; while (i < SKY.length - 2 && s > SKY[i + 1][0]) i++; const A = SKY[i], B = SKY[i + 1], k = Math.min(1, Math.max(0, (s - A[0]) / (B[0] - A[0]))); return { A, B, k }; }
  update(s, px, cam, t) {
    const { A, B, k } = this.env(s), u = this.skyM.uniforms, mix = (o, i) => o.copy(A[i]).lerp(B[i], k), num = i => A[i] + (B[i] - A[i]) * k;
    mix(u.a.value, 1); mix(u.b.value, 2); mix(u.sc.value, 3); this.night = u.n.value = Math.min(1, Math.max(0, (s - 1250) / 300));
    mix(this.sun.color, 3); this.sun.intensity = num(4); mix(this.hemi.color, 5); mix(this.hemi.groundColor, 6); this.hemi.intensity = num(7); mix(this.snow.material.color, 8); this.scene.fog.color.copy(u.b.value);
    this.flakes.material.size = this.storm ? .2 : .13; this.ranges.forEach(m => { m.visible = !this.storm; m.material.uniforms.low.value.copy(u.b.value); m.material.uniforms.top.value.copy(u.a.value).lerp(u.b.value, m.k).lerp(WHITE, .35 * (1 - this.night)); m.position.copy(cam); });
    this.sky.position.copy(cam);
    const P = W(s + 12, 0); this.sun.target.position.copy(P); this.sun.position.copy(P).add(V(24, 46, 14));
    const f = this.flakes.geometry.attributes.position, a = f.array; for (let i = 0; i < a.length; i += 3) { a[i + 1] -= this.storm ? .16 : .05; if (this.storm) a[i] += .12; a[i] += .02 * Math.sin(t + i); for (let j = 0; j < 3; j++) { const c0 = j === 0 ? cam.x : j === 1 ? cam.y : cam.z - 14; if (a[i + j] < c0 - 20) a[i + j] += 40 * Math.ceil((c0 - 20 - a[i + j]) / 40); if (a[i + j] > c0 + 20) a[i + j] -= 40 * Math.ceil((a[i + j] - c0 - 20) / 40); } } f.needsUpdate = true;
    this.labels.forEach((m, i) => { m.visible = s > FINISH - 160 && !this.hideLabels; m.position.y = W(TARGET_S + 2, TARGET_X[i]).y + 5.6 + Math.sin(t * 3 + i) * .15; });
    this.signs.forEach(m => m.visible = Math.abs(m.s - s) < 200);
    const snap = Math.floor(s / this.dz) * this.dz; if (snap !== this.last) { this.last = snap; this.rebuild(snap); }
  }
  rebuild(s0) {
    const g = this.geo, p = g.attributes.position, uv = this.uvs, cl = g.attributes.color, { nx, nz, dz } = this; let i = 0;
    for (let j = 0; j <= nz; j++) {
      const s = s0 - 26 + j * dz, c = cx(s), hw = half(s);
      for (let k = 0; k <= nx; k++, i++) {
        const t = k / nx * 2 - 1, x = Math.sign(t) * (Math.abs(t) * 20 + Math.abs(t) ** 4 * 55) * (hw > 15 ? 1.25 : 1), y = ground(s, x);
        p.setXYZ(i, x + c, y, -s); uv.setXY(i, x / 5, s / 5); const o = Math.abs(x) > hw + .6 ? 1 : 0; cl.setXYZ(i, 1 - o * .1, 1 - o * .06, 1);
      }
    }
    p.needsUpdate = uv.needsUpdate = cl.needsUpdate = true; g.computeVertexNormals();
    const m = new T.Matrix4(), q = new T.Quaternion(), sc = V(), v = V(); let c = 0; const first = Math.floor((s0 - 24) / 1.45);
    for (let j = first; c < 320 && j < first + 160; j++) for (const sd of [-1, 1]) {
      const s = j * 1.45, r = hash(j * 2.3 + sd * 17); if (s > FINISH + 30 || c >= 320) continue; const bi = Math.round((s + 8 - 75) / 94), bz = 75 + bi * 94; if (r < .62 && bi >= 0 && bi < BOARDS.length && (bi % 2 ? 1 : -1) === sd && s > bz - 20 && s < bz + 3) continue;
      const x = sd * (half(s) + 3.5 + r * r * 34); W(s, x, -.3, v); const z = .8 + hash(j + sd * 7) * .9; q.setFromAxisAngle(V(0, 1, 0), r * 6); m.compose(v, q, sc.set(z, z * (1 + r * .3), z)); this.trees.setMatrixAt(c++, m);
    }
    this.trees.count = c; this.trees.instanceMatrix.needsUpdate = true;
    for (const net of this.nets) { const P = net.geometry.attributes.position, U = net.geometry.attributes.uv; for (let j = 0; j <= nz; j++) { const s = Math.min(s0 - 26 + j * dz, FINISH + 60), x = net.sd * (half(s) + .35); W(s, x, .05, v); P.setXYZ(j * 2, v.x, v.y, v.z); P.setXYZ(j * 2 + 1, v.x, v.y + 1.15, v.z); U.setXY(j * 2, s / 1.1, 0); U.setXY(j * 2 + 1, s / 1.1, 1); } P.needsUpdate = U.needsUpdate = true; }
  }
}
