// 모든 모양은 코드로 만든다. 외부 모델·이미지 파일 없음.
import * as T from '../vendor/three.module.min.js';
import { FH, SURF, FLOOR, BR } from './sim.js';
const std = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.55, ...o });
const mesh = (g, m) => { const o = new T.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; };
const at = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); return o; };
function bumpy(g, amp, f = 3, s = 0) { // 튀김옷처럼 울퉁불퉁하게
  const p = g.attributes.position, v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = Math.sin(v.x * f + s) * Math.cos(v.y * f * 1.3 + s * 2) + Math.sin(v.z * f * 1.7 + v.x * f * 2.1 + s) * 0.6 + Math.sin(v.y * f * 3.1 + v.z * f * 2.7) * 0.35;
    const l = v.length() || 1; v.multiplyScalar(1 + amp * n / l); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); return g;
}
const lathe = (pts, seg = 40) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg);

// 점 몇 개를 부드러운 곡선으로 이어서 돌린다
const round = pts => lathe(new T.SplineCurve(pts.map(p => new T.Vector2(p[0], p[1]))).getPoints(36).map(v => [Math.max(0, v.x), v.y]), 48);

// ---------- 음식 ----------
const BUILD = {
  mandu(g) {
    const s = new T.Shape(); s.moveTo(-1.25, 0.15); s.quadraticCurveTo(-1.3, 2, 0, 2.05); s.quadraticCurveTo(1.3, 2, 1.25, 0.15); s.quadraticCurveTo(0, -0.18, -1.25, 0.15);
    g.add(at(mesh(new T.ExtrudeGeometry(s, { depth: 0.25, bevelEnabled: true, bevelThickness: 0.38, bevelSize: 0.14, bevelSegments: 8, curveSegments: 24 }), std(0xf3d493)), 0, 0.15, -0.12));
    for (let i = 0; i < 9; i++) { const a = Math.PI * (0.1 + 0.8 * i / 8), m = mesh(new T.SphereGeometry(0.27, 14, 12), std(0xe2a94f)); m.scale.set(0.62, 1.35, 2); m.rotation.z = a - Math.PI / 2; g.add(at(m, Math.cos(a) * 1.26, 0.3 + Math.sin(a) * 1.68, 0.02)); }
    const b = mesh(new T.CapsuleGeometry(0.34, 1.66, 6, 16), std(0xb96d22)); b.rotation.z = Math.PI / 2; b.scale.z = 1.3; g.add(at(b, 0, 0.32, 0.04)); g.face = [0, 1.2, 0.5];
  },
  gimmari(g) {
    g.add(at(mesh(bumpy(new T.CylinderGeometry(0.72, 0.72, 2, 36, 24), 0.05, 6), std(0xe59a35, { roughness: 0.8 })), 0, 1.1, 0));
    for (const y of [0.06, 2.14]) { g.add(at(mesh(new T.CylinderGeometry(0.58, 0.58, 0.14, 28), std(0x16261c)), 0, y, 0)); for (let i = 0; i < 9; i++) { const m = mesh(new T.SphereGeometry(0.1, 8, 6), std(0xd8d2c0, { roughness: 0.2 })); const a = i * 2.4, r = 0.05 * i; g.add(at(m, Math.cos(a) * r, y, Math.sin(a) * r)); } }
    g.face = [0, 1.3, 0.76];
  },
  tteok(g) { g.add(at(mesh(new T.CapsuleGeometry(0.62, 0.96, 12, 32), std(0xfffaf0, { roughness: 0.3 })), 0, 1.1, 0)); g.face = [0, 1.3, 0.6]; },
  tangsu(g) {
    const m = mesh(bumpy(new T.SphereGeometry(1, 56, 40), 0.09, 4.2, 1), std(0xe8a33f, { roughness: 0.75 })); m.scale.set(0.95, 1.08, 0.75); g.add(at(m, 0, 1.1, 0));
    for (let i = 0; i < 16; i++) { const a = i * 2.39, y = 0.3 + (i / 16) * 1.6, r = Math.sin(Math.PI * (y / 2.2)) * 0.9; g.add(at(mesh(bumpy(new T.SphereGeometry(0.16, 10, 8), 0.03, 9, i), std(0xf6c060, { roughness: 0.85 })), Math.cos(a) * r, y, Math.sin(a) * r * 0.75)); }
    g.face = [0, 1.25, 0.78];
  },
  shrimp(g) {
    g.add(mesh(bumpy(round([[0, 0], [0.42, 0.08], [0.66, 0.4], [0.68, 0.9], [0.55, 1.35], [0.34, 1.65], [0, 1.72]]), 0.06, 7), std(0xf0b24a, { roughness: 0.85 })));
    for (let i = 0; i < 26; i++) { const a = i * 2.39, y = 0.15 + (i / 26) * 1.35, r = 0.66 - Math.abs(y - 0.7) * 0.22; const m = mesh(new T.ConeGeometry(0.09, 0.26, 5), std(0xffcf70, { roughness: 0.9 })); m.rotation.set(Math.sin(a) * 1.3, 0, -Math.cos(a) * 1.3); g.add(at(m, Math.cos(a) * r, y, Math.sin(a) * r)); }
    for (const s of [-1, 0, 1]) { const m = mesh(new T.ConeGeometry(0.26, 0.85, 12), std(0xff5b3c, { roughness: 0.35 })); m.rotation.z = Math.PI + s * 0.55; m.scale.z = 0.35; g.add(at(m, s * 0.3, 1.9, 0)); }
    g.face = [0, 1.0, 0.7];
  },
  fries(g) { const m = mesh(bumpy(new T.BoxGeometry(0.72, 2.2, 0.72, 8, 24, 8), 0.02, 5), std(0xffd24d, { roughness: 0.65 })); g.add(at(m, 0, 1.1, 0)); for (const y of [0.05, 2.16]) g.add(at(mesh(new T.BoxGeometry(0.74, 0.1, 0.74), std(0xd99a22)), 0, y, 0)); g.face = [0, 1.35, 0.38]; g.small = 0.8; },
  chicken(g) {
    g.add(mesh(bumpy(round([[0, 0], [0.55, 0.06], [0.92, 0.45], [0.95, 0.85], [0.7, 1.25], [0.36, 1.55], [0.24, 1.7], [0, 1.72]]), 0.06, 6, 2), std(0xc96f22, { roughness: 0.7 })));
    g.add(at(mesh(new T.CylinderGeometry(0.15, 0.17, 0.6, 16), std(0xfff3df)), 0, 1.8, 0)); for (const s of [-1, 1]) g.add(at(mesh(new T.SphereGeometry(0.19, 16, 12), std(0xfff3df)), s * 0.13, 2.08, 0)); g.face = [0, 0.95, 0.92];
  },
  cookie(g) {
    const m = mesh(bumpy(new T.CylinderGeometry(1.06, 1.06, 0.42, 48, 4), 0.025, 6), std(0xd99a52, { roughness: 0.85 })); m.rotation.x = Math.PI / 2; g.add(at(m, 0, 1.1, 0));
    for (const [x, y, r] of [[-0.65, 1.55, 0.17], [0.6, 1.7, 0.15], [0.75, 0.9, 0.18], [-0.75, 0.85, 0.14], [0.1, 0.4, 0.19], [-0.1, 1.95, 0.13], [0.45, 0.45, 0.1], [-0.45, 0.45, 0.12]]) { const c = mesh(new T.SphereGeometry(r, 12, 8), std(0x3c1c0c, { roughness: 0.3 })); c.scale.z = 0.6; g.add(at(c, x, y, 0.22)); } g.face = [0, 1.25, 0.26];
  },
  berry(g) {
    g.add(mesh(round([[0, 0], [0.3, 0.1], [0.7, 0.65], [0.93, 1.2], [0.85, 1.6], [0.5, 1.85], [0, 1.9]]), std(0xf0283c, { roughness: 0.25 })));
    for (let i = 0; i < 34; i++) { const a = i * 2.39, y = 0.25 + (i / 34) * 1.45, r = y < 1.2 ? 0.25 + (y / 1.2) * 0.68 : 0.93 - (y - 1.2) * 0.35; if (Math.sin(a) > 0.6 && y > 0.9 && y < 1.6) continue; const m = mesh(new T.SphereGeometry(0.05, 6, 6), std(0xffe08a)); m.scale.y = 1.6; g.add(at(m, Math.cos(a) * r, y, Math.sin(a) * r)); }
    for (let i = 0; i < 6; i++) { const m = mesh(new T.ConeGeometry(0.2, 0.75, 8), std(0x3fae49)); m.scale.z = 0.3; const p = new T.Group(); p.rotation.y = i * Math.PI / 3; m.rotation.x = 1.25; at(m, 0, 1.92, 0.38); p.add(m); g.add(p); }
    g.add(at(mesh(new T.CylinderGeometry(0.06, 0.08, 0.3, 8), std(0x3fae49)), 0, 2.05, 0)); g.face = [0, 1.25, 0.9];
  },
  churro(g) {
    const s = new T.Shape(); for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2, r = 0.5 + 0.12 * Math.cos(a * 8); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
    const geo = new T.ExtrudeGeometry(s, { depth: 1.9, steps: 24, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.14, bevelSegments: 3 }); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), a = z * 0.5, x = p.getX(i), y = p.getY(i); p.setXY(i, x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)); } geo.computeVertexNormals();
    const m = mesh(geo, std(0xc47a35, { roughness: 0.8 })); m.rotation.x = -Math.PI / 2; g.add(at(m, 0, 0.14, 0));
    const sg = new T.BoxGeometry(0.05, 0.05, 0.05), sm = std(0xffffff); for (let i = 0; i < 60; i++) { const a = i * 2.39, y = 0.1 + (i / 60) * 2; g.add(at(new T.Mesh(sg, sm), Math.cos(a) * 0.6, y, Math.sin(a) * 0.6)); } g.face = [0, 1.35, 0.6]; g.small = 0.85;
  },
  marsh(g) { g.add(mesh(round([[0, 0], [0.7, 0], [0.88, 0.14], [0.94, 0.5], [0.92, 1.1], [0.94, 1.7], [0.88, 2.06], [0.7, 2.2], [0, 2.2]]), std(0xffffff, { roughness: 0.9 }))); g.face = [0, 1.25, 0.9]; },
  bung(g) {
    const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(1.1, 0.1, 1.15, 1.1, 0.35, 1.65); s.lineTo(0.85, 2.15); s.quadraticCurveTo(0, 1.9, -0.85, 2.15); s.lineTo(-0.35, 1.65); s.bezierCurveTo(-1.15, 1.1, -1.1, 0.1, 0, 0);
    g.add(at(mesh(new T.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.1, bevelSegments: 6, curveSegments: 20 }), std(0xd68a34, { roughness: 0.6 })), 0, 0.06, -0.15));
    for (let r = 0; r < 3; r++) for (let i = -1; i <= 1; i++) { const m = mesh(new T.TorusGeometry(0.16, 0.035, 6, 14, Math.PI), std(0xa35f1c)); at(m, i * 0.34 + (r % 2 ? 0.17 : 0), 1.45 - r * 0.17, 0.46); g.add(m); } g.face = [0, 0.75, 0.47];
  },
};
const eyeW = std(0xffffff, { roughness: 0.25 }), eyeB = std(0x17110e, { roughness: 0.2 }), mouthM = std(0x5a1018, { roughness: 0.6 });
export function makeFood(key) {
  const root = new T.Group(), body = new T.Group(); BUILD[key](body); root.add(body);
  const [fx, fy, fz] = body.face, k = body.small || 1, face = new T.Group(); at(face, fx, fy, fz); face.scale.setScalar(k);
  const eyes = [-1, 1].map(s => { const e = new T.Group(); e.add(mesh(new T.SphereGeometry(0.21, 20, 16), eyeW)); const p = at(mesh(new T.SphereGeometry(0.105, 14, 12), eyeB), 0, 0, 0.14); e.add(p); e.pupil = p; at(e, s * 0.27, 0.1, 0.02); face.add(e); return e; });
  const mouth = mesh(new T.SphereGeometry(0.15, 18, 12), mouthM); mouth.scale.set(1, 0.5, 0.4); at(mouth, 0, -0.24, 0.06); face.add(mouth); body.add(face);
  const box = new T.Box3().setFromObject(body), w = Math.max(0.5, Math.min(box.max.x, 1.25));
  const arms = [-1, 1].map(s => { const a = new T.Group(), m = mesh(new T.CapsuleGeometry(0.07, 0.5, 4, 10), eyeB); at(m, 0, -0.3, 0); a.add(m, at(mesh(new T.SphereGeometry(0.13, 12, 10), eyeW), 0, -0.62, 0)); at(a, s * (w - 0.12), fy - 0.05, 0.1); body.add(a); return a; });
  // 소스가 묻는 선과 목표선은 셰이더로 그린다
  const U = { inv: { value: new T.Matrix4() }, c1: { value: 0 }, c2: { value: 0 }, k1: { value: new T.Color() }, k2: { value: new T.Color() }, goal: { value: -1 }, tm: { value: 0 } };
  const skin = new Set(); body.traverse(o => { if (o.isMesh && ![eyeW, eyeB].includes(o.material)) skin.add(o); });
  const mats = new Map();
  for (const o of skin) {
    if (!mats.has(o.material)) {
      const m = o.material.clone(); m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, { uInv: U.inv, uC1: U.c1, uC2: U.c2, uK1: U.k1, uK2: U.k2, uGoal: U.goal, uTm: U.tm });
        sh.vertexShader = 'uniform mat4 uInv; varying vec3 vF;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vF=(uInv*modelMatrix*vec4(transformed,1.)).xyz;');
        sh.fragmentShader = 'uniform float uC1,uC2,uGoal,uTm; uniform vec3 uK1,uK2; varying vec3 vF; float sauce=0.;\n' + sh.fragmentShader
          .replace('#include <color_fragment>', `#include <color_fragment>
            float ang=atan(vF.z,vF.x); float w=.05*sin(ang*5.)+.03*sin(ang*11.+2.);
            float s1=smoothstep(0.,.03,uC1+w-vF.y)*step(.01,uC1), s2=smoothstep(0.,.03,uC2+w-vF.y)*step(.01,uC2);
            diffuseColor.rgb=mix(diffuseColor.rgb,uK1,s1*.94); diffuseColor.rgb=mix(diffuseColor.rgb,uK2,s2*.94); sauce=max(s1,s2);
            if(uGoal>0.){ float d=abs(vF.y-uGoal); float dash=step(.0,sin(ang*14.)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),step(d,.045)*dash); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05),step(d,.045)*(1.-dash)); }`)
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.16,sauce);');
      }; mats.set(o.material, m);
    } o.material = mats.get(o.material);
  }
  const ghost = body.clone(true), gm = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, depthWrite: false, depthTest: false });
  const drop = []; ghost.traverse(o => { if (o.isMesh) { if (o.material === eyeW || o.material === eyeB || o.material === mouthM) drop.push(o); o.material = gm; o.castShadow = o.receiveShadow = false; o.renderOrder = 5; } }); drop.forEach(o => o.removeFromParent());
  const g2 = new T.Group(), rimM = new T.MeshBasicMaterial({ color: 0x1b1030, transparent: true, opacity: 0.42, depthWrite: false, depthTest: false, side: T.BackSide });
  // 밝은 상 위에서도 보이게 어두운 테두리. 스텐실 없이 살짝 부풀린 뒷면만 그린다
  const rim = ghost.clone(true); rim.traverse(o => { if (o.isMesh) { o.material = rimM; o.renderOrder = 4.5; } }); const rc = new T.Group(); rc.add(rim); rc.scale.set(1.1, 1.07, 1.1); rc.position.y = -0.08; g2.add(rc, ghost); g2.mat = gm;
  return { root, body, face, eyes, mouth, arms, U, ghost: g2, update() { root.updateMatrixWorld(true); U.inv.value.copy(body.matrixWorld).invert(); } };
}

