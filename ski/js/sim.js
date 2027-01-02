// 게임 규칙. 그래픽을 전혀 모르므로 node 에서도 그대로 돌릴 수 있다 (tools/bot.mjs).
import { SECTIONS, FINISH, VILLAINS } from './data.js';
import { half, slopeAt } from './terrain.js';

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const part = (ds, dx, r = 0.5, h = 1.7, o = {}) => ({ ds, dx, r, h, on: true, ...o });

// ── 빌런별 모양과 행동 ────────────────────────────────
// make(e, g): 몸 배치, tick(e, dt, g): 매 프레임, shout(e, g): 소리쳤을 때
export const KINDS = {
  ramen: { make: e => { e.parts = [part(0, 0, 0.75, 1.1)]; } },
  seals: {
    make: (e, g) => {
      const n = 6, hole = 1 + Math.floor(g.r() * 4); e.parts = [];
      for (let i = 0; i < n; i++) if (i !== hole && !(i === hole + 1)) e.parts.push(part(g.r() * 0.8, (i - 2.5) * 2.1, 0.6, 1.0, { i }));
      e.x = clamp(e.x, -4, 4);
    },
    shout: (e, g) => { const p = e.parts[Math.floor(g.r() * e.parts.length)]; p.up = 1; },
  },
  snail: {
    make: (e, g) => { e.vs = 3.5; e.ph = g.r() * 6; e.parts = [part(0, 0, 0.6)]; },
    tick: (e, dt, g) => {
      if (e.react) { e.vx = clamp((g.p.x - e.x) * 1.6, -3.6, 3.6); e.vs = 5; } else e.vx = Math.sin(e.t * 0.9 + e.ph) * 2.2;
    },
  },
  bullet: {
    make: e => { e.vs = 0; e.parts = [part(0, 0, 0.55)]; e.behind = true; },
    tick: (e, dt, g) => {
      const d = g.p.s - e.s;
      e.vs = d > 0 ? Math.max(g.p.v + 9, 24) : 31;
      if (d > 20) e.x += clamp(g.p.x - e.x, -2.2 * dt, 2.2 * dt);  // 끝까지 따라오진 않는다
    },
  },
  couple: {
    make: e => { e.vs = 5; e.w = 1.9; e.parts = [part(0, -1.9, 0.5), part(0, 1.9, 0.5), part(0, 0, 1.3, 1.1, { link: 1 })]; },
    tick: (e, dt) => {
      e.vx = Math.sin(e.t * 0.7) * 1.2;
      if (e.react) { e.w = Math.min(3.4, e.w + dt * 3.5); e.parts[2].on = false; }
      e.parts[0].dx = -e.w; e.parts[1].dx = e.w;
    },
  },
  kids: {
    make: (e, g) => { e.dir = g.r() < .5 ? 1 : -1; e.x = -e.dir * 7; e.vs = 1.2; e.parts = [part(0, 0, 0.5)]; for (let i = 1; i < 6; i++) e.parts.push(part(-i * 0.25, -e.dir * i * 1.35, 0.42, 1.1, { kid: 1, i })); },
    tick: (e, dt, g) => { e.vx = e.react ? 0 : e.dir * 3.1; if (e.react) e.vs = 0; },
  },
  tuber: {
    make: (e, g) => { e.vs = 8; e.ph = g.r() * 6; e.parts = [part(0, 0, 0.55)]; },
    tick: (e, dt, g) => { e.vx = e.react ? clamp((g.p.x - e.x) * 1.2, -2.8, 2.8) : Math.sin(e.t * 1.1 + e.ph) * 3; },
  },
  gimbap: {
    make: (e, g) => { e.vs = 9; e.ph = g.r() * 6; e.r = 0.8; e.parts = [part(0, 0, 0.8, 1.6)]; },
    tick: (e, dt) => { e.r = Math.min(1.9, e.r + dt * 0.16); e.parts[0].r = e.r; e.parts[0].h = e.r * 2; e.vx = Math.sin(e.t * 1.3 + e.ph) * 4; },
  },
  board: {
    make: (e, g) => { e.vs = 7; e.dir = g.r() < .5 ? 1 : -1; e.x = -e.dir * 6; e.parts = [part(0, 0, 0.6, 0.5, { board: 1 }), part(-9, -e.dir * 1.5, 0.5)]; },
    tick: (e, dt, g) => { const w = half(e.s) - 1; e.vx = e.dir * 3.6; if (e.x * e.dir > w) e.dir *= -1; },
  },
  hiker: { make: e => { e.vs = -1.2; e.parts = [part(0, 0, 0.6)]; } },
  rider: {
    make: (e, g) => { e.dir = g.r() < .5 ? 1 : -1; e.wait = true; e.x = -e.dir * 15; e.parts = [part(0, -0.75, 0.6, 1.8), part(0, 0.75, 0.6, 1.8)]; },
    tick: (e, dt, g) => { if (e.wait && e.s - g.p.s < 46) { e.wait = false; g.say(e, 'say', true); } e.vx = e.wait ? 0 : e.dir * 8.5; },
  },
  camp: { make: e => { e.parts = [part(0, 0, 1.2, 1), part(.3, -1.6, 0.5, 1.1), part(-.3, 1.6, 0.5, 1.1), part(-1.4, 0.2, 0.5, 1.1)]; } },
  propose: { make: e => { e.parts = [part(0, -0.6, 0.6), part(0, 0.7, 0.6)]; } },
  workshop: {
    make: e => { e.x = clamp(e.x, -3, 3); e.parts = []; for (let i = 0; i < 7; i++) e.parts.push(part(0, (i - 3) * 1.35, 0.6, 1.8, { i })); e.parts.push(part(9, 0, 0.5, 1.7, { cam: 1 })); },
    tick: (e, dt) => {
      // 소리치면 한참 떠 있는 점프 (그 아래로 통과)
      e.jump = e.react ? Math.max(0, Math.sin(Math.min(1, e.react / 2.0) * Math.PI)) * 2.9 : 0;
      for (const p of e.parts) if (!p.cam) p.lift = e.jump;
    },
  },
  gorani: {
    make: (e, g) => { e.dir = g.r() < .5 ? 1 : -1; e.wait = true; e.x = -e.dir * 14; e.parts = [part(0, 0, 0.8, 1.4)]; },
    tick: (e, dt, g) => {
      if (e.wait && e.s - g.p.s < 52) { e.wait = false; g.say(e, 'say', true); g.emit('gorani', { e }); }
      e.vx = e.wait || (e.react && e.react < 2.2) ? 0 : e.dir * 9;
    },
  },
  golfer: { make: e => { e.parts = [part(0, 0, 0.5), part(0.2, 0.9, 0.7, 1.3, { swing: 1 })]; } },
  groomer: { make: e => { e.vs = -2; e.parts = [part(0, -1.3, 1.4, 3), part(0, 1.3, 1.4, 3), part(-1.8, -1.6, 1.1, 1.2), part(-1.8, 1.6, 1.1, 1.2)]; } },
  airpod: {
    make: (e, g) => { e.ph = g.r() * 6; e.x = clamp(e.x, -4, 4); e.parts = [-4.2, -1.4, 1.4, 4.2].map((dx, i) => part((i % 2) * .7, dx, .55, .9)); },
    tick: e => { e.vx = e.react ? 0 : Math.sin(e.t * .8 + e.ph) * 1.5; },
  },
  dogs: {
    make: (e, g) => { e.dir = g.r() < .5 ? 1 : -1; e.x = -e.dir * 7; e.vs = 2; e.parts = [part(0, 0, .5), part(.5, 2, .45, .9, { dog: 1 }), part(-.3, 2.8, .45, .9, { dog: 1 }), part(.3, 3.7, .45, .9, { dog: 1 }), part(.1, 1.1, .5, .8, { link: 1 })]; },
    tick: (e, dt, g) => {
      if (e.react) e.dir += clamp(Math.sign(g.p.x - e.x) - e.dir, -3 * dt, 3 * dt); else if (e.x * e.dir > half(e.s) - 5) e.dir *= -1;
      e.lead = (e.lead ?? e.dir) + clamp(Math.sign(e.dir) - (e.lead ?? e.dir), -4 * dt, 4 * dt); e.vx = e.dir * (e.react ? 4.2 : 3);
      [2, 2.8, 3.7].forEach((d, i) => { e.parts[i + 1].dx = e.lead * d; }); e.parts[4].dx = e.lead * 1.1;
    },
  },
  fight: {
    make: (e, g) => { e.x = clamp(e.x * .3, -2, 2); e.parts = [part(0, -5, .5), part(1.6, -5.8, .5), part(0, 5, .5), part(-1.6, 5.8, .5)]; e.luck = g.r(); },
    tick: (e, dt, g) => { if (!e.splat && g.mode === 'run' && Math.abs(e.s - g.p.s) < 1.2 && Math.abs(e.x - g.p.x) < 7 && (e.react || e.luck < .45)) { e.splat = true; g.emit('splat', { big: !!e.react }); } },
  },
  sun: { make: e => { e.parts = [part(0, 0, .95, .75)]; } },
  snowman: { soft: true, make: e => { e.parts = [part(0, 0, 0.7, 1.8, { man: 1 }), part(0.6, 1.9, 0.4, 1.1, { kid: 1 })]; } },
  ramp: { soft: true, make: e => { e.parts = [part(0, 0, 1.6, 1)]; } },
};

