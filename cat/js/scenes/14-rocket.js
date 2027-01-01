{
  const I = Ink, C = Chars, P = Props;
  const goggles = () => { I.line([[-84, -4], [84, -4]], '#3a3f4f', 10); for (const s of [-1, 1]) I.oval(s * 38, -2, 30, 25, 'rgba(143,214,255,.35)', 7); };
  const coat = () => { I.poly([[-26, -4], [0, 60], [26, -4]], '#8fd6ff', 5); I.line([[0, 60], [0, 250]], I.INK, 5); I.rect(28, 90, 38, 30, 4, null, 4); };
  Scenes.add({
    id: 'rocket', title: '절대 누르지 마시오', verb: '빨간 버튼 누르기', goal: '발사까지', who: '박사님들', intro: '우주국 견학 중. 버튼이 나를 부른다.', color: '#3d6f8f', music: 'court',
    time: 21, chunk: 10, gap: [1.45, 2.9], tell: [.68, .92], look: [1.3, 2.1], fake: .35, dbl: .35, sfx: 'thunk', every: .5, signal: ['siren', .5], tellText: '삐― 삐―', tip: '버튼은 끝까지 눌러야 인정돼요', chance: '커피 타임! 지금이다!',
    fmt: p => p >= 1 ? '발사!' : `T-${10 - Math.floor(p * 10 + 1e-6)}`,
    think: ['저건 나도 누르고 싶다', '안내문을 왜 못 읽지', '보험은 들었나'],
    ono: ['꾹', '딸깍', '꾸욱', '꾹'], onoAt: [40, 740],
    ask: ['누가 버튼 눌렀습니까?!', '카운트다운이 왜 줄죠?!'], ok: ['고양이는 누를 수밖에 없죠', '…버튼이 잘못했네요', '고양이 박사님이셨군요', '안내문이 너무 작았나'], no: ['발사 취소! 취소!!', '손 떼세요! 당장!!'],
    why: [
      { a: '빨간 점인 줄 알았대요', r: '레이저 포인터… 이해합니다', h: '고양이, 빨간 점 쫓다 로켓 발사', s: '우주국 "버튼 색 바꾸겠다"', q: '"초록색도 누를 거예요" 김집사' },
      { a: '누르지 말라니까요', r: '그건 저희 잘못이네요', h: '"누르지 마시오" 고양이에게 역효과', s: '"누르세요"로 바꾸자 아무도 안 눌러', q: '"인류가 배운 게 많다" 우주국' },
      { a: '발바닥이 시렸대요', r: '버튼이 온열식이긴 하죠', h: '시린 발바닥이 쏘아 올린 로켓', s: '목적지는 달, 이유는 없음', q: '"탑승자 명단에 제가 있어요" 김집사' },
    ],
    back(V, S, p) {
      const red = p > .7 && Math.floor(S.t * 4) % 2; P.room(V, red ? '#7a3340' : '#3d5f78', '#27394a', 700); for (let x = Math.floor(V.l / 120) * 120; x < V.r; x += 120) I.oval(x + 60, 78, 17, 17, p > ((x / 120 % 7) + 7) % 7 / 8 ? '#ff4d4d' : '#6f8ea3', 5);
      I.rect(-366, 128, 732, 360, 18, '#15202b'); I.g.save(); I.g.beginPath(); I.g.rect(-350, 144, 700, 328); I.g.clip(); I.flat(-350, 144, 700, 328, '#9fdcff'); I.oval(-220, 210, 60, 24, '#fff', 0); I.oval(240, 190, 70, 26, '#fff', 0); I.flat(-350, 430, 700, 60, '#8fbf6a');
      const sh = p > .3 ? Math.sin(S.t * 50) * p * 5 : 0; this.fly = p >= 1 ? Math.min(600, (this.fly || 0) + 5) : 0; I.at(-40 + sh, -this.fly, () => { if (p > .15) for (let i = 0; i < 5; i++) { const q = (S.t * 2 + i / 5) % 1; I.oval(-60 + i * 30 + Math.sin(i * 9) * q * 50, 428 + q * 14, 20 + p * 34 * q, 16 + p * 20 * q, '#f2f2f2', 4); } if (p > .5) I.blob([[-24, 396], [24, 396], [14, 430 + Math.sin(S.t * 40) * 8], [0, 452], [-14, 430]], '#ff8a3d'); for (const s of [-1, 1]) I.poly([[s * 38, 330], [s * 78, 400], [s * 34, 392]], '#e83b3b'); I.blob([[0, 170], [36, 230], [42, 330], [34, 396], [-34, 396], [-42, 330], [-36, 230]], '#fff'); I.oval(0, 270, 20, 20, '#8fd6ff'); I.text('억울 1호', 0, 340, 21, '#e83b3b'); }); I.g.restore();
      I.text(p >= 1 ? '발사' : `${10 - Math.floor(p * 10 + 1e-6)}`, 262, 410, 96, p > .7 ? '#ff4d4d' : '#ffd23e', { font: "'Black Han Sans'", stroke: I.INK, sw: 16 });
    },
    obs(S) {
      const lk = S.open > .5; for (const [x, h, hc, sk] of [[120, 'gray', '#d8d8e2', 0], [290, 'bob', '#6a4a8a', 1]]) lk ? C.person(x, 470, { t: S.t, s: .95, hair: h, hc, noEars: sk, shirt: '#fff', face: S.face, look: [-.8, .7], torso: coat, long: 330, wear: sk ? null : () => { I.oval(-31, 0, 25, 22, null, 6); I.oval(31, 0, 25, 22, null, 6); } }) : C.person(x, 470 + (S.state === 'tell' ? Math.sin(S.t * 26) * 4 : 0), { t: S.t, s: .95, back: 1, hc, shirt: '#fff', face: 'none', long: 330, armR: S.chance ? [40, -60] : null });
    },
    act(p, S) { const k = S.hold > 0 ? Math.abs(Math.sin(S.t * 6.3)) : 0; C.person(-160, 680, { t: S.t, hood: 1, face: S.hold > 0 ? 'grin' : 'focus', look: [1, 1], armR: [168, 150 - k * 80], bendR: -60, armL: [-60, 180] }); this.dn = S.hold > 0 && k < .25; },
    hide(p, S) { const k = Math.abs(Math.sin(S.t * 5)) * 18; C.blame(-130, 560, { t: S.t, pop: S.pop, hood: 1, pawR: [140, 196 - k], cwear: goggles }); this.dn = false; },
    front(V, S) {
      P.desk(V, 872, '#8fa3b8', '#4d6478'); const d = this.dn ? 16 : 0; I.blob([[-76, 872], [-60, 850], [30, 842], [120, 850], [136, 872], [30, 884]], '#ffd23e'); I.blob([[-50, 858], [-46, 818 + d], [30, 800 + d], [106, 818 + d], [110, 858], [30, 870]], '#e83b3b'); I.line([[-16, 822 + d], [14, 816 + d]], '#ffb3b3', 8);
      I.rect(170, 800, 190, 66, 6, '#fff'); I.text('절대', 210, 834, 28, '#e02b35'); I.text('누르지 마시오', 296, 834, 19);
    },
    cat: [-310, 884],
  });
}