// ---------- 꾸미기 ----------
const HAT = {
  helmet(g) { const m = mesh(new T.SphereGeometry(0.82, 32, 16, 0, 6.3, 0, 1.6), std(0xffc400, { roughness: 0.25 })); m.scale.y = 0.75; g.add(m); const b = mesh(new T.CylinderGeometry(0.98, 0.98, 0.07, 32), std(0xffc400, { roughness: 0.25 })); b.scale.z = 1.12; g.add(b); g.add(at(mesh(new T.BoxGeometry(0.16, 0.1, 1.5), std(0xffffff)), 0, 0.58, 0)); },
  egg(g) { const m = mesh(bumpy(new T.CylinderGeometry(0.95, 1.05, 0.16, 40, 2), 0.09, 3), std(0xffffff, { roughness: 0.35 })); m.rotation.x = 0.2; g.add(m, at(mesh(new T.SphereGeometry(0.4, 24, 16), std(0xffab1a, { roughness: 0.15 })), 0, 0.12, 0.1)); },
  pa(g) { for (let i = 0; i < 9; i++) { const m = mesh(new T.CylinderGeometry(0.09, 0.13, 1.3, 10), std(i % 2 ? 0x37a244 : 0x66c24e)); m.geometry.translate(0, 0.6, 0); m.rotation.set(Math.sin(i * 2.4) * 0.6, 0, Math.cos(i * 2.4) * 0.6); g.add(m); } },
  shades(g, f) { g.position.set(f[0], f[1] + 0.1, f[2] + 0.28); g.face = 1; const m = std(0x101018, { roughness: 0.08 }); for (const s of [-1, 1]) g.add(at(mesh(new T.BoxGeometry(0.5, 0.34, 0.08), m), s * 0.29, 0, 0)); g.add(at(mesh(new T.BoxGeometry(1.3, 0.08, 0.06), m), 0, 0.15, 0)); },
  chef(g) { g.add(at(mesh(new T.CylinderGeometry(0.62, 0.58, 0.55, 28), std(0xffffff)), 0, 0.2, 0)); for (let i = 0; i < 6; i++) g.add(at(mesh(new T.SphereGeometry(0.42, 18, 14), std(0xffffff)), Math.cos(i * 1.05) * 0.42, 0.7, Math.sin(i * 1.05) * 0.42)); },
  cape(g, f) { g.position.set(0, f[1] + 0.25, -0.25); const p = new T.PlaneGeometry(1.7, 1.9, 8, 8); p.translate(0, -0.95, 0); const m = mesh(p, std(0xe02040, { side: T.DoubleSide })); g.add(m); g.cape = m; },
  halo(g) { const m = mesh(new T.TorusGeometry(0.62, 0.09, 12, 36), std(0xffe15a, { emissive: 0xffc400, emissiveIntensity: 0.7 })); m.rotation.x = Math.PI / 2; g.add(at(m, 0, 0.45, 0)); },
  crown(g) { const m = std(0xffc52e, { metalness: 0.7, roughness: 0.2 }); g.add(at(mesh(new T.CylinderGeometry(0.72, 0.66, 0.36, 32, 1, true), std(0xffc52e, { metalness: 0.7, roughness: 0.2, side: T.DoubleSide })), 0, 0.12, 0)); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; g.add(at(mesh(new T.ConeGeometry(0.17, 0.5, 8), m), Math.cos(a) * 0.68, 0.5, Math.sin(a) * 0.68), at(mesh(new T.SphereGeometry(0.1, 10, 8), std(0xe02040, { roughness: 0.15 })), Math.cos(a) * 0.72, 0.12, Math.sin(a) * 0.72)); } },
};
const TOPY = { mandu: 2.1, gimmari: 2.2, tteok: 2.15, tangsu: 2.1, shrimp: 1.75, fries: 2.2, chicken: 1.7, cookie: 2.1, berry: 1.95, churro: 2.2, marsh: 2.2, bung: 1.95 };
export function wearHat(f, key, k) { if (f.hat) { f.hat.removeFromParent(); f.hat = null; } if (!k) return; const g = new T.Group(); g.position.y = TOPY[key]; HAT[k](g, f.body.face); if (['fries', 'churro'].includes(key)) g.scale.setScalar(0.8); f.body.add(g); f.hat = g; }

