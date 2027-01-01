// 모든 주문이 실제로 깰 수 있는지 봇으로 확인: node test.mjs
import { Sim, DT, bowlX, SURF } from './js/sim.js';
import { ORDERS, FOODS, SAUCES, TASTE, SKEYS, FKEYS, makeEndless } from './js/data.js';
import assert from 'node:assert';
for (const f of FKEYS) assert.equal(TASTE[f].length, SKEYS.length, f);
function play(lv, rnd, jitter = 0) {
  const s = new Sim({ ...lv, t0: rnd() * 6 }, FOODS[lv.food], SAUCES); let plan = 0, next = 0, relAt = -1, n = 0;
  while (s.state !== 'done' && n++ < 120 * 60) {
    const w = lv.dips[s.dip], b = lv.bowls.find(b => b.s === w.s);
    if (s.state === 'ready' && rnd() < 0.03) { s.press(); relAt = -1; }
    if (s.state === 'hang' && s.strands && s.vy > -0.5 && s.idle > 0.3 && rnd() < 0.05) { s.press(); relAt = -1; }
    if (s.state === 'fall') {
      if (s.y > 15) { if (s.t > next) { plan = rnd() * 9 - 4.5; next = s.t + 0.5 + rnd(); } s.steer(plan); }
      else s.steer(bowlX(b, s.bt));
      const p = s.predict();
      if (relAt < 0 && p.b >= 0 && lv.bowls[p.b] === b && p.coat >= w.p / 100) relAt = s.t + jitter * rnd();
      if (relAt >= 0 && s.t >= relAt) s.release();
    }
    s.step();
  }
  return s;
}
// 앞을 내다보고 피하는 봇(사람처럼 보고 피하는 상황)
function smart(lv, rnd) {
  const s = new Sim({ ...lv, t0: rnd() * 6 }, FOODS[lv.food], SAUCES); let n = 0, think = 0;
  const look = tx => { const c = Object.assign(Object.create(Sim.prototype), s, { events: [], results: [], seeds: [] }); c.steer(tx); let i = 0;
    while (c.state === 'fall' && c.y > SURF + 1 && i < 130) { c.step(); i++; } return c.state === 'fall' ? 999 : i; };
  while (s.state !== 'done' && n++ < 120 * 60) {
    const w = lv.dips[s.dip], b = lv.bowls.find(b => b.s === w.s), bx = bowlX(b, s.bt);
    if ((s.state === 'ready' || (s.state === 'hang' && s.strands && s.idle > 0.6)) && n % 30 === 0) s.press();
    if (s.state === 'fall') {
      if (--think < 0) { think = 12; let best = -1, bt = s.tx; for (const tx of [s.tx, bx, -5, -3.5, -2, 0, 2, 3.5, 5]) { const v = look(tx) - Math.abs(tx - bx) * (s.y < 20 ? 4 : 0.5); if (v > best) { best = v; bt = tx; } } s.steer(bt); }
      const p = s.predict(); if (p.b >= 0 && lv.bowls[p.b] === b && p.coat >= w.p / 100) s.release();
    }
    s.step();
  }
  return s;
}
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const part = process.argv[2] || 'all', N = part === 'all' ? 30 : 60;
if (part !== 'endless') {
const rows = ORDERS.map((lv, i) => {
  let win = 0, three = 0, late = 0, why = {};
  for (let k = 0; k < N; k++) { const s = smart(lv, rnd); win += s.stars() > 0 && s.results.length === lv.dips.length; three += s.stars() === 3 && s.results.length === lv.dips.length; const f = s.events.find(e => e.type === 'fail'); const w = f ? f.why : s.results.at(-1)?.tag; why[w] = (why[w] || 0) + 1; }
  return { n: i + 1, win: +(win / N).toFixed(2), three: +(three / N).toFixed(2), why: JSON.stringify(why) };
});
console.table(rows); for (const r of rows) assert(r.win > 0, '깰 수 없는 주문 ' + r.n);
}
if (part !== 'orders') {
let ew = 0; for (let n = 0; n < 120; n++) { const lv = makeEndless(n % 30, rnd); let ok = 0; for (let k = 0; k < 12 && !ok; k++) ok = smart(lv, rnd).stars() > 0; if (!ok) { const why = []; for (let k = 0; k < 40; k++) { const s = smart(lv, rnd); why.push(s.stars() ? 'OK' : s.events.find(e => e.type === 'fail')?.why || s.results.at(-1)?.tag); } const c = {}; why.forEach(w => c[w] = (c[w] || 0) + 1); console.log('hard', n % 30, JSON.stringify(c), JSON.stringify([lv.food, lv.noodle, lv.H, lv.dips, lv.hz.map(h => h.t + Math.round(h.y ?? h.y0) + '@' + (h.x ?? h.side ?? ''))])); ok = c.OK ? 1 : 0; } ew += ok; }
console.log('endless solvable', ew, '/ 120');
}
// 손 떼는 타이밍 여유(실시간, 슬로모션 제외)
for (const c of ['ramen', 'jjol', 'udon']) { const lv = { ...ORDERS[0], H: 36, noodle: c }, r = { 3: 0, 2: 0, 1: 0 };
  for (let rt = 60; rt < 500; rt++) { const s = new Sim(lv, FOODS.mandu, SAUCES); s.press(); for (let i = 0; i < 600 && s.state !== 'done'; i++) { if (i === rt) s.release(); s.step(); } const st = s.stars(); if (st) r[st] += 1000 / 120; }
  console.log(c, 'window ms', r); }
