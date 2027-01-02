// 앱 목록. 새 앱은 APPS에 추가하면 아이콘과 시작 메뉴에 자동으로 나온다.
// class="brk"가 붙은 요소는 맞으면 떨어져 나가고, 떨어진 뒤에도 클릭이 된다.
import { os, E, openWin, addBody, detach, mkIcon, toLocal, closeWin } from './os.js';
import { S, rnd, pick, fx, word, clamp } from './stage.js';
import { sfx, music } from './audio.js';
import { gags } from './gags.js';
import { ICON } from './art.js';
const B = (t, fn, c = '') => { const b = E('button', 'btn brk ' + c); b.textContent = t; b.onclick = () => { sfx.click(); fn?.(b); }; return b; };
const esc = t => t.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const jam = (id, p = .25) => Math.random() < (os.broken[id] || 0) * p;
let openApp = () => { }; export const setOpen = f => openApp = f;

export const APPS = {
  pc: { name: '내 컴퓨터', w: 400, h: 290, desk: 1, build(r) {
    const f = E('div', 'files sunk'); r.append(f); const it = (ic, n, fn) => { const b = E('button', 'ico brk', ICON[ic] + `<span>${n}</span>`); b.onclick = () => { sfx.click(); fn(); }; f.append(b); };
    it('pc', '하드 (C:)', () => popup({ t: '하드 (C:)', ic: 'info', m: '전체 64GB 중 61GB가 “새 폴더 (37)”입니다.', b: ['못 본 척'] }));
    it('sun', '햄스터 (H:)', () => { popup({ t: '출입 금지', ic: 'err', m: '사생활입니다. 노크해 주세요. 망치로 하지 마시고요.', b: ['죄송합니다'] }); os.onEvent('peek'); });
    it('file', '과제_최종_ 진짜최종.hwp', () => popup({ t: '한글', ic: 'warn', m: '“과제_최종_진짜최종_이게마지막_제발.hwp” 파일이 손상되었습니다. 원래 손상되어 있었습니다.', b: ['교수님 죄송합니다'] }));
    it('zip', '해바라기씨.zip', () => os.onEvent('seed')); it('trash', '직박구리', () => popup({ t: '직박구리', ic: 'info', m: '정말 새 사진만 들어 있는 폴더입니다. 진짜예요.', b: ['믿어요'] }));
  } },
  note: { name: '사직서.txt', icon: 'note', w: 400, h: 330, desk: 1, build(r, w) {
    const t = E('textarea'); t.style.cssText = 'flex:1;resize:none;font-size:18px'; t.spellcheck = false; t.setAttribute('aria-label', '메모장'); t.value = os.noteText ?? '사직서\n\n일신상의 이유로 퇴사하고자 합니다.\n\n일신상의 이유:\n1. 컴퓨터가 느림\n2. 진짜 너무 느림\n3. 부장님'; let comp = false;
    const drop = (i, vx, vy) => { const c = t.value[i]; if (!c || !c.trim()) return; t.value = t.value.slice(0, i) + ' ' + t.value.slice(i + 1); const q = t.getBoundingClientRect(); glyph(c, q.left - S.ox + 20 + rnd(q.width - 40), q.top - S.oy + 20 + rnd(q.height * .6), vx, vy); };
    t.addEventListener('compositionstart', () => comp = true); t.addEventListener('compositionend', () => { comp = false; slip(); }); const slip = () => { os.noteText = t.value; if (jam('note', .12)) { const v = t.value, c = v.slice(-1); if (c && c.trim()) { t.value = v.slice(0, -1); const q = t.getBoundingClientRect(); glyph(c, q.left - S.ox + rnd(60, q.width - 30), q.top - S.oy + 70, rnd(-120, 120), -150); } } };
    t.addEventListener('input', () => { if (!comp) slip(); }); w.onHit = (l, v = 9) => { const N = Math.min(9, v * .7); if (N < 1 && Math.random() > N) return; const ix = [...t.value].map((c, i) => c.trim() ? i : -1).filter(i => i >= 0); for (let k = 0; k < N && ix.length; k++) drop(ix.splice(Math.random() * ix.length | 0, 1)[0], rnd(-260, 260), -rnd(100, 420)); os.noteText = t.value; gags.got('glyph'); }; w.addText = c => { t.value += c; os.noteText = t.value; };
    const row = E('div', 'row'); row.append(B('제출', () => popup({ t: '반려', ic: 'boss', m: pick(['부장님이 사직서를 반려했습니다. 사유: “폰트가 마음에 안 듦”', '제출 실패. 이번 달만 더 해 봅시다.', '사직서가 회의 안건으로 등록되었습니다.']), b: ['네...'] })), B('전부 지우기', () => { t.value = ''; os.noteText = ''; })); r.append(t, row);
  } },
  talk: { name: '깨톡', w: 340, h: 430, desk: 1, build(r, w) { talkBuild(r, w); } },
  calc: { name: '계산기', w: 264, h: 364, desk: 1, cls: 'calc', build(r) {
    const o = E('div', 'out sunk', '0'), k = E('div', 'keys'); r.append(o, k); let cur = '0', acc = null, op = null, fresh = true; const show = v => { o.textContent = v; };
    const fn = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => a / b }; const calc = () => { const v = fn[op](acc, parseFloat(cur)); return Number.isFinite(v) ? +v.toPrecision(10) : '나누지 마요'; };
    const press = c => { if (/[0-9.]/.test(c)) { if (fresh) { cur = c === '.' ? '0.' : c; fresh = false; } else if (cur.length < 11 && !(c === '.' && cur.includes('.'))) cur += c; if (jam('calc', .1) && c !== '.') cur += c; show(cur); } else if (c === 'C') { cur = '0'; acc = op = null; fresh = true; show('0'); } else if (fn[c]) { if (op && !fresh) { acc = calc(); show(acc); } else acc = parseFloat(cur) || 0; op = c; fresh = true; } else if (c === '=' && op) { let v = calc(); op = null; if (jam('calc', .34)) { v = pick(['대충 많음', '치킨 두 마리', '야근 3시간', '몰라요', v + (Math.random() < .5 ? 1 : -1), '월급 로그아웃', '반올림 포기']); gags.got('calc'); } cur = String(typeof v === 'number' ? v : 0); fresh = true; show(v); } };
    for (const c of ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', 'C', '0', '=', '+']) k.append(B(c, () => press(c), c === '=' ? 'go' : ''));
  } },
  mine: { name: '지뢰찾기', w: 320, h: 410, desk: 1, build(r, w) {
    const top = E('div', 'row'), info = E('b'), g = E('div', 'mine'); top.append(info, B('새 판', () => init()), B('깃발', b => { flag = !flag; b.classList.toggle('go', flag); })); r.append(top, g); let flag = false, M, open, fl, dead;
    const nb = i => { const x = i % 8, y = i >> 3, a = []; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const X = x + dx, Y = y + dy; if ((dx || dy) && X >= 0 && Y >= 0 && X < 8 && Y < 8) a.push(Y * 8 + X); } return a; };
    const init = () => { dead = false; M = null; open = new Set(); fl = new Set(); g.innerHTML = ''; info.textContent = '지뢰 9개'; for (let i = 0; i < 64; i++) { const b = E('button', 'btn brk'); b.setAttribute('aria-label', `칸 ${i + 1}`); b.onclick = () => hit(i, b); b.oncontextmenu = e => { e.preventDefault(); e.stopPropagation(); mark(i, b); }; b._i = i; g.append(b); } cells = [...g.children]; }; let cells;
    const mark = (i, b) => { if (open.has(i) || dead) return; fl.has(i) ? fl.delete(i) : fl.add(i); b.textContent = fl.has(i) ? '▲' : ''; b.style.color = '#d9281c'; };
    const hit = (i, b) => { if (dead) return init(); if (flag) return mark(i, b); if (fl.has(i) || open.has(i)) return; if (!M) { M = new Set(); while (M.size < 9) { const k = Math.random() * 64 | 0; if (k !== i && !nb(i).includes(k)) M.add(k); } } if (M.has(i)) { dead = true; info.textContent = '진짜 지뢰였음'; for (const m of M) { cells[m].textContent = '✹'; } const q = b.getBoundingClientRect(); gags.got('mine'); setTimeout(() => os.explode(q.left + q.width / 2 - S.ox, q.top + q.height / 2 - S.oy, 120, '지뢰 폭발'), 120); return; }
      const st = [i]; sfx.click(); while (st.length) { const k = st.pop(); if (open.has(k)) continue; open.add(k); const n = nb(k).filter(j => M.has(j)).length, c = cells[k]; c.classList.add('o'); c.textContent = n || ''; c.style.color = ['', '#2f6fb0', '#1d8a5b', '#c93a25', '#6a3fb0'][n] || '#7c1e11'; if (!n) st.push(...nb(k).filter(j => !open.has(j))); } if (open.size === 55) { info.textContent = '성공! 멀쩡함'; sfx.sticker(); dead = true; } }; init();
  } },
  brick: { name: '벽돌깨기', w: 380, h: 400, desk: 1, build(r, w) {
    const c = E('canvas'); c.width = 360; c.height = 330; c.style.cssText = 'width:100%;flex:1;min-height:0;background:#1b1420;touch-action:none'; r.append(c); const g = c.getContext('2d'); let p = 180, bx, by, vx, vy, br, live, score = 0, run = true, esc = false;
    const reset = () => { bx = 180; by = 240; vx = rnd(-120, 120); vy = -230; live = false; if (!br || !br.length) br = Array.from({ length: 40 }, (_, i) => ({ x: 8 + (i % 8) * 43.5, y: 34 + (i >> 3) * 19, c: ['#e0452b', '#ff8a2e', '#ffc629', '#2fa36b', '#3f8fd6'][i >> 3] })); esc = false; }; reset();
    c.addEventListener('pointermove', e => { const q = c.getBoundingClientRect(); p = clamp((e.clientX - q.left) / q.width * 360, 34, 326); }); c.addEventListener('pointerdown', () => { if (esc) reset(); live = true; });
    let last = performance.now(); const loop = n => { if (!run) return; requestAnimationFrame(loop); const dt = Math.min(.03, (n - last) / 1000); last = n; if (live && !esc) { bx += vx * dt; by += vy * dt;
      const open = os.broken.brick; if (bx < 6 || bx > 354) { if (open) out(); else { vx *= -1; bx = clamp(bx, 6, 354); sfx.click(); } } if (by < 6) { if (open) out(); else { vy = Math.abs(vy); sfx.click(); } } if (by > 302 && by < 314 && Math.abs(bx - p) < 40 && vy > 0) { vy = -Math.abs(vy) * 1.02; vx = (bx - p) * 7; sfx.click(); } if (by > 336) reset();
      for (const b of br) if (bx > b.x - 5 && bx < b.x + 45 && by > b.y - 5 && by < b.y + 20) { br.splice(br.indexOf(b), 1); vy *= -1; score += 100; sfx.clack(); break; } if (!br.length) { reset(); sfx.sticker(); } }
      g.fillStyle = '#1b1420'; g.fillRect(0, 0, 360, 330); for (const b of br) { g.fillStyle = b.c; g.fillRect(b.x, b.y, 40, 16); } g.fillStyle = '#fff4c9'; g.fillRect(p - 34, 308, 68, 9); if (!esc) { g.beginPath(); g.arc(bx, by, 6, 0, 7); g.fill(); } g.font = '700 15px Galmuri,sans-serif'; g.fillText(`점수 ${score}`, 10, 20); g.textAlign = 'center'; if (!live) g.fillText('눌러서 시작', 180, 200); if (esc) g.fillText('공이 도망갔습니다. 눌러서 새 공', 180, 200); g.textAlign = 'left'; };
    const out = () => { esc = true; live = false; const q = c.getBoundingClientRect(); os.freeBall(q.left - S.ox + bx / 360 * q.width, q.top - S.oy + by / 330 * q.height, vx * 2.6, vy * 2.6); gags.got('ball'); }; requestAnimationFrame(loop); w.onClose = () => run = false;
  } },
  web: { name: '인터넷', w: 440, h: 400, desk: 1, build(r, w) {
    const bar = E('div', 'row'), q = E('input'), v = E('div', 'web sunk'); q.placeholder = '무엇이든 뒤져보세요'; q.setAttribute('aria-label', '검색어'); q.maxLength = 30; const go = () => page(q.value.trim()); q.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) go(); }; bar.append(q, B('뒤지기', go, 'go'), B('홈', () => page(''))); r.append(bar, v);
    const ad = () => { const a = E('button', 'ad brk', pick(['축하합니다! 100만 번째 방문자!', '지금 누르면 컴퓨터가 빨라집니다', '망치 공장 직영 1+1'])); a.onclick = () => { for (let i = 0; i < 3; i++) setTimeout(() => popup(), i * 220); }; v.append(a); };
    const page = t => { os.onEvent('web', t); v.innerHTML = '<h2 class="brk">뒤져봄</h2>'; if (jam('web', .22)) { v.insertAdjacentHTML('beforeend', '<p><b>페이지가 깨졌습니다.</b><br>비유가 아니라 진짜로 깨졌습니다. 아까 그거 때문인 것 같아요.</p>'); return ad(); }
      if (!t) { const n = gags.total; v.insertAdjacentHTML('beforeend', `<b>실시간 검색어</b><ol>${[n > 0 ? '컴퓨터 부순 사람' : '컴퓨터 느릴 때', n > 1e7 ? '보험사기 의심' : '점심 메뉴', '모니터 두드리면 고쳐지나요', n > 3e7 ? '핵폭탄 층간소음' : '부장님 차단하는 법', '햄스터 시급'].map(x => `<li class="brk">${x}</li>`).join('')}</ol><b>뉴스</b><ol><li>${n > 5e6 ? `[속보] 한 컴퓨터, 수리비 ${Math.round(n / 1e4).toLocaleString()}만 원 돌파` : '[날씨] 전국 맑음, 일부 모니터에 금 조금'}</li><li>${n > 0 ? '목격자 “망치가 먼저 시비를 걸었다”' : '전문가 “컴퓨터는 때려도 안 고쳐져”'}</li></ol>`); }
      else { const s = esc(t); v.insertAdjacentHTML('beforeend', `<p><b>‘${s}’ 뒤진 결과 약 3개</b></p><ol><li><b>${s} 하는 법 (망치 편)</b><br>1. 망치를 든다. 2. 끝.</li><li><b>${s}, 저만 안 되나요?</b><br>네 질문자님만 안 됩니다. 채택 부탁드려요.</li><li><b>${s} 전문 수리 기사 햄스터</b><br>출장비 해바라기씨 10알. 집이 가까움.</li></ol>`); } ad(); }; page(''); w.onHit = (l, d = 9) => { if (Math.random() > d / 6) return; [...v.querySelectorAll('li')].slice(0, 2).forEach(l => detach(l, rnd(-100, 100), -100)); };
  } },
  paint: { name: '그림판', w: 430, h: 370, desk: 1, build(r, w) {
    const row = E('div', 'row'), c = E('canvas', 'sunk'); let col = '#17100c', sz = 5, l = null; c.width = 420; c.height = 270; c.style.cssText = 'flex:1;width:100%;min-height:0;touch-action:none;cursor:crosshair'; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 420, 270); const C = ['#17100c', '#d9281c', '#ffc629', '#2fa36b', '#3f8fd6', '#a13fa8', '#ffffff'];
    for (const k of C) { const b = B('', () => { col = k; }, 'sw'); b.style.background = k; b.setAttribute('aria-label', '색 ' + k); row.append(b); } row.append(B('굵게', b => { sz = sz === 5 ? 18 : 5; b.textContent = sz === 5 ? '굵게' : '얇게'; }), B('지우기', () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 420, 270); })); r.append(row, c);
    const P = e => { const [lx, ly] = toLocal(w, e.clientX - S.ox, e.clientY - S.oy); return [(lx - c.offsetLeft - 4) / c.offsetWidth * 420, (ly - c.offsetTop - c.offsetParent.offsetTop + 2) / c.offsetHeight * 270]; };
    c.addEventListener('pointerdown', e => { l = P(e); c.setPointerCapture(e.pointerId); }); c.addEventListener('pointermove', e => { if (!l) return; const b = os.broken.paint || 0, q = P(e); q[0] += rnd(-b, b) * 5; q[1] += rnd(-b, b) * 5; g.strokeStyle = col; g.lineWidth = sz; g.lineCap = 'round'; g.beginPath(); g.moveTo(...l); g.lineTo(...q); g.stroke(); if (b && Math.random() < .1) { g.beginPath(); g.moveTo(...q); g.lineTo(q[0], q[1] + rnd(10, 60)); g.stroke(); } l = q; }); c.addEventListener('pointerup', () => l = null);
    w.onHit = (l, v = 9) => { if (Math.random() > v / 6) return; const q = c.getBoundingClientRect(); for (let i = 0; i < 2; i++) os.splat(q.left - S.ox + rnd(q.width), q.top - S.oy + rnd(q.height), pick(C.slice(1, 6))); };
  } },
  music: { name: '음악', w: 320, h: 260, desk: 1, build(r, w) {
    const t = E('b'); t.textContent = '해바라기 행진곡 (햄스터 연주)'; const q = E('div', 'eq sunk'); for (let i = 0; i < 14; i++) q.append(E('i')); const row = E('div', 'row'), b = B(music.playing ? '멈춤' : '재생', () => { b.textContent = music.toggle() ? '멈춤' : '재생'; if (os.broken.music && music.playing) gags.got('music'); }, 'go'); row.append(b, B('다음 곡', () => { t.textContent = pick(['다음 곡도 해바라기 행진곡', '또 해바라기 행진곡', '이 컴퓨터엔 한 곡뿐입니다']); music.step = 0; })); r.append(t, q, row);
    music.broken = os.broken.music || 0; w.onHit = l => { music.broken = l; if (music.playing) { gags.got('music'); t.textContent = ['해바라기 행진곡', '해바라ㄱ| 행.진.곡', '헤바롸긔 행쥔꼭', 'ㅎㅐㅂㅏㄹㅏ ...'][l]; } }; w.tick = () => { music.level *= .9; [...q.children].forEach((i, k) => i.style.height = music.playing ? 8 + music.level * rnd(20, 90) * (1 - Math.abs(k - 6) * .05) + '%' : '6%'); }; w.onClose = () => music.stop();
  } },
  trash: { name: '휴지통', w: 320, h: 240, desk: 1, build(r, w) {
    const f = E('div', 'files sunk'); r.append(f); for (const n of ['헬스장 계획', '토익 900', '갓생 1일차', '전 애인 사진', '다이어트.exe', '새해 목표']) { const b = E('button', 'ico brk', ICON.file + `<span>${n}</span>`); b.onclick = () => popup({ t: '복원 실패', ic: 'err', m: `“${n}”은(는) 이미 포기한 항목이라 복원할 수 없습니다.`, b: ['인정'] }); f.append(b); } r.append(B('비우기', () => { const k = [...f.querySelectorAll('.brk')]; k.forEach((b, i) => setTimeout(() => detach(b, rnd(-200, 200), -rnd(200, 500)), i * 70)); sfx.glass(.4); if (k.length) popup({ t: '휴지통', ic: 'info', m: '휴지통을 비웠습니다. 바닥에.', b: ['아니 거기 말고'] }); }));
  } },
  set: { name: '설정', w: 330, h: 300, desk: 0, build(r) {
    const sw = (n, get, set) => { const b = B('', () => { set(!get()); up(); }); const up = () => b.textContent = `${n}: ${get() ? '켬' : '끔'}`; up(); return b; }; const q = E('div'); q.style.cssText = 'display:grid;gap:8px';
    q.append(sw('짜증 나는 팝업', () => os.popups !== false, v => { os.popups = v; }), sw('햄스터 자동 수리', () => os.autofix !== false, v => { os.autofix = v; }), B('화면 밝게', () => popup({ t: '밝기', ic: 'info', m: '밝기는 햄스터의 기분에 따라 결정됩니다.', b: ['그렇군요'] })), B('컴퓨터 빠르게', () => popup({ t: '성능', ic: 'info', m: '내 컴퓨터에 있는 해바라기씨.zip을 열어 보세요.', b: ['알겠어요'] }))); r.append(q);
  } },
};
function glyph(c, x, y, vx, vy) { const e = E('button', 'glyph'); e.textContent = c; e.style.border = 0; e.setAttribute('aria-label', '떨어진 글자 ' + c); const b = addBody(e, x, y, 24, 25, 0, { vx, vy, va: rnd(-8, 8), tag: 'glyph' }); e.onclick = () => { const n = os.wins.find(w => w.app === 'note'); if (n) { n.addText(c); sfx.pop(); const i = os.bodies.indexOf(b); if (i >= 0) os.bodies.splice(i, 1); e.remove(); } }; }