// ---------- 글자 ----------
export function label(text, { size = 64, bg = '#fff', fg = '#222', h = 0.9, font = 'Jua' } = {}) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), f = `${size}px ${font}, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif`; x.font = f;
  c.width = Math.ceil(x.measureText(text).width) + size; c.height = Math.ceil(size * 1.5); x.font = f; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (bg) { x.fillStyle = bg; x.beginPath(); x.roundRect ? x.roundRect(0, 0, c.width, c.height, size * 0.4) : x.rect(0, 0, c.width, c.height); x.fill(); } x.fillStyle = fg; x.fillText(text, c.width / 2, c.height * 0.54);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(h * c.width / c.height, h, 1); s.renderOrder = 8; return s;
}

// ---------- 그릇 ----------
export function makeBowl(sauce) {
  const g = new T.Group(), R = BR;
  const glass = new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, roughness: 0.08, side: T.DoubleSide, depthWrite: false });
  const cup = new T.Mesh(lathe([[0, 0], [R * 0.86, 0], [R * 0.94, 0.12], [R + 0.06, SURF + 0.45], [R + 0.16, SURF + 0.5], [R + 0.1, SURF + 0.55]], 48), glass); cup.renderOrder = 4; g.add(cup);
  const rim = mesh(new T.TorusGeometry(R + 0.12, 0.07, 10, 56), std(0xffffff, { roughness: 0.15 })); rim.rotation.x = Math.PI / 2; g.add(at(rim, 0, SURF + 0.5, 0));
  const bodyM = new T.MeshStandardMaterial({ color: sauce.color, roughness: 0.15, transparent: true, opacity: 0.62, depthWrite: false });
  const body = new T.Mesh(new T.CylinderGeometry(R * 0.985, R * 0.9, SURF - 0.14, 48, 1, true), bodyM); body.renderOrder = 3; g.add(at(body, 0, SURF / 2 + 0.05, 0));
  const base = new T.Mesh(new T.CircleGeometry(R * 0.92, 40), std(sauce.color)); base.rotation.x = -Math.PI / 2; g.add(at(base, 0, 0.13, 0));
  const top = new T.Mesh(new T.CircleGeometry(R * 0.985, 48), new T.MeshStandardMaterial({ color: sauce.color, roughness: 0.1, transparent: true, opacity: 0.85 })); top.rotation.x = -Math.PI / 2; top.renderOrder = 2; top.receiveShadow = true; g.add(at(top, 0, SURF, 0));
  const light = new T.Color(sauce.color).getHSL({}).l > 0.6, name = label(sauce.name, { bg: '#fff', fg: '#222', h: 0.95 }); g.add(at(name, 0, 0.75, R + 0.6)); name.material.depthTest = false;
  const mk = new T.Group(); for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, d = new T.Mesh(new T.BoxGeometry(0.34, 0.1, 0.06), new T.MeshBasicMaterial({ color: light ? 0xff2b5e : 0xffffff, depthTest: false, transparent: true })); d.rotation.y = -a + Math.PI / 2; d.renderOrder = 7; if (Math.sin(a) > -0.1) mk.add(at(d, Math.cos(a) * R * 0.98, 0, Math.sin(a) * R * 0.98)); } g.add(mk);
  const arrow = new T.Mesh(new T.ConeGeometry(0.62, 1.05, 4), new T.MeshBasicMaterial({ color: 0xff2b5e })); arrow.rotation.x = Math.PI; g.add(arrow);
  return { g, mk, arrow, top, ripple: 0 };
}