// 코스별 등장 목록. [이름, 가중치]. 새 빌런은 KINDS 에 행동을 넣고 여기 이름을 추가하면 나온다.
const POOL = [
  [['ramen', 3], ['snail', 3], ['ramp', 3], ['snowman', 3], ['hiker', 3]],
  [['ramen', 2], ['couple', 3], ['golfer', 2], ['tuber', 3], ['bullet', 3], ['ramp', 3], ['gorani', 2], ['hiker', 1], ['camp', 2], ['snowman', 1], ['sun', 3], ['airpod', 3], ['dogs', 3]],
  [['seals', 5], ['bullet', 3], ['board', 3], ['gimbap', 3], ['rider', 3], ['gorani', 2], ['ramp', 3], ['tuber', 2], ['couple', 2], ['camp', 2], ['snail', 2], ['fight', 3], ['airpod', 2], ['dogs', 2], ['sun', 2]],
  [['kids', 5], ['snail', 4], ['seals', 3], ['bullet', 3], ['gimbap', 3], ['rider', 2], ['couple', 3], ['board', 2], ['gorani', 2], ['ramp', 3], ['golfer', 1], ['camp', 2], ['groomer', 2], ['fight', 3], ['dogs', 3], ['airpod', 2]],
];
// 한 판에 한 번씩은 꼭 나오는 명장면 [구간 비율, 이름]
const SETPIECES = [[0.30, 'propose'], [0.52, 'workshop'], [0.66, 'camp'], [0.80, 'groomer'], [0.9, 'workshop']];
// 곁들임: 큰 것 옆에 작은 것이 하나 더
const SIDE = ['ramen', 'snail', 'snowman', 'hiker', 'golfer', 'sun'];

