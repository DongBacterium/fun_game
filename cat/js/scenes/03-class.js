{
  const I = Ink, C = Chars, P = Props;
  const N = ['바보', '메롱', '세일중', '고장', 'ㅋㅋㅋ', '영업종료', '만지지마', '방귀뿡', '중고판매', '주차금지', '1+1', '당기시오', '대머리?', '촉수엄금'], COL = ['#ffe45c', '#ff9dc0', '#9be88f', '#8fd6ff'];
  const note = (i, x, y) => I.at(x, y, () => { I.rect(-37, -30, 74, 62, 3, COL[i % 4], 4); I.text(N[i % 14], 0, 2, N[i % 14].length > 3 ? 18 : 25); }, { rot: I.hash(i, 5) * .25 });
  Scenes.add({
    id: 'class', title: '5교시 수학', verb: '등에 쪽지 붙이기', goal: '붙인 쪽지', who: '선생님', intro: '선생님 등이 너무 넓어 보인다.', color: '#2f7d5b', music: 'sneak',
    time: 19, chunk: 14, gap: [1.44, 3.06], tell: [.8, 1.05], look: [1.2, 2], fake: .25, dbl: .3, sfx: 'stick', every: .42, signal: ['chalk', 9], tellText: '…분필이 멈췄다', idle: ['chalk', .55],
    chance: '교장 선생님 전화! 지금이다!', tip: '쪽지는 끝까지 붙여야 인정돼요',
    think: ['맞춤법 틀렸다', '나는 글씨를 모른다', '풀은 먹는 건 줄 알았는데'],
    ono: ['찰싹', '착', '탁', '척'], onoAt: [110, 520],
    ask: ['방금 누구야?!', '내 등에 뭐 했어?'], ok: ['수업 태도가 좋구나', '그럼 벌점은 고양이한테', '고양이가 글씨를 잘 쓰네', '고양이도 수업 듣는구나', '…앞자리로 앉히렴'], no: ['방금 웃은 사람 일어나!', '복도로 나가!'],
    why: [
      { a: "쪽지 시험이라서요", r: "창의력 만점이구나", h: "고양이, 쪽지 시험 만점", s: "답안 제출 위치가 논란", q: "\"제 등이 답안지였습니다\" 수학 교사" },
      { a: "선생님이 좋아서래요", r: "…선생님도 좋아한다", h: "고양이의 쪽지 고백, 학교 눈물바다", s: "내용은 \"방귀뿡\"", q: "\"집에 액자로 걸었습니다\" 수학 교사" },
      { a: "벽인 줄 알았대요", r: "내가 등이 좀 넓지", h: "교사 등판, 마을 게시판으로 지정", s: "중고 거래 문의 쇄도", q: "\"1+1 행사는 끝났습니다\" 수학 교사" },
    ],
    back(V, S) { P.room(V, '#f4dfae', '#c98f56', 690); I.rect(-370, 120, 740, 380, 6, '#2f7d5b'); I.rect(-370, 496, 740, 22, 4, '#a8713c'); I.text('3x + 고양이 = 9', -130, 200, 50, '#eafff2', { rot: -.02 }); I.text('고양이 = ?', -170, 284, 50, '#eafff2'); I.line([[-330, 340], [-60, 336]], '#eafff2', 5); I.oval(-280, 420, 42, 40, null, 5, 0, '#eafff2'); I.poly([[-200, 458], [-150, 378], [-100, 458]], null, 5, '#eafff2'); },
    obs(S, p) {
      const n = Math.floor(p * 14 + .001), lk = S.open > .5, x = 190, y = 400, w = S.state === 'away' ? Math.sin(S.t * 12) * 16 : 0;
      if (lk) { C.person(x, y, { t: S.t, s: 1.05, hair: 'gray', hc: '#4c4c57', shirt: '#7a8a5e', face: S.face, look: [-.8, .6], armL: [-118, 120], armR: [118, 130], bendL: -40, bendR: 40, long: 420, wear: glasses, torso: tie }); for (let i = 0; i < Math.min(n, 5); i++) note(i, x + (i % 2 ? 108 : -108), y + 40 + i * 34); }
      else { C.person(x, y, { t: S.t, s: 1.05, back: 1, hc: '#4c4c57', shirt: '#7a8a5e', face: 'none', armR: [110, -110 + w], bendR: -24, long: 420, tilt: S.state === 'tell' ? -.14 : 0 }); for (let i = 0; i < n; i++) note(i, x - 52 + (i % 3) * 52 + I.hash(i, 1) * 9, y + 40 + Math.floor(i / 3) * 56 + I.hash(i, 2) * 8); }
    },
    act(p, S) { const k = S.hold > 0 ? Math.abs(Math.sin(S.t * 7.5)) : 0, n = Math.floor(p * 14), hx = 250 - 120 * (1 - k), hy = -150 + 100 * (1 - k); C.person(-130, 690, { t: S.t, shirt: '#33415f', face: S.hold > 0 ? 'grin' : 'focus', look: [1, -1], armR: [hx, hy], bendR: 30, armL: [-60, 170], torso: collar }); if (k < .8) note(n, -130 + hx, 690 + hy); },
    hide(p, S) { C.blame(-130, 580, { t: S.t, pop: S.pop, shirt: '#33415f', prop: () => note(Math.floor(p * 14), 10, -26), cwear: () => I.blob([[-40, -62], [0, -96], [40, -62], [0, -54]], '#ffe45c', 5) }); },
    front(V, S) { P.desk(V, 870, '#e8b674', '#b37a3e'); I.poly([[-30, 866], [60, 826], [150, 862], [60, 896]], '#fff'); I.line([[60, 828], [60, 894]], I.INK, 5); I.rect(190, 838, 120, 30, 6, '#ff6f61'); I.text('수학', 250, 854, 24, '#fff'); },
    cat: [-300, 882],
  });
  function glasses() { I.oval(-31, -2, 29, 27, null, 6); I.oval(31, -2, 29, 27, null, 6); I.line([[-4, -4], [4, -4]], I.INK, 6); }
  function tie() { I.poly([[-26, 0], [0, 26], [26, 0], [14, -8], [-14, -8]], '#fff', 5); I.poly([[-10, 20], [10, 20], [18, 120], [0, 146], [-18, 120]], '#b03a4a', 5); }
  function collar() { I.poly([[-40, -4], [0, 40], [40, -4], [20, -10], [-20, -10]], '#fff', 5); I.rect(34, 84, 46, 20, 4, '#fff', 4); I.text('김집사', 57, 95, 14); }
}
