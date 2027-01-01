{
  const I = Ink, C = Chars, P = Props, K = I.INK;
  const F = [
    () => { for (const s of [-1, 1]) { I.poly([[s * 74, -40], [s * 70, -112], [s * 24, -76]], '#ff9a3d'); I.poly([[s * 62, -56], [s * 62, -90], [s * 40, -72]], '#ffb9a8', 0); } },
    () => I.oval(0, 18, 21, 20, '#ff3d3d'),
    () => { I.blob([[-52, 30], [-26, 16], [0, 24], [26, 16], [52, 30], [26, 42], [0, 34], [-26, 42]], K, 0); },
    () => { I.rect(-62, -22, 54, 36, 6, K); I.rect(8, -22, 54, 36, 6, K); I.line([[-10, -10], [10, -10]], K, 8); I.line([[-50, -12], [-36, -12]], '#fff', 5); I.line([[20, -12], [34, -12]], '#fff', 5); },
    () => { I.blob([[-44, -62], [-30, -92], [-12, -100], [0, -128], [16, -100], [34, -90], [44, -62]], '#8d5830'); I.oval(-12, -80, 5, 6, '#fff', 3); I.oval(12, -80, 5, 6, '#fff', 3); },
    () => { for (const s of [-1, 1]) I.text('♥', s * 58, 26, 44, '#ff5c8a'); },
    () => { for (const s of [-1, 1]) { I.line([[s * 44, 22], [s * 96, 14]], K, 5); I.line([[s * 44, 32], [s * 98, 36]], K, 5); } },
    () => I.poly([[-44, -66], [0, -154], [44, -66]], '#5b4bd6'),
    () => { I.oval(0, 62, 46, 30, '#fff', 5); I.oval(-24, 44, 18, 14, '#fff', 0); I.oval(24, 44, 18, 14, '#fff', 0); },
    () => { I.g.globalAlpha = .75; for (const s of [-1, 1]) I.poly([[s * 30 - 7, 0], [s * 30 + 7, 0], [s * 30 + 22, 150], [s * 30 - 22, 150]], '#ff3d3d', 0); I.g.globalAlpha = 1; },
    () => { for (const s of [-1, 1]) I.poly([[s * 26, 46], [s * 12, 46], [s * 19, 72]], '#fff', 4); },
    () => I.text('초보', 0, -62, 44, '#e02b35', { stroke: '#fff', sw: 10, rot: -.1 }),
  ];
  const T = [['최상무', 'gray', '#6a6a76', '#3a4a6b'], ['박부장', 'bald', '#4c4352', '#5b6f9e'], ['이과장', 'bob', '#3b2a2a', '#b65a7a'], ['인턴', 'messy', '#a5632a', '#4f9a8b']];
  const suit = () => { I.poly([[-34, -4], [0, 60], [34, -4], [14, -10], [-14, -10]], '#fff', 5); I.poly([[-9, 14], [9, 14], [15, 100], [0, 122], [-15, 100]], '#2f6bd8', 5); };
  Scenes.add({
    id: 'zoom', title: '화상회의', verb: '얼굴에 필터 씌우기', goal: '씌운 필터', who: '상무님', intro: '호스트 권한이 왜 나한테 있지?', color: '#4a6fd6', music: 'sneak',
    time: 21, chunk: 12, gap: [1.7, 3.3], tell: [.8, 1.05], look: [1.3, 2.1], fake: .3, dbl: .25, sfx: 'pop', every: .5, signal: ['ping', .45], tellText: '"…어? 잠시만요"', chance: '연결 끊김! 지금이다!',
    tip: '필터 하나를 끝까지 씌워야 인정돼요',
    think: ['저는 고양이가 맞습니다', '회의를 메일로 하지', '내 쪽 카메라 꺼라'],
    ono: ['뿅', '뾰롱', '짠', '뿅'], onoAt: [0, 330],
    ask: ['내 얼굴이 왜 이럽니까?!', '김 대리, 지금 뭐 누릅니까?'], ok: ['고양이가 발표를 하네요', '저, 사람입니다. 고양이 아닙니다', '고양이 씨, 계속하세요', '귀여우니 회의록에 남깁시다'], no: ['화면 공유 중인 거 몰랐죠?', '김 대리, 마이크 켜져 있어요'],
    why: [
      { a: '버튼이 따뜻했대요', r: '노트북이 좀 따뜻하죠', h: '고양이, 화상회의 진행 맡아', s: '회의 시간 2시간에서 4분으로', q: '"결론이 야옹이라 명쾌했다" 최상무' },
      { a: '분위기 띄운 거래요', r: '3년 만에 웃었습니다', h: '웃음 찾아 준 고양이, 이달의 사원', s: '경쟁자 없이 만장일치', q: '"저도 한 달 야근했는데요" 김집사' },
      { a: '저도 필터 쓴 거예요', r: '그럼 그 고양이가 김 대리?!', h: '"저는 고양이가 아닙니다" 해명', s: '아무도 안 믿어, 사원증 교체', q: '"입사 때부터 고양이였죠" 인사팀' },
    ],
    back(V, S, p) {
      I.flat(V.l, V.t, V.r - V.l, V.b - V.t, '#22252f'); const n = Math.floor(p * 12 + .001), lk = S.open > .5, cut = S.chance;
      for (let i = 0; i < 4; i++) {
        const x = i % 2 ? 6 : -366, y = 104 + Math.floor(i / 2) * 226, [nm, h, hc, sh] = T[i]; I.rect(x, y, 360, 216, 16, ['#bcd0ff', '#ffdcb0', '#ffc9dd', '#c6efcf'][i], lk ? 9 : 5, lk ? '#ff4d4d' : I.INK);
        I.g.save(); I.g.beginPath(); I.g.rect(x + 4, y + 4, 352, 208); I.g.clip(); const talk = S.state === 'away' && !cut && Math.floor(S.t * .7) % 4 === i;
        C.person(x + 180, y + 212, { t: S.t, s: .86, hair: h, hc, shirt: sh, noEars: h === 'bob', face: lk ? S.face : talk ? 'chew' : S.state === 'tell' ? 'suspicious' : 'believe', look: lk ? [0, 1] : [i % 2 ? -1 : 1, .3], wear: () => { for (let k = i; k < n; k += 4) F[k](); } });
        if (cut) { I.g.globalAlpha = .55; I.flat(x, y, 360, 216, '#222'); I.g.globalAlpha = 1; const a = S.t * 6; I.line([0, 1, 2, 3, 4, 5].map(q => [x + 180 + Math.cos(a + q * .7) * 30, y + 108 + Math.sin(a + q * .7) * 30]), '#fff', 9); } I.g.restore();
        I.rect(x + 12, y + 172, 92, 32, 8, '#1d1a24', 0); I.text(nm, x + 58, y + 189, 24, '#fff');
      }
      I.rect(-366, 560, 732, 330, 16, '#f2e3c8', 7, S.hold > 0 ? '#57e06a' : I.INK); I.rect(140, 600, 180, 130, 6, '#fff', 5); I.text('매출', 230, 634, 28); I.line([[164, 660], [200, 672], [240, 690], [296, 716]], '#e02b35', 7);
    },
    act(p, S) { const k = S.hold > 0 ? Math.sin(S.t * 16) * 9 : 0; C.person(-40, 740, { t: S.t, shirt: '#3c4358', face: S.hold > 0 ? 'grin' : 'focus', look: [.2, -1], torso: suit, armL: [-70, 150], armR: [66 + k, 132 - k] }); },
    hide(p, S) { C.blame(-40, 620, { t: S.t, pop: S.pop, shirt: '#3c4358', torso: suit, pawL: [-96, 150 + Math.sin(S.t * 24) * 8], pawR: [96, 150 - Math.sin(S.t * 24) * 8], body: () => { I.poly([[-8, 18], [8, 18], [14, 100], [0, 118], [-14, 100]], '#2f6bd8', 5); I.poly([[-30, 4], [0, 26], [30, 4], [30, 30], [0, 22], [-30, 30]], '#fff', 4); } }); },
    front(V, S) { I.flat(V.l, 882, V.r - V.l, V.b - 882, '#22252f'); I.line([[V.l - 9, 884], [V.r + 9, 884]], I.INK, 7); I.rect(-366, 896, 732, 84, 20, '#3a3f4f'); ['음소거', '비디오', '필터', '나가기'].forEach((t, i) => { I.rect(-340 + i * 176, 910, 152, 56, 14, i === 3 ? '#e83b3b' : i === 2 ? '#ffd23e' : '#5a6075', 5); I.text(t, -264 + i * 176, 939, 30, i === 2 ? I.INK : '#fff'); }); },
    cat: [-290, 880],
  });
}