export const TARGETS = ['spa', 'lift', 'friend', 'store', 'car'];
export const TARGET_X = [-19, -9.5, 0, 9.5, 19];
export const TARGET_S = FINISH + 82;

export class Sim {
  constructor(seed = Date.now(), opt = {}) {
    this.seed = seed; this.r = rng(seed); this.course = rng(seed ^ 0x5ca1ab1e); this.ev = []; this.ents = []; this.id = 0;
    this.p = { s: 0, x: 0, v: 5, vx: 0, y: 0, vy: 0, dir: 0 };
    this.mode = 'run'; this.appealed = false; this.t = 0; this.mental = 3; this.score = 0; this.combo = 0; this.comboT = 0;
    this.shoutT = 9; this.shoutCd = 0; this.inv = 0; this.log = []; this.met = new Set(); this.sec = -1;
    this.near = 0; this.maxV = 0; this.nextS = 62; this.lastType = ''; this.money = 0; this.air = 0;
    const D = this.day = opt.day || {}; this.sets = SETPIECES.map(([k, n], i) => [k * FINISH, D.sets?.[i] || n]); this.queue = opt.queue || null; this.order = opt.order;
  }
  emit(t, o = {}) { this.ev.push({ t, ...o }); }
  say(e, kind, force) {
    const V = VILLAINS[e.type]; if (!V) return;
    const a = V[kind]; this.emit('say', { e, kind, text: a[Math.floor(this.r() * a.length)], force });
  }
  section() { let i = 0; while (i + 1 < SECTIONS.length && this.p.s >= SECTIONS[i + 1].from) i++; return i; }

