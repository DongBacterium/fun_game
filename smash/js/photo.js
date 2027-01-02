// 영수증을 사진 한 장으로 만든다. 위에는 부서진 화면, 아래에는 수리비. 사진은 이 기기에만 저장된다.
import { S, renderStage } from './stage.js';
import { snapInside } from './inside.js';
import { os } from './os.js';
import { won } from './gags.js';
const $ = s => document.querySelector(s), W = 1080, HAN = '"Black Han Sans"', UI = 'Galmuri';
const svg = t => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = 'data:image/svg+xml,' + encodeURIComponent(t.includes('xmlns') ? t : t.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')); });
const cover = (g, i, w, h) => { const k = Math.max(w / i.naturalWidth, h / i.naturalHeight); g.drawImage(i, (w - i.naturalWidth * k) / 2, h - i.naturalHeight * k, i.naturalWidth * k, i.naturalHeight * k); };
// 지금 보이는 부서진 화면. 내가 올린 화면이나 사진은 넣지 않고 원래 배경으로 바꿔 그린다.
async function shot() {
  const wall = await svg(os.wallSvg), icons = await Promise.all([...document.querySelectorAll('.ico')].filter(e => e._app && !e.closest('[hidden]')).map(async e => { const s = e.querySelector('svg'), r = s.getBoundingClientRect(); return { i: await svg(s.outerHTML.replace('<svg', '<svg width="80" height="80"')), x: r.left + r.width / 2 - S.ox, y: r.top + r.height / 2 - S.oy, a: e._b?.a || 0, w: s.clientWidth || 42 }; }));
  const k = Math.min(2, 1400 / S.W), c = document.createElement('canvas'); c.width = S.W * k; c.height = S.H * k; const g = c.getContext('2d'); g.scale(k, k);
  if (wall) cover(g, wall, S.W, S.H); const fl = S.H - os.floor;
  const ic = snapInside(); if (ic) g.drawImage(ic, 0, 0, S.W, S.H); g.drawImage($('#back'), 0, 0, S.W, S.H);
  g.fillStyle = getComputedStyle($('#taskbar')).backgroundColor; g.fillRect(0, fl, S.W, os.floor);
  for (const q of icons) if (q.i) { g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.drawImage(q.i, -q.w / 2, -q.w / 2, q.w, q.w); g.restore(); }
  g.drawImage($('#front'), 0, 0, S.W, S.H); renderStage(); g.drawImage($('#fx'), -S.ox, -S.oy, S.vw, S.vh); return c;
}
export async function photo({ pcName, total, rank, rows, rest, cat }) {
  const p = await shot(); await Promise.all([`40px ${HAN}`, `30px ${UI}`, `700 30px ${UI}`].map(f => document.fonts.load(f, '가')));
  const pw = Math.min(860, 800 * p.width / p.height), ph = pw * p.height / p.width, H = 70 + ph + 60 + 670 + (rows.length + (rest > 0 ? 1 : 0)) * 46, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#c93a25'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(0,0,0,.09)'; for (let y = 0; y < H; y += 44) for (let x = (y / 44 % 2) * 22; x < W; x += 44) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
  const T = (t, x, y, f, col = '#1b1713', al = 'center', mw) => { g.font = f; g.fillStyle = col; g.textAlign = al; g.fillText(t, x, y, mw); };
  // 영수증 종이
  const L = 130, R = W - 130, t0 = 70 + ph - 60; g.fillStyle = '#fffdf3'; g.shadowColor = 'rgba(40,5,0,.45)'; g.shadowBlur = 30; g.shadowOffsetY = 12; g.beginPath(); g.moveTo(L, t0); g.lineTo(R, t0); g.lineTo(R, H - 80); const n = 20; for (let i = 0; i <= n; i++) g.lineTo(R - (R - L) * i / n, H - 80 + (i % 2 ? 22 : 0)); g.closePath(); g.fill();
  // 현장 사진
  g.save(); g.translate(W / 2, 70 + ph / 2); g.rotate(-.025); g.fillStyle = '#fff'; g.fillRect(-pw / 2 - 20, -ph / 2 - 20, pw + 40, ph + 40); g.shadowColor = 'transparent'; g.drawImage(p, -pw / 2, -ph / 2, pw, ph); g.fillStyle = 'rgba(88,168,128,.92)'; g.rotate(.06); g.fillRect(-90, -ph / 2 - 44, 180, 46); g.restore(); g.shadowColor = 'transparent';
  let y = 70 + ph + 110; T('수리비 영수증', W / 2, y, `74px ${HAN}`); T(pcName, W / 2, y += 48, `28px ${UI}`); const dash = () => { g.strokeStyle = '#1b1713'; g.lineWidth = 3; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(L + 50, y); g.lineTo(R - 50, y); g.stroke(); g.setLineDash([]); };
  y += 34; dash(); y += 8; for (const [a, b] of [...rows, ...(rest > 0 ? [['그 밖의 만행', `${rest}건`]] : [])]) { y += 46; T(a, L + 50, y, `30px ${UI}`, undefined, 'left', 400); T(b, R - 50, y, `30px ${UI}`, undefined, 'right', 340); }
  y += 32; dash(); y += 104; T(cat ? '고양이 앞으로 청구' : won(total), W / 2, y, `${cat ? 84 : 96}px ${HAN}`, '#c93a25', 'center', R - L - 80); y += 62; T(cat ? '나는 아무것도 안 했음' : `나는 ${rank}`, W / 2, y, `700 36px ${UI}`, undefined, 'center', R - L - 80);
  // 도장
  g.save(); g.translate(R - 150, y + 92); g.rotate(-.18); g.strokeStyle = g.fillStyle = '#2d6fb5'; g.lineWidth = 7; g.globalAlpha = .85; g.strokeRect(-105, -46, 210, 92); T(cat ? '냥 도장' : '켜짐 확인', 0, 18, `50px ${HAN}`, '#2d6fb5'); g.restore();
  y += 96; T('컴퓨터 부시기', L + 50, y, `48px ${HAN}`, undefined, 'left'); T('부숴도 켜집니다', L + 50, y + 44, `28px ${UI}`, undefined, 'left'); T('dongbacterium.github.io/fun_game/smash', L + 50, y + 92, `24px ${UI}`, '#7a6f5c', 'left', R - L - 100);
  const blob = await new Promise(r => c.toBlob(r, 'image/png')), file = new File([blob], 'smash-receipt.png', { type: 'image/png' });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return true; } catch (e) { if (e.name === 'AbortError') return true; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return true;
}
