// 1분 도전: 10초마다 무기가 제멋대로 바뀌고, 마지막은 핵폭탄. 목표는 수리비 최고 기록.
import { WEAPONS } from './weapons.js';
import { gags, openReceipt } from './gags.js';
import { os } from './os.js';
import { ham } from './hamster.js';
import { sfx } from './audio.js';
import { S, word } from './stage.js';
import { popup } from './apps.js';
const $ = s => document.querySelector(s), LEN = 60, TURN = 10; let H, t = 0, order = [], k = -1, end = 0;
export const initRush = h => { H = h; };
export const rush = {
  on: false,
  start() {
    H.fresh(); rush.on = os.rush = true; t = 0; k = -1; end = 0; const pool = WEAPONS.filter(w => !w.secret && w.id !== 'nuke'); order = []; while (order.length < LEN / TURN) order.push(pool.splice(Math.random() * pool.length | 0, 1)[0]);
    $('#clock60').hidden = false; $('#rack').classList.add('lock'); $('#bRush').textContent = '그만하기'; ham.say('rush', true); for (let i = 0; i < 3; i++) setTimeout(() => rush.on && popup(), 300 + i * 200); os.openRandom();
  },
  stop() { rush.on = os.rush = false; $('#clock60').hidden = true; $('#rack').classList.remove('lock'); $('#bRush').textContent = '1분 도전'; H.select(H.get() || WEAPONS[0]); },
  step(dt) {
    if (!rush.on) return; t += dt;
    if (!end) {
      const n = Math.floor(t / TURN); if (n !== k && n < order.length) { k = n; const w = order[k]; H.select(w, true); sfx.sticker(); word(S.W / 2, S.H / 2, w.name + '!', '#ffd84a', Math.min(120, S.vw / 8), true); if (!os.wins.some(q => !q.pop)) os.openRandom(); }
      const left = Math.max(0, LEN - t); $('#clock60 i').style.transform = `scaleX(${left / LEN})`; $('#clock60 b').textContent = order[k]?.name || ''; $('#clock60 span').textContent = `${Math.ceil(left)}초`;
      if (left <= 0) { end = 1; t = 0; $('#clock60 b').textContent = '퇴근합니다'; $('#clock60 span').textContent = ''; H.fire(); }
    } else if (t > 5) { const n = gags.total, nw = n > (gags.save.rush || 0); if (nw) gags.save.rush = n; gags.store(); gags.got('rush'); rush.stop(); openReceipt({ rush: nw ? 'new' : 'old', pcName: '퇴근 1분 전', nextName: '', onNew: () => rush.start() }); }
  },
};
