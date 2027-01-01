// 손그림 느낌의 잉크 드로잉 도구. 모든 선은 1초에 7번 살짝 떨린다(line boil).
const Ink = (() => {
  const INK = '#1d1a24';
  let g = null, boil = 0, n = 0, amp = 2.2;
  const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
  const J = () => hash(++n, boil) * amp;
  const begin = (ctx, t) => { g = ctx; boil = Math.floor(t * 7) % 5; n = 0; g.lineJoin = g.lineCap = 'round'; };

  function trace(pts, closed) {
    const p = pts.map(([x, y]) => [x + J(), y + J()]), L = p.length;
    g.beginPath(); g.moveTo(p[0][0], p[0][1]);
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = closed ? p[(i - 1 + L) % L] : p[Math.max(0, i - 1)], b = p[i], c = p[(i + 1) % L], d = closed ? p[(i + 2) % L] : p[Math.min(L - 1, i + 2)];
      g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
    }
    if (closed) g.closePath();
  }
  const paint = (fill, lw, col) => { if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = col || INK; g.stroke(); } };

  const blob = (pts, fill, lw = 6, col) => { trace(pts, true); paint(fill, lw, col); };
  const line = (pts, col = INK, lw = 6) => { trace(pts, false); g.lineWidth = lw; g.strokeStyle = col; g.stroke(); };
  const poly = (pts, fill, lw = 6, col) => {
    g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x + J(), y + J())); g.closePath(); paint(fill, lw, col);
  };
  const oval = (x, y, rx, ry, fill, lw = 6, rot = 0, col) => {
    const c = Math.cos(rot), s = Math.sin(rot), p = [], k = rx + ry > 50 ? 10 : 6, a0 = amp;
    if (rx + ry < 40) amp = a0 * .35;
    for (let i = 0; i < k; i++) { const a = i / k * Math.PI * 2, u = Math.cos(a) * rx, v = Math.sin(a) * ry; p.push([x + u * c - v * s, y + u * s + v * c]); }
    blob(p, fill, lw, col); amp = a0;
  };
  const rect = (x, y, w, h, r, fill, lw = 6, col) => {
    const q = Math.min(r, w / 2, h / 2), a = J(), b = J(), c = J(), d = J();
    g.beginPath(); g.moveTo(x + q, y + a); g.lineTo(x + w - q, y + b); g.quadraticCurveTo(x + w + c, y + b, x + w + c, y + q);
    g.lineTo(x + w + d, y + h - q); g.quadraticCurveTo(x + w + d, y + h + a, x + w - q, y + h + a); g.lineTo(x + q, y + h + b);
    g.quadraticCurveTo(x + c, y + h + b, x + c, y + h - q); g.lineTo(x + d, y + q); g.quadraticCurveTo(x + d, y + a, x + q, y + a); g.closePath();
    paint(fill, lw, col);
  };
  // 굵은 팔다리: 외곽선 → 속색 순서로 두 번 긋는다
  const limb = (pts, w, fill, lw = 6) => {
    const k = n; trace(pts, false); g.lineWidth = w + lw * 2; g.strokeStyle = INK; g.stroke();
    n = k; trace(pts, false); g.lineWidth = w; g.strokeStyle = fill; g.stroke();
  };
  const text = (s, x, y, size, col = INK, o = {}) => {
    g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot);
    g.font = `${o.w || 400} ${size}px ${o.font || "'Jua'"}, 'Jua', sans-serif`; g.textAlign = o.align || 'center'; g.textBaseline = o.base || 'middle';
    if (o.stroke) { g.lineWidth = o.sw || size * .22; g.strokeStyle = o.stroke; g.strokeText(s, 0, 0); }
    g.fillStyle = col; g.fillText(s, 0, 0); g.restore();
  };
  const at = (x, y, fn, o = {}) => { g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.s || o.sx) g.scale(o.sx || o.s, o.sy || o.s); if (o.a != null) g.globalAlpha *= o.a; fn(); g.restore(); };
  const flat = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  return { INK, begin, blob, line, poly, oval, rect, limb, text, at, flat, get g() { return g; }, set amp(v) { amp = v; }, hash };
})();
