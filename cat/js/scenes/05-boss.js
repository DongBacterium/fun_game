{
  const I = Ink, C = Chars, P = Props, HN = 12;
  const tuft = n => () => { for (let i = 0; i < Math.max(2, n); i++) I.line([[0, 0], [-16 + i * 5, -26], [-22 + i * 7, -46 - (i % 3) * 7]], I.INK, 5); };
  Scenes.add({
    id: 'boss', title: '부장님의 낮잠', verb: '부장님 머리 뽑기', goal: '뽑은 머리카락', who: '부장님', intro: '흰머리인 줄 알았다. 정말이다.', color: '#f0a04b', music: 'sneak',
    time: 19, chunk: 12, gap: [1.70, 3.57], tell: [.85, 1.15], look: [1.4, 2.3], fake: .35, dbl: .2, sfx: 'pluck', every: .5, signal: [null, 9], tellText: '…코골이가 멈췄다', idle: ['snore', 1.5],
    chance: '부장님 꿀잠! 지금이다!', tip: '코골이가 멈추면 조심하세요',
    think: ['그거 흰머리 아니다', '내 털은 안 뽑는다 약속했다', '부장님 꿈에 네가 나온다'],
    ono: ['뽁', '뽁', '톡', '쏙'], onoAt: [140, 560],
    ask: ['머리가 왜 시원하지…?', '자네 지금 뭐 하나?'], ok: ['사장님 고양이인가…?', '쓰담쓰담… 부드럽군', '고양이가 미용을 하네', '…정수리가 간지러웠는데 잘됐군', '이 친구, 인턴인가?'], no: ['내 머리! 내 전 재산!', '자네, 내일부터 나오지 말게'],
    why: [
      { a: "털갈이 도와준 거래요", r: "고맙네… 시원하구먼", h: "고양이 미용사, 부장 털갈이 완료", s: "예약 3개월 대기", q: "\"12가닥 전부 장인의 손길\" 박모 부장" },
      { a: "흰머리만 뽑았대요", r: "전부 흰머리였단 말인가", h: "\"흰머리만\" 고양이, 결국 전부 뽑아", s: "검은 머리 0가닥 확인", q: "\"염색비를 아꼈다\" 박모 부장(54), 눈물" },
      { a: "둥지 지으려고 했대요", r: "좋은 데 쓰였다니 됐네", h: "부장 머리카락으로 둥지 완공", s: "새 세 마리 입주, 전세 2억", q: "\"내 머리보다 시세가 높다\" 박모 부장" },
    ],
    back(V, S) { P.room(V, '#ffdc9c', '#8c95b8', 690); I.rect(-366, 140, 330, 270, 4, '#9fdcff'); for (let i = 0; i < 4; i++) I.rect(-356 + i * 80, 260 - (i % 2) * 50, 60, 148 + (i % 2) * 50, 2, i % 2 ? '#7f97c9' : '#93add9', 4); I.line([[-200, 142], [-200, 408]], I.INK, 7); I.rect(70, 140, 260, 100, 6, '#fff'); I.text('가족 같은 회사', 200, 190, 38, '#c0392b'); I.oval(180, 320, 44, 44, '#fff'); I.line([[180, 320], [180, 290]], I.INK, 6); I.line([[180, 320], [204, 326]], I.INK, 6); },
    obs() { },
    boss(S, p) {
      const n = Math.round(HN * (1 - p)), lk = S.open > .5, br = S.state === 'away' ? Math.sin(S.t * 2.6) * 6 : 0, y = lk ? 700 : 796;
      C.person(150, y + 20, { t: S.t, s: 1.38, hair: 'bald', hc: '#4c4352', shirt: '#5b6f9e', skin: '#ffcfa6', face: lk ? S.face : S.state === 'tell' ? 'peek' : 'sleep', look: [-.8, -.3], hy: br * .5, tilt: lk ? 0 : .1, sw: 108, wear: () => { for (let i = 0; i < n; i++) { const a = -1.1 + i * 2.2 / HN + .1, x = Math.sin(a) * 74, yy = -Math.cos(a) * 74; I.line([[x, yy], [x * 1.16 + 5, yy * 1.28 - 4], [x * 1.1 + 24 + Math.sin(S.t * 3 + i) * 3, yy * 1.36 - 6]], '#4c4352', 6); } if (p > .5) { I.at(-34, -52, () => { I.line([[-16, 0], [16, 0]], '#fff', 6); I.line([[0, -16], [0, 16]], '#fff', 6); }, { s: .8 + Math.sin(S.t * 8) * .3 }); } }, torso: () => I.poly([[-10, 14], [10, 14], [20, 120], [-20, 120]], '#c0392b', 5) });
      if (S.state === 'away') for (let i = 0; i < 3; i++) { const k = (S.t * .5 + i / 3) % 1; I.text('Z', 262 + k * 60, 640 - k * 150, 40 + k * 44, '#fff', { stroke: I.INK, sw: 10, rot: Math.sin(k * 8) * .2 }); }
      if (!lk) { I.limb([[-10, 872], [70, 850], [150, 868]], 44, '#5b6f9e'); I.limb([[320, 872], [240, 846], [170, 868]], 44, '#5b6f9e'); }
    },
    act(p, S) { const k = S.hold > 0 ? (S.t * 2) % 1 : 0; C.person(-150, 600, { t: S.t, shirt: '#fff', face: S.hold > 0 ? 'grin' : 'focus', look: [1, .5], armL: [-70, 180], torso: badge, hx: 8 }); this.boss(S, p); const x = 130 - k * 70, y = 606 - k * 70; C.arm(-76, 650, x, y, 40, '#fff'); if (k > .2) I.at(x + 8, y - 8, () => I.line([[0, 0], [16, -26], [34, -34]], '#4c4352', 6)); },
    hide(p, S) { this.boss(S, p); C.blame(-170, 560, { t: S.t, pop: S.pop, shirt: '#fff', prop: tuft(Math.ceil(p * 9)) }); },
    front(V) { I.flat(V.l, 870, V.r - V.l, 46, '#d99a5b'); I.flat(V.l, 916, V.r - V.l, V.b - 916, '#a86c35'); I.line([[V.l - 20, 870], [V.r + 20, 870]], I.INK, 7); I.line([[V.l - 20, 916], [V.r + 20, 916]], I.INK, 7); I.poly([[40, 940], [300, 940], [320, 1000], [20, 1000]], '#fff'); I.text('부장 박만복', 170, 971, 38); },
    cat: [-310, 882],
  });
  function badge() { I.line([[-40, -4], [0, 90]], '#4f7bd9', 8); I.line([[40, -4], [0, 90]], '#4f7bd9', 8); I.rect(-32, 86, 64, 76, 6, '#fff', 5); I.oval(0, 112, 14, 13, '#ffd9b8', 4); I.text('김집사', 0, 146, 19); }
}