// ---------- 깨톡 ----------
const CH = {
  boss: { n: '부장님', log: [['y', '자네, 주말에 시간 되나?']], r: [['네 부장님!', '시간은 되는데 제가 안 됩니다'], ['확인했습니다', '확인은 했는데 하기 싫습니다'], ['열심히 하겠습니다', '열심히 컴퓨터를 부수고 있습니다']], ok: ['역시 자네뿐이야. 월요일까지 부탁하네.', '그래 그래. 회식은 금요일일세.', '젊은 사람이 열정이 있어.', '그럼 하나만 더 부탁하지.'], bad: ['...자네 지금 뭐라고 했나?', '내 방으로 오게.', '잘못 보낸 거지? 잘못 보낸 거라고 말해.', '인사팀 연결해 드리겠네.'] },
  mom: { n: '엄마', log: [['y', '아들딸아 밥은 먹었니']], r: [['응 먹었어', '아니 라면 먹었어'], ['컴퓨터 안 해', '컴퓨터를 안 하고 부수는 중이야'], ['사랑해', '용돈 좀']], ok: ['그래 이불 잘 덮고 자', '반찬 보냈다 김치 먼저 냉장고에', '컴퓨터 그만하고 일찍 자', '아이고 우리 강아지'], bad: ['컴퓨터 산 지 얼마나 됐다고!', '너 지금 뭐 부수는 소리 났다', '등짝 대기해라'] },
  ham: { n: '햄스터', log: [['y', '저기 죄송한데 좀 살살...']], r: [['미안해', '미안한데 재밌어'], ['너 어디 살아?', '화면 뒤에 누구 있니?'], ['월세 얼마야?', '방 빼']], ok: ['괜찮아요 쳇바퀴만 안 건드리시면', '말씀 안 드리는 게 좋을 것 같아요', '해바라기씨 두 알이요. 관리비 별도.'], bad: ['저 다 들려요. 벽이 얇아졌거든요.', '방금 그 말씀 상처예요. 액정도 상처고요.'] },
};
function talkBuild(r, w) {
  let cur = 'boss'; const tabs = E('div', 'tabs'), log = E('div', 'chat sunk'), rep = E('div', 'row'), row = E('div', 'row'), q = E('input'); q.placeholder = '메시지 입력'; q.maxLength = 60; q.setAttribute('aria-label', '메시지');
  for (const k in CH) { const b = B(CH[k].n, () => { cur = k; draw(); }); b._k = k; tabs.append(b); } const tb = [...tabs.children];
  const draw = () => { tb.forEach(b => b.classList.toggle('on', b._k === cur)); log.innerHTML = ''; for (const [s, t] of CH[cur].log.slice(-30)) { const p = E('p', 'brk ' + (s === 'm' ? 'me' : '')); p.textContent = t; log.append(p); } log.scrollTop = 1e5; rep.innerHTML = ''; CH[cur].r.forEach(([a, b]) => rep.append(B(a, () => send(a, b)))); };
  const send = (t, alt) => { const c = CH[cur], k = cur, bad = (os.broken.talk || 0) > 0; let m = t; if (bad) { m = alt || pick([t + ' 라고 할 뻔', '아 ' + t.replace(/[습합]니다/g, '슴다') + ' 진짜로', [...t].reverse().join('')]); } c.log.push(['m', m]); sfx.pop(); if (k === 'boss' && bad) gags.got('boss'); if (cur === k) draw(); setTimeout(() => { c.log.push(['y', pick(bad ? c.bad : c.ok)]); sfx.ding(); if (cur === k && w.el.isConnected) draw(); }, 900); };
  const go = () => { if (q.value.trim()) { send(q.value.trim()); q.value = ''; } }; q.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) go(); }; row.append(q, B('보내기', go, 'go')); r.append(tabs, log, rep, row); w.recv = (k, t) => { CH[k].log.push(['y', t]); if (cur === k) draw(); }; draw();
}
export function bossSays(t) { const w = os.wins.find(q => q.app === 'talk'); if (w) w.recv('boss', t); else CH.boss.log.push(['y', t]); }

