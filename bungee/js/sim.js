// 순수 물리·판정. 화면과 분리되어 있어 node 에서 그대로 테스트할 수 있다.
export const SURF = 3.2;      // 소스 표면 높이
export const FLOOR = 0.25;    // 그릇 바닥 높이
export const FH = 2.2;        // 음식 키
export const BR = 1.9;        // 그릇 반지름
export const XLIM = 6.2;
export const DT = 1 / 120;
const GRAV = 26;

export const NOODLES = {
  ramen: { name: '라면 사리', k: 14, c: 0.5, color: 0xffd75e, r: 0.07 },
  jjol: { name: '쫄면', k: 7, c: 0.35, color: 0xffb36b, r: 0.06 },
  udon: { name: '우동 면', k: 30, c: 0.9, color: 0xfff3dc, r: 0.12 },
};

export function bowlX(b, t) { return b.x + (b.amp ? b.amp * Math.sin(b.sp * t + (b.ph || 0)) : 0); }
export function flyPos(h, t) { return [h.x + h.amp * Math.sin(h.sp * t + (h.ph || 0)), h.y + 0.5 * Math.sin(h.sp * 2.3 * t)]; }
export function jugOn(h, t) { const p = (t + (h.ph || 0)) % (h.on + h.off); return p < h.on; }
// 0 = 들어가 있음, 1 = 끝까지 뻗음. 뻗기 직전 0.5초는 예고 동작.
export function biteExt(h, t) {
  const p = ((t + (h.ph || 0)) % h.per) / h.per;
  if (p < 0.1) return p / 0.1;
  if (p < 0.45) return 1;
  if (p < 0.55) return 1 - (p - 0.45) / 0.1;
  return 0;
}
export function biteWarn(h, t) { return ((t + (h.ph || 0)) % h.per) / h.per > 1 - 0.55 / h.per; }

export class Sim {
  constructor(level, food, sauces) {
    this.lv = level; this.food = food; this.sauces = sauces;
    this.noodle = NOODLES[level.noodle || 'ramen'];
    this.t = level.t0 || 0; this.bt = this.t; // bt: 그릇 시계. 음식이 가까워지면 느려지다 멈춘다
    this.x = 0; this.vx = 0; this.tx = 0;
    this.y = level.H; this.vy = 0;
    this.top = level.H; this.anchor = level.H;
    this.state = 'ready'; this.L = 0;
    this.dip = 0; this.results = []; this.strands = 3;
    this.events = []; this.seeds = (level.seeds || []).map(s => ({ x: s[0], y: s[1], got: false }));
    this.got = 0; this.maxDepth = 0; this.inBowl = -1; this.idle = 0; this.diveTime = 0; this.catches = 0;
  }
  ev(type, data = {}) { this.events.push({ type, ...data }); }
  press() {
    if (this.state === 'ready') { this.state = 'fall'; this.vy = 5; this.ev('jump'); return true; }
    if (this.state === 'hang' && this.strands > 0) { this.state = 'fall'; this.ev('let'); return true; }
    return false;
  }
  release() {
    if (this.state !== 'fall') return;
    const d = this.anchor - this.y;
    if (d < 3.5) { this.state = 'back'; this.ev('chicken'); return; }
    this.L = d; this.strands--; this.catches++; this.state = 'hang'; this.idle = 0;
    this.ev('catch', { v: -this.vy });
  }
  steer(x) { this.tx = Math.max(-XLIM, Math.min(XLIM, x)); }