// ---------- 손님 ----------
export function makeGuest(d) {
  const g = new T.Group(), skin = std(d.skin, { roughness: 0.6 }), hair = std(d.hair, { roughness: 0.8 }), dark = std(0x1d1411, { roughness: 0.3 }), S = (r, a = 32, b = 24) => new T.SphereGeometry(r, a, b);
  const head = mesh(S(4.6, 48, 36), skin); head.scale.set(1, 1.02, 0.9); g.add(head);
  for (const s of [-1, 1]) { const e = mesh(S(0.95), skin); g.add(at(e, s * 4.5, 0.1, 0)); const c = mesh(S(0.8), std(0xff8b7a, { transparent: true, opacity: 0.55 })); c.castShadow = false; c.scale.z = 0.25; g.add(at(c, s * 2.5, -0.9, 3.45)); }
  const nose = mesh(S(0.55), skin); g.add(at(nose, 0, 0.1, 4.25));
  const eyes = [-1, 1].map(s => { const e = new T.Group(), big = d.style === 'alien' ? 1.45 : 1; const w = mesh(S(0.85 * big), d.style === 'alien' ? dark : eyeW); w.scale.z = 0.5; const p = at(mesh(S(0.4 * big, 20, 16), d.style === 'alien' ? eyeW : eyeB), 0, 0, 0.42); p.scale.z = 0.5; if (d.style === 'alien') p.scale.setScalar(0.4); e.add(w, p); e.pupil = p; at(e, s * 1.5, 1.25, 3.62); e.rotation.y = s * 0.3; g.add(e); return e; });
  const brows = [-1, 1].map(s => { const b = mesh(new T.CapsuleGeometry(0.17, 1.1, 6, 12), d.style === 'alien' ? skin : hair); b.rotation.z = Math.PI / 2; at(b, s * 1.55, 2.55, 3.55); g.add(b); return b; });
  const mouth = new T.Group(), hole = mesh(S(1), std(0x4a0c14, { roughness: 0.7 })); hole.scale.set(1.25, 1, 0.5); const tongue = mesh(S(0.7), std(0xff6f7d)); tongue.scale.set(1.1, 0.5, 0.6); at(tongue, 0, -0.5, 0.25);
  const teeth = mesh(new T.BoxGeometry(1.3, 0.28, 0.25), eyeW); at(teeth, 0, 0.72, 0.32); mouth.add(hole, tongue, teeth); at(mouth, 0, -1.75, 3.75); g.add(mouth);
  const cap = (r, sy, y, z, m = hair) => { const o = mesh(new T.SphereGeometry(r, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.5), m); o.scale.y = sy; g.add(at(o, 0, y, z)); return o; };
  const st = d.style;
  if (st === 'office') { cap(4.85, 0.85, 1.2, -0.55).rotation.x = -0.12; for (const s of [-1, 1]) { const r = mesh(new T.TorusGeometry(1.15, 0.12, 10, 36), dark); g.add(at(r, s * 1.5, 1.25, 4.1)); } g.add(at(mesh(new T.BoxGeometry(0.7, 0.12, 0.12), dark), 0, 1.3, 4.2)); }
  if (st === 'cap') { cap(4.85, 0.9, 1.5, -0.2, std(0x2a6ff0)); const v = mesh(new T.CylinderGeometry(3.7, 3.7, 0.3, 32, 1, false, -Math.PI / 2, Math.PI), std(0xffd02e)); v.scale.z = 1.0; v.rotation.x = 0.28; g.add(at(v, 0, 2.9, 2.4)); g.add(at(mesh(S(0.5), std(0xffd02e)), 0, 5.8, -0.2)); }
  if (st === 'perm') { for (let i = 0; i < 42; i++) { const a = i * 2.39, r = Math.sqrt(i / 42), m = mesh(S(1.25, 14, 10), hair); const th = r * 1.45; if (Math.sin(a) * Math.sin(th) > 0.45 && Math.cos(th) < 0.72) continue; g.add(at(m, Math.cos(a) * Math.sin(th) * 4.5, Math.cos(th) * 4.5 + 0.7, Math.sin(a) * Math.sin(th) * 4 - 0.9)); } }
  if (st === 'bun') { cap(4.9, 0.95, 0.9, -0.6).rotation.x = -0.15; for (const s of [-1, 1]) g.add(at(mesh(S(1.7), hair), s * 3.3, 4.6, -0.5)); const hp = mesh(new T.TorusGeometry(4.95, 0.3, 12, 48, Math.PI), std(0x2b2b38)); g.add(at(hp, 0, 0.4, -0.2)); for (const s of [-1, 1]) { const c = mesh(new T.CylinderGeometry(1.25, 1.25, 0.8, 28), std(0x24d6c5)); c.rotation.z = Math.PI / 2; g.add(at(c, s * 4.9, 0.2, 0)); } }
  if (st === 'beret') { cap(4.75, 0.7, 1.4, -0.7); const b = mesh(S(4.3), std(0x7c1f4d)); b.scale.set(1.15, 0.38, 1); b.rotation.z = -0.22; g.add(at(b, 0.6, 4.3, -0.2)); for (const s of [-1, 1]) { const m = mesh(new T.TorusGeometry(0.85, 0.2, 10, 20, Math.PI * 0.8), hair); m.rotation.z = Math.PI + 0.3; g.add(at(m, s * 0.85, -0.45, 4.15)); } }
  if (st === 'alien') for (const s of [-1, 1]) { const a = mesh(new T.CylinderGeometry(0.14, 0.2, 2.6, 10), skin); a.rotation.z = -s * 0.35; g.add(at(a, s * 2, 5.4, 0), at(mesh(S(0.6), std(0xffe14d, { emissive: 0xffc400, emissiveIntensity: 0.6 })), s * 2.45, 6.7, 0)); }
  if (st === 'beard') { cap(4.8, 0.8, 1.3, -0.5); for (let i = 0; i < 26; i++) { const a = Math.PI * (0.02 + 0.96 * i / 25), m = mesh(S(0.95, 12, 10), hair); g.add(at(m, Math.cos(a) * 4, -1.9 - Math.sin(a) * 2, 1.8 + Math.sin(a) * 1)); } const h = cap(4.7, 0.5, 2.7, -0.2, std(0x4f8a3c)); h.scale.x = 1.02; const br = mesh(new T.CylinderGeometry(6, 6.2, 0.25, 40), std(0x4f8a3c)); g.add(at(br, 0, 2.75, 0)); }
  if (st === 'boss') {
    for (const s of [-1, 1]) { const h = mesh(new T.ConeGeometry(0.95, 3.4, 20), std(0xffe3a1, { roughness: 0.35 })); h.rotation.z = -s * 0.5; g.add(at(h, s * 3.1, 5.2, 0)); } const pot = mesh(lathe([[0, 0], [1.9, 0], [2.3, 0.8], [1.9, 1.7], [1.1, 2], [0, 2.05]]), std(0xd9dde4, { metalness: 0.8, roughness: 0.25 })); g.add(at(pot, 0, 4.2, 0)); g.add(at(mesh(S(0.35), dark), 0, 6.45, 0));
    brows[0].rotation.z += -0.45; brows[1].rotation.z += 0.45; brows.forEach(b => b.scale.set(1.7, 1.2, 1.7)); }
  return { g, eyes, brows, mouth, skin, base: new T.Color(d.skin), tint: null, tongue, mood: 'wait', mouthOpen: 0.12, boss: st === 'boss' };
}

