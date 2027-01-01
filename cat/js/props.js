// 여러 무대가 같이 쓰는 배경 소품
const Props = (() => {
  const I = Ink;
  const room = (V, wall, floor, y = 660, pat) => { I.flat(V.l, V.t, V.r - V.l, y - V.t, wall); if (pat) pat(V, y); I.flat(V.l, y, V.r - V.l, V.b - y, floor); I.line([[V.l - 20, y], [V.r + 20, y]], I.INK, 7); };
  const stripes = (c, w = 70) => (V, y) => { for (let x = Math.floor(V.l / w) * w; x < V.r; x += w * 2) I.flat(x, V.t, w, y - V.t, c); };
  const dots = (c, d = 110) => (V, y) => { const g = I.g; g.fillStyle = c; for (let x = Math.floor(V.l / d) * d; x < V.r + d; x += d) for (let yy = 40 - Math.ceil((40 - V.t) / d) * d, r = Math.round((yy - 40) / d); yy < y - 20; yy += d, r++) { g.beginPath(); g.arc(x + (r % 2 ? d / 2 : 0), yy, 11, 0, 7); g.fill(); } };
  // 책상/식탁 상판: 화면 아래를 덮는다
  const desk = (V, y, top, front) => { I.flat(V.l, y, V.r - V.l, 46, top); I.flat(V.l, y + 46, V.r - V.l, V.b - y, front); I.line([[V.l - 20, y], [V.r + 20, y]], I.INK, 7); I.line([[V.l - 20, y + 46], [V.r + 20, y + 46]], I.INK, 7); };
  // 문: open 0~1. inside()는 열린 문 사이로 보이는 사람
  function door(x, y, w, h, col, S, inside, back = '#3a3048') {
    const o = S.open, sh = S.state === 'tell' ? Math.sin(S.t * 60) * 3 : 0;
    I.rect(x - 16, y - 16, w + 32, h + 16, 4, '#fff6e6'); I.rect(x, y, w, h, 2, back);
    if (S.state === 'tell') { I.g.globalAlpha = .55; I.flat(x + 10, y + h - 12, (w - 20) * Math.min(1, S.k * 1.5), 12, '#000'); I.g.globalAlpha = 1; }
    if (o > .05) { I.g.save(); I.g.beginPath(); I.g.rect(x - 190, y - 60, w + 260, h + 60); I.g.clip(); inside(); I.g.restore(); }
    const dw = w * (1 - o * .86);
    I.poly([[x + w, y], [x + w - dw + sh, y - o * 22], [x + w - dw + sh, y + h + o * 26], [x + w, y + h]], col);
    if (o < .5) { I.rect(x + w - dw + 34, y + 40, dw - 68, h * .32, 6, null, 5); I.rect(x + w - dw + 34, y + h * .5, dw - 68, h * .38, 6, null, 5); }
    I.at(x + w - dw + 26 + sh, y + h * .5, () => I.oval(0, 0, 12, 12, '#ffd23e', 5), { rot: S.state === 'tell' ? Math.sin(S.t * 40) * .3 : 0 });
  }
  const puff = (x, y, s, a = 1) => I.at(x, y, () => { I.blob([[-40, 10], [-30, -22], [0, -34], [32, -20], [42, 10], [0, 24]], '#fff', 5); }, { s, a });
  const bubble = (x, y, str, o = {}) => {
    const g = I.g, size = o.size || 40; g.font = `400 ${size}px 'Jua'`; const w = g.measureText(str).width + size * 1.3, h = size * 1.75, tx = o.tx ?? 0;
    I.at(x, y, () => { I.rect(-w / 2, -h, w, h, h * .45, o.fill || '#fff', 6); I.g.fillStyle = o.fill || '#fff'; I.poly([[tx - 16, -4], [tx + 14, -4], [tx + (o.dx || 0), 26]], o.fill || '#fff', 6); I.flat(tx - 14, -12, 26, 10, o.fill || '#fff'); I.text(str, 0, -h / 2 + 2, size, o.col || I.INK); }, { s: o.s ?? 1, rot: o.rot || 0 });
  };
  return { room, stripes, dots, desk, door, puff, bubble };
})();

// 무대 등록소. 새 스테이지는 scenes/ 에 파일 하나 만들고 Scenes.add({...}) 하면 끝.
const Scenes = { list: [], add(s) { this.list.push({ obs() { }, cat: null, idle: null, gap: [2, 3], look: [1, 2], ...s }); }, get(id) { return this.list.find(s => s.id === id); } };
/* 무대 형식
  id, title, verb(하는 짓), goal(게이지 이름), who(목격자), intro
  time   : 쉬지 않고 눌렀을 때 완료까지 걸리는 초
  gap/tell/look : [최소,최대] 초 — 평화 / 예고 / 감시
  fake   : 예고만 하고 안 보는 확률,  dbl : 돌아서는 척 다시 볼 확률
  sfx    : 사고 칠 때 소리, every: 몇 초마다
  loud   : 이 초보다 오래 누르면 소리가 커져 바로 예고가 뜬다
  chance : 기회 이벤트 문구 (잠깐 아무도 안 보고 속도가 두 배)
  think  : 억울이 속마음
  ono    : 사고 칠 때 튀어나오는 의성어들,  onoAt : 그 위치 [x, y]
  tip    : 시작 카드에 적는 요령
  quiz   : 있으면 타이밍 무대가 된다. [{q: 질문, a: 대답}]  (how: 시작 카드 두 칸)
  lift   : 있으면 이 초 동안 고양이를 떨어뜨리지 않고 들고 버티는 무대,  talks : 그동안 나오는 말
  signal : 예고 소리 함수 이름과 간격
  ask/ok/no : 목격자 대사 (추궁 / 납득 / 현행범)
  why    : [{a: 핑계 선택지, r: 목격자 반응, h: 신문 제목, s: 부제, q: 인용}] 세 개
  chunk  : 사고를 몇 토막으로 나눌지(토막을 끝까지 채워야 인정),  bx: 말풍선 꼬리 x
  back(V,S,p) → obs → act|hide(p,S) → front(V,S,p) 순서로 그린다.  p = 진행도 0~1
  S = {state, k, t, open(0~1), hold(누른 시간), pop, caught} */
