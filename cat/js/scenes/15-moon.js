{
  const I = Ink, C = Chars, P = Props;
  const B = []; for (let i = 0; i < 26; i++) { const k = i / 26; B.push([-190 + k * 400 + I.hash(i, 1) * 26, Math.sin(i * 2.4) * (170 - Math.abs(k - .45) * 150)]); }
  const glass = (r = 124) => () => { I.g.save(); I.g.globalAlpha = .13; I.oval(0, -6, r, r, '#e8fbff', 0); I.g.restore(); I.oval(0, -6, r, r, null, 7); I.line([[-r * .68, -r * .5], [-r * .4, -r * .76]], '#fff', 9); };
  // 먹힌 달은 한 입 먹을 때만 새로 그려 둔다: 잉크색 달 위에 조금 더 파먹힌 노란 달을 겹치면 테두리가 생긴다
  function moon(n) {
    const layer = (r, bite, paint) => { const c = document.createElement('canvas'); c.width = c.height = 880; const g = c.getContext('2d'); g.scale(2, 2); g.translate(220, 220); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = bite > 60 ? '#ffe27a' : I.INK; g.fill(); if (paint) paint(g); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < n; i++) { g.beginPath(); g.arc(B[i][0], B[i][1], bite, 0, 7); g.fill(); } return c; };
    const a = layer(200, 57), b = layer(192, 65, g => { for (const [x, y, r] of [[-70, -80, 34], [60, -40, 46], [-30, 70, 40], [100, 80, 26], [-120, 20, 20], [20, -140, 18]]) { g.beginPath(); g.ellipse(x, y, r, r * .9, 0, 0, 7); g.fillStyle = '#eec04a'; g.fill(); g.lineWidth = 5; g.strokeStyle = I.INK; g.stroke(); } });
    const g = a.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.drawImage(b, 0, 0); return a;
  }
  Scenes.add({
    id: 'moon', title: '달은 치즈 맛', verb: '달 갉아먹기', goal: '먹은 달', who: '외계인', intro: '그 로켓에 우리가 타고 있었다. 온 김에 달이나 먹자.', color: '#2a2a6a', music: 'space',
    bx: -130, pat: 3.2, time: 21, gap: [1.19, 2.72], tell: [.62, .85], look: [1.2, 2.2], fake: .4, dbl: .4, sfx: 'munch', every: .2, signal: ['ufo', .6], tellText: '삐용삐용',
    chance: '외계인 충전 중! 지금이다!', tip: '소리보다 빨리 나타나요',
    think: ['토끼네 집인데', '치즈 아니다 돌이다', '츄르 맛 별은 없나'],
    ono: ['와작', '아삭', '냠', '와그작'], onoAt: [110, 520],
    ask: ['지구인, 달 어디 갔삐?', '누가 달 먹었삐?!'], ok: ['츄르 좀 있삐?', '왕으로 모신다삐', '고양이님이셨삐? 더 드삐', '역시 지구의 지배자삐', '고양이면 인정이삐'], no: ['달 반납해라삐!!', '지구인 체포삐!!!'],
    why: [
      { a: "치즈인 줄 알았대요", r: "우리도 그런 줄 알았삐", h: "고양이, 달 완식 \"치즈 맞다\"", s: "과학계 \"교과서 전부 수정\"", q: "\"고다 치즈에 가깝대요\" 김집사" },
      { a: "눈이 부셨대요", r: "하긴 밤엔 꺼야 한다삐", h: "고양이, 눈부셔서 달 껐다", s: "오늘 밤부터 보름달 없음", q: "\"전기세도 아끼고 좋다삐\" 외계 사절단" },
      { a: "송편 만들려고요", r: "송편이 뭐삐? 하나만 줘삐", h: "달로 빚은 송편, 은하계 완판", s: "토끼 두 마리는 실직", q: "\"방앗간을 돌려달라\" 달토끼 일동" },
    ],
    back(V, S, p) {
      I.flat(V.l, V.t, V.r - V.l, V.b - V.t, '#211f55'); for (let i = 0; i < 90; i++) { const x = V.l + (I.hash(i, 1) + 1) / 2 * (V.r - V.l), y = V.t + (I.hash(i, 2) + 1) / 2 * (V.b - V.t); I.g.fillStyle = i % 7 ? '#fff' : '#ffd23e'; I.g.globalAlpha = .4 + .6 * Math.abs(Math.sin(S.t * 2 + i)); I.g.fillRect(x, y, 5, 5); } I.g.globalAlpha = 1;
      const n = Math.floor(p * 26 + .001); if (p < .985) { if (n !== this.n) { this.n = n; this.pic = moon(n); } I.g.drawImage(this.pic, 180 - 220, 470 - 220, 440, 440); } else I.text('(있었음)', 180, 470, 50, '#8d8ad0');
    },
    obs(S) {
      const o = Math.max(S.open, S.state === 'tell' ? S.k * .3 : 0), x = -210, y = -60 + o * 300; if (o < .01) return;
      if (S.open > .5) { I.g.globalAlpha = .3; I.poly([[x - 60, y + 40], [x + 60, y + 40], [x + 250, 1000], [x - 90, 1000]], '#a8ff9a', 0); I.g.globalAlpha = 1; }
      I.oval(x, y - 40, 82, 76, '#bfeaff'); I.at(x, y - 40, () => { I.blob([[-44, -10], [-34, -46], [0, -56], [34, -46], [44, -10], [22, 34], [-22, 34]], '#8be36f'); const m = S.face; for (const s of [-1, 1]) { I.oval(s * 19, -10, 13, 17, I.INK, 0, s * .3); I.oval(s * 17, -16, 4, 5, '#fff', 0); I.line([[s * 20, -50], [s * 28, -76]], I.INK, 5); I.oval(s * 28, -80, 7, 7, '#ff5c8a', 4); } if (m === 'angry') { I.line([[-32, -34], [-8, -24]], I.INK, 7); I.line([[32, -34], [8, -24]], I.INK, 7); } I.oval(0, 18, m === 'believe' ? 5 : 9, 5, '#8c2330', 3); });
      I.blob([[x - 160, y + 20], [x - 90, y - 12], [x + 90, y - 12], [x + 160, y + 20], [x + 80, y + 52], [x - 80, y + 52]], '#c5c9dd'); for (let i = -2; i < 3; i++) I.oval(x + i * 54, y + 22, 12, 11, (Math.floor(S.t * 8) + i) % 2 ? '#ffd23e' : '#ff5c8a', 4);
    },
    act(p, S) { const fl = Math.sin(S.t * 2) * 8, a = S.hold > 0 ? Math.sin(S.t * 15) * 10 : 0; C.person(-90 + a, 660 + fl, { t: S.t, shirt: '#f2f2f7', face: S.hold > 0 ? 'chew' : 'grin', look: [1, -1], armR: [130, -60], armL: [-100, 130], bendR: 30, torso: pack, wear: glass(), tilt: .12 }); },
    hide(p, S) { const fl = Math.sin(S.t * 2) * 8; C.blame(-110, 560 + fl, { t: S.t, pop: S.pop, shirt: '#f2f2f7', torso: pack, hwear: glass(), cwear: () => { I.at(0, 0, glass(106)); }, prop: () => { I.blob([[-26, 0], [-10, -44], [26, -50], [44, -20], [20, 6]], '#ffe27a', 5); I.oval(12, -24, 8, 7, '#eec04a', 3); } }); },
    front(V, S) { I.blob([[V.l - 60, 930], [V.l * .5, 884], [0, 874], [V.r * .5, 888], [V.r + 60, 930], [V.r + 60, V.b + 60], [V.l - 60, V.b + 60]], '#8d8ad0', 7); I.oval(190, 960, 60, 22, '#726fb8', 5); I.oval(-80, 1010, 40, 16, '#726fb8', 5); I.rect(150, 800, 8, 110, 2, '#ddd', 4); I.rect(158, 800, 120, 72, 2, '#fff'); I.text('억울이', 218, 837, 34, '#e02b35'); },
    cat: [-300, 890],
  });
  function pack() { I.rect(-46, 66, 92, 66, 8, '#c5c9dd', 5); I.oval(-20, 92, 9, 9, '#e02b35', 3); I.oval(6, 92, 9, 9, '#57e06a', 3); I.rect(-28, 110, 56, 10, 3, '#1d1a24', 0); }
}
