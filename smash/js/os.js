// 해바라기 OS: 창, 아이콘, 작업 표시줄, 그리고 "떨어져도 그대로 작동하는" 물리 부품.
import { S, rnd, pick, clamp, fx, word, glass } from './stage.js';
import { dmg, setBand } from './damage.js';
import { sfx } from './audio.js';
import { gags } from './gags.js';
import { ICON } from './art.js';
const $ = s => document.querySelector(s), E = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; };
const LO = $('#loose'), WI = $('#wins'), IC = $('#icons'), TB = $('#taskbar'), PI = $('#pieces'), MN = $('#menu');
let TBH = 42; const FLOOR = () => S.H - TBH + 1; // 떨어진 것들은 작업 표시줄 위에 쌓인다
export const os = { wins: [], bodies: [], pieces: [], broken: {}, apps: {}, z: 0, drag: null, tbHp: 8, real: false, cursor: false, popKilled: 0, floor: 42, onEvent: () => { }, on: {} };
export { E };

// ---------- 떨어진 부품 ----------
export function addBody(el, x, y, w, h, a = 0, o = {}) {
  el.classList.add('body-part'); el.style.left = el.style.top = '0px'; el.style.width = w + 'px'; el.style.height = h + 'px'; LO.append(el);
  const b = { el, x, y, w, h, a, vx: o.vx || 0, vy: o.vy || 0, va: o.va || 0, r: (w + h) / 4, burn: el._burn || 0, still: 0, keep: o.keep, tag: o.tag }; el._b = b; os.bodies.push(b);
  if (os.bodies.length > 110) { const i = os.bodies.findIndex(q => !q.keep); if (i >= 0) dropBody(os.bodies[i]); } if (o.tag === 'glyph') { const g = os.bodies.filter(q => q.tag === 'glyph'); if (g.length > 42) dropBody(g[0]); } draw(b); return b;
}
export function dropBody(b) { const i = os.bodies.indexOf(b); if (i >= 0) os.bodies.splice(i, 1); b.el.remove(); }
const draw = b => { b.el.style.transform = `translate(${(b.x - b.w / 2).toFixed(1)}px,${(b.y - b.h / 2).toFixed(1)}px) rotate(${b.a.toFixed(3)}rad)${b.sc && b.sc !== 1 ? ` scale(${b.sc.toFixed(3)})` : ''}`; };
export function detach(el, vx = 0, vy = 0) {
  if (el._b || !el.isConnected) return null; let w = el.offsetWidth; const h = el.offsetHeight, W0 = w; if (!w || !h) return null; if (/^(LI|H2|P)$/.test(el.tagName)) { const g = document.createRange(); g.selectNodeContents(el); w = Math.min(w, g.getBoundingClientRect().width + 20); }
  const r = el.getBoundingClientRect(), win = el.closest('.win')?._w, cs = getComputedStyle(el);
  const ph = E('span'); ph.style.cssText = `width:${W0}px;height:${h}px;flex:${cs.flex};visibility:hidden;display:inline-block;grid-column:${cs.gridColumn}`; if (cs.position === 'absolute') ph.style.display = 'none'; el.replaceWith(ph);
  if (win) { const c = getComputedStyle(win.el); el.style.color ||= c.color; } if (/^(LI|H2|P)$/.test(el.tagName)) el.classList.add('scrap');
  return addBody(el, r.left + r.width / 2 - S.ox, r.top + r.height / 2 - S.oy, w, h, win ? win.a : 0, { vx, vy, va: rnd(-5, 5), keep: el.classList.contains('ico') || el.id === 'start' || el.id === 'clock', tag: el.classList.contains('ico') ? 'icon' : 'part' });
}
function stepBodies(dt) {
  const B = os.bodies, fl = FLOOR(); const n = Math.ceil(dt / .012), h = dt / n;
  for (let s = 0; s < n; s++) {
    for (const b of B) {
      if (b.held || b.still > 30) continue; b.vy += 2100 * h; const c = Math.cos(b.a), q = Math.sin(b.a); b.x += b.vx * h; b.y += b.vy * h; b.a += b.va * h; b.va *= .995;
      let hitN = 0, deep = 0; const m = 1, I = (b.w * b.w + b.h * b.h) / 12;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const rx = (sx * b.w * c - sy * b.h * q) / 2, ry = (sx * b.w * q + sy * b.h * c) / 2, d = b.y + ry - fl; if (d <= 0) continue; hitN++; deep = Math.max(deep, d);
        const vy = b.vy + b.va * rx, vx = b.vx - b.va * ry; b.y -= d * .6;
        if (vy > 0) { const e = vy > 220 ? .32 : 0, j = (1 + e) * vy / (m + rx * rx / I); b.vy -= j; b.va -= j * rx / I; const jt = clamp(vx / (m + ry * ry / I), -j * .55, j * .55); b.vx -= jt; b.va += jt * ry / I; if (vy > 260) sfx.clack(); }
      }
      if (hitN && deep < 2.5 && Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.va) * 20 < 34) { b.still++; b.va *= .8; b.vx *= .8; } else b.still = 0;
      const R = b.r; if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx) * .5; } if (b.x > S.W - R) { b.x = S.W - R; b.vx = -Math.abs(b.vx) * .5; } if (b.y < -400) b.vy = Math.max(b.vy, 0);
    }
    for (let i = 0; i < B.length; i++) for (let k = i + 1; k < B.length; k++) {
      const a = B[i], b = B[k]; if (a.still > 30 && b.still > 30) continue; const dx = b.x - a.x, dy = b.y - a.y, R = (a.r + b.r) * .86; if (Math.abs(dx) > R || Math.abs(dy) > R) continue; const d = Math.hypot(dx, dy) || 1; if (d >= R) continue;
      const nx = dx / d, ny = dy / d, p = (R - d) * .35, ma = a.held ? 0 : 1, mb = b.held ? 0 : 1; a.x -= nx * p * ma; a.y -= ny * p * ma; b.x += nx * p * mb; b.y += ny * p * mb; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { const j = -v * .6; a.vx -= nx * j * ma; a.vy -= ny * j * ma; b.vx += nx * j * mb; b.vy += ny * j * mb; }
      if (p > .4) { a.still = Math.min(a.still, 26); b.still = Math.min(b.still, 26); }
    }
  }
  for (const b of B) if (b.still <= 31) draw(b);
}
export const wake = () => { for (const b of os.bodies) b.still = 0; };