  add(type, s, x) {
    const e = { id: ++this.id, type, s, x, vs: 0, vx: 0, t: this.r() * 3, react: 0, parts: [], hit: false, passed: false, talked: false };
    KINDS[type].make(e, this); this.ents.push(e); return e;
  }
  pick(pool) {
    const B = this.day.boost; if (B) pool = [...pool.map(a => [a[0], a[1] * (B[a[0]] || 1)]), ...(this.day.early || []).filter(n => !pool.some(a => a[0] === n)).map(n => [n, 5])];
    let sum = 0; for (const a of pool) sum += a[0] === this.lastType ? 0 : a[1];
    let k = this.r() * sum;
    for (const a of pool) { if (a[0] === this.lastType) continue; if ((k -= a[1]) <= 0) return a[0]; }
    return pool[0][0];
  }
  spawn() {
    while (this.nextS < this.p.s + 130 && this.nextS < FINISH - 45) {
      const s = this.nextS, sec = SECTIONS.findLastIndex(c => s >= c.from), S = SECTIONS[sec];
      let type;
      if (this.queue?.length) type = this.queue.shift();
      else if (this.sets.length && s > this.sets[0][0]) type = this.sets.shift()[1];
      else type = this.pick(POOL[sec]);
      this.lastType = type;
      const x = (this.r() * 2 - 1) * 7;
      if (type === 'bullet') this.add('bullet', this.p.s - 60, this.p.x);
      else if (type === 'ramp') {
        this.add('ramp', s, x * 0.7);
        if (sec > 0) { const e = this.add('seals', s + 12 + S.vmax * 0.25, 0); e.air = true; }
      } else {
        const e = this.add(type, s, x);
        // 큰 빌런은 혼자, 작은 빌런은 반대편에 하나 더
        const small = ['ramen', 'snail', 'hiker', 'golfer', 'snowman', 'couple', 'tuber', 'gimbap', 'sun'].includes(type);
        if (small && this.r() < 0.2 + sec * 0.2) {
          const t2 = this.day.side && this.r() < .7 ? this.day.side : SIDE[Math.floor(this.r() * SIDE.length)];
          const x2 = e.x > 0 ? e.x - 7 - this.r() * 3 : e.x + 7 + this.r() * 3;
          this.add(t2, s + 3 + this.r() * 8, clamp(x2, -8.5, 8.5));
        }
      }
      if (sec > 1 && type !== 'bullet' && type !== 'workshop' && this.r() < 0.07 * sec) this.add('bullet', this.p.s - 75, this.p.x);
      this.nextS += S.gap[0] + this.r() * (S.gap[1] - S.gap[0]) + (type === 'ramp' ? 14 : 0);
    }
  }

  shout() {
    if (this.mode !== 'run' || this.shoutCd > 0) return false;
    this.shoutCd = 2.4; this.shoutT = 0; this.emit('shout');
    for (const e of this.ents) {
      const d = e.s - this.p.s;
      if (e.react || e.type === 'ramp' || d < -12 || d > 42) continue;
      e.react = 0.001; KINDS[e.type].shout?.(e, this); this.say(e, 'hey', true);
    }
    return true;
  }

  step(dt) {
    this.t += dt; this.shoutT += dt; this.shoutCd = Math.max(0, this.shoutCd - dt); this.inv = Math.max(0, this.inv - dt);
    if ((this.comboT -= dt) < 0) this.combo = 0;
    const p = this.p;
    if (this.mode === 'run') this.movePlayer(dt);
    else if (this.mode === 'crash') {              // 미끄러지는 중
      p.v *= Math.exp(-2.2 * dt); p.s += p.v * dt; p.x = clamp(p.x + p.vx * dt, -9.3, 9.3); p.vx *= Math.exp(-2 * dt);
      this.crashT += dt;
    } else return;
    if (p.s < FINISH) { const r = this.r; this.r = this.course; this.spawn(); this.r = r; } // 코스 배치는 따로 뽑아서 플레이와 상관없이 같은 씨앗이면 같은 코스
    for (const e of this.ents) {
      e.t += dt; if (e.react) e.react += dt;
      KINDS[e.type].tick?.(e, dt, this);
      if (!e.hit || KINDS[e.type].soft) { e.s += e.vs * dt; e.x += e.vx * dt; }
      const wide = ['rider', 'gorani', 'kids', 'board'].includes(e.type) ? 40 : half(e.s) - 0.8;
      e.x = clamp(e.x, -wide, wide);
      const d = e.s - p.s;
      if (!e.talked && d < 38 && d > 0 && !e.wait && VILLAINS[e.type]) { e.talked = true; this.say(e, 'say'); }
      if (e.type === 'bullet' && !e.talked) { e.talked = true; this.emit('behind', { e }); this.say(e, 'say', true); }
      if (this.mode === 'run') this.touch(e);
    }
    this.ents = this.ents.filter(e => e.type === 'bullet' ? e.s < p.s + 90 && e.s > p.s - 90 : e.s > p.s - 25);
  }

