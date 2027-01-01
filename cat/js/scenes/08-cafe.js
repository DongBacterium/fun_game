{
  const I = Ink, C = Chars, P = Props;
  // [x, y, 털색, 줄무늬, 크기]
  const CATS = [[-262, 352, '#c9ccd6', '#8a8fa0', .74], [-70, 352, '#4a4454', '#2b2733', .74], [120, 352, '#f6efe2', '#d9c7a8', .74], [300, 352, '#d99a62', '#8d5830', .74], [300, 640, '#8fa3b8', '#5c7087', .84], [124, 640, '#f2c14e', '#c98a1c', .84]];
  const stick = () => I.at(14, -26, () => { I.poly([[-13, 40], [13, 40], [13, -36], [0, -50], [-13, -36]], '#ff7c92'); I.text('츄', 0, 4, 20, '#fff'); I.oval(0, -52, 9, 9, '#ffcf9e', 4); }, { rot: .3 });
  Scenes.add({
    id: 'cafe', title: '고양이 카페', verb: '츄르 훔쳐 먹기', goal: '먹은 츄르', who: '고양이들', intro: '간식 바구니가 열려 있다. 의외로 맛있다.', color: '#ff9db0', music: 'title',
    time: 21, gap: [1.6, 3.1], tell: [.75, 1], look: [1.3, 2.1], fake: .35, dbl: .3, sfx: 'munch', every: .24, signal: ['purr', .5], tellText: '…냥?', tip: '이번 목격자는 전부 고양이예요', chance: '캣닢 타임! 지금이다!',
    fmt: p => `${Math.round(p * 18)}개`,
    think: ['동료들 보기 창피하다', '그거 내 거다', '사람이 저걸 먹네'],
    ono: ['쪽', '쭈압', '츄릅', '쩝'], onoAt: [60, 640],
    ask: ['츄르 누가 먹었냥?!', '바구니가 비었다냥!!'], ok: ['…쟤는 그럴 수 있다냥', '같은 고양이니까 봐준다냥', '억울이, 또 너냥', '저 인간 표정이 수상하다냥'], no: ['사람 이빨 자국이다냥!', '인간이다! 잡아라냥!'],
    why: [
      { a: '신메뉴 시식이래요', r: '그건 중요한 일이다냥', h: '고양이 평론가, 츄르 18개 시식', s: '별점 5개 "비린 맛이 살아 있다"', q: '"저는 냄새만 맡았어요" 김집사' },
      { a: '나눠 주려고 했대요', r: '그래서 내 건 어딨냥', h: '츄르 나눔 약속한 고양이 잠적', s: '대기 번호 6번까지 발급', q: '"내 번호가 1번이었다냥" 회색 고양이' },
      { a: '유통기한 확인했대요', r: '오, 위생적이다냥', h: '고양이 위생 검사관 첫 임명', s: '검사 방법은 "전부 먹어 보기"', q: '"검사량이 많네요" 카페 사장' },
    ],
    back(V) { P.room(V, '#ffd0d8', '#c9865a', 690, P.dots('#ffdde3')); I.rect(-370, 352, 740, 26, 4, '#a8713c'); I.rect(40, 640, 330, 26, 4, '#a8713c'); I.rect(-366, 440, 200, 120, 10, '#fff6e6'); I.text('오늘의 직원', -266, 474, 28); I.text('6냥', -266, 524, 44, '#e0605e', { font: "'Black Han Sans'" }); },
    obs(S) {
      const lk = S.open > .5, hi = S.chance; CATS.forEach(([x, y, a, b, s], i) => C.recolor(a, b, () => C.catSit(x, y + (hi ? Math.sin(S.t * 12 + i) * 9 : 0), { t: S.t + i * 1.7, s, noHat: 1, tilt: hi ? Math.sin(S.t * 9 + i) * .3 : S.state === 'tell' ? Math.sin(S.t * 24 + i) * .05 : 0, look: [-.8, .5], face: lk ? { angry: 'angry', shock: 'shock', suspicious: 'angry', believe: 'dead' }[S.face] || 'dead' : S.state === 'tell' && i % 2 === 0 ? 'dead' : 'smug' })));
    },
    act(p, S) { const k = S.hold > 0 ? Math.abs(Math.sin(S.t * 8)) : 0, hx = 120 - k * 84, hy = 130 - k * 176; C.person(-120, 690, { t: S.t, hood: 1, face: S.hold > 0 ? 'chew' : 'grin', look: [.5, -.6], armR: [hx, hy], bendR: 44, armL: [-70, 180] }); I.at(-120 + hx, 690 + hy, stick, { rot: -.6 * k }); },
    hide(p, S) { C.blame(-130, 560, { t: S.t, pop: S.pop, hood: 1, prop: stick }); },
    front(V, S, p) { P.desk(V, 868, '#fff6e6', '#e88a9a'); const n = 18 - Math.round(p * 18); for (let i = 0; i < n; i++) I.at(70 + (i % 9) * 24, 820 - Math.floor(i / 9) * 26, () => I.rect(-9, -44, 18, 70, 5, i % 2 ? '#ff7c92' : '#8fd6ff', 4), { rot: I.hash(i, 3) * .25 }); I.poly([[30, 820], [306, 820], [284, 884], [54, 884]], '#d9a25f'); I.text('직원용 간식', 168, 854, 30); for (let i = 0; i < 18 - n; i++) I.rect(-60 + (i * 53) % 330, 930 + (i * 29) % 70, 34, 13, 4, i % 2 ? '#ff7c92' : '#8fd6ff', 3); },
    cat: [-300, 880],
  });
}
