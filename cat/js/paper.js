// 억울일보 이미지 만들기: 기사 내용과 사진을 받아 공유할 수 있는 그림 한 장으로 그린다
const Paper = (() => {
  const W = 1080, H = 1350, F = "'Nanum Myeongjo', serif", INK = '#1d1a24';
  function wrap(g, text, max) { // 띄어쓰기에서 줄을 나누고, 너무 긴 낱말만 글자 단위로 자른다
    const out = []; let line = ''; for (const word of text.split(' ')) { const t = line ? line + ' ' + word : word; if (g.measureText(t).width <= max) { line = t; continue; } if (line) out.push(line); line = word; while (g.measureText(line).width > max) { let n = line.length; while (g.measureText(line.slice(0, n)).width > max) n--; out.push(line.slice(0, n)); line = line.slice(n); } } if (line) out.push(line); return out;
  }
  function draw(cv, { h, s, q, photo, site = true }) {
    cv.width = W; cv.height = H; const g = cv.getContext('2d'), rule = (y, w) => { g.fillStyle = INK; g.fillRect(70, y, W - 140, w); }, put = (t, x, y, size, col = INK, al = 'center', font = F) => { g.font = `800 ${size}px ${font}`; g.fillStyle = col; g.textAlign = al; g.fillText(t, x, y); };
    g.fillStyle = '#f6efdd'; g.fillRect(0, 0, W, H); g.strokeStyle = INK; g.lineWidth = 14; g.strokeRect(24, 24, W - 48, H - 48); g.textBaseline = 'alphabetic';
    put('억울일보', 70, 142, 84, INK, 'left'); put(new Date().toLocaleDateString('ko-KR') + ' 호외', W - 70, 138, 32, INK, 'right'); rule(168, 8); rule(182, 3);
    let size = 92, lines; do { g.font = `800 ${size}px ${F}`; lines = wrap(g, h, W - 150); size -= 6; } while (lines.length > 2 && size > 52); size += 6; let y = 202 + size; for (const l of lines) { put(l, W / 2, y, size); y += size * 1.18; }
    y += 2; g.font = `800 42px ${F}`; for (const l of wrap(g, s, W - 180)) { put(l, W / 2, y, 42, '#4a4436'); y += 54; }
    const ph = Math.min(620, H - 210 - y), pw = W - 140; g.fillStyle = '#ccc'; g.fillRect(70, y, pw, ph); const sc = Math.max(pw / photo.width, ph / photo.height), sw = pw / sc, sh = ph / sc; g.drawImage(photo, (photo.width - sw) / 2, (photo.height - sh) / 2, sw, sh, 70, y, pw, ph);
    g.save(); g.globalCompositeOperation = 'saturation'; g.globalAlpha = .88; g.fillStyle = '#808080'; g.fillRect(70, y, pw, ph); g.restore(); g.lineWidth = 7; g.strokeStyle = INK; g.strokeRect(70, y, pw, ph); y += ph + 62;
    g.font = `800 40px ${F}`; for (const l of wrap(g, q, W - 180).slice(0, 2)) { put(l, W / 2, y, 40, '#4a4436'); y += 50; }
    if (site) put('고양이가 했어요  dongbacterium.github.io/fun_game/cat', W / 2, H - 52, 29, '#8a5a00', 'center', "'Jua', sans-serif");
  }
  // 휴대폰은 공유 창, 컴퓨터는 파일 저장
  async function send(cv, text) {
    const blob = await new Promise(r => cv.toBlob(r, 'image/png')); if (!blob) return 'fail'; const file = new File([blob], '억울일보.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] }) && /Android|iPhone|iPad|Mobile/.test(navigator.userAgent)) { try { await navigator.share({ files: [file], text }); return 'shared'; } catch (e) { if (e.name === 'AbortError') return 'cancel'; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = '억울일보.png'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); return 'saved';
  }
  return { draw, send };
})();
