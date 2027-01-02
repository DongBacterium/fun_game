// 컴퓨터에 세 들어 사는 햄스터. 겉으로는 도우미, 실제로는 쳇바퀴로 컴퓨터를 돌리는 동력원.
import { models, poseHamster } from './models.js';
import { S, scene, rnd, pick, clamp, fx, K, part } from './stage.js';
import { inside } from './inside.js';
import { dmg } from './damage.js';
import { os } from './os.js';
import { sfx } from './audio.js';
import { gags } from './gags.js';
const el = document.querySelector('#say'), dim = document.querySelector('#dim');
const L = {
  again: ['또 오셨네요. 하나도 안 고쳐 놨어요.', '지난번 그대로예요. 저도 그대로예요.', '밤새 찬바람 들어왔어요. 구멍으로요.'],
  start: ['저기... 그 망치는 왜 들고 계세요?', '안녕하세요! 무엇을 도와드릴까요? 부수는 것만 빼고요.'],
  hit: ['아야! 아니 제가 아픈 건 아닌데요.', '할부 아직 11개월 남았어요.', '두드려서 고치는 시대는 지났어요!', '모니터는 잘못이 없어요. 아마도요.', '지금 그 소리 아래층까지 들렸어요.'],
  hole: ['거기 제 방 벽이에요!', '통풍은 잘되겠네요...', '창문 내 달라고 한 적 없는데요.', '햇빛 들어오니까 좋긴 한데요.'],
  fire: ['난방비는 굳었네요.', '불이야! 해바라기씨부터 챙겨!', '마시멜로 있으신 분?'],
  mg: ['엎드려!', '모니터에 환기구를 이렇게 많이...'], saw: ['나무 아니에요! 액정이에요!'], laser: ['고양이 부르지 마세요 제발.'], coffee: ['아메리카노요? 저는 디카페인이요.', '물 먹은 전자제품은 쌀통에 넣으면 돼요. 쌀 40kg이요.'], magnet: ['제 숟가락 가져가셨죠?'],
  bomb: ['그거 시계죠? 시계라고 해 주세요.'], ant: ['룸메이트는 계약서에 없었어요!'], ufo: ['저는 맛없어요!'], cat: ['고, 고양이?! 저 없다고 해 주세요!', '그거 고양이 발이죠? 그렇죠?'], nuke: ['저 잠깐 친척 집 좀 다녀올게요.'], blackhole: ['우주까지 갈 일이에요 이게?'],
  after: ['집이... 넓어졌네요.', '놀랍게도 아직 켜져요. 제가 더 놀랐어요.'], cursor: ['드디어 평화가... 청테이프 가져올게요.', '이제 일하시는 거예요? 이 상태로요?', '안 보이는 부분은 상상으로 쓰시면 돼요.'],
  fix: ['짠! 새것 같죠?', '접착력은 마음이에요.', '이거 보증 끝났어요 이제.', '청테이프는 못 고치는 게 없어요.'], pop: ['그 팝업은 저도 싫었어요. 잘하셨어요.', '속이 다 시원하네요!'], poke: ['간지러워요!', '거긴 제 방이에요.', '노크 좀요!', '월세 내실 거 아니면 나가 주세요.'], icon: ['아이콘이 바닥에! 그래도 눌러는 져요.', '떨어진 건 3초 안에 주우면 괜찮아요.'], pet: ['헤헤.', '월급 올려 주시는 거예요?', '거기 말고 귀 뒤요.', '손 씻고 오셨어요?', '쓰다듬는다고 수리비가 깎이진 않아요.'], rush: ['10초마다 무기가 바뀌어요! 저는 숨을게요!'], seed: ['이 맛이야!! 쳇바퀴 풀가동!'], newpc: ['이사 왔어요. 여기도 제가 돌려요.', '전 집보다 방음이 안 되네요.'],
};
let out, t = 0, sayT = 0, cool = 0, text = '', shown = 0, peekT = 0, jobT = 8, job = null, turbo = 0, idle = 0;
export const ham = {
  mode: 'desk', x: 0, y: 0, tx: 0, revealed: false,
  init() { out = models.hamster(); out.scale.setScalar(.85); scene.add(out); ham.home(); },
  home() { ham.x = ham.tx = S.W - 70; ham.y = S.H - os.floor; },
  say(key, force) { const a = L[key] || [key]; if (!force && (cool > 0 || Math.random() < .35)) return; text = pick(a); shown = 0; sayT = 1.5 + text.length * .085; cool = sayT + 2.2; el.hidden = false; },
  reset() { ham.mode = 'desk'; ham.revealed = false; job = null; inside.ham.mode = 'out'; ham.home(); const u = out.userData; u.hat.visible = u.bag.visible = u.tape.visible = u.fix.visible = false; },
  scare(x, y) { if (ham.mode === 'desk' && Math.hypot(x - ham.x, y - ham.y + 35) < 110) { ham.tx = ham.x > S.W / 2 ? rnd(60, S.W * .4) : rnd(S.W * .6, S.W - 60); ham.hop = 1; sfx.squeak(); ham.say(pick(['으악!', '살려 주세요!', '저 아니에요!', '빗나갔지롱!']), true); } if (ham.mode === 'repair') { job = null; ham.back(); ham.say('수리 중이잖아요!', true); } if (inside.ham.mode === 'peek' && Math.hypot(x - inside.ham.x, y - inside.ham.y) < 120) { sfx.squeak(); peekT = 0; } },
  back() { out.userData.tape.visible = false; if (ham.revealed && dmg.holes.length) { ham.mode = 'inside'; inside.ham.mode = 'wheel'; peekT = 3; } else { ham.mode = 'desk'; ham.tx = S.W - 70; ham.y = S.H - os.floor; } },
  onHole(h) {
    if (!ham.revealed && h.r > 22) { ham.revealed = true; ham.mode = 'inside'; fx.smoke(ham.x, ham.y - 30, 8, 0xffffff, 40, 20); Object.assign(inside.ham, { mode: 'peek', x: h.x, y: h.y }); peekT = 7; dim.style.transition = 'none'; dim.style.opacity = .55; setTimeout(() => { dim.style.transition = 'opacity 1.6s'; dim.style.opacity = 0; }, 260); setTimeout(() => { ham.say('...들켰다. 사실 이 컴퓨터, 제가 돌려요.', true); gags.got('ham'); }, 500); }
    else ham.say('hole');
  },
  settle() { if (!dmg.holes.length) return; ham.revealed = true; ham.mode = 'inside'; inside.ham.mode = 'wheel'; peekT = 4; }, // 지난번에 들킨 채로 다시 시작
  nuke() { ham.say('nuke', true); out.userData.bag.visible = true; if (ham.mode !== 'away') { if (ham.mode === 'inside') { ham.x = S.W / 2; } ham.mode = 'flee'; inside.ham.mode = 'out'; ham.y = S.H - os.floor; ham.tx = S.W + 120; } },
  nukeOver() { const u = out.userData; u.fix.visible = true; inside.ham.mode = 'peek'; const h = dmg.holes[dmg.holes.length - 1]; if (h) { inside.ham.x = h.x; inside.ham.y = h.y; } ham.revealed = true; ham.mode = 'inside'; peekT = 6; u.bag.visible = false; ham.say('after', true); },
  pet() { ham.hop = 1; sfx.squeak(); ham.say('pet', true); for (let i = 0; i < 5; i++) part(K.star, ham.x + rnd(-30, 30), ham.y - 70, { vx: rnd(-60, 60), vy: -rnd(40, 120), life: .8, s: 13, c: 0xff8fa8 }); },
  seed() { turbo = 10; gags.got('seed'); ham.say('seed', true); for (let i = 0; i < 16; i++) part(K.chip, ham.pos()[0], ham.pos()[1], { vx: rnd(-200, 200), vy: rnd(-400, -100), life: 1, s: 9, c: 0x3a3330, g: 1200, vr: 6 }); S.turbo = 10; },
  pos() { if (ham.mode === 'inside') { const h = inside.ham; if (h.mode === 'peek') return [h.x, h.y - 50]; const w = inside.wheel; if (dmg.isHole(w.x, w.y)) return [w.x, w.y - 60]; const q = dmg.holes[dmg.holes.length - 1]; return q ? [q.x, q.y - q.r * .4] : [S.W - 80, S.H - 100]; } return [clamp(ham.x, 50, S.W - 50), ham.y - 82]; },
  step(dt, cursor) {
    t += dt; cool -= dt; turbo -= dt; S.turbo = Math.max(0, turbo); const u = out.userData, p = dmg.percent(); u.hat.visible = p > 18; out.visible = ham.mode !== 'inside' && ham.mode !== 'away' && !os.real || (os.real && ham.mode !== 'inside');
    const talk = sayT > 0 && shown < text.length; inside.ham.talk = talk; let run = false;
    if (ham.mode === 'inside') { peekT -= dt; if (peekT <= 0) { const hs = dmg.holes.filter(h => h.r > 26 && dmg.isHole(h.x, h.y)); if (inside.ham.mode === 'peek' || !hs.length) { inside.ham.mode = 'wheel'; peekT = rnd(4, 8); } else { const h = pick(hs); inside.ham.mode = 'peek'; inside.ham.x = h.x + rnd(-h.r, h.r) * .2; inside.ham.y = h.y + 6; peekT = rnd(3, 6); } } }
    else if (ham.mode === 'flee') { ham.x += 520 * dt; run = true; if (ham.x > S.W + 110) ham.mode = 'away'; }
    else if (ham.mode === 'repair') { const dx = job.x - ham.x, dy = job.y + 40 - ham.y, d = Math.hypot(dx, dy); if (d > 8) { run = true; const v = Math.min(d, 260 * dt); ham.x += dx / d * v; ham.y += dy / d * v; } else { job.t -= dt; if (job.t < 0) { dmg.tape(job.x, job.y, [.5, -.5, .1][job.n % 3] + rnd(-.1, .1), rnd(110, 150)); sfx.tape(); job.n++; job.t = .45; if (job.n > 2) { ham.say('fix', true); job = null; jobT = os.real ? rnd(20, 35) : rnd(9, 15); ham.back(); } } } }
    else if (ham.mode === 'desk') { const d = ham.tx - ham.x; if (Math.abs(d) > 4) { run = true; ham.x += Math.sign(d) * Math.min(Math.abs(d), 420 * dt); } ham.y = S.H - os.floor; }
    if (cursor && os.autofix !== false && !os.drag) { jobT -= dt; if (jobT < 0 && (ham.mode === 'inside' || ham.mode === 'desk')) { const w = dmg.worst(); if (w) { const q = ham.pos(); ham.x = q[0]; ham.y = q[1] + 60; ham.mode = 'repair'; inside.ham.mode = 'out'; job = { ...w, n: 0, t: .2 }; u.tape.visible = true; sfx.squeak(); } else jobT = 6; } }
    idle = sayT > 0 ? 0 : idle + dt; if (idle > 22 && ham.mode !== 'away' && ham.mode !== 'flee' && !os.rush) { idle = -12; const h = gags.hint(); if (h) ham.say(pick(['이것만은 절대 하지 마세요. ', '제일 무서운 건 이거예요. ', '설마 이건 안 하실 거죠? ']) + `“${h}”`, true); }
    ham.hop = Math.max(0, (ham.hop || 0) - dt * 2.4); out.position.set(ham.x, -ham.y + 15 + Math.sin(ham.hop * Math.PI) * 50, 30); const dir = ham.mode === 'flee' ? 1 : ham.mode === 'repair' ? (job ? Math.sign(job.x - ham.x) : 0) : Math.sign(ham.tx - ham.x); out.rotation.y += ((run ? dir * 1.1 : -.25) - out.rotation.y) * .2; poseHamster(out, t, run, talk);
    if (sayT > 0) { sayT -= dt; if (shown < text.length) { shown = Math.min(text.length, shown + dt * 28); if (text[shown | 0]?.trim()) sfx.blip(620 + (text.charCodeAt(shown | 0) % 9) * 45); el.textContent = text.slice(0, Math.ceil(shown)); } const [x, y] = ham.pos(), w = el.offsetWidth / 2, X = clamp(x + S.ox, S.ox + w + 4, S.ox + S.W - w - 4); el.style.left = X + 'px'; el.style.top = Math.max(el.offsetHeight + 12, y + S.oy - 14) + 'px'; el.style.setProperty('--tail', clamp(x + S.ox - X, -w + 24, w - 24) + 'px'); if (sayT <= 0) el.hidden = true; }
  },
};