  movePlayer(dt) {
    const p = this.p, base = p.s > FINISH, S = SECTIONS[this.section()], i = this.section();
    if (i !== this.sec && !base) { this.sec = i; this.emit('section', { i }); }
    if (base && !this.inBase) { this.inBase = true; this.ents = this.ents.filter(e => e.type === 'bullet'); this.emit('base'); }
    const onSnow = p.y <= 0;
    const want = p.dir * (6.5 + p.v * 0.3) * (onSnow ? 1 : 0.45), grip = (onSnow ? 62 : 22) * (this.day.grip || 1);
    p.vx += clamp(want - p.vx, -grip * dt, grip * dt);
    const turn = Math.min(1, Math.abs(p.vx) / 11);
    if (base) {
      // 평지: 직진하면 거의 안 줄고, 지그재그로 타면 눈에 띄게 준다
      p.v -= (0.5 + Math.abs(p.vx) * 0.26) * dt;
    } else if (onSnow) {
      const top = S.vmax * (slopeAt(p.s) / 0.3 * 0.25 + 0.75) * (1 - 0.3 * turn);
      p.v += clamp(top - p.v, -9 * dt, 4.2 * dt);
    }
    p.v = Math.max(0, p.v); this.maxV = Math.max(this.maxV, p.v);
    p.s += p.v * dt; p.x += p.vx * dt;
    if (!onSnow || p.vy > 0) { p.vy -= 15 * (this.day.grav || 1) * dt; p.y += p.vy * dt; this.air += dt; if (p.y <= 0) { p.y = 0; p.vy = 0; this.emit('land', { air: this.air }); if (this.air > .7) this.gain(60, '착지 (운)'); this.air = 0; } }
    const w = half(p.s) - 0.5;
    if (Math.abs(p.x) > w && p.s < FINISH + 70) { p.x = Math.sign(p.x) * w; if (Math.abs(p.vx) > 4) this.emit('net', { side: Math.sign(p.x) }); p.vx *= -0.55; p.v *= 0.93; }
    this.score += p.v * dt * 0.6;
    if (base) {
      if (p.v < 2.2) return this.finish('stop');
      if (p.s > TARGET_S - 2 && p.s < TARGET_S + 3) { const k = TARGET_X.findIndex(x => Math.abs(x - p.x) < 2.9); if (k >= 0) return this.finish(this.order ? this.order[k] : TARGETS[k]); }
      if (p.s > TARGET_S + 30) return this.finish('road');
    }
  }

  gain(n, why) { this.score += n; this.emit('gain', { n, why }); }

