{
  const I = Ink, C = Chars, P = Props, N = ['원딜장인', '탑라인왕', '미드차이', '서폿엄마'], HC = ['#3b2a2a', '#b5482a', '#2b3f73', '#6a4a8a'], HR = ['messy', 'cap', 'slick', 'bob'];
  const mini = (x, y, s, c) => I.at(x, y, () => { I.oval(0, 0, 26, 24, c, 5); I.oval(-8, -4, 4, 5, I.INK, 0); I.oval(8, -4, 4, 5, I.INK, 0); I.rect(-16, 20, 32, 26, 8, c, 5); }, { s });
  Scenes.add({
    id: 'rank', title: '승급전', verb: '우리 팀 기지 부수기', goal: '우리 팀 기지 피해', who: '우리 팀', intro: '어? 우리 기지도 때려지네?', color: '#5b4bd6', music: 'sneak',
    time: 19, gap: [1.70, 3.23], tell: [.95, 1.2], look: [1.3, 2], fake: .25, dbl: 0, sfx: 'hit', every: .2, signal: ['ping', .5], tellText: '띠링! ?',
    chance: '팀 전멸! 지금이다!', tip: '소리만 나고 안 볼 때도 있어요. 속지 마세요',
    think: ['마우스는 좋은데', '나도 저 팀이면 나간다', '티어 얘기 하지 마라'],
    ono: ['퍽', '퍽퍽', '쾅', '팍'], onoAt: [90, 300],
    ask: ['정글 지금 뭐함???', '우리 기지 누가 때림?'], ok: ['어쩐지 잘하더라', '고양이한테 캐리받음 ㄷㄷ', '아 고양이면 ㅇㅈ', '고양이치곤 잘하네', '고양이 몇 티어임?'], no: ['리플레이 봤다 너 맞잖아', '정글 신고함 ㅅㄱ'],
    why: [
      { a: "적 팀인 줄 알았대요", r: "아 그럼 ㅇㅈ이지", h: "고양이, 아군 기지 철거하고 MVP", s: "상대 팀 \"고맙다냥\" 채팅", q: "\"다음 판도 고양이로 부탁\" 원딜장인 님" },
      { a: "손이 아니라 발이래요", r: "발로 그 정도면 프로인데?", h: "네 발로 승급전, 프로팀 영입 제안", s: "연봉은 츄르로 협의 중", q: "\"손목 부상 걱정이 없다\" 구단 관계자" },
      { a: "마우스를 잡고 싶었대요", r: "아ㅋㅋ 마우스는 못 참지", h: "고양이, 마우스 9개째 사냥", s: "키보드는 \"따뜻해서 봐줬다\"", q: "\"유선이 더 맛있대요\" 김집사" },
    ],
    back(V, S, p) {
      P.room(V, '#40358f', '#2b2358', 700, P.dots('#4b3fa6')); I.rect(-366, 132, 732, 420, 22, '#15121f'); I.g.save(); I.g.beginPath(); I.g.rect(-346, 152, 692, 380); I.g.clip();
      I.flat(-346, 152, 692, 380, '#5fb35a'); I.blob([[-360, 400], [-120, 330], [110, 372], [360, 300], [370, 400], [100, 450], [-120, 410], [-360, 480]], '#e5cf8f', 0);
      const sh = S.hold > 0 && S.state !== 'look' ? Math.sin(S.t * 50) * 5 : 0, bx = 90 + sh;
      I.rect(bx - 74, 372, 148, 34, 6, '#8893a8', 5); I.poly([[bx - 56, 372], [bx - 44, 250 + p * 40], [bx, 204 + p * 96], [bx + 44, 250 + p * 60], [bx + 56, 372]], '#5aa7ff', 6);
      for (let i = 0; i < Math.floor(p * 8); i++) I.line([[bx - 40 + i * 11, 366 - (i % 3) * 30], [bx - 30 + i * 10, 340 - (i % 3) * 30], [bx - 44 + i * 12, 318 - (i % 3) * 24]], I.INK, 4);
      for (let i = 0; i < p * 9; i++) I.poly([[bx - 110 + i * 27, 404], [bx - 96 + i * 27, 386 - (i % 2) * 8], [bx - 84 + i * 27, 406]], '#5aa7ff', 4);
      if (p > .4) for (let i = 0; i < 3; i++) I.oval(bx - 30 + i * 30, 220 - ((S.t * 50 + i * 30) % 70), 14 + i * 3, 13, '#777', 0);
      I.rect(bx - 90, 172, 180, 22, 6, '#2b2b2b', 5); I.flat(bx - 86, 176, 172 * (1 - p), 14, p > .6 ? '#ff4d4d' : '#57e06a');
      const a = S.hold > 0 ? Math.sin(S.t * 30) : 0; mini(-20 + a * 12, 352, 1.1, '#ffd23e'); I.limb([[8 + a * 12, 356], [40 + a * 18, 320 + a * 30]], 9, '#e6e6e6', 4); I.text('나', -20, 312, 24, '#fff', { stroke: I.INK, sw: 6 });
      mini(-290 + Math.sin(S.t * 2) * 10, 440, .8, '#ff6262'); mini(-240 + Math.sin(S.t * 3) * 8, 452, .8, '#63b6ff'); I.g.restore();
    },
    obs(S) { // 음성채팅 창: 팀원 네 명
      for (let i = 0; i < 4; i++) { const x = -270 + i * 180, up = S.open * 26, lk = S.state === 'look'; I.rect(x - 78, 470 - up, 156, 130 + up, 14, lk ? '#ffe1e1' : S.state === 'tell' && Math.floor(S.t * 8) % 2 ? '#fff2b0' : '#cfd6ea'); I.g.save(); I.g.beginPath(); I.g.rect(x - 75, 440 - up, 150, 130 + up + 26); I.g.clip(); C.person(x, 622 - up, { s: .62, t: S.t, hair: HR[i], hc: HC[i], face: lk ? S.face : 'focus', look: lk ? [0, 1] : [i % 2 ? 1 : -1, 0], shirt: HC[i], noEars: HR[i] === 'bob' }); I.g.restore(); I.rect(x - 78, 592, 156, 34, 8, '#15121f'); I.text(N[i], x, 610, 23, lk ? '#ff9a9a' : '#fff'); }
    },
    act(p, S) { const k = Math.sin(S.t * 26) * 7; C.person(-20, 740, { t: S.t, hood: 1, face: S.hold > 0 ? 'grin' : 'focus', look: [0, -1], armL: [-96, 122 + k], armR: [104, 122 - k], wear: headset }); },
    hide(p, S) { C.blame(-20, 640, { t: S.t, pop: S.pop, hood: 1, cwear: headset2, pawL: [-96, 130 + Math.sin(S.t * 26) * 10], pawR: [96, 130 - Math.sin(S.t * 26) * 10] }); },
    front(V, S) { P.desk(V, 866, '#a98cff', '#2b2358'); I.rect(-160, 842, 210, 40, 10, '#fff'); for (let i = 0; i < 9; i++) I.rect(-150 + i * 22, 850, 15, 11, 3, i === 3 ? '#ff6f91' : '#d4d4e4', 3); I.oval(110, 862, 28, 18, '#fff'); I.rect(210, 790, 66, 90, 8, '#e83b3b'); I.text('에너지', 243, 832, 20, '#fff'); },
    cat: [-290, 880],
  });
  function headset() { I.line([[-84, -6], [-78, -84], [0, -122], [78, -84], [84, -6]], '#ff4f7b', 15); I.oval(-88, 6, 17, 28, '#ff4f7b'); I.oval(88, 6, 17, 28, '#ff4f7b'); }
  function headset2() { I.line([[-84, 2], [-70, -72], [0, -92], [70, -72], [84, 2]], '#ff4f7b', 14); I.oval(-88, 12, 16, 26, '#ff4f7b'); I.oval(88, 12, 16, 26, '#ff4f7b'); I.line([[-84, 32], [-60, 58], [-34, 54]], I.INK, 6); }
}
