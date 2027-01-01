// look 설정 하나로 손님 모델을 만든다. +Z 가 얼굴 방향, 원점은 발바닥.
import * as T from '../vendor/three.js';

const ramp = new T.DataTexture(new Uint8Array([150, 150, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]), 3, 1);
ramp.minFilter = ramp.magFilter = T.NearestFilter; ramp.needsUpdate = true;
export const toon = (color, o = {}) => new T.MeshToonMaterial({ color, gradientMap: ramp, ...o });

const INK = 0x1d1712;
function inkMat(w) {
  const m = new T.MeshBasicMaterial({ color: INK, side: T.BackSide });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(normal) * ${w.toFixed(4)};`); };
  m.customProgramCacheKey = () => 'ink' + w;
  return m;
}
const ink = inkMat(.022), inkThin = inkMat(.012);

export function part(geo, mat, thin) {
  const m = new T.Mesh(geo, mat), o = new T.Mesh(geo, thin ? inkThin : ink);
  o.userData.ink = true; m.add(o);
  return m;
}
const cap = (r, l, mat, thin) => part(new T.CapsuleGeometry(r, l, 5, 14), mat, thin);
const ball = (r, mat, thin) => part(new T.SphereGeometry(r, 24, 18), mat, thin);
const at = (m, x, y, z) => (m.position.set(x, y, z), m);

function dotTex(base, dot, stripes) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 128, 128); g.fillStyle = dot;
  if (stripes) for (let y = 0; y < 128; y += 32) g.fillRect(0, y, 128, 14);
  else for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.beginPath(); g.arc(x * 32 + (y % 2) * 16 + 8, y * 32 + 16, 7, 0, 7); g.fill(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(3, 1.5);
  return t;
}

// ───── 얼굴 ─────
class Face {
  constructor(look) {
    this.look = look; this.key = '';
    this.c = document.createElement('canvas'); this.c.width = this.c.height = 256;
    this.tex = new T.CanvasTexture(this.c); this.tex.colorSpace = T.SRGBColorSpace; this.tex.anisotropy = 4;
  }
  set(mood, mouth = 0, blink = 0) {
    const key = mood + mouth + blink; if (key === this.key) return; this.key = key;
    const g = this.c.getContext('2d'), L = this.look; g.clearRect(0, 0, 256, 256);
    const dark = L.screen ? '#7dffb0' : '#1d1712'; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = dark;
    if (L.screen) { g.fillStyle = '#18262b'; g.beginPath(); g.roundRect(14, 30, 228, 196, 26); g.fill(); g.fillStyle = dark; }
    const ex = 50, ey = 108;
    const line = (pts, w = 9) => { g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); };
    const arc = (x, y, r, a, b, w = 9) => { g.lineWidth = w; g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
    const wide = { scream: 1, gum: 1, tongue: 1, cute: 1 }[mood];
    for (const s of [-1, 1]) {
      const x = 128 + s * ex;
      if (L.bags) { g.strokeStyle = '#8d6a7c88'; arc(x, ey + 12, 24, .5, 2.64, 7); g.strokeStyle = dark; }
      if (L.alien && !blink) { g.fillStyle = '#14121c'; g.beginPath(); g.ellipse(x, ey, mood === 'scream' ? 38 : 31, mood === 'scream' ? 46 : 38, -s * .45, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 8, ey - 14, 9, 0, 7); g.fill(); g.fillStyle = dark; continue; }
      if (mood === 'sleep' || blink || L.calm && mood !== 'scream') arc(x, ey - 4, 19, .25, 2.9);
      else if (mood === 'happy') arc(x, ey + 10, 19, 3.4, 6.02);
      else if (mood === 'scream' && !L.screen) {
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, ey, 30, 35, 0, 0, 7); g.fill(); g.lineWidth = 7; g.stroke();
        g.fillStyle = dark; g.beginPath(); g.arc(x - s * 3, ey + 3, 9, 0, 7); g.fill();
      } else if (mood === 'dead') { line([[x - 16, ey - 16], [x + 16, ey + 16]]); line([[x + 16, ey - 16], [x - 16, ey + 16]]); }
      else if (mood === 'cute') {
        g.beginPath(); g.ellipse(x, ey, 27, 33, 0, 0, 7); g.fill(); g.fillStyle = '#fff';
        g.beginPath(); g.arc(x - 8, ey - 12, 10, 0, 7); g.arc(x + 9, ey + 12, 5, 0, 7); g.fill(); g.fillStyle = dark;
      } else {
        if (!L.screen) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, ey, 23, 26, 0, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); g.fillStyle = dark; }
        g.beginPath(); g.ellipse(x - 7, ey + 7, 11, 14, 0, 0, 7); g.fill();
        if (!L.screen) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 11, ey + 2, 4, 0, 7); g.fill(); g.fillStyle = dark; }
      }
      if (L.lash && !wide) line([[x + s * 18, ey - 20], [x + s * 32, ey - 32]], 6);
      const bw = L.brow ? 15 : 8;
      if (mood === 'angry') line([[x - s * 20, ey - 30], [x + s * 22, ey - 46]], bw);
      else if (mood !== 'happy' && !L.calm) line([[x - s * 18, ey - 50], [x + s * 20, ey - 38]], bw);
      else line([[x - 18, ey - 40], [x + 18, ey - 40]], bw);
      if (L.wrinkle) { g.strokeStyle = '#a9744f'; line([[x + s * 36, ey - 2], [x + s * 48, ey - 8]], 4); line([[x + s * 36, ey + 8], [x + s * 48, ey + 10]], 4); g.strokeStyle = dark; }
      if (mood === 'scream' && !L.screen) { g.fillStyle = '#58b7ee'; g.beginPath(); g.ellipse(x + s * 20, ey + 48, 9, 17, s * .3, 0, 7); g.fill(); g.fillStyle = dark; }
      if (mood === 'cute' || L.lash) { g.fillStyle = '#ff6f8a77'; g.beginPath(); g.ellipse(x + s * 18, ey + 44, 17, 10, 0, 0, 7); g.fill(); g.fillStyle = dark; }
    }
    if (L.beak) return this.tex.needsUpdate = true;
    if (L.beard || L.mustache) { g.fillStyle = L.beard || L.mustache; g.beginPath(); g.ellipse(128, 156, 52, 15, 0, Math.PI, 0); g.fill(); if (L.beard) { g.beginPath(); g.ellipse(128, 190, 62, 56, 0, 0, Math.PI); g.fill(); } g.fillStyle = dark; }
    const my = 176;
    if (wide && mood !== 'cute') {
      g.fillStyle = L.screen ? dark : '#5a1414'; g.beginPath(); g.ellipse(128, my + 14, 40, 48, 0, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = dark; g.stroke();
      if (!L.screen) { g.fillStyle = '#f0717a'; g.beginPath(); g.ellipse(128, my + 42, 24, 15, 0, 0, 7); g.fill(); if (mood === 'scream') { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(104, my - 30, 48, 14, 5); g.fill(); } }
    } else if (mouth) {
      g.fillStyle = L.screen ? dark : '#5a1414'; g.beginPath(); g.ellipse(128, my + 4, mouth === 2 ? 15 : 28, mouth === 2 ? 20 : 17, 0, 0, 7); g.fill(); g.lineWidth = 6; g.stroke();
    } else if (mood === 'happy' || mood === 'cute') arc(128, my - 12, 24, .3, 2.84);
    else if (mood === 'sleep') { g.beginPath(); g.ellipse(128, my, 9, 12, 0, 0, 7); g.fill(); g.fillStyle = '#9ad4f5cc'; g.beginPath(); g.arc(160, my - 8, 20, 0, 7); g.fill(); }
    else if (L.calm) line([[112, my], [144, my]]);
    else { g.lineWidth = 8; g.beginPath(); g.moveTo(98, my + 4); for (let i = 1; i <= 6; i++) g.lineTo(98 + i * 10, my + (i % 2 ? -5 : 5)); g.stroke(); }
    if (L.lips && !mouth && !wide) { g.fillStyle = '#c9253a'; g.beginPath(); g.ellipse(128, my, 15, 8, 0, 0, 7); g.fill(); }
    this.tex.needsUpdate = true;
  }
}

function hairDome(mat, r, theta = 1.35, tilt = -.35) { const m = part(new T.SphereGeometry(r, 26, 14, 0, 7, 0, theta), mat); m.material.side = T.DoubleSide; m.rotation.x = tilt; return m; }

export class Person {
  constructor(look) {
    this.look = look;
    const L = look, root = this.root = new T.Group(), skin = toon(L.skin);
    const topM = L.dots ? toon(0xffffff, { map: dotTex(L.top, L.dots) }) : L.stripes ? toon(0xffffff, { map: dotTex(L.top, L.stripes, 1) }) : toon(L.top);
    const botM = toon(L.bottom), shoeM = toon(L.shoes);
    this.parts = {};
    const body = this.body = new T.Group(); root.add(body); body.scale.setScalar(L.scale || 1);
    // 다리
    this.legs = [-1, 1].map(s => {
      const leg = new T.Group(); leg.position.set(s * .15, .56, 0);
      leg.add(at(cap(.105, .3, L.beak ? shoeM : botM), 0, -.24, 0));
      const shoe = at(part(new T.SphereGeometry(.15, 18, 12), shoeM), 0, -.48, .06); shoe.scale.set(.85, .6, 1.35); leg.add(shoe);
      if (s > 0) this.parts.shoe = shoe;
      body.add(leg); return leg;
    });
    // 몸통
    const torso = at(cap(.27, .2, topM), 0, .9, 0); torso.scale.set(1, 1, .82); body.add(torso); this.torso = torso;
    if (L.belly) body.add(at(ball(.3, topM), 0, .78, .1));
    if (L.dress) body.add(at(part(new T.CylinderGeometry(.24, .42, .85, 20), L.dressC ? toon(L.dressC) : topM), 0, .48, 0));
    if (L.vest) for (const s of [-1, 1]) body.add(at(part(new T.BoxGeometry(.07, .5, .05), toon('#fff36b'), 1), s * .13, .9, .22));
    const waist = part(new T.TorusGeometry(.27, .045, 8, 24), toon(L.belt || '#f4b400')); waist.visible = !L.dress || !!L.dressC; waist.rotation.x = Math.PI / 2; waist.scale.y = .85; body.add(at(waist, 0, .66, 0));
    if (L.tie) body.add(at(part(new T.ConeGeometry(.06, .34, 4), toon(L.tie), 1), 0, .92, L.belly ? .4 : .25));
    if (L.bow) for (const s of [-1, 1]) { const b = at(part(new T.ConeGeometry(.07, .12, 10), toon(L.bow), 1), s * .07, 1.1, .25); b.rotation.z = s * Math.PI / 2; body.add(b); }
    if (L.scarf) { const s = part(new T.TorusGeometry(.25, .07, 8, 24), toon(L.scarf)); s.rotation.set(1.2, .35, 0); body.add(at(s, 0, .98, 0)); }
    // 팔
    this.arms = [-1, 1].map(s => {
      const arm = new T.Group(); arm.position.set(s * .29, 1.08, 0);
      arm.add(at(cap(.08, .24, topM), 0, -.17, 0), at(ball(.1, skin), 0, -.4, 0));
      const hand = new T.Group(); hand.position.y = -.42; arm.add(hand); arm.hand = hand;
      body.add(arm); return arm;
    });
    // 머리
    const head = this.head = new T.Group(); head.position.y = 1.2; body.add(head);
    const H = .43, hy = .38, box = L.head === 'box';
    const skull = at(box ? part(new T.BoxGeometry(.86, .74, .7), skin) : ball(H, skin), 0, hy, 0); if (!box) skull.scale.set(1.04, .98, 1); head.add(skull);
    this.face = new Face(L);
    const fm = new T.MeshBasicMaterial({ map: this.face.tex, transparent: true, depthWrite: false });
    const fg = box ? new T.PlaneGeometry(.84, .72) : new T.SphereGeometry(H * 1.035, 28, 20, Math.PI / 2 - .92, 1.84, .85, 1.55);
    const face = at(new T.Mesh(fg, fm), 0, hy, box ? .362 : 0); face.renderOrder = 2; head.add(face);
    if (!box && !L.beak) for (const s of [-1, 1]) head.add(at(ball(.09, skin), s * .45, hy - .02, 0));
    const hm = toon(L.hairC || '#222'), P = this.parts, hp = hy + .02;
    const add = (m, x, y, z) => (head.add(at(m, x, y, z)), m);
    switch (L.hair) {
      case 'side': add(hairDome(hm, H * 1.08, 1.25, -.4), 0, hp, 0); { const f = add(ball(.17, hm), -.12, hp + .34, .24); f.scale.set(1.6, .6, .8); } break;
      case 'slick': add(hairDome(hm, H * 1.08, 1.3, -.5), 0, hp, 0); break;
      case 'bowl': add(hairDome(hm, H * 1.12, 1.25, -.12), 0, hp, 0); break;
      case 'messy': add(hairDome(hm, H * 1.06, 1.25, -.35), 0, hp, 0); for (let i = 0; i < 9; i++) { const a = i * .7 - 2.8, k = part(new T.ConeGeometry(.1, .24, 6), hm); k.position.set(Math.sin(a) * .34, hp + .3 + (i % 3) * .05, Math.cos(a) * .22 - .04); k.rotation.set(Math.cos(a) * .7, 0, -Math.sin(a) * 1.1); head.add(k); } break;
      case 'perm': for (let i = 0; i < 20; i++) { const a = i * 2.4, v = .15 + (i / 20) * .95, b = ball(.15, hm); b.position.set(Math.sin(a) * Math.sin(v * 1.35) * .41, hp + Math.cos(v * 1.35) * .42 + .02, Math.cos(a) * Math.sin(v * 1.35) * .36 - .1); head.add(b); } break;
      case 'curly': for (let i = 0; i < 16; i++) { const a = i * 2.4, v = .2 + (i / 16) * .9, b = ball(.13, hm); b.position.set(Math.sin(a) * Math.sin(v * 1.35) * .41, hp + Math.cos(v * 1.35) * .4, Math.cos(a) * Math.sin(v * 1.35) * .34 - .12); head.add(b); } break;
      case 'bun': add(hairDome(hm, H * 1.07, 1.35, -.4), 0, hp, 0); add(ball(.16, hm), 0, hp + .5, -.08); { const pin = add(part(new T.CylinderGeometry(.025, .025, .6), toon('#ffcf33'), 1), 0, hp + .5, -.08); pin.rotation.z = 1.4; } break;
      case 'pony': add(hairDome(hm, H * 1.09, 1.35, -.42), 0, hp, 0); { const t = add(cap(.12, .36, hm), .1, hp + .1, -.48); t.rotation.x = .5; } break;
      case 'bob': { add(hairDome(hm, H * 1.1, 1.3, -.4), 0, hp, 0); const b = add(part(new T.CylinderGeometry(.46, .5, .42, 22, 1, true, 1.05, 4.2), toon(L.hairC, { side: T.DoubleSide })), 0, hp - .12, 0); b.children[0].visible = false; } break;
      case 'long': {
        add(hairDome(hm, H * 1.1, 1.45, -.2), 0, hp, 0);
        const g = new T.Group(); g.position.set(0, hp + .18, 0); head.add(g); this.longHair = g;
        for (let i = 0; i < 15; i++) { const a = (i / 15) * Math.PI * 2, front = Math.cos(a) > .55; const k = cap(.085, front ? .5 : .85, hm); k.position.set(Math.sin(a) * .43, front ? -.3 : -.5, Math.cos(a) * .43); if (Math.abs(a) < .1) k.position.x = .12; g.add(k); }
      } break;
      case 'cap': { const cm = toon(L.capC); add(hairDome(cm, H * 1.1, 1.3, -.1), 0, hp + .03, 0); const v = add(part(new T.CylinderGeometry(.3, .3, .045, 20, 1, false, -1.5, 3), cm), 0, hp + .15, .3); v.rotation.x = .12; } break;
      case 'sides': for (const s of [-1, 1]) { const b = add(ball(.15, hm), s * .41, hp + .06, -.06); b.scale.set(.7, 1.1, 1.4); } break;
      case 'comb': for (let i = 0; i < 3; i++) add(ball(.13, hm), 0, hp + .45 - Math.abs(i - 1) * .05, .15 - i * .15); add(ball(.07, hm), 0, hy - .3, .38).scale.y = 1.5; break;
      case 'antenna': add(part(new T.CylinderGeometry(.02, .02, .25), hm), 0, hp + .45, 0); add(ball(.08, toon('#ff4a3d')), 0, hp + .6, 0); break;
    }
    if (L.wig) { const w = new T.Group(); const wm = toon(L.wig); w.add(hairDome(wm, H * 1.1, 1.2, -.38)); const f = at(ball(.19, wm), .1, .33, .24); f.scale.set(1.7, .6, .8); w.add(f); add(w, 0, hp, 0); P.wig = w; }
    if (L.hood) { const hM = toon(L.hood); add(hairDome(hM, H * 1.16, 1.75, -.75), 0, hp, -.02); for (const s of [-1, 1]) { add(ball(.15, hM), s * .24, hp + .42, .1); add(ball(.1, toon('#fff'), 1), s * .24, hp + .46, .18); add(ball(.045, toon('#111'), 1), s * .24, hp + .47, .27); } }
    if (L.beard3) { const b = new T.Group(), m = toon(L.beard3); for (let i = 0; i < 7; i++) { const a = (i - 3) * .42; b.add(at(ball(.15, m), Math.sin(a) * .36, -.17 - Math.cos(a) * .12, Math.cos(a) * .36)); } for (let i = 0; i < 3; i++) b.add(at(ball(.16, m), (i - 1) * .15, -.4 - (i === 1 ? .1 : 0), .3)); for (const k of [-1, 1]) { const t = at(ball(.1, m), k * .09, -.1, .45); t.scale.set(1.3, .7, .7); b.add(t); } add(b, 0, hy, 0); P.beard = b; }
    if (L.santa) { const m = toon('#d5281f'), w = toon('#ffffff'); add(part(new T.ConeGeometry(.4, .6, 20), m), .04, hp + .58, -.06).rotation.z = -.2; const r = add(part(new T.TorusGeometry(.38, .085, 10, 26), w), 0, hp + .3, -.04); r.rotation.x = Math.PI / 2; add(ball(.12, w), .13, hp + .88, -.06); for (const k of [.66, .95]) body.add(at(ball(.06, w, 1), 0, k, .4)); }
    if (L.pack) { body.add(at(part(new T.BoxGeometry(.44, .5, .24), toon(L.pack)), 0, .92, -.32)); }
    if (L.antennae) for (const s of [-1, 1]) { const a = add(part(new T.CylinderGeometry(.018, .018, .32), hm), s * .15, hp + .5, .1); a.rotation.z = -s * .4; add(ball(.055, hm), s * .22, hp + .66, .1); }
    if (L.hat) { const h = new T.Group(), m = toon(L.hat); h.add(part(new T.CylinderGeometry(.62, .62, .04, 26), m), at(part(new T.CylinderGeometry(.3, .36, .26, 22), m), 0, .14, 0), at(part(new T.CylinderGeometry(.345, .365, .07, 22), toon('#b5452e'), 1), 0, .06, 0)); add(h, 0, hp + .3, -.05).rotation.x = -.15; P.hat = h; }
    if (L.glasses) { const g = new T.Group(), m = toon('#1d1712'); for (const s of [-1, 1]) g.add(at(new T.Mesh(new T.TorusGeometry(.125, .019, 8, 22), m), s * .165, 0, 0)); g.add(new T.Mesh(new T.BoxGeometry(.1, .02, .02), m)); add(g, 0, hy + .07, .44); P.glasses = g; }
    if (L.shades) { const g = new T.Group(), m = toon('#15121c'); for (const s of [-1, 1]) { const b = at(new T.Mesh(new T.BoxGeometry(.25, .16, .05), m), s * .15, 0, 0); b.rotation.y = s * .3; g.add(b); } add(g, 0, hy + .07, .45); P.shades = g; }
    if (L.beak) { const b = add(part(new T.ConeGeometry(.13, .28, 4), toon('#f5a623')), 0, hy - .08, .5); b.rotation.x = Math.PI / 2; this.beak = b; }
    if (L.chain) { const c = new T.Group(); const t = part(new T.TorusGeometry(.2, .028, 8, 24), toon('#ffcf33'), 1); t.scale.y = 1.25; c.add(t, at(part(new T.CylinderGeometry(.09, .09, .04, 16), toon('#ffcf33'), 1), 0, -.27, .03)); c.children[1].rotation.x = Math.PI / 2; body.add(at(c, 0, .98, L.belly ? .36 : .24)); c.rotation.x = -.15; P.chain = c; }
    if (L.teeth) { const t = new T.Group(); for (const s of [-1, 1]) t.add(at(part(new T.BoxGeometry(.3, .07, .16), toon('#f58b96'), 1), 0, s * .075, 0), at(part(new T.BoxGeometry(.27, .06, .17), toon('#fff'), 1), 0, s * .03, .01)); t.visible = false; add(t, 0, hy - .2, .5); P.teeth = t; }
    if (L.tongue) { const t = part(new T.CylinderGeometry(.045, .06, 1, 10), toon('#f0506a'), 1); t.geometry.translate(0, .5, 0); t.rotation.x = Math.PI / 2; t.scale.y = .01; t.visible = false; add(t, 0, hy - .2, .4); P.tongue = t; }
    if (L.pillow) { const p = part(new T.SphereGeometry(.3, 18, 12), toon('#fff')); p.scale.set(1.2, .75, .45); this.arms[0].hand.add(at(p, .1, 0, .1)); P.pillow = p; }
    if (L.phone) { const p = part(new T.BoxGeometry(.17, .32, .03), toon('#23202b'), 1); this.arms[1].hand.add(at(p, 0, -.08, .08)); P.phone = p; }
    if (L.ring) { const p = new T.Group(); const t = part(new T.TorusGeometry(.1, .025, 8, 20), toon('#ffcf33'), 1); p.add(t, at(part(new T.OctahedronGeometry(.07), toon('#8fe8ff'), 1), 0, .15, 0)); this.arms[0].hand.add(at(p, 0, -.05, .14)); P.ring = p; }
    root.traverse(o => { if (o.isMesh && !o.userData.ink) o.castShadow = true; });
    this.mood = 'nervous'; this.pose = 'idle'; this.mouth = 0; this.t = Math.random() * 9; this.shake = 1; this.fall = 0; this.fadeV = 1;
    this.a = { lx: 0, lz: .25, rx: 0, rz: .25, ll: 0, rl: 0, hx: 0, hz: 0 };
    this.face.set('nervous');
  }
  fade(v) {
    if (Math.abs(v - this.fadeV) < .01) return; this.fadeV = v;
    this.root.visible = v > .02;
    this.root.traverse(o => { if (!o.isMesh) return; if (o.userData.ink) { o.visible = v > .9; return; } const m = o.material; if (!m.userData.own) { o.material = m.clone(); o.material.userData.own = 1; } o.material.transparent = v < .99 || !!o.material.map && o.renderOrder === 2; o.material.opacity = v; });
  }
  update(dt) {
    this.t += dt; const t = this.t, a = this.a, g = { lx: 0, lz: .22, rx: 0, rz: .22, ll: 0, rl: 0, hx: 0, hz: 0 }, w = Math.sin;
    if (this.fall) {
      const k = 15; Object.assign(g, { lx: w(t * k) * .9, lz: 2.1 + w(t * k * .8) * .6, rx: w(t * k + 2) * .9, rz: 2.1 + w(t * k * .9 + 1) * .6, ll: w(t * 12) * .5 * this.fall, rl: -w(t * 12) * .5 * this.fall, hx: -.25 + w(t * 9) * .12, hz: w(t * 7) * .12 });
    } else {
      const n = this.shake; g.hz = w(t * 1.3) * .05; g.hx = w(t * .9) * .05;
      g.ll = w(t * 23) * .035 * n; g.rl = w(t * 23 + 2) * .035 * n; g.lz += w(t * 19) * .03 * n;
      if (this.pose === 'idle') { g.lx = -.5; g.rx = -.5; g.lz = .05; g.rz = .05; }
      if (this.pose === 'spread') { g.lz = 1.45; g.rz = 1.45; }
      if (this.pose === 'thumb') { g.rx = -1.45; g.rz = .1; }
      if (this.pose === 'up') g.rz = 2.8;
      if (this.pose === 'selfie') { g.rx = -1.9; g.rz = .55; g.hz = -.15; }
      if (this.pose === 'phone') { g.rx = -2.2; g.rz = .45; g.hz = -.12; }
      if (this.pose === 'sleep') { g.hx = .42; g.hz = .25; g.lx = g.rx = 0; }
      if (this.pose === 'wave') { g.rz = 2.5 + w(t * 9) * .35; }
      if (this.pose === 'run') { g.ll = w(t * 20) * .9; g.rl = -g.ll; g.lx = -g.ll; g.rx = -g.rl; }
    }
    const s = 1 - Math.exp(-dt * (this.fall ? 30 : 13)); for (const k in a) a[k] += (g[k] - a[k]) * s;
    this.arms[0].rotation.set(a.lx, 0, -a.lz); this.arms[1].rotation.set(a.rx, 0, a.rz);
    this.legs[0].rotation.x = a.ll; this.legs[1].rotation.x = a.rl; this.head.rotation.set(a.hx, 0, a.hz);
    this.torso.scale.y = 1 + w(t * 3) * .015;
    if (this.beak) this.beak.scale.z = this.mouth || this.fall ? 1.5 : 1;
    if (this.longHair && this.fall && !this.flip) this.longHair.rotation.x = w(t * 8) * .1;
    const bl = !this.fall && (t % 3.1) < .11 ? 1 : 0;
    this.face.set(this.mood, this.mouth, bl);
  }
  dispose() { this.root.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (!o.userData.ink) { o.material.map?.dispose(); o.material.dispose(); } } }); this.face.tex.dispose(); }
}

// 신입의 장갑 낀 손. 손바닥이 -X 를 향한다.
export function makeHand(color = '#ffffff', sleeve = '#ff7a1a') {
  const g = new T.Group(), m = toon(color); m.userData.glove = 1;
  const palm = part(new T.SphereGeometry(.34, 22, 16), m); palm.scale.set(.5, 1, .95); g.add(palm);
  for (let i = 0; i < 4; i++) { const f = cap(.095, .3, m); f.position.set(-.02, .42 - Math.abs(i - 1.4) * .035, -.24 + i * .165); f.rotation.x = (i - 1.5) * .11; g.add(f); }
  const th = cap(.1, .2, m); th.position.set(-.06, .02, .38); th.rotation.x = .95; g.add(th);
  const cuff = part(new T.CylinderGeometry(.24, .24, .16, 20), toon('#1d1712')); cuff.rotation.z = 1.25; cuff.position.set(.22, -.24, 0); g.add(cuff);
  const arm = part(new T.CylinderGeometry(.22, .34, 2.4, 20), toon(sleeve)); arm.rotation.z = 1.3; arm.position.set(1.4, -.6, 0); g.add(arm);
  return g;
}