// ---------- 빌런 ----------
export function makeFly() {
  const g = new T.Group(), b = mesh(new T.SphereGeometry(0.42, 18, 14), std(0x23303a, { roughness: 0.3 })); b.scale.z = 1.3; g.add(b);
  for (const s of [-1, 1]) { g.add(at(mesh(new T.SphereGeometry(0.27, 14, 12), std(0xe5263b, { roughness: 0.2 })), s * 0.24, 0.15, 0.48)); const w = new T.Mesh(new T.CircleGeometry(0.55, 16), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, side: T.DoubleSide })); w.scale.y = 0.5; const p = new T.Group(); at(w, s * 0.5, 0, 0); p.add(w); at(p, 0, 0.35, -0.1); g.add(p); g[s < 0 ? 'wl' : 'wr'] = p; }
  g.scale.setScalar(1.35); return g;
}
export function makeJug(color = 0xe8821a) {
  const g = new T.Group(), m = std(0xd9dde4, { metalness: 0.7, roughness: 0.25 }), pot = new T.Group();
  pot.add(mesh(lathe([[0, 0], [1.1, 0], [1.45, 0.6], [1.25, 1.3], [0.7, 1.6], [0, 1.65]]), m), at(mesh(new T.SphereGeometry(0.2, 12, 10), std(0x222222)), 0, 1.8, 0));
  const sp = mesh(new T.CylinderGeometry(0.16, 0.32, 1.5, 14), m); sp.rotation.z = -0.9; pot.add(at(sp, 1.6, 1, 0)); const hd = mesh(new T.TorusGeometry(0.6, 0.13, 10, 20), std(0x222222)); pot.add(at(hd, -1.45, 0.8, 0));
  for (const s of [-1, 1]) { pot.add(at(mesh(new T.SphereGeometry(0.2, 12, 10), eyeW), s * 0.35, 0.85, 1.28), at(mesh(new T.SphereGeometry(0.1, 10, 8), eyeB), s * 0.35, 0.82, 1.44)); const br = mesh(new T.BoxGeometry(0.5, 0.1, 0.1), eyeB); br.rotation.z = s * 0.5; pot.add(at(br, s * 0.38, 1.15, 1.25)); }
  at(pot, -2.75, 0.1, 0); const piv = new T.Group(); piv.add(pot); g.add(piv); g.piv = piv;
  const st = new T.Mesh(new T.CylinderGeometry(0.42, 0.5, 1, 20, 12, true), new T.MeshStandardMaterial({ color, roughness: 0.12 })); g.stream = st; g.add(st);
  const warn = new T.Mesh(new T.PlaneGeometry(1.5, 1), new T.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.16, depthWrite: false })); g.warn = warn; g.add(warn); return g;
}
export function makeBite(side) { // 젓가락을 든 손
  const g = new T.Group(), wood = std(0xb5242e, { roughness: 0.35 }), tipM = std(0xffd9a0); g.sticks = [];
  for (const s of [-1, 1]) { const p = new T.Group(), c = mesh(new T.CylinderGeometry(0.15, 0.26, 7, 12), wood); c.rotation.z = Math.PI / 2; at(c, 3.5, 0, 0); const t = mesh(new T.CylinderGeometry(0.13, 0.15, 1, 12), tipM); t.rotation.z = Math.PI / 2; at(t, 0.3, 0, 0); p.add(c, t); at(p, 0, s * 0.42, 0); g.add(p); g.sticks.push(p); }
  const hand = mesh(new T.SphereGeometry(1.3, 24, 18), std(0xffc994)); hand.scale.set(1.2, 1, 0.9); g.add(at(hand, 6.6, 0, 0.1)); for (let i = 0; i < 4; i++) g.add(at(mesh(new T.CapsuleGeometry(0.33, 0.7, 6, 12), std(0xffc994)), 5.7 + i * 0.5, 0.35 - (i % 2) * 0.1, 0.95));
  const sl = mesh(new T.CylinderGeometry(1.3, 1.6, 4, 24), std(0x2f58d6)); sl.rotation.z = Math.PI / 2; g.add(at(sl, 9.3, 0, 0));
  const w = new T.Group(); w.add(g); w.arm = g; if (side < 0) w.rotation.y = Math.PI; return w;
}
const puffG = new T.SphereGeometry(1, 14, 10);
export function makeSteam(h) { const g = new T.Group(), m = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, depthWrite: false }); g.p = []; for (let i = 0; i < 14; i++) { const o = new T.Mesh(puffG, m); o.k = i / 14; g.add(o); g.p.push(o); } return g; }
export function makeWind() { const g = new T.Group(), m = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 }); g.p = []; for (let i = 0; i < 16; i++) { const o = new T.Mesh(new T.BoxGeometry(1.8 + (i % 3), 0.07, 0.07), m); o.k = i / 16; o.s = 1 + (i % 4) * 0.25; g.add(o); g.p.push(o); } return g; }
export function makeSeed() { const m = mesh(new T.SphereGeometry(0.3, 16, 12), std(0xfff0b8, { emissive: 0xffc94d, emissiveIntensity: 0.45, roughness: 0.3 })); m.scale.set(0.72, 1.15, 0.5); return m; }