  // 세로 가속도. 예측과 실제가 같은 함수를 쓰므로 유령 표시가 항상 맞는다.
  acc(x, y, vy, t, held, L) {
    const f = this.food, G = GRAV * (this.lv.g || 1);
    let a = -G - vy * (GRAV / f.vt) * (this.lv.g ? 0.6 : 1);
    if (!held) {
      const s = (this.anchor - y) - L;
      if (s > 0) a += this.noodle.k * f.k * s - vy * this.noodle.c;
    }
    const bi = this.bowlAt(x, y);
    if (bi >= 0) {
      const sub = Math.min(1, (SURF - y) / FH);
      if (sub > 0) a += -vy * this.sauces[this.lv.bowls[bi].s].visc * (0.5 + sub) + 10 * sub;
    }
    for (const h of this.lv.hz || []) if (h.t === 'steam' && Math.abs(x - h.x) < h.w && y > h.y0 && y < h.y1) a += h.f;
    return a;
  }
  bowlAt(x, y) {
    if (y > SURF) return -1;
    return this.lv.bowls.findIndex(b => Math.abs(x - bowlX(b, this.bt)) < BR - 0.25);
  }
  // 지금 손을 떼면 어디까지 내려가나
  predict() {
    let { x, y, vy, t } = this; const L = this.anchor - y, h = 1 / 60;
    for (let i = 0; i < 150; i++) {
      vy += this.acc(x, y, vy, t, false, L) * h; y += vy * h; t += h;
      x += (this.magnet(this.tx, y) - x) * 0.15;
      if (y <= FLOOR) { y = FLOOR; break; }
      if (vy >= 0 || (vy > -1.6 && y < SURF && this.bowlAt(x, y) >= 0)) break;
    }
    const b = this.bowlAt(x, y);
    return { x, y, b, coat: b >= 0 ? (SURF - y) / FH : 0 };
  }
  magnet(tx, y) {
    if (y > SURF + 5) return tx;
    for (const b of this.lv.bowls) { const bx = bowlX(b, this.bt); if (Math.abs(tx - bx) < BR + 0.5) return bx; }
    return tx;
  }
  step() {
    const dt = DT; this.t += dt;
    this.bt += dt * Math.max(0, Math.min(1, (this.y - SURF - 6) / 7));
    const st = this.state;
    if (st === 'ready' || st === 'done') return;
    if (st === 'back' || st === 'reel') {
      const goal = this.anchor; this.y += (goal - this.y) * (1 - Math.exp(-dt * 7)); this.vy = 0;
      this.x += ((st === 'back' ? 0 : this.x) - this.x) * dt * 6; this.vx = 0;
      if (Math.abs(goal - this.y) < 0.06) { this.y = goal; this.state = 'ready'; this.tx = this.x; this.ev('ready'); }
      return;
    }
    this.diveTime += dt;
    const held = st === 'fall';
    this.vy += this.acc(this.x, this.y, this.vy, this.t, held, this.L) * dt;
    this.y += this.vy * dt;
    // 좌우
    const tx = this.magnet(this.tx, this.y), kx = held ? 70 : 34;
    let ax = (tx - this.x) * kx - this.vx * (held ? 15 : 11);
    for (const h of this.lv.hz || []) if (h.t === 'wind' && this.y > h.y0 && this.y < h.y1) ax += h.f * (0.75 + 0.25 * Math.sin(this.t * 3));
    this.vx += ax * dt; this.x += this.vx * dt;
    if (Math.abs(this.x) > XLIM + 0.6) { this.x = Math.sign(this.x) * (XLIM + 0.6); this.vx = 0; }

    this.hits(); if (this.state === 'done') return;
    // 소스
    const b = this.inBowl >= 0 ? this.inBowl : this.bowlAt(this.x, this.y);
    if (this.y < SURF && b >= 0) {
      if (this.inBowl < 0) { this.inBowl = b; this.ev('splash', { v: -this.vy, b }); }
      this.x += (bowlX(this.lv.bowls[b], this.bt) - this.x) * Math.min(1, dt * 14);
      this.maxDepth = Math.max(this.maxDepth, SURF - this.y);
      if (this.y <= FLOOR) { this.y = FLOOR; if (this.vy < -3) this.ev('thud'); this.vy = 0; this.finishDip(b); return; }
      if (this.vy > -1.6 && !held) { this.finishDip(b); return; }
    } else if (this.y <= 0) { this.y = 0; this.fail('splat'); return; }
    // 매달린 채 가만히 있으면
    if (!held) {
      this.idle += dt;
      if (this.strands === 0 && this.idle > 1.5) this.fail('dry');
    }
  }
  hits() {
    const cx = this.x, cy = this.y + FH / 2;
    for (const s of this.seeds) if (!s.got && Math.hypot(s.x - cx, s.y - cy) < 1.35) { s.got = true; this.got++; this.ev('seed', { x: s.x, y: s.y }); }
    for (const h of this.lv.hz || []) {
      if (h.t === 'fly') { const [fx, fy] = flyPos(h, this.t); if (Math.hypot(fx - cx, fy - cy) < 1.15) return this.fail('fly'); }
      if (h.t === 'jug' && jugOn(h, this.t) && Math.abs(cx - h.x) < 0.85 && cy < h.y - 0.3 && cy > SURF + 0.6) return this.fail('pour');
      if (h.t === 'bite' && Math.abs(h.y - cy) < 1.25) {
        const e = biteExt(h, this.t), tip = h.side * (XLIM + 2 - (XLIM + 2 - h.reach) * e);
        if (e > 0.25 && (h.side > 0 ? cx > tip - 0.5 : cx < tip + 0.5)) return this.fail('bite');
      }
    }
  }
  finishDip(bi) {
    const want = this.lv.dips[this.dip], s = this.lv.bowls[bi].s, coat = this.maxDepth / FH;
    const r = { sauce: s, coat, ...judge(coat, want, s) };
    this.results.push(r); this.ev('dipped', r);
    this.maxDepth = 0; this.inBowl = -1;
    if (r.stars === 0 || this.dip === this.lv.dips.length - 1) { this.state = 'done'; this.ev('served', { ok: r.stars > 0 }); return; }
    this.dip++; this.strands = 3; this.anchor = Math.min(this.top, this.lv.reel || 20); this.state = 'reel';
  }
  fail(why) { this.state = 'done'; this.ev('fail', { why }); }
  stars() { return this.results.length ? Math.min(...this.results.map(r => r.stars)) : 0; }
}

export function judge(coat, want, s) {
  if (!want || want.free) return { stars: coat > 0.08 ? 3 : 0, tag: 'free', err: 0 };
  if (s !== want.s) return { stars: 0, tag: 'wrong', err: 1 };
  const e = coat - want.p / 100, a = Math.abs(e);
  if (a <= 0.08) return { stars: 3, tag: 'perfect', err: e };
  if (a <= 0.19) return { stars: 2, tag: 'good', err: e };
  if (a <= 0.33) return { stars: 1, tag: e < 0 ? 'bland' : 'salty', err: e };
  return { stars: 0, tag: e < 0 ? 'toobland' : 'toosalty', err: e };
}
