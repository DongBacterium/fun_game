// 화면 유리에 남는 상처: 금, 탄흔, 그을음, 칼자국, 커피, 테이프. 그리고 구멍 마스크.
import { S, rnd, pick, clamp } from './stage.js';
import { maskDirty, inside } from './inside.js';
const F = document.querySelector('#front'), B = document.querySelector('#back'), f = F.getContext('2d'), b = B.getContext('2d');
export const maskC = document.createElement('canvas'); const m = maskC.getContext('2d'); let pr = 1;
const CS = 24; let gw = 1, gh = 1, stress, hurt, holeG; // 격자: 누적 타격 / 상처 / 구멍
export let BAND = 46; export const setBand = v => { BAND = v; }; // 작업 표시줄 높이에는 구멍을 뚫지 않는다 (계속 써야 하니까)
export const dmg = {
  holes: [], // {x,y,r}
  resize() {
    const keep = [F, B, maskC].map(c => { const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; if (c.width && c.height) k.getContext('2d').drawImage(c, 0, 0); return k; });
    const ow = keep[0].width, oh = keep[0].height; pr = Math.min(devicePixelRatio || 1, 1.5);
    for (const c of [F, B]) { c.width = S.W * pr; c.height = S.H * pr; } maskC.width = S.W; maskC.height = S.H;
    if (ow) { f.drawImage(keep[0], 0, 0, F.width, F.height); b.drawImage(keep[1], 0, 0, B.width, B.height); m.drawImage(keep[2], 0, 0, S.W, S.H); }
    f.setTransform(pr, 0, 0, pr, 0, 0); b.setTransform(pr, 0, 0, pr, 0, 0); const og = [gw, gh, stress, hurt, holeG]; gw = Math.ceil(S.W / CS); gh = Math.ceil(S.H / CS);
    stress = new Float32Array(gw * gh); hurt = new Float32Array(gw * gh); holeG = new Uint8Array(gw * gh);
    if (og[2]) for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const i = (y * og[1] / gh | 0) * og[0] + (x * og[0] / gw | 0); stress[y * gw + x] = og[2][i]; hurt[y * gw + x] = og[3][i]; holeG[y * gw + x] = og[4][i]; }
    maskDirty();
  },
  clear() { for (const c of [f, b]) c.clearRect(0, 0, S.W, S.H); m.clearRect(0, 0, S.W, S.H); stress.fill(0); hurt.fill(0); holeG.fill(0); this.holes = []; inside.active = false; maskDirty(); },
  // 저장과 복원 (keep.js): 창을 닫았다 와도 부서진 그대로
  dump(max = 1280) {
    const k = Math.min(1, max / S.W), pic = (c, q) => { const t = document.createElement('canvas'); t.width = S.W * k; t.height = S.H * k; t.getContext('2d').drawImage(c, 0, 0, t.width, t.height); return t.toDataURL('image/webp', q); };
    return { w: S.W, h: S.H, gw, gh, hurt: Array.from(hurt, v => Math.round(v * 9)).join(''), hole: holeG.join(''), holes: this.holes.map(h => [h.x, h.y, h.r].map(Math.round)), f: pic(F, .7), b: pic(B, .7), m: pic(maskC, .7) };
  },
  async load(d) {
    const pics = await Promise.all([d.f, d.b, d.m].map(async u => { const i = new Image(); i.src = u; await i.decode(); return i; })); [f, b, m].forEach((c, i) => c.drawImage(pics[i], 0, 0, S.W, S.H));
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const i = (y * d.gh / gh | 0) * d.gw + (x * d.gw / gw | 0), k = y * gw + x; hurt[k] = d.hurt[i] / 9; stress[k] = hurt[k] * .6; holeG[k] = +d.hole[i]; }
    this.holes = d.holes.map(([x, y, r]) => ({ x: x * S.W / d.w, y: y * S.H / d.h, r })); inside.active = this.holes.length > 0; maskDirty();
  },
  isHole(x, y) { const i = (y / CS | 0) * gw + (x / CS | 0); return x >= 0 && y >= 0 && x < S.W && y < S.H && !!holeG[i]; },
  percent() { let s = 0; for (const v of hurt) s += v; return Math.min(100, s / (gw * gh) * 130); },
  cells(x, y, r, fn) { for (let j = Math.max(0, (y - r) / CS | 0); j <= Math.min(gh - 1, (y + r) / CS | 0); j++) for (let i = Math.max(0, (x - r) / CS | 0); i <= Math.min(gw - 1, (x + r) / CS | 0); i++) { const d = Math.hypot((i + .5) * CS - x, (j + .5) * CS - y); if (d <= r + CS * .4) fn(j * gw + i, d); } },
  hurt(x, y, r, v) { this.cells(x, y, r, i => { hurt[i] = Math.min(1, hurt[i] + v); }); },
  // 타격 누적. 임계치를 넘으면 true → 구멍을 낼 때
  stress(x, y, r, v) { let mx = 0; this.cells(x, y, r, i => { stress[i] += v; if (!holeG[i]) mx = Math.max(mx, stress[i]); }); return mx >= 1; },

  // 유리가 없는 곳(구멍)에는 금이나 얼룩이 남을 수 없다
  unhole(x, y, r) { if (!this.holes.length) return; const a = Math.max(0, x - r) | 0, c = Math.max(0, y - r) | 0, w = Math.min(S.W, x + r) - a | 0, h = Math.min(S.H, y + r) - c | 0; if (w < 1 || h < 1) return; f.save(); f.globalCompositeOperation = 'destination-out'; f.drawImage(maskC, a, c, w, h, a, c, w, h); f.restore(); },
  poly(x, y, r, n = 13, j = .34) { const p = []; for (let i = 0; i < n; i++) { const a = (i + rnd(-.25, .25)) / n * 6.283, q = r * (1 + rnd(-j, j)); p.push([x + Math.cos(a) * q, Math.min(S.H - BAND, y + Math.sin(a) * q)]); } return p; },
  path(c, p) { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); },
  hole(p) {
    this.path(m, p); m.fillStyle = '#fff'; m.fill(); for (const c of [f, b]) { c.save(); c.globalCompositeOperation = 'destination-out'; this.path(c, p); c.fill(); c.restore(); }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const q = new Path2D(); p.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.closePath(); m.save(); m.setTransform(1, 0, 0, 1, 0, 0);
    for (let j = Math.max(0, y0 / CS | 0); j <= Math.min(gh - 1, y1 / CS | 0); j++) for (let i = Math.max(0, x0 / CS | 0); i <= Math.min(gw - 1, x1 / CS | 0); i++) if (m.isPointInPath(q, (i + .5) * CS, (j + .5) * CS)) { holeG[j * gw + i] = 1; hurt[j * gw + i] = 1; }
    m.restore(); const h = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, r: Math.min(x1 - x0, y1 - y0) / 2 }; this.holes.push(h); if (this.holes.length > 60) this.holes.shift(); inside.active = true; maskDirty(); return h;
  },
  crack(x, y, s, n = 9) {
    f.save(); f.lineCap = 'round'; const rays = [];
    for (let i = 0; i < n; i++) { let a = (i + rnd(-.3, .3)) / n * 6.283, px = x, py = y, L = s * rnd(.5, 1.25); const pts = [[x, y]]; const k = 5; for (let j = 1; j <= k; j++) { a += rnd(-.28, .28); px += Math.cos(a) * L / k; py += Math.sin(a) * L / k; pts.push([px, py]); } rays.push(pts); }
    const draw = (dx, dy, c, w) => { f.strokeStyle = c; for (const p of rays) for (let j = 1; j < p.length; j++) { f.lineWidth = Math.max(.5, w * (1.25 - j / p.length)); f.beginPath(); f.moveTo(p[j - 1][0] + dx, p[j - 1][1] + dy); f.lineTo(p[j][0] + dx, p[j][1] + dy); f.stroke(); }
      for (const q of [1, 2, 3]) for (let i = 0; i < n; i++) if ((i * 7 + q * 3) % 5 > q - 1) { const A = rays[i][q], Z = rays[(i + 1) % n][q]; f.lineWidth = w * .55; f.beginPath(); f.moveTo(A[0] + dx, A[1] + dy); f.lineTo(Z[0] + dx, Z[1] + dy); f.stroke(); } };
    for (let i = 0; i < n; i += 2) { const A = rays[i][1], Z = rays[(i + 1) % n][2]; f.fillStyle = `rgba(255,255,255,${rnd(.06, .2)})`; f.beginPath(); f.moveTo(x, y); f.lineTo(...A); f.lineTo(...Z); f.fill(); }
    draw(1.4, 1.6, 'rgba(0,14,26,.62)', 2.4); draw(0, 0, 'rgba(240,252,255,.95)', 1.5);
    f.fillStyle = 'rgba(245,253,255,.9)'; this.path(f, this.poly(x, y, s * .07 + 3, 8)); f.fill(); f.restore(); this.unhole(x, y, s * 1.5);
  },
  bullet(x, y) { const r = rnd(5, 8); this.crack(x, y, rnd(24, 44), 7); this.path(f, this.poly(x, y, r, 9, .2)); f.fillStyle = '#0b0d10'; f.fill(); f.strokeStyle = 'rgba(235,250,255,.95)'; f.lineWidth = 2; f.stroke(); },
  burn(x, y, r, a = .12) { const g = f.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(18,9,4,${a})`); g.addColorStop(.6, `rgba(34,16,6,${a * .6})`); g.addColorStop(1, 'rgba(50,24,8,0)'); f.fillStyle = g; f.fillRect(x - r, y - r, r * 2, r * 2); this.unhole(x, y, r); },
  cut(x0, y0, x1, y1, hot) { f.save(); f.lineCap = 'round'; const L = (c, w, d = 0) => { f.strokeStyle = c; f.lineWidth = w; f.beginPath(); f.moveTo(x0 + d, y0 + d); f.lineTo(x1 + d, y1 + d); f.stroke(); }; if (hot) { L('rgba(40,12,4,.3)', 15); L('#120503', 5); } else { L('rgba(240,250,255,.8)', 9, -1); L('#0a0c10', 6); } f.restore(); },
  scratch(x, y, a, len) { f.save(); f.translate(x, y); f.rotate(a); for (const o of [-17, 0, 17]) { const c = rnd(-10, 10); for (const [st, w, d] of [['rgba(5,10,16,.85)', 6, 1.5], ['rgba(240,250,255,.95)', 2.2, 0]]) { f.strokeStyle = st; f.lineWidth = w; f.lineCap = 'round'; f.beginPath(); f.moveTo(-len / 2, o + d); f.quadraticCurveTo(0, o + c + d, len / 2, o + d + 5); f.stroke(); } } f.restore(); this.unhole(x, y, len); },
  blob(x, y, r, c) { f.fillStyle = c; f.beginPath(); const n = 12, k = Array.from({ length: n }, () => r * rnd(.72, 1.15)); for (let i = 0; i <= n; i++) { const a = i / n * 6.283, q = k[i % n], a2 = (i - .5) / n * 6.283; i ? f.quadraticCurveTo(x + Math.cos(a2) * r * 1.1, y + Math.sin(a2) * r * 1.1, x + Math.cos(a) * q, y + Math.sin(a) * q) : f.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } f.fill(); this.unhole(x, y, r * 1.3); },
  dot(x, y, r, c) { f.fillStyle = c; f.beginPath(); f.arc(x, y, r, 0, 7); f.fill(); },
  // 죽은 픽셀 줄: LCD가 나갔을 때
  deadline(x, y) { const v = Math.random() < .7, c = pick(['#ff2bd6', '#2bff6a', '#2bd6ff', '#fff', '#111']), w = pick([1, 1, 2, 4]); f.globalAlpha = .85; f.fillStyle = c; v ? f.fillRect(x + rnd(-40, 40), 0, w, S.H) : f.fillRect(0, y + rnd(-30, 30), S.W, w); f.globalAlpha = 1; this.unhole(S.W / 2, S.H / 2, 9999); },
  ink(x, y, r) { const g = f.createRadialGradient(x, y, r * .2, x, y, r); g.addColorStop(0, 'rgba(6,2,14,.88)'); g.addColorStop(.75, 'rgba(30,8,60,.55)'); g.addColorStop(.9, 'rgba(160,40,220,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); f.fillStyle = g; f.beginPath(); f.arc(x, y, r, 0, 7); f.fill(); this.unhole(x, y, r); },
  tape(x, y, a, len = 120) {
    const w = 30; f.save(); f.globalCompositeOperation = 'destination-out'; f.translate(x, y); f.rotate(a); f.globalAlpha = .9; f.fillRect(-len / 2, -w / 2 - 8, len, w + 16); f.restore();
    b.save(); b.translate(x, y); b.rotate(a); b.shadowColor = 'rgba(0,0,0,.4)'; b.shadowOffsetY = 3 * pr; b.shadowBlur = 4; b.fillStyle = '#58a880'; b.beginPath(); b.moveTo(-len / 2, -w / 2); for (let i = 0; i <= 6; i++) b.lineTo(-len / 2 + (i % 2 ? 4 : 0), -w / 2 + i * w / 6); b.lineTo(len / 2, w / 2); for (let i = 0; i <= 6; i++) b.lineTo(len / 2 - (i % 2 ? 4 : 0), w / 2 - i * w / 6); b.fill(); b.shadowColor = 'transparent'; b.fillStyle = 'rgba(255,255,255,.13)'; for (let i = -len / 2 + 6; i < len / 2 - 4; i += 7) b.fillRect(i, -w / 2, 2, w); b.fillStyle = 'rgba(255,255,255,.2)'; b.fillRect(-len / 2 + 3, -w / 2 + 3, len - 6, 4); b.restore();
    for (let d = -len / 2; d <= len / 2; d += CS / 2) this.cells(x + Math.cos(a) * d, y + Math.sin(a) * d, 12, i => { hurt[i] *= .2; stress[i] = 0; holeG[i] = 0; });
  },
  worst() { const c = []; let mx = .15; for (const v of hurt) if (v > mx) mx = v; if (mx <= .15) return null; for (let i = 0; i < hurt.length; i++) if (hurt[i] >= mx * .75) c.push(i); const i = pick(c); return { x: (i % gw + .5) * CS, y: clamp((i / gw | 0) * CS + CS / 2, 20, S.H - BAND - 20), v: hurt[i] }; },
};