// ---------- 면발 ----------
export class Noodle {
  constructor() {
    this.N = 30; this.R = 7; this.g = new T.Group(); this.s = [0, 1, 2].map(() => {
      const geo = new T.BufferGeometry(), pos = new Float32Array((this.N + 1) * this.R * 3), idx = []; geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(new Float32Array(pos.length), 3));
      for (let i = 0; i < this.N; i++) for (let j = 0; j < this.R; j++) { const a = i * this.R + j, b = i * this.R + (j + 1) % this.R; idx.push(a, b, a + this.R, b, b + this.R, a + this.R); } geo.setIndex(idx);
      const m = mesh(geo, std(0xffd75e, { roughness: 0.35 })); m.frustumCulled = false; m.receiveShadow = false; this.g.add(m); return m; });
  }
  set(col, r, left) { this.r = r; this.s.forEach((m, i) => { m.material.color.set(col); m.visible = i < Math.max(1, left); }); }
  update(a, b, slack, t) {
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
    this.s.forEach((m, k) => {
      if (!m.visible) return; const p = m.geometry.attributes.position, n = m.geometry.attributes.normal, off = k * 2.09;
      for (let i = 0; i <= this.N; i++) { const u = i / this.N, e = Math.sin(Math.PI * u), w = slack * e, cx = a.x + dx * u + Math.sin(u * 14 + t * 9 + off) * w + Math.cos(u * 9 + off) * 0.1 * e, cy = a.y + dy * u, cz = a.z + dz * u + Math.cos(u * 12 + t * 8 + off) * w + Math.sin(u * 9 + off) * 0.1 * e;
        for (let j = 0; j < this.R; j++) { const q = j / this.R * Math.PI * 2, c = Math.cos(q), s = Math.sin(q), id = i * this.R + j; p.setXYZ(id, cx + c * this.r, cy, cz + s * this.r); n.setXYZ(id, c, 0, s); } }
      p.needsUpdate = n.needsUpdate = true;
    });
  }
}

