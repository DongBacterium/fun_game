{
  const I = Ink, C = Chars, P = Props;
  const mom = (S, x = 212, y = 372) => C.person(x, y, { t: S.t, hair: 'perm', hc: '#5a2f3d', shirt: '#ff6f91', face: S.face, look: [-.8, .5], s: .92, armL: [-120, 110], armR: [120, 110], bendL: -46, bendR: 46, torso: () => { I.blob([[-52, 60], [52, 60], [70, 260], [-70, 260]], '#fff', 5); I.line([[-52, 60], [-44, 0]], I.INK, 5); I.line([[52, 60], [44, 0]], I.INK, 5); } });
  window.Mom = mom;
  const cake = p => {
    const x = 165, b = 866;
    I.blob([[x - 150, b - 14], [x, b - 30], [x + 150, b - 14], [x + 60, b + 6], [x - 60, b + 6]], '#e8f4ff');
    const g = I.g, cut = x - 125 + 262 * p;
    if (p < .985) {
      g.save(); g.beginPath(); g.moveTo(cut, b + 20); for (let i = 0; i < 7; i++) { const yy = b - 10 - i * 42; g.quadraticCurveTo(cut + 42 + (i % 2) * 14, yy - 21, cut, yy - 42); } g.lineTo(x + 200, b - 320); g.lineTo(x + 200, b + 20); g.closePath(); g.clip();
      I.rect(x - 122, b - 128, 244, 112, 14, '#fff3df'); I.flat(x - 118, b - 82, 236, 16, '#ff7c92');
      I.blob([[x - 124, b - 124], [x, b - 138], [x + 124, b - 124], [x + 118, b - 96], [x + 84, b - 108], [x + 48, b - 88], [x + 8, b - 106], [x - 34, b - 86], [x - 76, b - 106], [x - 112, b - 92]], '#ff9db0');
      I.rect(x - 78, b - 214, 156, 84, 12, '#fff3df'); I.blob([[x - 80, b - 208], [x, b - 222], [x + 80, b - 208], [x + 70, b - 184], [x + 30, b - 196], [x - 10, b - 178], [x - 50, b - 194], [x - 74, b - 184]], '#ff9db0');
      for (const k of [-50, 0, 50]) { I.blob([[x + k - 17, b - 230], [x + k, b - 242], [x + k + 17, b - 230], [x + k, b - 202]], '#ef2d3f', 5); }
      I.text('엄마 생신 축하해요', x + 2, b - 50, 27, '#c5304c'); g.restore();
      g.save(); g.lineWidth = 6; g.strokeStyle = I.INK; g.beginPath(); const top = cut < x - 80 || cut > x + 72 ? 3 : 5; g.moveTo(cut, b - 12); for (let i = 0; i < top; i++) { const yy = b - 10 - i * 42; g.quadraticCurveTo(cut + 42 + (i % 2) * 14, yy - 21, cut, yy - 42); } if (p > .02) g.stroke(); g.restore();
    }
    for (let i = 0; i < p * 12; i++) I.oval(x - 130 + I.hash(i, 3) * 20 + i * 20, b - 14 + I.hash(i, 9) * 8, 6, 5, i % 3 ? '#fff3df' : '#ff9db0', 3);
  };
  const fork = () => { I.limb([[-16, 46], [0, 0], [14, -40]], 7, '#dfe6ee', 4); for (const k of [-10, 0, 10]) I.line([[14 + k, -44], [18 + k, -70]], I.INK, 6); I.oval(16, -66, 15, 12, '#fff3df', 4); };
  Scenes.add({
    id: 'cake', title: '엄마 생신 케이크', verb: '케이크 먹기', goal: '먹은 케이크', who: '엄마', intro: '딱 한 입만 먹자. 딱 한 입만.', color: '#8fd8c4', music: 'sneak',
    time: 18, gap: [2.04, 3.40], tell: [1.15, 1.35], look: [1.3, 1.8], fake: 0, dbl: 0, sfx: 'munch', every: .24, signal: ['step', .3], tellText: '저벅저벅',
    chance: '엄마 통화 중! 지금이다!', tip: '엄마가 올 때 손을 떼세요',
    think: ['나는 단 거 못 먹는데', '포크를 쥘 수가 없는데', '초 몇 개냐고 묻지 마라'],
    ono: ['냠', '냠냠', '쩝', '앙'], onoAt: [130, 660],
    ask: ['케이크 누가 먹었어?!', '이거 누가 그랬어?!'], ok: ['입가에 크림 봐, 귀여워', '얘가 다 컸네, 포크도 쓰고', '…고양이가 포크를?', '억울아, 맛있었니…', '얘가 단 걸 좋아하네'], no: ['입에 묻은 크림은 뭐야?!', '딱 걸렸다, 이놈아!'],
    why: [
      { a: "당이 떨어졌대요", r: "어머, 저혈당이었구나…", h: "고양이, 3단 케이크로 응급 처치", s: "수의사 \"그런 처방은 없다\"", q: "\"애가 입이 고급이에요\" 어머니 김모 씨(58)" },
      { a: "제 생일인 줄 알았대요", r: "그래, 오늘부터 네 생일 하자", h: "엄마 생신, 고양이 생일로 전격 변경", s: "정작 엄마는 미역국 셀프", q: "\"촛불도 직접 껐다더라고요\" 김집사" },
      { a: "포크질 연습이래요", r: "어쩐지 나보다 잘 쓰더라", h: "고양이, 포크 사용 독학 성공", s: "젓가락은 \"다음 주 목표\"", q: "\"숟가락은 시시하대요\" 김집사" },
    ],
    back(V, S) { P.room(V, '#8fd8c4', '#f2c38b', 640, P.stripes('#a3e2d0')); P.door(96, 170, 236, 470, '#e0784a', S, () => mom(S)); I.rect(-330, 210, 190, 150, 8, '#bfe9ff'); I.line([[-235, 212], [-235, 358]], I.INK, 6); I.line([[-328, 285], [-142, 285]], I.INK, 6); I.text('D-DAY', -235, 410, 34, '#1d6b58'); },
    act(p, S) { C.person(-116, 668, { t: S.t, face: S.hold > 0 ? 'chew' : 'grin', hood: 1, shirt: '#ffd23e', hx: Math.sin(S.t * 14) * 4 * (S.hold > 0), look: [1, .4], armR: [160 + Math.sin(S.t * 13) * 46, 130 + Math.sin(S.t * 13) * 34], bendR: -40, armL: [-70, 190] }); I.at(44 + Math.sin(S.t * 13) * 46, 798 + Math.sin(S.t * 13) * 34, fork, { rot: .5 }); },
    hide(p, S) { C.blame(-130, 560, { t: S.t, pop: S.pop, hood: 1, prop: fork, cwear: () => { I.oval(30, 46, 12, 8, '#ff9db0', 3); I.oval(-26, 52, 9, 7, '#fff3df', 3); } }); },
    front(V, S, p) { P.desk(V, 860, '#fff', '#ff8d6b'); for (let x = Math.floor(V.l / 120) * 120; x < V.r; x += 120) I.flat(x, 909, 60, V.b - 909, '#ff9f80'); cake(p); },
    cat: [-300, 872],
  });
}
