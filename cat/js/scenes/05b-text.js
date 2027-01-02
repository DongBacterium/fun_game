{
  const I = Ink, C = Chars, K = I.INK;
  const MSG = ['자니?', '자?', '자는구나', '나야', '잘 지내?', '우리 고양이 잘 지내', '비 온다', '비 안 오네', '꿈에 네가 나왔어', '아니다', '자라', '근데 자니?'];
  const bub = (str, right, y, a) => { const g = I.g; g.font = "400 34px 'Jua'"; const w = g.measureText(str).width + 46, x = right ? 330 - w : -330; I.at(x + (right ? w : 0), y, () => I.at(right ? -w : 0, 0, () => { I.rect(0, -29, w, 56, 22, right ? '#ffe14d' : '#fff', 5); I.text(str, w / 2, 0, 34); }), { s: a }); if (right) I.text('1', x - 18, y + 14, 22, '#d98a00'); };
  Scenes.add({
    id: 'text', title: '새벽 2시', verb: '"자니?" 보내기', goal: '보낸 톡', who: '전 애인', intro: '손가락이 멋대로 움직이는 시간이다.', color: '#7f8fd6', music: 'sneak',
    time: 20, chunk: 12, gap: [1.7, 3.3], tell: [.8, 1.05], look: [1.3, 2.1], fake: .4, dbl: .25, sfx: 'key', every: .16, signal: ['ping', .45], tellText: '상대방이 입력 중…', chance: '상대방 꿀잠! 지금이다!',
    tip: '한 줄을 끝까지 써야 전송돼요', fmt: p => `${Math.floor(p * 12 + .001)}통`,
    think: ['내일 아침에 후회한다', '이불킥 예약이다', '그 번호 좀 지워라'],
    ono: ['톡', '토독', '톡톡', '전송'], onoAt: [-240, 500],
    ask: ['지금 몇 신 줄 알아?!', '이거 누가 보낸 거야?'], ok: ['…억울이 살쪘네?', '고양이가 너보다 맞춤법이 좋네', '억울이는 차단 안 할게', '…고양이는 잘 지내나 보네'], no: ['너잖아. 차단할게', '여전하구나, 진짜'],
    why: [
      { a: '자다가 밟았대요', r: '"자니"를 정확하게 밟았네', h: '고양이 발바닥, 한글 뗐다', s: '처음 쓴 말은 "자니?"', q: '"저보다 답장을 빨리 받아요" 김집사' },
      { a: '야식 주문인 줄 알았대요', r: '우리 집은 츄르 안 팔아', h: '새벽 2시 츄르 주문 12건 폭주', s: '12건 모두 읽씹 처리', q: '"다음엔 배달 앱을 쓰세요" 전 애인 이모 씨' },
      { a: '고양이가 보고 싶었대요', r: '…나도 걔는 보고 싶었어', h: '고양이만 재결합 성공', s: '김집사는 초대받지 못해', q: '"주말마다 데려갈게요" 전 애인 이모 씨' },
    ],
    back(V, S, p) {
      I.flat(V.l, V.t, V.r - V.l, V.b - V.t, '#2c3158'); const n = Math.floor(p * 12 + .001), lk = S.open > .05, tell = S.state === 'tell';
      I.rect(-372, 120, 744, 1100, 46, '#1d1a24'); I.rect(-354, 138, 708, 1100, 30, '#a9c1dc', 5);
      I.g.save(); I.g.beginPath(); I.g.rect(-351, 214, 702, 900); I.g.clip();
      const rows = Math.min(n, 6), typing = S.hold > 0 && n < 12; for (let i = 0; i < rows; i++) bub(MSG[n - rows + i], true, 256 + i * 63, 1);
      if (tell) { bub('· · ·', false, 256 + rows * 63, 1 + Math.sin(S.t * 14) * .06); }
      else if (typing) { const m = MSG[n], f = p * 12 - n; I.g.globalAlpha = .6; bub(m.slice(0, Math.max(1, Math.ceil(f * m.length))), true, 256 + rows * 63, 1); I.g.globalAlpha = 1; }
      I.g.restore();
      I.rect(-354, 138, 708, 76, 26, '#8fabca', 5); I.text('받지 말 것', -200, 177, 36); I.text(S.chance ? '마지막 접속: 꿈나라' : tell ? '입력 중…' : '새벽 2:07', 200, 178, 28, tell ? '#c0202a' : K);
      // 영상통화가 화면을 덮는다
      if (lk) { const y = 222 + (1 - S.open) * -60; I.g.globalAlpha *= S.open; I.rect(-340, y, 680, 380, 24, '#ffc9b0', 8, '#ff4d4d'); I.g.save(); I.g.beginPath(); I.g.rect(-334, y + 6, 668, 368); I.g.clip();
        I.rect(-190, y + 110, 470, 360, 40, '#fff', 5); C.person(70, y + 330, { t: S.t, s: 1.45, hair: 'messy', hc: '#5a3526', shirt: '#9fd3c0', face: S.face, look: [-.6, .5] }); I.rect(190, y + 20, 128, 44, 12, '#e83b3b', 4); I.text('영상통화', 254, y + 43, 26, '#fff'); I.g.restore(); I.g.globalAlpha = 1; }
    },
    act(p, S) {
      const k = S.hold > 0 ? Math.sin(S.t * 26) * 7 : 0; C.person(-90, 745, { t: S.t, hood: 1, face: S.hold > 0 ? 'grin' : 'focus', look: [.5, .9], armL: [-10, 128 + k], armR: [84, 128 - k] });
      I.at(-54, 872, () => { I.rect(-40, -66, 80, 130, 12, '#3a3f4f'); I.rect(-30, -54, 60, 104, 6, '#dff2ff', 3); }, { rot: -.06 });
    },
    hide(p, S) { C.blame(-90, 620, { t: S.t, pop: S.pop, hood: 1, prop: () => { I.rect(-17, -40, 34, 58, 7, '#3a3f4f', 5); I.rect(-11, -33, 22, 42, 3, '#ffe14d', 0); } }); },
    front(V, S) { I.blob([[V.l - 40, 930], [-250, 888], [-60, 904], [120, 884], [290, 902], [V.r + 40, 890], [V.r + 40, V.b + 60], [V.l - 40, V.b + 60]], '#6a78c9', 7); for (let i = 0; i < 9; i++) I.text('★', -340 + i * 86, 960 + (i % 2) * 46, 30, '#8f9ce6'); },
    cat: [255, 905],
  });
}