// ---------- 식당 ----------
export function makeWorld(c, ci, H) {
  const g = new T.Group(), tb = mesh(new T.CylinderGeometry(26, 26, 1.4, 72), std(c.table, { roughness: 0.45 })); at(tb, 0, -0.7, -6); g.add(tb);
  const edge = mesh(new T.TorusGeometry(26, 0.5, 10, 90), std(c.prop, { roughness: 0.4 })); edge.rotation.x = Math.PI / 2; g.add(at(edge, 0, -0.35, -6));
  // 무늬
  if (ci === 0) for (let i = 0; i < 90; i++) { const a = i * 2.39, r = Math.sqrt(i / 90) * 24, m = new T.Mesh(new T.CircleGeometry(0.1 + (i % 3) * 0.06, 8), new T.MeshBasicMaterial({ color: 0xe9fff4, transparent: true, opacity: 0.7 })); m.rotation.x = -Math.PI / 2; g.add(at(m, Math.cos(a) * r, 0.02, Math.sin(a) * r - 6)); }
  else if (ci === 6) { for (let i = 0; i < 26; i++) { const a = i * 2.39, r = 7 + Math.sqrt(i / 26) * 17, q = 0.5 + (i % 4) * 0.5, m = mesh(new T.TorusGeometry(q, 0.16, 8, 28), std(0xaeb2c2)); m.rotation.x = -Math.PI / 2; g.add(at(m, Math.cos(a) * r, 0, Math.sin(a) * r - 6)); } const st = new T.BufferGeometry(), v = []; for (let i = 0; i < 260; i++) v.push(Math.sin(i * 12.9) * 46, (Math.sin(i * 7.7) * 0.5 + 0.5) * 90 - 8, -32 - (i % 9)); st.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.add(new T.Points(st, new T.PointsMaterial({ color: 0xffffff, size: 0.45, fog: false }))); const e = new T.Mesh(new T.SphereGeometry(6, 36, 24), new T.MeshStandardMaterial({ color: 0x2f86ff, roughness: 0.6, fog: false })); g.add(at(e, -15, H * 0.72, -34)); for (let i = 0; i < 7; i++) { const l = new T.Mesh(new T.SphereGeometry(1.5 + i % 3, 16, 12), new T.MeshStandardMaterial({ color: 0x58c46a, fog: false })); const n = new T.Vector3(Math.sin(i * 2.1), Math.cos(i * 1.7), 1.2).normalize().multiplyScalar(5); l.scale.setScalar(0.8); g.add(at(l, -15 + n.x, H * 0.72 + n.y, -34 + n.z)); } }
  else for (const r of [9, 15, 21]) { const m = new T.Mesh(new T.RingGeometry(r, r + 0.35, 80), new T.MeshBasicMaterial({ color: c.prop, transparent: true, opacity: 0.55 })); m.rotation.x = -Math.PI / 2; g.add(at(m, 0, 0.02, -6)); }
  // 높이를 느끼게 해 주는 양옆 탑
  const rnd = i => { const v = Math.sin(i * 91.7 + ci * 17) * 43758.5; return v - Math.floor(v); };
  const towers = [[-13, -9], [13.5, -10], [-19, -17], [19, -18]];
  towers.forEach(([x, z], ti) => {
    const top = H * (0.55 + rnd(ti) * 0.5); let y = 0, i = 0;
    while (y < top) { const k = (ci + ti + i) % 3, r = 3 + rnd(ti * 9 + i) * 1.2; let o, h;
      if (ci === 1 || (ci === 0 && ti % 2)) { h = 2.4; o = mesh(new T.CylinderGeometry(r, r, h, 36), std(k ? 0xd9a55b : 0xc48d44, { roughness: 0.8 })); const b = mesh(new T.TorusGeometry(r, 0.16, 8, 40), std(0x8c5c28)); b.rotation.x = Math.PI / 2; o.add(at(b, 0, 0.8, 0)); }
      else if (ci === 3) { h = 1.7; o = mesh(new T.CylinderGeometry(r, r * 0.97, h, 36), std([0xfff6ea, 0xff8fb0, 0x8b5a3c][k], { roughness: 0.5 })); if (k === 0) for (let j = 0; j < 9; j++) { const a = j / 9 * 6.283; o.add(at(mesh(new T.SphereGeometry(0.5, 12, 10), std(0xffffff)), Math.cos(a) * r, 0.6, Math.sin(a) * r)); } }
      else if (ci === 4) { h = 3; o = mesh(new T.CylinderGeometry(r * 0.55, r * 0.6, h, 14), std(0x6b4526, { roughness: 0.95 })); if (i % 2) for (let j = 0; j < 6; j++) { const a = j + i; const l = mesh(new T.ConeGeometry(2.4, 3.6, 8), std(k ? 0x1f7a57 : 0x2b9468, { roughness: 0.9 })); o.add(at(l, Math.cos(a) * 1.9, 1, Math.sin(a) * 1.9)); } }
      else if (ci === 5) { h = 4; o = mesh(new T.BoxGeometry(r * 1.7, h, r * 1.7), std(k ? 0x4d1a2b : 0x5f2236, { roughness: 0.9 })); const w = new T.Mesh(new T.BoxGeometry(0.9, 1.7, 0.1), new T.MeshBasicMaterial({ color: 0xffb02e })); o.add(at(w, 0, 0, r * 0.86)); }
      else if (ci === 2) { h = 3.4; o = mesh(new T.CylinderGeometry(r * 0.8, r * 0.72, h, 32), new T.MeshStandardMaterial({ color: 0xffb52e, roughness: 0.15 })); const f = mesh(new T.CylinderGeometry(r * 0.86, r * 0.86, 0.9, 32), std(0xffffff)); o.add(at(f, 0, 1.6, 0)); const hd = mesh(new T.TorusGeometry(0.9, 0.24, 10, 22), std(0xfff0c8)); o.add(at(hd, r * 0.95, 0, 0)); }
      else if (ci === 6) { h = 2.6; o = mesh(new T.SphereGeometry(r * 0.62, 18, 12), std(k ? 0x9da2b8 : 0xb9bdd0, { roughness: 0.95 })); o.scale.y = 0.6; }
      else { h = 1.5; o = mesh(new T.CylinderGeometry(r, r * 0.7, h, 36), std([0xffffff, 0xff7a4f, 0xffe27a][k], { roughness: 0.35 })); }
      o.rotation.y = i * 0.7; at(o, x + (rnd(ti + i * 3) - 0.5) * 0.7, y + h / 2, z); g.add(o); y += h; i++; }
  });
  // 매달린 등
  for (let i = 0; i < 7; i++) { const x = (i % 2 ? 1 : -1) * (9 + rnd(i + 40) * 8), y = 12 + (i / 7) * (H - 6), z = -13 - rnd(i) * 9; const l = mesh(new T.SphereGeometry(1.3, 24, 18), std(c.prop, { emissive: c.prop, emissiveIntensity: 0.55 })); l.scale.y = ci === 1 ? 0.8 : 1.1; l.castShadow = false; const w = mesh(new T.CylinderGeometry(0.05, 0.05, 60, 6), std(0x222222)); w.castShadow = false; g.add(at(l, x, y, z), at(w, x, y + 31, z)); }
  // 높이 표지
  for (let y = 10; y < H - 4; y += 10) { const s = label(y + 'cm', { bg: null, fg: '#ffffff', h: 1.5 }); s.material.opacity = 0.75; g.add(at(s, -5.6, y, -4)); }
  return g;
}
export function makePlatform() { // 손님이 내민 숟가락 점프대
  const g = new T.Group(), m = std(0xe3e7ee, { metalness: 0.75, roughness: 0.22 }); const sp = mesh(new T.SphereGeometry(1.5, 32, 18), m); sp.scale.set(1.15, 0.12, 0.85); g.add(at(sp, 0.3, -0.2, -0.9)); const h = mesh(new T.CylinderGeometry(0.2, 0.28, 10, 16), m); h.rotation.z = Math.PI / 2; h.scale.z = 0.5; g.add(at(h, 6.6, -0.15, -0.9)); return g;
}
export { T };
