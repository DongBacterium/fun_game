// 부서진 컴퓨터를 기억한다. 창을 닫았다가 다시 와도 지난번에 부순 그대로 켜진다.
import { S, rnd } from './stage.js';
import { dmg } from './damage.js';
import { os, detach } from './os.js';
import { gags } from './gags.js';
import { ham } from './hamster.js';
import { rush } from './rush.js';
const KEY = 'smash.pc', MAX = 2e6; let at = -1e4;
export const keep = {
  back: false,
  save(pcId) {
    if (os.real || rush.on || performance.now() - at < 800) return; at = performance.now();
    try {
      if (dmg.percent() < 1 && !dmg.holes.length) return localStorage.removeItem(KEY);
      const make = px => JSON.stringify({ v: 1, pc: pcId, d: dmg.dump(px), bill: gags.dump(), broken: os.broken, icons: os.bodies.filter(b => b.tag === 'icon' && b.el._app).map(b => [b.el._app, +(b.x / S.W).toFixed(3), +b.a.toFixed(2)]) }); let t = make(); if (t.length >= MAX) t = make(640); // 사파리는 webp 대신 png라 커질 수 있다
      t.length < MAX ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY);
    } catch { try { localStorage.removeItem(KEY); } catch { } }
  },
  async load(pcId) {
    if (os.real) return; let s; try { s = JSON.parse(localStorage.getItem(KEY)); } catch { } if (!s || s.v !== 1 || s.pc !== pcId) return;
    try { await dmg.load(s.d); } catch { dmg.clear(); return; }
    os.broken = s.broken || {}; gags.load(s.bill); ham.settle(); keep.back = true;
    for (const [id, x, a] of s.icons) { const el = [...document.querySelectorAll('#icons .ico')].find(e => e._app === id), b = el && detach(el); if (b) { b.x = x * S.W; b.y = S.H - 90 - rnd(60); b.a = a; } }
  },
};
