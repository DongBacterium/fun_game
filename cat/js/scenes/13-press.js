{
  const I = Ink, C = Chars, P = Props;
  Scenes.add({
    id: 'press', title: '긴급 기자회견', verb: '복화술로 대답하기', goal: '답한 질문', who: '기자들', intro: '억울이가 말할 차례다. 목소리는 내가 단상 밑에서 낸다.', color: '#3a6ea5', music: 'sneak', flip: true,
    how: [['바늘이 초록일 때', '누르기'], ['빨간 데서 누르면', '목소리 삑사리']], tip: '질문이 갈수록 빨라져요', blameText: '내가 했다냥', blameVoice: 1.75, whyQ: '마지막으로 한마디 하신다면…',
    quiz: [
      { q: '메달은 왜 드셨습니까?', a: '배고팠다냥' },
      { q: '왜 단상 밑에서 소리가 나죠?', a: '배로 말한다냥' },
      { q: '입은 왜 안 움직이십니까?', a: '입이 무겁다냥' },
      { q: '당선되면 공약이 뭡니까?', a: '낮잠 16시간 보장이다냥' },
      { q: '다음 계획은 무엇입니까?', a: '빨간 버튼을 누른다냥' },
    ],
    ask: ['그래서 전부 누가 했습니까?!', '그래서 전부 누가 했습니까?!'], ok: ['받아 적어! 빨리!', '역대급 답변입니다', '말솜씨가 대단하네요', '(박수)'], no: ['방금 사람 목소리였는데?!', '단상 밑에 누구 있습니까?!'],
    why: [
      { a: '죄송하다냥', r: '진심이 느껴집니다!', h: '고양이 공식 사과 "죄송하다냥"', s: '사과문은 발 도장 한 개', q: '"이렇게 짧은 사과문은 처음" 기자단' },
      { a: '내가 좀 귀엽다냥', r: '…그건 인정합니다', h: '"내가 좀 귀엽다" 발언, 지지율 99%', s: '나머지 1%는 강아지', q: '"반박 기사를 못 쓰겠다" 기자단' },
      { a: '집사가 시켰다냥', r: '집사는 지금 어디 있죠?!', h: '배후에 집사 있나, 단상 밑 수색', s: '발견된 것은 츄르 봉지뿐', q: '"저는 거기 없었어요" 김집사, 먼지투성이' },
    ],
    back(V, S) { P.room(V, '#3a6ea5', '#24435f', 700); I.rect(-340, 120, 680, 430, 10, '#eaf3ff'); for (let i = 0; i < 12; i++) I.text(i % 2 ? '억울일보' : 'CAT NEWS', -230 + (i % 3) * 230, 180 + Math.floor(i / 3) * 104, 34, i % 2 ? '#c5304c' : '#9db6d4'); },
    obs(S) { const t = S.t; C.person(272, 560, { t, s: .9, hair: 'bob', hc: '#3b2a2a', noEars: 1, shirt: '#e0784a', face: S.face === 'neutral' ? 'believe' : S.face, look: [-.9, -.1], long: 480, armL: [-110, 30], bendL: 30 }); I.at(172, 560, () => { I.limb([[0, 20], [-16, -24]], 12, '#333'); I.oval(-20, -36, 17, 20, '#555'); }); },
    act(p, S) { this.hide(p, S); },
    hide(p, S) {
      const t = S.t, talk = S.talk ? Math.abs(Math.sin(t * 20)) * 5 : 0; C.catSit(-70, 700, { t, s: 1.45, face: S.caught ? 'shock' : 'dead', look: [.6, 0], tilt: S.talk ? Math.sin(t * 16) * .06 : 0, extra: () => { I.poly([[-28, -112], [0, -102], [28, -112], [28, -86], [0, -98], [-28, -86]], '#e02b35', 5); } });
      I.rect(-250, 690, 360, 300, 10, '#a8713c'); I.rect(-268, 672, 396, 38, 8, '#c98a4e'); I.text('억울이', -150, 742, 40, '#ffe9b0'); I.limb([[40, 676], [20, 620], [0, 590]], 9, '#444'); I.oval(-6, 578, 19, 23, '#666');
      I.rect(-226, 776, 312, 190, 8, '#3a2416', 5); I.g.save(); I.g.beginPath(); I.g.rect(-222, 780, 304, 182); I.g.clip(); C.person(-70, 1000, { t, s: .92, hood: 1, face: S.caught ? 'shock' : S.talk ? 'chew' : 'innocent', look: [.3, -1], hy: talk }); I.g.restore();
    },
    front(V, S) { I.flat(V.l, 975, V.r - V.l, V.b - 975, '#24435f'); const fl = Math.floor(S.t * 5) % 7; for (let i = 0; i < 2; i++) { const x = i ? 300 : -330; I.rect(x - 52, 880, 104, 74, 10, '#2b2733'); I.oval(x, 916, 26, 26, '#8fa3b8'); I.rect(x - 20, 862, 40, 20, 4, '#2b2733'); if (fl === i * 3) { I.g.globalAlpha = .9; I.poly([0, 1, 2, 3, 4, 5, 6, 7].map(k => { const r = k % 2 ? 22 : 60, a = k * .785; return [x + Math.cos(a) * r, 860 + Math.sin(a) * r]; }), '#fff', 4); I.g.globalAlpha = 1; } } },
  });
}
