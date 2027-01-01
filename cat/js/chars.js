// 등장인물: 김집사(와 모든 사람들), 그리고 억울이(고양이)
const Chars = (() => {
  const I = Ink, SK = '#ffd9b8', CREAM = '#fff1dc';
  let CAT = '#ff9a3d', CAT2 = '#d96a14';
  const recolor = (a, b, fn) => { const o = [CAT, CAT2]; CAT = a; CAT2 = b; fn(); [CAT, CAT2] = o; };
  const sin = Math.sin;

  // ── 얼굴 ──
  function face(kind, o = {}) {
    const [lx, ly] = o.look || [0, 0], K = I.INK;
    const dot = (x, y, r = 8) => I.oval(x + lx * 7, y + ly * 6, r, r * 1.15, K, 0);
    const white = (x, r = 20, p = 7) => { I.oval(x, -2, r, r * 1.05, '#fff', 4); I.oval(x + lx * (r - p - 3), -2 + ly * (r - p - 3), p, p, K, 0); };
    const brow = (x, a, b, lw = 8) => I.line([[x - 17, a], [x, (a + b) / 2 - 3], [x + 17, b]], K, lw);
    const arcs = (x, up) => I.line([[x - 15, up ? 5 : -2], [x, up ? -10 : 7], [x + 15, up ? 5 : -2]], K, 6);
    switch (kind) {
      case 'grin': arcs(-31, 1); arcs(31, 1); I.blob([[-34, 22], [0, 26], [34, 22], [22, 52], [0, 58], [-22, 52]], '#8c2330', 5); I.poly([[-28, 25], [28, 25], [24, 35], [-24, 35]], '#fff', 0); cheeks(); break;
      case 'chew': arcs(-31, 1); arcs(31, 1); I.oval(40, 26, 22, 19, SK, 5); I.line([[-14, 34], [0, 30 + sin(o.t * 22) * 7], [14, 34]], K, 6); cheeks(); break;
      case 'focus': dot(-30, 0); dot(30, 0); brow(-30, -26, -20); brow(30, -20, -26); I.line([[-12, 36], [4, 32], [16, 36]], K, 6); I.oval(18, 42, 9, 9, '#ff8b94', 4); break;
      case 'innocent': white(-30, 21, 8); white(30, 21, 8); brow(-30, -32, -42); brow(30, -42, -32); I.oval(0, 38, 7, 6, '#8c2330', 4); sweat(66, -30, o.t); break;
      case 'shock': I.oval(-31, -4, 25, 27, '#fff', 5); I.oval(31, -4, 25, 27, '#fff', 5); I.oval(-31, -4, 5, 5, K, 0); I.oval(31, -4, 5, 5, K, 0); I.blob([[-20, 32], [20, 32], [25, 62], [0, 70], [-25, 62]], '#8c2330', 5); break;
      case 'suspicious': for (const s of [-1, 1]) { I.oval(s * 30, 0, 19, 15, '#fff', 4); I.oval(s * 30 + lx * 8, 2 + ly * 4, 7, 7, K, 0); I.poly([[s * 30 - 22, -18], [s * 30 + 22, -18], [s * 30 + 22, -4], [s * 30 - 22, -4]], o.skin || SK, 0); I.line([[s * 30 - 21, -4], [s * 30 + 21, -4]], K, 6); } brow(-30, -26, -14); brow(30, -14, -26); I.line([[-16, 38], [0, 34], [18, 40]], K, 6); break;
      case 'angry': white(-30, 21, 6); white(30, 21, 6); brow(-30, -36, -16, 11); brow(30, -16, -36, 11); I.blob([[-32, 46], [-20, 28], [20, 28], [32, 46], [16, 52], [-16, 52]], '#8c2330', 5); I.poly([[-20, 31], [20, 31], [24, 39], [-24, 39]], '#fff', 0); vein(); break;
      case 'believe': dot(-30, 0, 7); dot(30, 0, 7); brow(-30, -22, -30); brow(30, -34, -26); I.oval(0, 36, 11, 8, '#8c2330', 4); break;
      case 'sleep': arcs(-31, 0); arcs(31, 0); I.oval(4, 36, 10 + sin(o.t * 2.6) * 5, 9 + sin(o.t * 2.6) * 5, '#8c2330', 4); I.line([[12, 42], [18, 56], [15, 66]], '#7fc8f0', 8); break;
      case 'peek': arcs(-31, 0); I.oval(31, 0, 18, 13 + sin(o.t * 30) * 2, '#fff', 4); I.oval(31, 0, 6, 6, K, 0); I.line([[-10, 37], [14, 35]], K, 6); break;
      case 'limp': for (const s of [-1, 1]) { I.oval(s * 30, 0, 18, 18, '#fff', 4); I.oval(s * 30, 0, 6, 6, K, 0); } brow(-30, -24, -34); brow(30, -34, -24); I.line([[-22, 40], [-10, 33], [4, 40], [18, 34]], K, 6); sweat(66, -30, o.t); break;
      default: dot(-30, 0); dot(30, 0); I.line([[-12, 35], [0, 37], [12, 35]], K, 6);
    }
    function cheeks() { I.oval(-54, 20, 12, 8, '#ffab9b', 0); I.oval(54, 20, 12, 8, '#ffab9b', 0); }
    function sweat(x, y, t = 0) { const k = (t * 1.2) % 1; I.blob([[x, y - 14 + k * 50], [x + 9, y + 6 + k * 50], [x, y + 14 + k * 50], [x - 9, y + 6 + k * 50]], '#8fd6ff', 4); }
    function vein() { I.line([[44, -58], [52, -50], [62, -52]], '#e02b35', 6); I.line([[50, -36], [52, -46], [64, -42]], '#e02b35', 6); }
  }

  // ── 머리 모양 ── back은 머리 뒤, front는 얼굴 위
  const HAIR = {
    messy: { front: (c, t) => I.blob([[-84, -4], [-90, -58], [-62, -96], [-38, -88], [-20, -116], [6, -92], [36, -112], [52, -84], [84, -68], [88, -8], [66, -36], [44, -28], [26, -52], [4, -30], [-20, -50], [-44, -26], [-64, -34]], c) },
    perm: { back: c => { for (let i = 0; i < 11; i++) { const a = Math.PI * (.82 + i * .136); I.oval(Math.cos(a) * 84, sin(a) * 80 - 12, 31, 29, c, 6); } }, front: c => { for (let i = -2; i < 3; i++) I.oval(i * 29, -62 - (2 - Math.abs(i)) * 7, 23, 19, c, 5); } },
    gray: { front: c => { I.blob([[-84, 14], [-94, -30], [-72, -84], [-20, -104], [40, -98], [82, -66], [92, -20], [82, 14], [70, -30], [30, -58], [-24, -52], [-66, -32]], c); } },
    bob: { back: c => I.blob([[-96, 60], [-104, -20], [-76, -92], [0, -112], [76, -92], [104, -20], [96, 60], [70, 72], [-70, 72]], c), front: c => { I.blob([[-90, 52], [-92, -30], [-70, -84], [0, -106], [70, -84], [92, -30], [90, 52], [72, 20], [66, -30], [44, -22], [22, -30], [0, -22], [-22, -30], [-44, -22], [-66, -30], [-72, 20]], c); I.line([[-30, -84], [10, -92], [34, -84]], '#fff5', 7); } },
    slick: { front: c => I.blob([[-84, 4], [-90, -40], [-58, -92], [20, -104], [78, -72], [88, 4], [74, -30], [34, -56], [-40, -44], [-70, -26]], c) },
    bald: { front: c => { I.blob([[-80, 18], [-102, 6], [-98, -34], [-78, -30]], c); I.blob([[80, 18], [102, 6], [98, -34], [78, -30]], c); } },
    cap: { back: c => I.blob([[-86, 20], [-92, -40], [92, -40], [86, 20]], '#3a3440'), front: () => { I.blob([[-96, -34], [-92, -92], [-30, -122], [40, -120], [94, -90], [96, -34]], '#26457a'); I.blob([[-88, -40], [0, -52], [88, -40], [74, -16], [0, -26], [-74, -16]], '#14243f'); I.oval(0, -80, 17, 17, '#ffd23e', 4); } },
  };

  function arm(sx, sy, hx, hy, bend, col, skin = SK, w = 36) {
    const mx = (sx + hx) / 2, my = (sy + hy) / 2, dx = hx - sx, dy = hy - sy, L = Math.hypot(dx, dy) || 1;
    const ex = mx - dy / L * bend, ey = my + dx / L * bend;
    I.limb([[sx, sy], [ex, ey], [hx - dx * .08, hy - dy * .08]], w, col); I.oval(hx, hy, w * .62, w * .58, skin, 6);
  }

  // x,y = 목 아래. o: {s, face, look, hair, hc, shirt, armL:[x,y], armR:[x,y], bendL, bendR, tilt, hx, hy, wear(), torso(), skin, long}
  function person(x, y, o = {}) {
    I.at(x, y, () => {
      const sh = o.shirt || '#ffd23e', skin = o.skin || SK, H = HAIR[o.hair || 'messy'], hc = o.hc || '#3b2a2a', L = o.long || 260;
      const drawHead = () => I.at(o.hx || 0, -92 + (o.hy || 0), () => {
        if (H.back) H.back(hc, o.t);
        if (!o.noEars) { I.oval(-82, 6, 15, 18, skin); I.oval(82, 6, 15, 18, skin); }
        I.oval(0, 0, 84, 78, skin); if (o.back) { I.blob([[-84, 20], [-86, -50], [-40, -92], [40, -92], [86, -50], [84, 20], [50, 56], [-50, 56]], hc); } else { face(api.force && ['grin','chew','focus'].includes(o.face) ? api.force : o.face, { look: o.look, t: o.t || 0, skin }); if (H.front) H.front(hc, o.t); }
        if (o.wear) o.wear();
      }, { rot: o.tilt || 0 });
      const sw = o.sw || 84;
      if (o.armBack) o.armBack();
      I.blob([[-sw + 12, 8], [0, -8], [sw - 12, 8], [sw + 10, 70], [sw + 6, L], [-sw - 6, L], [-sw - 10, 70]], sh);
      if (o.hood) I.blob([[-50, -4], [0, 30], [50, -4], [62, 18], [0, 54], [-62, 18]], sh, 5);
      if (o.torso) o.torso();
      if (!o.headLast) drawHead();
      if (o.armL) arm(-sw + 6, 44, ...o.armL, o.bendL ?? 30, sh, skin);
      if (o.armR) arm(sw - 6, 44, ...o.armR, o.bendR ?? -30, sh, skin);
      if (o.headLast) drawHead();
    }, { s: o.s || 1 });
  }

  // ── 억울이 얼굴 ──
  function catHead(o = {}) {
    const t = o.t || 0, K = I.INK, blink = (t * .37) % 1 > .965, f = o.face || 'uk', tw = (t * .6) % 1 > .93 ? 7 : 0;
    I.poly([[-72, -20], [-68 - tw, -92], [-22, -56]], CAT); I.poly([[72, -20], [68, -92], [22, -56]], CAT);
    I.poly([[-60, -42], [-60 - tw, -74], [-38, -56]], '#ffb9a8', 0); I.poly([[60, -42], [60, -74], [38, -56]], '#ffb9a8', 0);
    I.blob([[-88, 8], [-78, -38], [-40, -62], [0, -66], [40, -62], [78, -38], [88, 8], [74, 46], [36, 64], [-36, 64], [-74, 46]], CAT);
    I.blob([[-32, 24], [-13, 10], [0, 2], [13, 10], [32, 24], [30, 50], [0, 58], [-30, 50]], CREAM, 0);
    for (const k of [-20, 0, 20]) I.line([[k, -62 + Math.abs(k) * .12], [k * .82, -40]], CAT2, 9);
    I.line([[-84, 8], [-64, 12]], CAT2, 8); I.line([[84, 8], [64, 12]], CAT2, 8); I.line([[-80, 28], [-62, 28]], CAT2, 8); I.line([[80, 28], [62, 28]], CAT2, 8);
    const [lx, ly] = o.look || [0, 0];
    for (const s of [-1, 1]) {
      const x = s * 40;
      if (f === 'smug') I.line([[x - 15, 6], [x, -4], [x + 15, 6]], K, 7);
      else if (blink) I.line([[x - 15, 4], [x + 15, 4]], K, 7);
      else if (f === 'angry') { I.oval(x, 4, 17, 15, '#fff6a8', 4); I.oval(x, 4, 4, 13, K, 0); I.line([[x - s * 22, -6], [x + s * 20, -22]], K, 9); }
      else if (f === 'shock') { I.oval(x, 2, 20, 22, '#fff', 4); I.oval(x, 2, 6, 7, K, 0); }
      else { // 억울: 처진 눈 + 팔자 눈썹
        I.oval(x, 6, 16, 18, K, 0); I.oval(x - 5 + lx * 4, 0 + ly * 4, 6, 6, '#fff', 0); I.oval(x + 6 + lx * 4, 12, 3, 3, '#fff', 0);
        if (f === 'dead') { I.poly([[x - 21, -16], [x + 21, -16], [x + 21, 1], [x - 21, 1]], CAT, 0); I.line([[x - 19, 1], [x + 19, 1]], K, 6); }
        else I.line([[x - s * 17, -30], [x + s * 16, -17]], K, 7);
      }
    }
    I.poly([[-9, 17], [9, 17], [0, 27]], '#e0605e', 4);
    if (f === 'angry') I.blob([[-20, 36], [20, 36], [12, 54], [-12, 54]], '#8c2330', 4);
    else if (f === 'smug') I.line([[-20, 32], [-10, 40], [0, 30], [10, 40], [20, 32]], K, 5);
    else if (f === 'shock') I.oval(0, 42, 8, 10, '#8c2330', 4);
    else I.line([[-17, 45], [-9, 36], [0, 33], [9, 36], [17, 45]], K, 5);
    for (const s of [-1, 1]) { I.line([[s * 62, 32], [s * 112, 24]], K, 3); I.line([[s * 60, 41], [s * 108, 46]], K, 3); }
    if (o.wear) o.wear();
    if (api.hat && !o.noHat && HATS[api.hat]) HATS[api.hat].draw(t);
  }

  // 기사를 모으면 열리는 억울이 꾸미기. need = 필요한 기사 수
  const HATS = {
    shades: { name: '선글라스', need: 3, draw: () => { I.rect(-64, -14, 52, 34, 9, I.INK); I.rect(12, -14, 52, 34, 9, I.INK); I.line([[-14, -4], [14, -4]], I.INK, 8); I.line([[-54, -4], [-38, -4]], '#fff', 5); I.line([[22, -4], [38, -4]], '#fff', 5); } },
    flower: { name: '꽃', need: 7, draw: () => { for (let i = 0; i < 6; i++) I.oval(52 + Math.cos(i * 1.05) * 17, -62 + sin(i * 1.05) * 17, 12, 12, '#ff9dc0', 4); I.oval(52, -62, 10, 10, '#ffd23e', 4); } },
    chef: { name: '요리사 모자', need: 12, draw: () => { I.blob([[-44, -96], [-70, -128], [-40, -158], [0, -168], [40, -158], [70, -128], [44, -96]], '#fff'); I.rect(-44, -100, 88, 40, 6, '#fff'); } },
    wizard: { name: '마법사 모자', need: 18, draw: () => { I.poly([[-58, -58], [8, -176], [58, -58]], '#5b4bd6'); I.blob([[-96, -52], [0, -72], [96, -52], [0, -38]], '#5b4bd6'); I.text('★', -4, -96, 38, '#ffd23e'); } },
    duck: { name: '오리', need: 26, draw: t => I.at(0, -66 + sin(t * 4) * 2, () => { I.blob([[-44, 0], [-50, -26], [-16, -24], [-6, -58], [20, -66], [38, -46], [30, -20], [40, 0]], '#ffd23e'); I.oval(18, -48, 4, 5, I.INK, 0); I.poly([[34, -48], [60, -42], [36, -36]], '#ff8a3d', 5); }) },
    crown: { name: '왕관', need: 51, draw: () => I.poly([[-50, -52], [-60, -112], [-28, -84], [0, -124], [28, -84], [60, -112], [50, -52]], '#ffc928') },
  };

  // 겨드랑이가 들린 길쭉한 고양이. x,y = 겨드랑이
  function catHeld(x, y, o = {}) {
    const st = o.stretch || 1, t = o.t || 0, sw = sin(t * 3) * 8;
    I.at(x, y, () => {
      I.limb([[20, 205 * st], [85 + sw, 235 * st], [100 + sw * 2, 180 * st], [128 + sw * 2, 165 * st]], 20, CAT);
      for (const s of [-1, 1]) { I.limb([[s * 34, 205 * st], [s * 46 + sw * .6, 262 * st], [s * 44 + sw, 296 * st]], 30, CAT); I.oval(s * 46 + sw, 302 * st, 24, 15, CREAM); }
      I.blob([[-46, -8], [46, -8], [56, 80 * st], [66, 170 * st], [48, 232 * st], [0, 244 * st], [-48, 232 * st], [-66, 170 * st], [-56, 80 * st]], CAT);
      I.blob([[-24, 20], [24, 20], [34, 110 * st], [36, 180 * st], [0, 222 * st], [-36, 180 * st], [-34, 110 * st]], CREAM, 0);
      for (const k of [70, 112, 154]) for (const s of [-1, 1]) I.line([[s * 60, k * st], [s * 40, (k + 5) * st]], CAT2, 9);
      if (o.body) o.body(st);
      const paw = (s, p) => { I.limb([[s * 36, 16], [(s * 36 + p[0]) / 2 + s * 8, (16 + p[1]) / 2 + 14], p], 26, CAT); I.oval(p[0], p[1], 20, 18, CREAM); };
      paw(-1, o.pawL || [-88, 62 + sw * .6]);
      if (o.prop) { const p = o.pawR || [104, 20]; I.at(p[0], p[1], o.prop); }
      paw(1, o.pawR || (o.prop ? [104, 20] : [88, 62 - sw * .6]));
      I.at(0, -58, () => catHead(o), { rot: o.tilt ?? sin(t * 2.2) * .03 });
    }, { s: o.s || 1 });
  }

  // 앉아서 모든 것을 지켜보는 고양이. x,y = 바닥
  function catSit(x, y, o = {}) {
    const t = o.t || 0;
    I.at(x, y, () => {
      I.limb([[40, -18], [96, -14], [112, -50 + sin(t * 2) * 16], [94, -78 + sin(t * 2) * 20]], 20, CAT);
      I.blob([[-30, -130], [30, -130], [62, -70], [70, -14], [0, 0], [-70, -14], [-62, -70]], CAT);
      I.blob([[-20, -112], [20, -112], [30, -50], [0, -24], [-30, -50]], CREAM, 0);
      for (const s of [-1, 1]) I.oval(s * 24, -8, 24, 15, CREAM);
      for (const k of [-84, -58]) I.line([[62, k], [42, k + 2]], CAT2, 9);
      I.at(0, -160 + sin(t * 2.4) * 2, () => catHead(o), { rot: o.tilt || 0 });
      if (o.extra) o.extra();
    }, { s: o.s || 1 });
  }

  // 고양이가 도망가면 급한 대로 집어 드는 것들. 종이 귀와 매직으로 그린 얼굴이 붙어 있다
  function decoy(x, y, kind, pop = 1) {
    I.at(x, y - 20, () => {
      const K = I.INK, ears = (w, h) => { for (const s of [-1, 1]) I.poly([[s * w, h], [s * (w + 6), h - 52], [s * (w - 38), h - 20]], CAT); }, mug = h => { for (const s of [-1, 1]) { I.oval(s * 24, h, 5, 7, K, 0); I.line([[s * 40, h + 20], [s * 78, h + 14]], K, 4); I.line([[s * 40, h + 28], [s * 76, h + 32]], K, 4); } I.line([[-16, h + 30], [-8, h + 22], [0, h + 16], [8, h + 22], [16, h + 30]], K, 5); };
      if (kind === '무') { for (const k of [-34, -12, 14, 36]) I.limb([[k * .3 + 40, -58], [k * .6 + 74, -92], [k * 1.3 + 112, -104 - k * .3]], 15, '#4fb36a'); I.blob([[-62, -50], [0, -78], [62, -50], [70, 50], [44, 170], [0, 250], [-44, 170], [-70, 50]], '#fff'); I.blob([[-62, -50], [0, -78], [62, -50], [60, -22], [0, -8], [-60, -22]], '#b9e39a', 0); ears(58, -44); mug(-26); }
      if (kind === '베개') { I.blob([[-96, -84], [0, -66], [96, -84], [84, 60], [98, 200], [0, 182], [-98, 200], [-84, 60]], '#d8e6ff'); for (const k of [-50, 0, 50]) I.line([[k, -62], [k * 1.04, 176]], '#9fbdf0', 7); ears(70, -66); mug(-26); }
      if (kind === '식빵') { I.blob([[-92, -30], [-70, -84], [0, -92], [70, -84], [92, -30], [76, 0], [80, 170], [-80, 170], [-76, 0]], '#c9813c'); I.blob([[-72, -30], [-54, -66], [0, -72], [54, -66], [72, -30], [60, 4], [62, 152], [-62, 152], [-60, 4]], '#ffe7b8', 4); ears(66, -66); mug(-26); }
    }, { s: 1.08, rot: Math.sin(Math.min(1, pop) * 3.14) * .12 });
  }

  // 이 게임의 전부: 고양이를 번쩍 들어 올리고 그 뒤에 숨는 포즈
  function blame(x, y, o = {}) {
    const k = o.pop ?? 1, st = 1 + (1 - k) * -.35 + Math.sin(Math.min(1, k) * Math.PI) * .25, cy = y + (o.lift || 0) + 74 + (1 - Math.min(1, k)) * 110, t = o.t;
    person(x, y, { shirt: o.shirt, hood: o.hood, hair: o.hair || 'messy', hc: o.hc, face: o.face || api.hf || 'innocent', look: o.hlook || [sin(t * 1.7) > 0 ? .9 : -.9, -.5], t, wear: o.hwear, torso: o.torso, hy: -14, tilt: -.05 });
    const sh = o.shirt || '#ffd23e', S = o.cs || 1.12;
    I.limb([[x - 80, y + 46], [x - 122, y + 108], [x - 62, cy + 20]], 36, sh); I.limb([[x + 80, y + 46], [x + 122, y + 108], [x + 62, cy + 20]], 36, sh);
    if (api.sub) decoy(x, cy, api.sub, k); else catHeld(x, cy, { t, s: S, stretch: st * (o.long || 1), face: o.cface || api.cf || 'uk', prop: o.prop, pawR: o.pawR, pawL: o.pawL, wear: o.cwear, body: o.body, look: o.clook });
    for (const s of [-1, 1]) I.at(x + s * 55, cy + 22, () => { I.blob([[-s * 20, -18], [s * 16, -20], [s * 22, 12], [-s * 4, 24], [-s * 26, 14]], SK, 6); I.line([[-s * 22, -4], [-s * 6, -2]], I.INK, 4); I.line([[-s * 24, 6], [-s * 8, 8]], I.INK, 4); });
  }
  const api = { recolor, person, face, catHeld, catSit, catHead, blame, arm, SK, CAT, CAT2, CREAM, force: null, sub: null, cf: null, hf: null, hat: null, HATS, decoy };
  return api;
})();