  touch(e) {
    const p = this.p, K = KINDS[e.type];
    if (e.hit) return;
    let min = 99, ahead = true;
    for (const q of e.parts) {
      if (!q.on) continue;
      const ds = e.s + q.ds - p.s, dx = e.x + q.dx - p.x;
      if (ds < -0.9 === false) ahead = false;
      const reach = 0.5 + Math.min(q.r, 0.8), under = (q.lift || 0) > 1.3, over = p.y > q.h;
      if (Math.abs(ds) < reach + 0.2 && Math.abs(dx) < q.r + 0.4 && !under && !over) {
        if (e.type === 'ramp') { e.hit = true; p.vy = 6.2 + p.v * 0.09; p.y = 0.05; this.air = 0; this.emit('jump', { e }); return; }
        if (e.type === 'snowman' && q.man) { e.hit = true; q.on = false; this.met.add('snowman'); this.emit('snowman', { e }); this.gain(30, '뽀득이 파괴'); return; }
        if (this.inv <= 0) return this.crash(e, q);
      }
      if (Math.abs(ds) < 1.2) { const gap = Math.abs(dx) - q.r - 0.4; e.close = Math.min(e.close ?? 99, under ? 0 : over ? 0.3 : Math.max(0, gap)); if (under) e.under = true; if (over) e.over = true; }
    }
    const last = e.type === 'bullet' ? e.s > p.s + 1.5 : Math.max(...e.parts.map(q => q.ds)) + e.s < p.s - 1;
    if (last && !e.passed && e.type !== 'ramp') {
      e.passed = true; this.met.add(e.type);
      if ((e.close ?? 99) < 1.35 && this.inv <= 0) {
        this.combo++; this.comboT = 6; this.near++; const n = 50 * Math.min(this.combo, 10);
        this.score += n; this.emit('near', { e, n, combo: this.combo, how: e.under ? 'under' : e.over ? 'over' : 'side' });
        this.say(e, 'pass', true);
        if (e.type === 'camp' && this.mental < 3) { this.mental++; this.emit('heal', { e }); }
      }
    }
  }

  // 과실비율 판정. 내 과실이 50 이상이면 멘탈이 깎인다.
  crash(e, q) {
    const p = this.p, V = VILLAINS[e.type], why = [];
    let f = V.f; this.tipShout = false;
    if (e.type !== 'bullet' && f < 100) {
      if (this.shoutT < 2.6) { f -= 30; why.push('소리침 -30'); } else if (!this.log.length || f >= 50) this.tipShout = true;
      if (p.v > SECTIONS[this.section()].vmax * 0.96) { f += 10; why.push('과속 +10'); }
      if (p.y > 0.3) { f += 10; why.push('공중에서 +10'); }
    }
    f = clamp(Math.round(f / 10) * 10, 0, 100);
    const guilty = f >= 50, pay = guilty ? 0 : (60 - f) * 5;
    e.hit = true; e.passed = true; this.met.add(e.type); this.combo = 0;
    if (guilty) this.mental--; else { this.money += pay; this.score += pay; }
    const law = V.law[Math.floor(this.r() * V.law.length)];
    const c = { tip: this.tipShout && f >= 50 && f - 30 < 50, e, q, type: e.type, f, guilty, pay, why, law, v: p.v, mental: this.mental, s: p.s };
    this.log.push({ type: e.type, f, pay, law }); this.mode = 'crash'; this.crashT = 0; p.y = 0; p.vy = 0;
    p.v *= 0.75; if (e.type === 'bullet') p.v += 8;
    this.emit('crash', c);
  }
  // 이의 있음! 한 판에 한 번. 이기면 과실이 뒤집혀 멘탈을 돌려받고, 지면 괘씸죄만 붙는다.
  appeal() {
    const l = this.log[this.log.length - 1];
    if (this.mode !== 'crash' || this.appealed || !l || l.f < 50) return null;
    this.appealed = true; const win = this.r() < 0.6; l.appeal = win ? 'win' : 'lose';
    if (win) { l.f = Math.min(100 - l.f, 40); l.pay = (60 - l.f) * 5; this.mental++; this.money += l.pay; this.score += l.pay; } else l.f = Math.min(100, l.f + 10);
    return { win, f: l.f, pay: l.pay, guilty: !win, mental: this.mental };
  }
  // 판정 화면이 끝나면 호출
  resume() {
    if (this.mode !== 'crash') return;
    if (this.mental <= 0) return this.finish('patrol');
    const p = this.p; this.mode = 'run'; p.v = Math.max(p.v, 7); p.vx = 0; this.inv = 1.8;
    this.ents = this.ents.filter(e => !e.hit && (e.s < p.s - 3 || e.s > p.s + 20)); this.emit('resume');
  }
  // 끝까지 내려오면 남은 멘탈과 무사고에 점수를 준다
  finish(id) {
    this.mode = 'end'; this.ending = id; this.bonus = id === 'patrol' ? 0 : this.mental * 500 + (this.log.length ? 0 : 1500); this.score += this.bonus; this.emit('end', { id });
  }
}
