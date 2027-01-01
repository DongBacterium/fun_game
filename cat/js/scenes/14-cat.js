{
  const I = Ink, C = Chars, P = Props, T = ['cup', 'pot', 'vase', 'cup', 'clock', 'cup', 'vase', 'pot', 'trophy', 'cup'];
  const thing = (k, x, y, r = 0) => I.at(x, y, () => {
    if (k === 'cup') { I.rect(-26, -56, 52, 56, 8, '#fff'); I.line([[26, -44], [44, -38], [40, -20], [26, -14]], I.INK, 8); I.text('엄마', 0, -28, 20, '#e02b35'); }
    if (k === 'pot') { I.blob([[-20, -46], [-48, -96], [-14, -84], [0, -122], [16, -84], [50, -98], [22, -46]], '#4fb36a'); I.poly([[-34, -50], [34, -50], [24, 0], [-24, 0]], '#d9733f'); }
    if (k === 'vase') { I.blob([[-18, -106], [18, -106], [14, -78], [38, -40], [22, 0], [-22, 0], [-38, -40], [-14, -78]], '#8fd6ff'); I.line([[-30, -46], [0, -36], [30, -46]], '#2f6bd8', 7); }
    if (k === 'clock') { I.oval(0, -42, 42, 42, '#ff6f91'); I.oval(0, -42, 30, 30, '#fff', 4); I.line([[0, -42], [0, -62]], I.INK, 5); I.line([[0, -42], [14, -36]], I.INK, 5); }
    if (k === 'trophy') { I.blob([[-36, -110], [36, -110], [24, -56], [-24, -56]], '#ffd23e'); I.rect(-8, -56, 16, 34, 2, '#ffd23e'); I.rect(-30, -24, 60, 24, 4, '#8d5830'); }
  }, { rot: r });
  Scenes.add({
    id: 'reverse', title: '억울이의 차례', verb: '다 떨어뜨리기', goal: '떨어뜨린 물건', who: '엄마', intro: '9년을 참았다. 이번엔 내 차례다.', color: '#ffd23e', music: 'sneak', flip: true,
    time: 19, gap: [1.19, 2.55], tell: [.65, .9], look: [1.2, 2.1], fake: .35, dbl: .35, sfx: 'crash', every: .62, signal: ['step', .26], tellText: '저벅저벅',
    chance: '엄마 드라마 시작! 지금이다!', tip: '이번엔 당신이 고양이예요',
    ono: ['쨍그랑', '툭', '와장창', '톡'], onoAt: [200, 800],
    ask: ['이거 누가 그랬어?!', '집 꼴이 이게 뭐야?!'], ok: ['우리 억울이 놀랐지?', '김집사! 너 몇 살이야!', '그럼 그렇지, 김집사.', '억울이가 그랬을 리 없지', '넌 저녁 없다, 김집사.'], no: ['…억울아?!'],
    blameText: '집사가 했어요', blameVoice: 1.75,
    why: [
      { a: "원래 덜렁거려요", r: "그래, 쟤가 좀 그렇지", h: "\"집사가 했어요\" 고양이의 첫마디", s: "온 국민 \"그럴 줄 알았다\"", q: "\"…제가 안 했어요\" 김집사, 아무도 안 믿어" },
      { a: "저는 말렸어요", r: "역시 우리 억울이밖에 없다", h: "말리던 고양이에 용감한 시민상", s: "김집사는 화장실 청소 1년", q: "\"억울합니다\" 김집사, 이름 바꿀 예정" },
      { a: "관심받고 싶었나 봐요", r: "집사가 외로웠구나…", h: "\"집사도 사랑이 필요해\" 캠페인", s: "하루 10분 놀아주기 권장", q: "\"낚싯대는 왜 흔드시죠\" 김집사" },
    ],
    back(V, S) { P.room(V, '#8fd8c4', '#f2c38b', 640, P.stripes('#a3e2d0')); P.door(96, 170, 236, 470, '#e0784a', S, () => Mom(S)); I.rect(-350, 190, 210, 220, 8, '#fff'); I.at(-245, 330, () => C.catHead({ t: S.t, face: 'dead' }), { s: .8 }); I.text('올해의 고양이', -245, 226, 24); },
    act(p, S) {
      I.at(-245, 800, () => { C.person(0, 0, { t: S.t, hood: 1, face: 'sleep', tilt: -.2, s: .9 }); }); const k = S.hold > 0 ? (S.t / .62) % 1 : 0, s = Math.max(0, Math.sin(k * Math.PI));
      C.catSit(20, 872, { t: S.t, s: 1.35, face: S.hold > 0 ? 'smug' : 'dead', look: [1, 0], extra: () => { I.limb([[40, -92], [72 + s * 26, -74 - s * 14], [90 + s * 60, -62 - s * 10]], 27, C.CAT); I.oval(92 + s * 62, -61 - s * 10, 21, 18, C.CREAM); } });
    },
    hide(p, S) { // 고양이가 사람을 들어 올린다
      const pop = Math.min(1, S.pop), y = 470 + (1 - pop) * 130, t = S.t, sw = Math.sin(t * 3) * 10, x = -120;
      for (const s of [-1, 1]) I.limb([[x + s * 30, 790], [x + s * 40, 880]], 36, C.CAT); I.blob([[x - 70, 640], [x + 70, 640], [x + 84, 800], [x + 50, 860], [x - 50, 860], [x - 84, 800]], C.CAT);
      for (const s of [-1, 1]) { I.limb([[x + s * 34, y + 300], [x + s * 44 + sw * .6, y + 350], [x + s * 42 + sw, y + 392]], 38, '#4a5f9e'); I.oval(x + s * 44 + sw, y + 398, 30, 15, '#fff'); }
      C.person(x, y, { t, hood: 1, face: 'limp', long: 290, sw: 74, armL: [-128, 96 + sw], armR: [128, 96 - sw], bendL: -16, bendR: 16, look: [0, -.4] });
      I.at(x + 138, y + 20, () => C.catHead({ t, face: 'uk', look: [Math.sin(t * 1.7) > 0 ? 1 : -1, 0] }), { rot: .12, s: 1.1 });
      for (const s of [-1, 1]) { I.limb([[x + s * 104, y + 170], [x + s * 84, y + 90]], 27, C.CAT); I.oval(x + s * 70, y + 74, 27, 21, C.CREAM); }
    },
    front(V, S, p) { P.desk(V, 860, '#fff', '#ff8d6b'); const n = Math.floor(p * 10 + .001), k = S.hold > 0 ? (S.t / .62) % 1 : 0; for (let i = n; i < Math.min(10, n + 3); i++) thing(T[i], 190 + (i - n) * 84, 874); for (let i = 0; i < n; i++) { const x = -330 + i * 72; I.poly([[x - 28, 1030], [x - 10, 990], [x + 12, 1014], [x + 30, 984], [x + 34, 1030]], ['#fff', '#8fd6ff', '#d9733f', '#ffd23e'][i % 4], 5); } },
    cat: null,
  });
}