// ---------- 유리째 떨어지는 화면 조각 ----------
export function piece(poly, o = {}) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } const w = x1 - x0, h = y1 - y0; if (w < 6 || h < 6) return;
  const el = E('div', 'piece'); el.style.cssText = `width:${w}px;height:${h}px;clip-path:polygon(${poly.map(([x, y]) => `${(x - x0).toFixed(1)}px ${(y - y0).toFixed(1)}px`).join(',')})`;
  const wall = $('#wall').cloneNode(false); wall.removeAttribute('id'); wall.style.cssText += `;inset:auto;position:absolute;left:${-x0}px;top:${-y0}px;width:${S.W}px;height:${S.H}px;background-image:${getComputedStyle($('#wall')).backgroundImage};background-size:${getComputedStyle($('#wall')).backgroundSize};background-position:${getComputedStyle($('#wall')).backgroundPosition}`; el.append(wall);
  if (!o.bare) for (const win of os.wins) if (!win.min && win.x < x1 && win.y < y1 && win.x + win.w > x0 && win.y + win.h > y0) { const c = win.el.cloneNode(true); c.style.transform = `translate(${win.x - x0}px,${win.y - y0}px) rotate(${win.a}rad)`; c.style.clipPath = ''; const cs = win.el.querySelectorAll('canvas'); c.querySelectorAll('canvas').forEach((k, i) => k.getContext('2d').drawImage(cs[i], 0, 0)); c.querySelectorAll('[id]').forEach(k => k.removeAttribute('id')); el.append(c); }
  const sh = E('div'); sh.style.cssText = `position:absolute;inset:0;background:linear-gradient(${rnd(360)}deg,rgba(255,255,255,.5),transparent 40%,rgba(0,20,40,.3))`; el.append(sh);
  PI.append(el); const p = { el, x: x0, y: y0, z: 0, vx: o.vx || rnd(-90, 90), vy: o.vy ?? -rnd(40, 200), vz: o.vz ?? rnd(30, 200), ax: 0, ay: 0, az: 0, wx: rnd(-2.4, 2.4), wy: rnd(-2.4, 2.4), wz: rnd(-1.6, 1.6), t: 0 }; if (o.slow) { p.vx = rnd(-20, 20); p.vy = 0; p.vz = 20; p.wx = rnd(.3, .9); p.wy *= .2; p.wz = rnd(-.4, .4); }
  os.pieces.push(p); if (os.pieces.length > 16) { os.pieces.shift().el.remove(); }
}
function stepPieces(dt) { for (const p of [...os.pieces]) { p.t += dt; p.vy += 1500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z = Math.min(500, p.z + p.vz * dt); p.ax += p.wx * dt; p.ay += p.wy * dt; p.az += p.wz * dt; if (p.y > S.H + 60) { p.el.remove(); os.pieces.splice(os.pieces.indexOf(p), 1); continue; } p.el.style.transform = `translate3d(${p.x}px,${p.y}px,${p.z}px) rotateX(${p.ax}rad) rotateY(${p.ay}rad) rotateZ(${p.az}rad)`; } }
// 다각형을 부채꼴 조각으로 쪼갠다
export function shatterPoly(poly, n = 5, o) { const cx = poly.reduce((a, p) => a + p[0], 0) / poly.length, cy = poly.reduce((a, p) => a + p[1], 0) / poly.length, k = Math.ceil(poly.length / n); for (let i = 0; i < poly.length; i += k) { const q = [[cx, cy]]; for (let j = 0; j <= k; j++) q.push(poly[(i + j) % poly.length]); const mx = q.reduce((a, p) => a + p[0], 0) / q.length - cx, my = q.reduce((a, p) => a + p[1], 0) / q.length - cy; piece(q, { vx: mx * 5 + rnd(-40, 40), vy: my * 4 - 120, ...o }); } }
// 화면에 구멍을 뚫는다 (배경 + 그 위치의 창)
export function punch(x, y, r, o = {}) {
  if (TBH && y > S.H - TBH - 6) y = S.H - TBH - 6; const poly = o.poly || dmg.poly(x, y, r); if (!o.quiet) o.whole ? piece(poly, { slow: 1 }) : shatterPoly(poly, r > 110 ? 7 : 5);
  for (const w of [...os.wins]) if (!w.min) holeWin(w, poly); if (!o.quiet && !o.whole) dmg.crack(x, y, r * 1.9, 13); const h = dmg.hole(poly);
  if (!o.quiet) { glass(x, y, Math.min(40, 10 + r / 4), 1); sfx.glass(1.3); } gags.bill('액정 구멍', 180000); gags.got('hole'); os.onEvent('hole', h); return h;
}
// ---------- 창 ----------
const OG = 16;
export const toLocal = (w, x, y) => { const dx = x - w.x - OG, dy = y - w.y - OG, c = Math.cos(-w.a), s = Math.sin(-w.a); return [dx * c - dy * s + OG, dx * s + dy * c + OG]; };
const inPoly = (p, x, y) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };
const inWin = (w, x, y, m = 0) => { const [a, b] = toLocal(w, x, y); return a > -m && b > -m && a < w.w + m && b < w.h + m && !(m === 0 && w.holes.some(h => inPoly(h.p, a, b))); };
export const winAt = (x, y) => os.wins.filter(w => !w.min && inWin(w, x, y)).sort((a, b) => b.z - a.z)[0];
const hull = P => { P = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), f = Q => { const h = []; for (const p of Q) { while (h.length > 1 && c(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return [...f(P), ...f([...P].reverse())]; };
function holeWin(w, poly) {
  const p = poly.map(q => toLocal(w, ...q)), xs = p.map(q => q[0]), ys = p.map(q => q[1]); let h = { p, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
  if (h.x1 < 0 || h.y1 < 0 || h.x0 > w.w || h.y0 > w.h) return;
  for (let again = true; again;) { again = false; for (const o of w.holes) if (o.x0 < h.x1 && o.x1 > h.x0 && o.y0 < h.y1 && o.y1 > h.y0) { const q = hull([...h.p, ...o.p]); w.holes.splice(w.holes.indexOf(o), 1); h = { p: q, x0: Math.min(h.x0, o.x0), x1: Math.max(h.x1, o.x1), y0: Math.min(h.y0, o.y0), y1: Math.max(h.y1, o.y1) }; again = true; break; } }
  w.holes.push(h); const M = 24; w.el.style.clipPath = `path(evenodd,"M${-M} ${-M}H${w.w + M}V${w.h + M}H${-M}Z${w.holes.map(h => 'M' + h.p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z').join('')}")`;
  const a = (h.x1 - h.x0) * (h.y1 - h.y0) / (w.w * w.h); hurtWin(w, 12 + a * 90);
}
export function openWin({ app, title, icon, w, h, x, y, cls, hp = 100, pop, build, kind }) {
  const maxH = S.H - TBH - 12; w = Math.min(w, S.W - 12); h = Math.min(h, maxH); const n = os.wins.length;
  const el = E('div', 'win ' + (cls || '')), win = { el, app, title, pop, kind, w, h, a: 0, va: 0, hp, max: hp, stage: 0, holes: [], vy: 0, fallen: false, tilt: 0, z: ++os.z, x: clamp(x ?? (S.W - w) / 2 + (n % 4) * 24 - 30, 4, Math.max(4, S.W - w - 4)), y: clamp(y ?? (S.H - TBH - h) / 2.6 + (n % 4) * 22 - 20, 4, Math.max(4, maxH - h + 6)) };
  el._w = win; el.style.cssText = `width:${w}px;height:${h}px;transform-origin:${OG}px ${OG}px;z-index:${win.z}`;
  const bar = E('div', 'bar', (icon ? ICON[icon] : '') + '<b></b>'); bar.querySelector('b').textContent = title; if (!pop) { const m = E('button', 'brk', '_'); m.setAttribute('aria-label', '최소화'); m.onclick = () => { win.min = true; el.hidden = true; tasks(); }; bar.append(m); }
  const c = E('button', 'brk x', '×'); c.setAttribute('aria-label', '닫기'); c.onclick = () => { if (win.onX && win.onX(c)) return; sfx.click(); closeWin(win); }; bar.append(c); win.in = E('div', 'in'); el.append(bar, win.in); WI.append(el); build?.(win.in, win); os.wins.push(win); drawWin(win);
  el.addEventListener('pointerdown', () => front(win));
  bar.addEventListener('pointerdown', e => { if (e.target.closest('button') || !os.cursor) return; front(win); os.drag = { win, px: e.clientX, py: e.clientY }; win.held = true; e.preventDefault(); });
  const b = app ? os.broken[app] || 0 : 0; if (b) { [...el.querySelectorAll('.brk')].filter(() => Math.random() < b * .13).slice(0, 7).forEach((p, i) => setTimeout(() => os.wins.includes(win) && detach(p, rnd(-80, 80), 0), 250 + i * 60)); win.hp = 100 - b * 18; if (b > 1) { win.stage = 2; win.tilt = pick([-.05, .06, .09]); } }
  tasks(); return win;
}
export const front = w => { if (w.z !== os.z) { w.z = ++os.z; w.el.style.zIndex = w.z; } tasks(); };
export function closeWin(w) { const i = os.wins.indexOf(w); if (i < 0) return; os.wins.splice(i, 1); w.onClose?.(); w.el.remove(); tasks(); }
const drawWin = w => { w.el.style.transform = `translate(${w.x.toFixed(1)}px,${w.y.toFixed(1)}px) rotate(${w.a.toFixed(4)}rad)`; };
export function hurtWin(w, v) {
  if (!os.wins.includes(w)) return; w.hp -= v; const k = w.hp / w.max; if (w.app) os.broken[w.app] = Math.max(os.broken[w.app] || 0, k < .2 ? 3 : k < .5 ? 2 : 1); w.onHit?.(w.app ? os.broken[w.app] : 1, v);
  if (w.hp <= 0) return shatterWin(w);
  if (k < .55 && w.stage < 2) { w.stage = 2; w.tilt = pick([-1, 1]) * rnd(.09, .2); w.va += w.tilt * 14; word(w.x + w.w / 2, w.y + 30, ['삐걱', '덜컹', '기우뚱'], '#fff'); gags.bill('창틀 파손', 45000); }
  if (k < .25 && w.stage < 3) { w.stage = 3; w.fallen = true; w.vy = 0; w.tilt = pick([-1, 1]) * rnd(.03, .1); }
}
export function shatterWin(w) {
  const { x, y, w: W, h: H } = w, cx = x + W / 2, cy = y + H / 2, C = [[x, y], [cx + rnd(-20, 20), y], [x + W, y], [x + W, cy + rnd(-20, 20)], [x + W, y + H], [cx + rnd(-20, 20), y + H], [x, y + H], [x, cy + rnd(-20, 20)]];
  if (os.pieces.length < 12) shatterPoly(C, w.pop ? 4 : 4, { vz: rnd(100, 300) }); w.el.querySelectorAll('.brk').forEach((b, i) => i < 6 && detach(b, rnd(-300, 300), -rnd(100, 400)));
  glass(cx, cy, 24, 1.1); fx.chips(cx, cy, 16, [0xd8d0bf, 0x0c6b6b, 0xffc629, 0xffffff], 420); sfx.glass(1.2); sfx.hit(.6); word(cx, cy, w.pop ? ['속 시원', '꺼져', '안 사요', '닫힘'] : ['와장창', '박살', '우지끈'], '#ffd84a', 0, true);
  closeWin(w); if (w.pop) { os.popKilled++; gags.bill('팝업 강제 종료', 9900); if (os.popKilled >= 10) gags.got('popup'); os.onEvent('pop', w); } else { gags.bill('프로그램 박살', 250000); os.onEvent('winkill', w); }
}
function stepWins(dt) {
  for (const w of os.wins) {
    w.tick?.(); if (w.min) continue; let d = false;
    if (w.stage >= 2 || Math.abs(w.a) > .001 || Math.abs(w.va) > .001) { w.va += (-(w.a - w.tilt) * 60 - w.va * 2.6) * dt; w.a += w.va * dt; d = true; }
    if (w.fallen && !w.held) { const fl = S.H - TBH - w.h + 4; if (w.y < fl) { w.vy += 1900 * dt; w.y += w.vy * dt; if (w.y >= fl) { w.y = fl; if (w.vy > 200) { sfx.hit(.5); S.shake = Math.max(S.shake, 7); word(w.x + w.w / 2, w.y + w.h - 40, ['쿵', '철푸덕']); w.va += rnd(-1.5, 1.5); } w.vy *= -.25; if (Math.abs(w.vy) < 60) w.vy = 0; } d = true; } }
    if (d || w.dirty) { drawWin(w); w.dirty = false; }
  }
}
// ---------- 맞았을 때 ----------
const near = (el, x, y, r) => { const q = el.getBoundingClientRect(), l = q.left - S.ox, t = q.top - S.oy, dx = Math.max(l - x, 0, x - l - q.width), dy = Math.max(t - y, 0, y - t - q.height); return q.width > 0 && dx * dx + dy * dy <= r * r ? Math.hypot(l + q.width / 2 - x, t + q.height / 2 - y) : -1; };
// 진짜 화면 모드: 아이콘 대신 화면 자체를 한 조각 뜯어내 물건으로 만든다
os.rip = function (x, y, size = rnd(60, 120)) {
  if (y > S.H - 20 || dmg.isHole(x, y)) return null; const poly = dmg.poly(x, y, size / 2, 9, .2), x0 = Math.min(...poly.map(p => p[0])), y0 = Math.min(...poly.map(p => p[1])), w = Math.max(...poly.map(p => p[0])) - x0, h = Math.max(...poly.map(p => p[1])) - y0; if (w < 20 || h < 20) return null;
  const el = E('div'), cs = getComputedStyle($('#wall')); el.style.cssText = `background-image:${cs.backgroundImage};background-size:${S.W}px ${S.H}px;background-position:${-x0}px ${-y0}px;clip-path:polygon(${poly.map(([a, b]) => `${(a - x0).toFixed(1)}px ${(b - y0).toFixed(1)}px`).join(',')})`;
  const b = addBody(el, x0 + w / 2, y0 + h / 2, w, h, 0, { vx: rnd(-160, 160), vy: -rnd(60, 260), va: rnd(-5, 5), tag: 'icon' }); punch(x, y, 0, { poly, quiet: true }); gags.bill('화면 조각 이탈', 30000); return b;
};
os.hit = function (x, y, { r = 26, pow = 1, knock = 1, all = false, chance = 1, burn = 0 } = {}) {
  if (os.real && !burn && Math.random() < (all ? (knock > 2 ? 1 : .3) : r > 60 ? .9 : pow >= 1 ? .14 : 0)) for (let i = 0; i < (knock > 2 ? 5 : 1); i++) os.rip(x + rnd(-r, r) * .8, y + rnd(-r, r) * .8);
  const res = { icons: 0, parts: 0, win: null, bodies: 0 }, push = (el) => { const q = el.getBoundingClientRect(), dx = q.left + q.width / 2 - S.ox - x, dy = q.top + q.height / 2 - S.oy - y, d = Math.hypot(dx, dy) || 1; return [dx / d * 240 * knock + rnd(-120, 120) * knock, dy / d * 180 * knock - 240 * knock]; };
  for (const b of os.bodies) { const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy); if (d > r + b.r) continue; res.bodies++; if (knock) { b.still = 0; b.vx += (dx / (d || 1) * 260 + rnd(-90, 90)) * knock; b.vy -= rnd(180, 420) * knock; b.va += rnd(-9, 9) * knock; } if (burn) char(b.el, burn); }
  const ws = os.wins.filter(w => !w.min && inWin(w, x, y, all ? r : 0)).sort((a, b) => b.z - a.z), hitW = all ? ws : ws.slice(0, 1); res.win = hitW[0];
  for (const w of hitW) { const rr = all ? r : r * 1.1; for (const el of w.el.querySelectorAll('.brk')) { if (near(el, x, y, rr) < 0) continue; if (burn) { char(el, burn); if ((el._burn || 0) > .85 && Math.random() < .2) detach(el); } else if (Math.random() < chance) { const v = push(el); if (detach(el, ...v)) { res.parts++; gags.bill('버튼 분실', 12000); } } } if (burn) char(w.el, burn * .5, w); hurtWin(w, pow * 9); }
  if (!ws.length || all) for (const el of IC.querySelectorAll('.ico')) { if (near(el, x, y, r) < 0) continue; if (burn) { char(el, burn); if ((el._burn || 0) > .7 && Math.random() < .2) { detach(el); res.icons++; } } else if (Math.random() < chance + .2) { if (detach(el, ...push(el))) { res.icons++; gags.bill('아이콘 추락', 30000); } } }
  if (TBH && y > S.H - TBH - r) { let n = 0; for (const el of [...TB.querySelectorAll('.brk')]) if (near(el, x, y, r) >= 0) { if (burn) char(el, burn); else if (Math.random() < chance) { if (detach(el, ...push(el))) { n++; gags.bill('작업 표시줄 이탈', 55000); } } } if (y > S.H - TBH && !burn) { os.tbHp -= pow * .5; TB.style.transform = os.tbHp < 5 ? `rotate(${clamp((5 - os.tbHp) * .5, 0, 2.4)}deg)` : ''; } res.parts += n; }
  if (res.icons) os.onEvent('icon', res.icons); return res;
};
export function char(el, v, w) { el._burn = Math.min(1, (el._burn || 0) + v); const k = el._burn; (w ? w.in : el).style.filter = `brightness(${(1 - k * (w ? .5 : .72)).toFixed(2)}) sepia(${(k * .7).toFixed(2)})`; }
// ---------- 작업 표시줄, 메뉴, 아이콘 ----------
let tasksEl, clockEl;
function tasks() { if (!tasksEl) return; const list = os.wins.filter(w => !w.pop); for (const b of [...tasksEl.children]) if (b._w && !list.includes(b._w)) b.remove(); for (const w of list) { let b = w.tb; if (!b) { b = w.tb = E('button', 'brk', (ICON[w.icon || w.app] || '') + '<span></span>'); b._w = w; b.querySelector('span').textContent = w.title; b.onclick = () => { if (w.min) { w.min = false; w.el.hidden = false; front(w); } else if (w.z === os.z) { w.min = true; w.el.hidden = true; tasks(); } else front(w); }; tasksEl.append(b); } b.classList.toggle('on', !w.min && w.z === os.z); } for (const b of [...os.bodies]) if (b.el._w && b.el.tagName === 'BUTTON' && !list.includes(b.el._w)) dropBody(b); }
export function openMenu(at) {
  sfx.click(); if (!MN.hidden) { MN.hidden = true; return; } MN.hidden = false; MN.style.display = 'flex'; if (at) { const r = at.getBoundingClientRect(); MN.style.left = clamp(r.left - S.ox, 4, S.W - 240) + 'px'; MN.style.bottom = clamp(S.H - (r.top - S.oy) + 6, 46, S.H - 220) + 'px'; }
}
export function buildDesk(pc, openApp, power) {
  for (const w of [...os.wins]) closeWin(w); for (const b of [...os.bodies]) dropBody(b); for (const p of os.pieces) p.el.remove(); os.pieces = []; os.broken = {}; os.tbHp = 8; TB.style.transform = ''; document.body.dataset.pc = pc.id; $('#brand').textContent = pc.brand; os.wallSvg = pc.wall; if (!os.real) setWall(`url("data:image/svg+xml,${encodeURIComponent(pc.wall)}")`);
  IC.innerHTML = ''; if (os.real) { TBH = os.floor = os.inset || 0; setBand(TBH); TB.innerHTML = ''; return; } const list = Object.entries(os.apps).filter(([, a]) => a.desk); const cw = 92, ch = 88, rows = Math.max(3, Math.floor((S.H - TBH - 10) / ch));
  list.forEach(([id, a], i) => { const b = mkIcon(id, a, openApp); b.style.left = 8 + (i / rows | 0) * cw + 'px'; b.style.top = 10 + (i % rows) * ch + 'px'; IC.append(b); });
  TB.innerHTML = ''; const s = E('button', 'brk', ICON.sun + '<span>시작</span>'); s.id = 'start'; s.onclick = () => openMenu(s); tasksEl = E('div'); tasksEl.id = 'tasks'; clockEl = E('div', 'brk sunk'); clockEl.id = 'clock'; TB.append(s, tasksEl, clockEl);
  MN.hidden = true; MN.innerHTML = `<h3>${pc.os}</h3>`; for (const [id, a] of Object.entries(os.apps)) { const b = E('button', '', ICON[a.icon || id] + `<span>${a.name}</span>`); b.onclick = () => { MN.hidden = true; openApp(id); }; MN.append(b); } const b = E('button', '', ICON.power + '<span>시스템 종료</span>'); b.onclick = () => { MN.hidden = true; power(); }; MN.append(b);
}
export function mkIcon(id, a, openApp) { const b = E('button', 'ico', ICON[a.icon || id] + `<span>${a.name}</span>`); b._app = id; b.onclick = () => { if (b._b) { gags.got('usebroken'); } openApp(id); }; return b; }
// 배경을 바꾼다. 내 화면 캡처나 사진도 여기로 들어온다.
export function setWall(img, size = 'cover', pos = '50% 100%') { Object.assign($('#wall').style, { backgroundImage: img, backgroundSize: size, backgroundPosition: pos }); IC.hidden = size !== 'cover'; }
let ct = 0; export const clock = { off: 0, rate: 1 };
// ---------- 커서 모드 끌기 ----------
let skipClick = false;
addEventListener('pointerdown', e => { if (!os.cursor) return; if (!MN.hidden && !e.target.closest('#menu,#start')) MN.hidden = true; const el = e.target.closest?.('.body-part'); if (!el || !el._b) return; const b = el._b; os.drag = { b, px: e.clientX, py: e.clientY, mv: 0 }; b.held = true; b.still = 0; b.vx = b.vy = 0; });
addEventListener('pointermove', e => {
  const d = os.drag; if (!d) return; const dx = e.clientX - d.px, dy = e.clientY - d.py; d.px = e.clientX; d.py = e.clientY;
  if (d.win) { const w = d.win; w.x = clamp(w.x + dx, -w.w + 70, S.W - 60); w.y = clamp(w.y + dy, -6, S.H - TBH - 20); w.dirty = true; if (w.stage >= 2) w.va -= dx * .05; } else { const b = d.b; d.mv += Math.abs(dx) + Math.abs(dy); b.x += dx; b.y = Math.min(b.y + dy, FLOOR() - b.h / 2); b.vx = b.vx * .6 + dx * 60 * .4; b.vy = b.vy * .6 + dy * 60 * .4; b.va = dx * .2; draw(b); wake(); b.still = 0; }
});
const up = () => { const d = os.drag; if (!d) return; os.drag = null; if (d.win) { d.win.held = false; d.win.vy = 0; } else { d.b.held = false; if (d.mv > 8) { skipClick = true; setTimeout(() => skipClick = false, 30); } } };
addEventListener('pointerup', up); addEventListener('pointercancel', up);
LO.addEventListener('click', e => { if (skipClick) { e.stopPropagation(); e.preventDefault(); return; } const el = e.target.closest('.body-part'); if (el && el._b?.tag === 'part') gags.got('usebroken'); }, true);
// ---------- 프레임 ----------
os.step = dt => {
  stepWins(dt); stepBodies(Math.min(dt, .033)); stepPieces(dt); ct -= dt;
  if (ct < 0 && clockEl) { ct = .5; const n = new Date(Date.now() + clock.off); let s = n.toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' }); const p = dmg.percent(); if (p > 45 && Math.random() < .35) s = pick(['퇴근 시간', '오전 99:99', '배꼽시계', '몰라요', '점심 먹을 때']); clockEl.textContent = s; }
};
