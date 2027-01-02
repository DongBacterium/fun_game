{
  const I = Ink, C = Chars, P = Props, K = I.INK, NX = 216, FY = 880;
  const stick = (x, y, r) => I.at(x, y, () => { I.rect(-5, -92, 10, 96, 5, '#e8b878', 4); I.oval(0, -94, 8, 10, '#e8b878', 4); }, { rot: r });
  const cymbal = (x, y, hit) => { I.line([[x, y], [x, FY]], K, 7); I.oval(x, y, 74, 13, '#ffd23e', 5, hit); };
  const kit = S => {
    const h = S.hold > 0, a = h ? Math.sin(S.t * 21) : 0, b = h ? Math.sin(S.t * 21 + 2) : 0;
    cymbal(-276, 690 + a * 5, a * .16); cymbal(104, 706 + b * 5, -b * .16);
    for (const [x, c] of [[-142, a], [6, b]]) { I.rect(x - 62, 734 + Math.max(0, c) * 6, 124, 70, 14, '#e0454f'); I.oval(x, 736 + Math.max(0, c) * 6, 62, 17, '#fff', 5); }
    const s = 1 + Math.max(0, a) * .035; I.at(-68, 838, () => { I.oval(0, 0, 104, 90, '#e0454f', 7); I.oval(0, 0, 84, 72, '#fff6e6', 5); I.text('발뺌', 0, 3, 48, K); }, { s });
  };
  const broom = () => { I.line([[0, 40], [0, -74]], '#c98a4a', 9); I.poly([[-22, -74], [22, -74], [30, -128], [-30, -128]], '#ffd98a', 5); I.line([[-10, -80], [-13, -122]], K, 3); I.line([[10, -80], [13, -122]], K, 3); };
  Scenes.add({
    id: 'drum', title: '층간소음', verb: '드럼 치기', goal: '드럼', who: '아랫집', intro: '밤 11시. 방음이 되는 집이라고 들었다.', color: '#6fb8c9', music: 'sneak',
    time: 20, gap: [1.6, 3.2], tell: [.8, 1.05], look: [1.3, 2.1], fake: .35, dbl: .3, sfx: 'drum', every: .2, signal: ['broom', .48], tellText: '쿵쿵쿵! (빗자루)', chance: '아랫집 이어폰 착용! 지금이다!',
    tip: '바닥이 울리면 아랫집이 올라와요', fmt: p => `${Math.round(p * 240)}번`,
    think: ['나는 귀가 네 배 밝다', '이사 온 지 사흘 됐다', '박자라도 맞춰라'],
    ono: ['둥', '탁', '챙', '두둥', '따닥'], onoAt: [-70, 420],
    ask: ['지금 밤 열한 시야!!', '윗집! 뭐 하는 거야!!'], ok: ['고양이치고 잘 치네…', '혼내러 왔다가 박자 탔네', '발이 네 개면 그럴 수 있지', '…앙코르는 낮에 해라'], no: ['고양이가 드럼 채를 쥐냐!', '관리사무소로 갑시다!'],
    why: [
      { a: '쥐를 쫓는 거래요', r: '어쩐지 우리 집으로 오더라', h: '고양이 드럼에 쥐 전원 이사', s: '쥐들 "윗집이 너무 시끄러워"', q: '"저도 이사 가고 싶어요" 김집사' },
      { a: '오디션 준비 중이래요', r: '그럼 매니저는 내가 하지', h: '밴드 "발뺌", 고양이 드러머 데뷔', s: '첫 곡 제목은 "내가 안 했다"', q: '"천장 치다가 빗자루로 합류했다" 아랫집' },
      { a: '윗집에 복수한 거래요', r: '…윗집? 그럼 나는?', h: '층간소음 복수, 방향 착각', s: '위로 보낸 소리 전부 아래로', q: '"저희는 조용해서 몰랐어요" 진짜 윗집' },
    ],
    back(V, S, p) {
      P.room(V, '#bfe6e4', '#d9a25f', FY, P.stripes('#cdeeed', 60)); const q = S.hold > 0 ? Math.sin(S.t * 30) * .012 : 0;
      I.at(-210, 150, () => { I.rect(-100, 0, 200, 150, 6, '#fff6e6'); I.rect(-82, 18, 164, 114, 2, '#9fdcff', 4); C.catSit(0, 128, { t: S.t, s: .48, face: 'smug', noHat: 1 }); }, { rot: q + p * .2 });
      I.at(200, 170, () => { I.rect(-120, 0, 240, 92, 8, '#fff'); I.text('방음 완벽!', 0, 32, 40, '#e0454f'); I.text('부동산 추천', 0, 70, 26); }, { rot: q - p * .26 });
      const c = Math.floor(p * 7); for (let i = 0; i < c; i++) { const x = [-330, 330, -60, 250, -290, 70, 340][i], y = [470, 420, 130, 560, 620, 330, 130][i]; I.line([[x, y], [x + 16, y + 26], [x - 6, y + 48], [x + 14, y + 80]], '#4f7f86', 5); I.line([[x - 6, y + 48], [x - 30, y + 62]], '#4f7f86', 4); }
    },
    // 바닥을 뚫고 올라오는 아랫집
    obs(S) {
      if (S.open > .5) S.hole = 1; const lk = S.open, tell = S.state === 'tell';
      if (S.hole) I.oval(NX, FY + 2, 112, 20, '#4a3a2a', 6);
      if (tell) { const k = Math.abs(Math.sin(S.t * 24)); if (S.hole) I.at(NX, FY + 20 - k * 40, broom); else { I.blob([[NX - 84, FY + 6], [NX - 30, FY - 12 - k * 22], [NX + 30, FY - 12 - k * 22], [NX + 84, FY + 6]], '#d9a25f', 6); } for (const s of [-1, 1]) I.line([[NX + s * 104, FY - 24], [NX + s * 128, FY - 50 - k * 12]], K, 7); }
      if (lk > .02) { I.g.save(); I.g.beginPath(); I.g.rect(NX - 260, 0, 520, FY + 6); I.g.clip(); const y = FY + 190 - lk * 340 + 0; C.person(NX, y, { t: S.t, s: 1.05, hair: 'bald', hc: '#4c4352', shirt: '#8d9bd6', face: S.face, look: [-1, -.3], armR: [96, 26], bendR: -14, sw: 78, wear: () => { I.poly([[-30, -74], [-6, -92], [22, -76], [6, -64]], '#d9a25f', 4); } }); I.at(NX + 98, y + 22, broom, { s: .95, rot: .04 }); I.g.restore(); }
      if (S.hole) { I.g.lineCap = 'round'; for (const [x, r] of [[-98, -.5], [-52, -.2], [50, .25], [100, .55]]) I.at(NX + x, FY + 12, () => I.poly([[-22, 8], [-6, -26], [8, -12], [22, 8]], '#d9a25f', 5), { rot: r }); }
    },
    act(p, S) { const h = S.hold > 0, a = h ? Math.sin(S.t * 21) * 26 : 0, b = h ? Math.sin(S.t * 21 + 2) * 26 : 0; C.person(-68, 630, { t: S.t, hood: 1, face: h ? 'grin' : 'focus', look: [0, 1], tilt: h ? Math.sin(S.t * 10.5) * .12 : 0, hy: h ? Math.abs(a) * .3 : 0, armL: [-112, 62 + a], armR: [112, 62 + b] }); kit(S); stick(-180, 694 + a, .5 + a * .014); stick(44, 694 + b, -.5 - b * .014); },
    hide(p, S) { kit(S); C.blame(-90, 560, { t: S.t, pop: S.pop, hood: 1, prop: () => I.rect(-5, -60, 10, 90, 5, '#e8b878', 4) }); },
    front() { },
    cat: [-318, 892],
  });
}