// ---------- 짜증 나는 팝업 ----------
const run = b => { b.style.transform = `translate(${rnd(-110, 30)}px,${rnd(-6, 50)}px)`; };
export const POPS = {
  sun98: [
    { t: '업데이트', ic: 'info', m: '중요한 업데이트가 있습니다. 지금 하시겠습니까?', b: ['지금', '아까', '방금'], bar: 99 },
    { t: '축하합니다!', ic: 'sun', m: '100만 번째 방문자 당첨! 상품: 팝업 세 개', b: ['받기'], more: 3 },
    { t: '닫기 확인', ic: 'warn', m: '정말 닫으시겠습니까?', b: ['예', '네', '응'], more: 1 },
    { t: '프린터', ic: 'err', m: '용지가 걸렸습니다. 이 컴퓨터에는 프린터가 없습니다.', b: ['어떻게?'] },
    { t: '오류', ic: 'err', m: '오류가 발생하지 않았습니다.', b: ['다행이다', '아쉽다'] },
    { t: '도망가는 창', ic: 'info', m: 'X를 눌러 닫아 보세요. 잡을 수 있다면.', b: [], dodge: 1 },
  ],
  office: [
    { t: '보안 프로그램', ic: 'warn', m: '업무를 시작하려면 보안 프로그램 17개를 설치해야 합니다.', b: ['설치', '또 설치'], bar: 99 },
    { t: '회의 알림', ic: 'boss', m: '“회의를 줄이기 위한 회의”가 5분 뒤 시작됩니다.', b: ['참석', '강제 참석'] },
    { t: '비밀번호 만료', ic: 'warn', m: '새 비밀번호에는 대문자, 특수문자, 한자, 그리고 눈물이 포함되어야 합니다.', input: 1, b: ['변경'] },
    { t: '공지', ic: 'boss', m: '금요일 저녁 회식입니다. 자율 참석이며 불참 사유서를 제출하세요.', b: ['자율적으로 참석'] },
    { t: '메일', ic: 'info', m: '읽지 않은 메일 4,812통. 제목: RE: RE: RE: RE: 확인 부탁', b: ['확인', '확인 부탁'], more: 1 },
  ],
  pcbang: [
    { t: '시간 종료 임박', ic: 'warn', m: '남은 시간 1분. 지금 막 한타가 시작됐습니다.', b: ['연장', '제발'] },
    { t: '카운터', ic: 'info', m: '42번 손님, 라면 국물 키보드에 쏟으셨나요?', b: ['아니요', '고양이가요'] },
    { t: '게임 패배', ic: 'err', m: '패배했습니다. 원인: 컴퓨터 탓 (본인 주장)', b: ['인정', '컴퓨터 탓'], more: 1 },
    { t: '패치 중', ic: 'info', m: '친구들은 이미 시작했습니다. 남은 용량 87GB', b: ['빨리'], bar: 12 },
    { t: '핑 999', ic: 'err', m: '옆자리에서 동영상을 받고 있습니다.', b: ['째려보기'] },
  ],
  common: [
    { t: '로봇 확인', ic: 'warn', m: '로봇이 아니라면 망치를 모두 고르세요.', cap: 1, b: ['확인'] },
    { t: '백신', ic: 'err', m: '위협 1개 발견: 사용자', b: ['격리', '치료'] },
    { t: '의견 보내기', ic: 'info', m: '이 컴퓨터를 친구에게 추천하시겠습니까?', b: ['아니요', '절대 아니요'] },
  ],
};
// 프로그램을 박살 내면 잠시 뒤에 오는 후폭풍. 컴퓨터 한 대에 앱마다 한 번씩.
export const AFTER = {
  talk: { t: '부장님', ic: 'boss', m: '자네, 방금 망치로 내 얼굴을 쳤나?', b: ['고양이가 그랬습니다', '손이 미끄러졌습니다'] },
  note: { t: '배달 완료', ic: 'info', m: '찢어진 사직서가 창밖으로 날아가 부장님 책상에 도착했습니다.', b: ['잠깐만요', '오히려 좋아'] },
  calc: { t: '경리팀', ic: 'warn', m: '이번 달 월급을 계산하던 계산기였습니다. 이제 아무도 얼마인지 모릅니다.', b: ['부르는 게 값이죠?'] },
  mine: { t: '안전 안내', ic: 'err', m: '지뢰찾기가 부서져 지뢰 9개를 잃어버렸습니다. 발밑을 조심하세요.', b: ['살살 걷기'] },
  brick: { t: '시공사', ic: 'info', m: '벽돌은 저희가 깨야 하는 건데요. 일당은 드리겠습니다.', b: ['계좌 부르기'] },
  web: { t: '고객센터', ic: 'info', m: '인터넷 해지는 망치 말고 전화로 부탁드립니다. 현재 대기 인원 4,812명.', b: ['기다리기', '망치로 재촉'] },
  paint: { t: '미술관', ic: 'info', m: '부서진 그림판을 현대미술로 전시하고 싶습니다. 제목은 “월요일”로 하겠습니다.', b: ['영광입니다'] },
  music: { t: '연주자 노조', ic: 'warn', m: '연주하던 햄스터가 병가를 냈습니다. 사유는 “관객이 연장을 들고 있음”.', b: ['앙코르'] },
  trash: { t: '휴지통', ic: 'warn', m: '버렸던 “헬스장 계획”이 탈출해 돌아왔습니다.', b: ['다시 버리기', '모르는 척'] },
  pc: { t: '내 컴퓨터', ic: 'err', m: '이제 “내 컴퓨터”가 아니라 “내 컴퓨터였던 것”입니다.', b: ['고인의 명복'] },
  set: { t: '설정', ic: 'info', m: '설정이 “부서짐”으로 저장되었습니다. 다시 시작해도 유지됩니다.', b: ['적용', '이미 적용됨'] },
};
let capIcons = []; export const setCap = a => capIcons = a;
export function popup(d) {
  const pc = document.body.dataset.pc; if (!d) { const open = os.wins.map(w => w.title), c = [...POPS[pc], ...POPS.common].filter(q => !open.includes(q.t)); d = pick(c.length ? c : POPS.common); } if (os.wins.filter(w => w.pop).length > 8) return; sfx.err();
  const w = Math.min(330, S.W - 20), h = d.cap ? 330 : d.input || d.bar ? 222 : 186;
  const win = openWin({ title: d.t, icon: ICON[d.ic] ? d.ic : 'info', w, h, x: rnd(8, Math.max(9, S.W - w - 8)), y: rnd(20, Math.max(21, S.H - h - 60)), cls: 'pop', hp: 20, pop: true, build(r, win) {
    const m = E('div', 'msg', ICON[d.ic] + '<p></p>'); m.querySelector('p').textContent = d.m; r.append(m); let ok = null;
    if (d.bar) { const b = E('div', 'bigbar sunk', '<i></i>'); const i = b.firstChild; i.style.width = d.bar + '%'; r.append(b); let v = d.bar; win.tick = () => { if (Math.random() < .02) { v = Math.random() < .3 ? rnd(60, 80) : Math.min(99, v + 1); i.style.width = v + '%'; } }; }
    if (d.input) { const i = E('input'); i.placeholder = '새 비밀번호'; i.setAttribute('aria-label', '새 비밀번호 (장난)'); i.autocomplete = 'off'; r.append(i); let k = 0; ok = () => { m.querySelector('p').textContent = ['너무 짧습니다.', '너무 깁니다.', '부장님이 이미 쓰는 비밀번호입니다.', '이전 비밀번호와 너무 친합니다.'][k++ % 4]; sfx.err(); return true; }; }
    if (d.cap) { const c = E('div', 'cap'); const set = [0, 1, 2, 3, 4, 5].map(() => Math.random() < .4 ? 0 : 1 + (Math.random() * (capIcons.length - 1) | 0)); for (const k of set) { const b = E('button', 'btn brk', `<img alt="" src="${capIcons[k] || ''}">`); b.onclick = () => { b.classList.toggle('on'); sfx.click(); }; c.append(b); } r.append(c); ok = () => { m.querySelector('p').textContent = pick(['틀렸습니다. 혹시 로봇이신가요?', '맞았지만 기분이 나빠서 다시 하세요.']); sfx.err(); return true; }; }
    const row = E('div', 'row'); for (const t of d.b) row.append(B(t, () => { if (ok && ok()) return; closeWin(win); for (let i = 0; i < (d.more || 0); i++) setTimeout(() => popup(), 200 + i * 250); })); r.append(row);
    if (d.dodge) win.onX = b => { if (!(win.dg > 3)) { win.dg = (win.dg || 0) + 1; run(b); win.x = clamp(win.x + rnd(-200, 200), 4, S.W - w - 4); win.y = clamp(win.y + rnd(-140, 140), 4, S.H - h - 50); win.dirty = true; sfx.squeak(); return true; } };
  } }); return win;
}
