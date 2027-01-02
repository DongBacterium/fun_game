import { S, initStage, resizeStage, stepStage, renderStage, bake, rnd, pick, scene, word, fx, glass } from './stage.js';
import { initInside, resizeInside, renderInside, inside } from './inside.js';
import { dmg, maskC } from './damage.js';
import { os, openWin, buildDesk, front, setWall } from './os.js';
import { initMine, desk as shell } from './mine.js';
import { rush, initRush } from './rush.js';
import { APPS, AFTER, bossSays, popup, setOpen, setCap } from './apps.js';
import { WEAPONS, TAPE, ptr, initWeapons, stepWorld, clearWorld } from './weapons.js';
import { ham } from './hamster.js';
import { audio, sfx, music } from './audio.js';
import { gags, openReceipt, openBook, STICKERS } from './gags.js';
import { models, T } from './models.js';
import { PCS } from './art.js';
import { keep } from './keep.js';
import { photo } from './photo.js';
const $ = s => document.querySelector(s), body = document.body; const UNLOCK = 10;
let pc = PCS[gags.save.pc % PCS.length], weapon = null, last = null, held = null, tools = [], popT = 5, started = false, told90 = false;
os.apps = APPS; os.real = !!shell; if (!os.real) gags.photo = photo; if (os.real) { body.classList.add('real'); os.popups = false; $('#bFix').hidden = $('#bQuit').hidden = false; pc = PCS[0]; }
function openApp(id) { const a = APPS[id]; if (!a) return; sfx.click(); if (os.nuked) gags.got('nuke'); const ex = os.wins.find(w => w.app === id); if (ex) { ex.min = false; ex.el.hidden = false; front(ex); return ex; } return openWin({ app: id, title: a.name, icon: a.icon || id, w: a.w, h: a.h, cls: a.cls, build: a.build }); }
setOpen(openApp); os.openRandom = () => openApp(pick(Object.keys(APPS)));
let told = new Set(); // 이 컴퓨터에서 이미 온 후폭풍
function after(id) { if (os.real || rush.on || os.popups === false || !AFTER[id] || told.has(id)) return; told.add(id); if (id === 'talk') bossSays(AFTER.talk.m); const t = told; setTimeout(() => { if (told === t && !rush.on && !os.nuked) popup(AFTER[id]); }, 1500); }
os.onEvent = (k, v) => { if (k === 'winkill') return after(v.app); if (k === 'hole') ham.onHole(v); else if (k === 'hit') ham.say('hit'); else if (k === 'pop') ham.say('pop'); else if (k === 'icon') ham.say('icon'); else if (k === 'seed') ham.seed(); else if (k === 'peek') ham.say('poke', true); };
// ---------- 무기 고르기 ----------
function select(w, auto) {
  if (rush.on && !auto) return;
  if (weapon?.off) weapon.off(); if (ptr.down && weapon?.up) weapon.up(); ptr.down = false; if (held) { scene.remove(held); held = null; } if (weapon) last = weapon; weapon = os.weapon = w; os.cursor = !w; body.classList.toggle('cursor', !w); os.drag = null;
  for (const t of tools) { const on = t.w === w; t.el.classList.toggle('on', on); t.el.setAttribute('aria-pressed', on); if (on) t.el.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }); }
  if (w) { held = new T.Group(); held.add(w._m ||= w.make()); held.visible = false; scene.add(held); if (document.activeElement?.closest?.('#screen')) document.activeElement.blur(); } else if (started && dmg.percent() > 3) ham.say('cursor');
  for (const t of tools) t.el.classList.toggle('back', !w && t.w === (last || WEAPONS[0])); shell?.mode(!w); sfx.click();
}
function buildRack() {
  const box = $('#tools'); box.innerHTML = ''; tools = []; const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='];
  const add = (w, name, src, key) => { const b = document.createElement('button'); b.innerHTML = `${key ? `<kbd>${key}</kbd>` : ''}<img alt="" draggable="false" src="${src}"><span>${name}</span>`; b.onclick = () => select(w); box.append(b); tools.push({ w, el: b, key }); };
  add(null, '커서', bake(models.cursor(), [.2, -.35, 0]), '`'); TAPE.src ||= bake(TAPE.make(), TAPE.icon); add(TAPE, TAPE.name, TAPE.src, 't');
  let i = 0; for (const w of WEAPONS) { if (w.secret && gags.count() < UNLOCK) continue; w.src ||= bake((w.bakeMake || w.make)(), w.icon); add(w, w.name, w.src, keys[i++]); } setCap(WEAPONS.filter(w => w.src).map(w => w.src)); resizeStage();
}
gags.onSticker.push(() => { if (gags.count() === UNLOCK) { buildRack(); select(weapon); gags.toast('<span><b>새 무기: 블랙홀</b><small>공구함에 걸어 뒀어요</small></span>', 4000); } });
// ---------- 입력 ----------
const sh = $('#shield'), P = e => { const x = e.clientX - S.ox, y = e.clientY - S.oy; ptr.x = Math.max(0, Math.min(S.W, x)); ptr.y = Math.max(0, Math.min(S.H, y)); ptr.touch = e.pointerType === 'touch'; };
sh.addEventListener('pointerdown', e => { if (e.button) return; audio.start(); P(e); ptr.over = true; ptr.down = true; ptr.t = 0; try { sh.setPointerCapture(e.pointerId); } catch { } place(0); weapon?.down?.(); e.preventDefault(); });
addEventListener('pointermove', e => { const ox = ptr.x, oy = ptr.y; if (!weapon) return; P(e); ptr.mx = (ptr.mx || 0) + ptr.x - ox; ptr.my = (ptr.my || 0) + ptr.y - oy; ptr.over = ptr.down || e.target === sh; });
const release = () => { if (!ptr.down) return; weapon?.up?.(); ptr.down = false; if (ptr.touch) ptr.over = false; }; addEventListener('pointerup', release); addEventListener('pointercancel', release); addEventListener('blur', release);
$('#screen').addEventListener('contextmenu', e => { e.preventDefault(); if (!started || ptr.touch) return; release(); select(weapon ? null : last || WEAPONS[0]); if (weapon) P(e); ptr.over = true; });
// 햄스터를 쓰다듬는다
addEventListener('click', e => { if (weapon || !started || e.target.closest('#rack,#modal,#boot')) return; const [x, y] = ham.pos(); if (ham.mode !== 'inside' && ham.mode !== 'away' && Math.hypot(e.clientX - S.ox - x, e.clientY - S.oy - y - 45) < 42) ham.pet(); });
// 구멍을 누르면 뒤에 있는 것이 아니라 햄스터네 집이 눌린다
$('#screen').addEventListener('click', e => { if (weapon || !e.target.closest('#desk')) return; if (dmg.isHole(e.clientX - S.ox, e.clientY - S.oy)) { e.stopPropagation(); e.preventDefault(); ham.say('poke', true); sfx.squeak(); } }, true);
addEventListener('keydown', e => { if (!started || e.ctrlKey || e.metaKey || e.altKey || !$('#modal').hidden) return; if (/INPUT|TEXTAREA/.test(document.activeElement?.tagName) && !weapon) return; if (e.key === 'Escape') return select(weapon ? null : last || WEAPONS[0]); const t = tools.find(t => t.key === e.key.toLowerCase()); if (t) select(t.w); });
addEventListener('wheel', e => { if (!weapon || !e.target.closest?.('#screen')) return; const now = performance.now(); if (now - (sh._w || 0) < 130) return; sh._w = now; const l = tools.slice(1), i = l.findIndex(t => t.w === weapon); select(l[(i + Math.sign(e.deltaY) + l.length) % l.length].w); ptr.over = true; }, { passive: true });
$('#bRush').onclick = () => rush.on ? rush.stop() : rush.start();
$('#bReceipt').onclick = () => { if (rush.on) return; const i = PCS.indexOf(pc), n = PCS[(i + 1) % PCS.length]; if (os.real) return openReceipt({ onNew: () => $('#bFix').click(), pcName: '진짜 내 컴퓨터 (보이는 것만)', nextName: '화면 고치기' }); openReceipt({ onNew: () => newPC(n), pcName: pc.os, nextName: n.os }); };
$('#bStickers').onclick = openBook; $('#bSound').onclick = e => { audio.set(!audio.on); e.target.textContent = audio.on ? '소리 켬' : '소리 끔'; e.target.setAttribute('aria-pressed', audio.on); gags.save.mute = !audio.on; gags.store(); };
// ---------- 컴퓨터 켜기 ----------
function bootText(p, title, done) { const b = $('#boot'), log = $('#bootlog'); b.hidden = false; log.textContent = ''; let i = 0; const L = [...p.boot, '', `${p.os} 시작 중...`]; const next = () => { if (i < L.length) { log.textContent += L[i++] + '\n'; if (audio.ctx) sfx.click(); setTimeout(next, 150); } else done(); }; next(); }
function desk() { clearWorld(); music.stop(); dmg.clear(); buildDesk(pc, openApp, () => popup({ t: '시스템 종료', ic: 'warn', m: pick(['지금은 끌 수 없습니다. 쳇바퀴가 아직 돌고 있습니다.', '종료하려면 업데이트를 설치해야 합니다. 업데이트하려면 종료해야 합니다.']), b: ['그럼 어떡해요', '망치 가져올게요'] })); ham.reset(); told = new Set(); popT = 4; told90 = false; os.nuked = false; }
function newPC(n) { sfx.off(); select(null); pc = n; gags.save.pc = PCS.indexOf(n); gags.reset(); $('#won').textContent = '0원'; gags.got('newpc'); bootText(pc, '', () => setTimeout(() => { $('#boot').hidden = true; desk(); sfx.boot(); select(WEAPONS[0]); ham.say('newpc', true); setTimeout(bossWin, 1600); }, 500)); }
function start() { audio.start(); audio.set(!gags.save.mute); $('#bSound').textContent = audio.on ? '소리 켬' : '소리 끔'; $('#boot').hidden = true; started = true; sfx.boot(); select(WEAPONS[0]); ham.say(keep.back ? 'again' : 'start', true); setTimeout(bossWin, 1100); setTimeout(() => gags.toast(keep.back ? '<span><b>지난번에 부순 그대로예요</b><small>새 컴퓨터는 영수증에서 받을 수 있어요</small></span>' : matchMedia('(pointer:coarse)').matches ? '<span><b>아무 데나 부수세요</b><small>커서를 고르면 부서진 채로 쓸 수 있어요</small></span>' : os.real ? '<span><b>보이는 것만 부서져요</b><small>오른쪽 클릭: 부서진 채로 진짜 컴퓨터 쓰기 · Ctrl+Shift+X: 끝내기</small></span>' : '<span><b>아무 데나 부수세요</b><small>오른쪽 클릭: 커서로 바꿔 부서진 컴퓨터 쓰기</small></span>', 5200), 900); }
// 켜자마자 부장님 메시지. 첫 타격이 빈 배경이 아니라 창에 꽂히게 한다.
function bossWin() { if (os.real || rush.on || os.wins.length) return; const w = openApp('talk'); word(w.x + w.w / 2, w.y + 30, '깨톡!', '#ffd84a', 54, true); }
addEventListener('pagehide', () => started && keep.save(pc.id)); document.addEventListener('visibilitychange', () => { if (document.hidden && started) keep.save(pc.id); });
// ---------- 프레임 ----------
function place(dt) { if (held && weapon) { held.visible = ptr.over && started; if (held.visible) weapon.frame(held, dt); } }
let prev = 0, mon = $('#monitor');
function loop(now) {
  requestAnimationFrame(loop); let dt = Math.min(.05, (now - prev) / 1000) || .016; prev = now; frame(dt); adapt(dt);
}
function frame(dt) {
  S.time += dt; const k = S.hit > 0 ? .08 : 1; S.hit = Math.max(0, (S.hit || 0) - dt); const d = dt * k;
  ptr.vx = (ptr.mx || 0) / dt; ptr.vy = (ptr.my || 0) / dt; ptr.mx = ptr.my = 0;
  if (started) { if (ptr.down && weapon) { ptr.t += dt; weapon.hold?.(dt); } stepWorld(d); ham.step(dt, !weapon); rush.step(dt); popT -= dt; if (popT < 0 && $('#modal').hidden && !document.hidden) { popT = rush.on ? rnd(1.6, 3) : rnd(13, 24); if ((os.popups !== false || rush.on) && os.wins.filter(w => w.pop).length < (rush.on ? 6 : 4)) popup(); } const p = dmg.percent(); if (p > 88 && !told90) { told90 = true; gags.toast('<span><b>완파!</b><small>영수증을 눌러 수리비를 확인하세요</small></span>', 4500); } $('#led').style.background = p > 60 && Math.random() < .3 ? '#3a1a10' : p > 30 ? '#ffb02e' : ''; }
  else ham.step(dt, false);
  os.step(d); place(dt); stepStage(d); gags.tick();
  if (S.shake > .3) { mon.style.transform = `translate(${rnd(-S.shake, S.shake).toFixed(1)}px,${rnd(-S.shake, S.shake).toFixed(1)}px) rotate(${rnd(-S.shake, S.shake) * .02}deg)`; S.shake *= Math.exp(-dt * 9); } else if (S.shake) { S.shake = 0; mon.style.transform = ''; }
  if (!noDraw) { renderInside(S.time, dt); renderStage(); }
}
let noDraw = false, slowT = 0;
// 느린 컴퓨터면 3D 해상도를 낮춘다. 글자와 창은 그대로 선명하다.
function adapt(dt) { if (S.low || !started || document.hidden) return; slowT = Math.max(0, slowT + (dt > .03 ? dt : -dt * 1.5)); if (slowT > 3) { S.low = true; resizeStage(); resizeInside(); } }
function resize() { mon.style.transform = ''; resizeStage(); dmg.resize(); resizeInside(); if (started) ham.home(); }
initStage(); initInside(maskC); resize(); initWeapons(); ham.init(); buildRack(); desk(); keep.load(pc.id); $('#stickN').textContent = gags.count(); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(resize, 120); });
function title() {
  const b = $('#boot'), h = document.createElement('h1'), p = document.createElement('p'); h.innerHTML = [...'컴퓨터 부시기'].map(c => c === ' ' ? '<br>' : `<span>${c}</span>`).join(''); h.setAttribute('aria-label', '컴퓨터 부시기'); p.textContent = '부숴도 켜집니다';
  b.classList.add('title'); $('#bootlog').hidden = true; b.prepend(h, p); const go = $('#go'); go.hidden = false; go.focus({ preventScroll: true });
  go.onclick = () => { const r = go.getBoundingClientRect(), x = r.left + r.width / 2 - S.ox, y = r.top + r.height / 2 - S.oy; h.remove(); p.remove(); go.remove(); b.classList.remove('title'); $('#bootlog').hidden = false; start(); fx.ring(x, y, 400, 0xffffff, .4); fx.chips(x, y, 40, [0xc93a25, 0xffc629, 0xffffff], 700); glass(x, y, 40, 1.6); sfx.glass(1); S.shake = 12; };
}
initRush({ select, get: () => weapon, fresh: () => { desk(); gags.reset(); $('#won').textContent = '0원'; }, fire: () => { ptr.x = S.W / 2; ptr.y = S.H * .55; WEAPONS.find(w => w.id === 'nuke').down(); } });
initMine({ select: () => select(weapon), pause: () => select(null), wall: (...a) => { dmg.clear(); setWall(...a); } });
$('#bFix').onclick = () => { desk(); gags.reset(); $('#won').textContent = '0원'; }; $('#bQuit').onclick = () => shell?.quit();
shell?.onKey(k => { if (k === 'toggle' && started) select(weapon ? null : last || WEAPONS[0]); });
os.real ? title() : bootText(pc, '', title);
requestAnimationFrame(loop);
if ('serviceWorker' in navigator && location.protocol === 'https:' && /github\.io$/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => { });
let inst; addEventListener('beforeinstallprompt', e => { e.preventDefault(); inst = e; $('#bInstall').hidden = false; }); $('#bInstall').onclick = async () => { if (!inst) return; inst.prompt(); await inst.userChoice; inst = null; $('#bInstall').hidden = true; };
window.__g = { frameLogic(dt) { noDraw = true; frame(dt); noDraw = false; }, S, os, dmg, ham, gags, ptr, select, openApp, popup, WEAPONS, TAPE, frame, newPC, inside, get weapon() { return weapon; } };
