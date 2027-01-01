{
  const I = Ink, C = Chars, P = Props;
  const gas = (x, y, s, a, c = '#a9c84a') => I.at(x, y, () => I.blob([[-46, 8], [-36, -24], [-6, -38], [30, -28], [48, 4], [26, 28], [-22, 30]], c, 5), { s, a });
  Scenes.add({
    id: 'lift', title: '만원 엘리베이터', verb: '몰래 방귀 뀌기', goal: '공기 오염도', who: '승객들', intro: '점심에 고구마를 여섯 개 먹었다.', color: '#8fa3b8', music: 'sneak',
    time: 20, loud: 2.9, gap: [1.9, 3.6], tell: [.85, 1.1], look: [1.4, 2], fake: .25, dbl: .2, sfx: 'fart', every: .3, signal: [null, 9], tellText: '킁킁…', tip: '오래 누르면 소리가 커져서 들켜요',
    chance: '15층 도착! 사람들 내리는 중',
    think: ['나만 빼고 다 죽어간다', '고구마는 네가 먹었잖아', '숨 참는 중이다'],
    ono: ['뿡', '뽀옹', '푸슈', '뿌웅'], onoAt: [140, 760],
    ask: ['어우, 누구야?!', '이 냄새 뭐예요?!'], ok: ['고양이 거면 귀엽지', '고양이가 고구마를 먹었나…', '사료를 바꿔 보세요', '…환기 좀 시킵시다'], no: ['저 사람 얼굴 빨개졌어!', '방귀 뀐 놈이 여기 있네!'],
    why: [
      { a: '고구마 먹었대요', r: '섬유질은 중요하지…', h: '고양이 방귀에 15층 전원 대피', s: '소방서 "역대급 구수함"', q: '"고구마 여섯 개는 무리였다" 전문가' },
      { a: '인사한 거래요', r: '아… 안녕하세요?', h: '고양이식 인사법, 직장인 사이 유행', s: '전국 엘리베이터 창문 설치 청원', q: '"먼저 인사하는 게 예의죠" 김집사' },
      { a: '환풍기 점검이래요', r: '덕분에 고장을 알았네요', h: '고양이, 환풍기 고장 조기 발견', s: '관리소장 "코로 찾아낸 영웅"', q: '"눈물이 다 났습니다" 관리소장' },
    ],
    back(V, S, p) {
      P.room(V, '#b9c6d4', '#5d6672', 700, (V, y) => { for (let x = Math.floor(V.l / 190) * 190; x < V.r; x += 190) I.rect(x + 8, V.t - 20, 174, y - V.t + 10, 4, '#c8d3df', 5); });
      I.rect(-210, 170, 420, 540, 4, '#8593a3'); I.rect(-196, 184, 196, 526, 2, '#dbe3eb'); I.rect(0, 184, 196, 526, 2, '#dbe3eb'); I.rect(-90, 96, 180, 62, 10, '#1d1a24'); I.text(`▲ ${3 + Math.floor(S.t * .6) % 12}층`, 0, 128, 40, '#ff8a3d');
      if (p > .02) { const a = Math.min(.5, p * .55); I.g.globalAlpha = a; I.flat(V.l, V.t, V.r - V.l, V.b - V.t, '#b5cc3c'); I.g.globalAlpha = 1; }
    },
    obs(S, p) {
      const lk = S.open > .5, sn = S.state === 'tell' ? Math.sin(S.t * 26) * 5 : 0, W = [[-236, 400, 'slick', '#33313d', '#4a5f9e', 1], [236, 390, 'bob', '#7a3f2a', '#e8788a', 1], [20, 360, 'gray', '#8d8d99', '#5d7a52', 1.06]];
      for (const [x, y, h, hc, sh, s] of W) lk ? C.person(x, y, { t: S.t, s, hair: h, hc, noEars: h === 'bob', shirt: sh, face: S.face, look: [x > 100 ? -.8 : x < -100 ? .8 : 0, .8], long: 330, armR: S.face === 'believe' ? null : [30, -50], bendR: 40, skin: p > .6 ? '#dfe3a0' : undefined }) : C.person(x, y + sn, { t: S.t, s, back: 1, hc, shirt: sh, face: 'none', long: 330, tilt: sn * .012 });
    },
    act(p, S) {
      const h = S.hold, k = h > 0 ? Math.sin(S.t * 40) * Math.min(8, 2 + h * 2.2) : 0; C.person(-30 + k, 690, { t: S.t, hood: 1, shirt: '#ffd23e', face: h > 0 ? 'focus' : 'grin', look: [.6, -1], armL: [-64, 180], armR: [64, 180], bendL: 16, bendR: -16 });
      if (h > 0) for (let i = 0; i < 5; i++) { const q = (S.t * 1.3 + i / 5) % 1; gas(70 + q * (140 + h * 46), 840 - q * (70 + i * 24), .4 + q * (.7 + h * .3), 1 - q); }
    },
    hide(p, S) { const q = (S.t * .7) % 1; C.blame(-30, 560, { t: S.t, pop: S.pop, hood: 1 }); gas(120 + q * 100, 760 - q * 80, .5 + q * .6, 1 - q); },
    front(V, S) { P.desk(V, 872, '#8a97a6', '#4d5662'); I.rect(40, 940, 290, 76, 6, '#fff'); I.text('정원 4명 (고양이 포함)', 185, 978, 27); },
    cat: [-300, 884],
  });
}
