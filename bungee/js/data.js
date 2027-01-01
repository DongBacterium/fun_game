// 글감과 주문표. 새 주문은 ORDERS 에 한 줄 더하면 된다.
export const SAUCES = {
  soy: { name: '간장', color: 0x3a1a0c, visc: 3 },
  tteok: { name: '떡볶이 국물', color: 0xe0301e, visc: 4 },
  tang: { name: '탕수육 소스', color: 0xe8821a, visc: 5 },
  yang: { name: '양념', color: 0xb5170f, visc: 6 },
  must: { name: '머스타드', color: 0xf2b90f, visc: 5 },
  ketchup: { name: '케첩', color: 0xd81f26, visc: 6 },
  cheese: { name: '치즈', color: 0xffa62b, visc: 9 },
  milk: { name: '우유', color: 0xfdfaf2, visc: 3 },
  choco: { name: '초콜릿', color: 0x54280f, visc: 7 },
  wasabi: { name: '와사비', color: 0x8cc63f, visc: 8 },
};
export const SKEYS = Object.keys(SAUCES);

// vt: 종단속도, k: 면이 버티는 정도(무거우면 작다), pitch: 비명 높이
export const FOODS = {
  mandu: { name: '군만두', vt: 17, k: 1, pitch: 1, scare: ['잠깐, 나 아직 덜 익었어!', '서비스로 나왔는데 번지라니', '만두 살려!'] },
  gimmari: { name: '김말이', vt: 17, k: 1, pitch: 0.85, scare: ['김이 샌다, 김이 새', '돌돌 말려서 못 도망가', '튀김옷만 믿는다'] },
  tteok: { name: '가래떡', vt: 18, k: 0.95, pitch: 0.8, scare: ['쫄깃… 아니 쫄리네', '설날까지만 살려줘', '떡 벌어진 높이네'] },
  tangsu: { name: '탕수육', vt: 19, k: 0.85, pitch: 0.7, scare: ['나는 찍먹을 믿는다', '부먹만은 안 돼', '바삭함을 지키러 간다'] },
  shrimp: { name: '새우튀김', vt: 17, k: 1, pitch: 1.3, scare: ['허리 좀 펴고 뛸게요', '꼬리는 남겨 줘', '바다가 그립다'] },
  fries: { name: '감자튀김', vt: 14, k: 1.15, pitch: 1.5, scare: ['눅눅해지기 전에 가자', '마지막 하나 남은 게 나야?', '감자 인생 여기까지'] },
  chicken: { name: '닭다리', vt: 20, k: 0.8, pitch: 0.6, scare: ['날개를 달라고 했잖아', '나는 못 나는 새라고', '다리가 떨려. 난 다리뿐인데'] },
  cookie: { name: '쿠키', vt: 15, k: 1.1, pitch: 1.2, scare: ['너무 깊이 담그면 부서져!', '나 진짜 약해. 진짜로', '부스러기라도 챙겨 줘'] },
  berry: { name: '딸기', vt: 16, k: 1.05, pitch: 1.6, scare: ['나 비타민인데 왜 이래', '꼭지 꽉 잡아!', '제철이 지난 것 같아'] },
  churro: { name: '츄러스', vt: 16, k: 1.05, pitch: 0.95, scare: ['설탕 다 날아간다!', '놀이공원이면 됐지 왜 번지야', '계피 향이 나의 유언'] },
  marsh: { name: '마시멜로', vt: 13, k: 1.2, pitch: 1.8, scare: ['나 떨어져도 말랑해서 괜찮… 나?', '불멍하러 온 거 아니었어?', '폭신하게 가자'] },
  bung: { name: '붕어빵', vt: 18, k: 0.9, pitch: 0.75, scare: ['드디어 물로 돌아간다', '머리부터야 꼬리부터야?', '팥 쏟아질 것 같아'] },
};
export const FKEYS = Object.keys(FOODS);

// 궁합표. 소스 순서는 SAUCES 와 같다. 앞 글자: 2 정석, 1 의외로, 0 괴식
export const TASTE = {
  mandu: ['2만두계의 국룰. 더 할 말이 없다.', '2분식집 사장님이 고개를 끄덕였다.', '1중국집에서 몰래 다들 하는 그것.', '1양념만두라는 이름으로 이미 팔고 있을 것 같다.', '1육즙이 당황했지만 맛있다.', '0급식실에서 간장이 떨어진 날.', '1그라탱이 되고 싶었던 만두.', '0만두국을 오해한 결과.', '0속이 고기인 걸 잠깐 잊었다.', '1코로 먹었다. 만두를.'],
  gimmari: ['2겉바속촉에 짠맛 한 줄.', '2떡튀순의 그 튀. 완벽하다.', '1중국집 옆 분식집의 콜라보.', '1맥주를 부르는 맛.', '1당면이 노래졌다.', '1초등학교 앞 1,000원의 맛.', '1당면이 늘어나는지 치즈가 늘어나는지.', '0당면이 수영을 시작했다.', '0검은 것에 검은 것을 더했다.', '1김과 와사비라니, 사실상 초밥.'],
  tteok: ['1구운 떡이었다면 완벽했을 텐데.', '2떡볶이 완성. 집에 돌아온 기분.', '1떡꼬치의 먼 친척.', '2떡꼬치다! 문방구 앞 그 맛!', '0떡이 이유를 물었다.', '1급할 때 만든 떡꼬치.', '2치즈떡볶이에서 떡볶이만 뺐다.', '0말랑한 시리얼.', '1초코 찹쌀떡이라고 우기면 된다.', '0쫄깃하게 맵다. 도망칠 수 없다.'],
  tangsu: ['2어른의 찍먹. 식초와 고춧가루도 줘.', '1사천탕수육이라고 부르기로 했다.', '2찍먹파 만세! 바삭함이 살아 있다.', '1이름만 바꾸면 닭강정.', '1돈가스집에서 온 손님.', '1옛날 탕수육의 비밀이 케첩이긴 하다.', '1고기가 든 치즈볼.', '0고기가 시리얼이 됐다.', '0단짠의 선을 넘었다.', '1느끼함이 도망갔다. 나도 도망갔다.'],
  shrimp: ['2우동집에서 본 그 장면.', '2새우가 빨개졌다. 부끄러운가 보다.', '1깐풍새우 비슷한 무언가.', '1양념새우. 왜 안 파는지 모르겠다.', '1허니머스타드 앞에 안 되는 튀김 없다.', '1칵테일새우의 편한 옷차림.', '1랍스터가 된 기분을 냈다.', '0바다와 목장의 잘못된 만남.', '0새우깡에 초코? 아니, 이건 새우다.', '2일식집 사장님이 박수를 쳤다.'],
  fries: ['1간장버터감자에서 버터만 빠졌다.', '1국물 떡볶이에 감튀는 사실 정답.', '1탕수육인 척하는 감자.', '2양념감자. 흔들어 먹지 않아도 된다.', '2케첩파가 잠깐 흔들렸다.', '2지구가 인정한 조합.', '2칼로리가 박수를 친다.', '1밀크셰이크였다면 정석이었다.', '1단짠단짠. 멈출 수 없다.', '1눈물 젖은 감자튀김.'],
  chicken: ['2간장치킨. 반반의 반.', '1치밥의 시작.', '1깐풍기가 되려다 만 닭.', '2양념치킨! 오늘 밤은 너다.', '2후라이드와 머스타드는 못 헤어진다.', '1아빠가 사 온 옛날 통닭의 맛.', '2치즈 폭포에 빠진 닭. 행복해 보인다.', '0닭이 시리얼을 의심했다.', '0멕시코에는 진짜 있다고 한다.', '1코가 먼저 뛰쳐나갔다.'],
  cookie: ['0짠맛이 달콤함에게 사과했다.', '0매운 쿠키. 벌칙용으로 추천.', '0쿠키가 눈을 피했다.', '0양념쿠키. 한 마리 추가요.', '0노란 쿠키. 모두가 조용해졌다.', '0케첩이 잼인 줄 알았다.', '1치즈케이크로 가는 지름길.', '2세계 기록도 이 조합이었다. 찍먹의 원조.', '2초코에 초코. 반대하는 사람이 없다.', '0초록색이라 말차인 줄 알았지?'],
  berry: ['0딸기 장아찌의 탄생.', '0딸기가 더 빨개졌다.', '1과일 탕수육엔 원래 과일이 들어간다.', '0겉은 그대로인데 맛이 배신했다.', '0딸기밭에 겨자를 뿌린 죄.', '0둘 다 빨갛다고 친구는 아니다.', '1크림치즈라고 생각하면 된다.', '2딸기우유가 되기 1초 전.', '2고백 성공률 99%의 맛.', '0봄이 끝났다. 코끝에서.'],
  churro: ['0계피와 간장이 서로 모른 척했다.', '0놀이공원 앞 분식집에서 섞였다.', '1꽈배기 탕수육이라고 우겼다.', '0매콤달콤한데 달콤이 지쳤다.', '1핫도그인 줄 알고 먹으면 괜찮다.', '1핫도그인 줄 알고 먹으면 더 괜찮다.', '1콘치즈 맛 추억의 과자.', '2카페라테 없이도 완벽하다.', '2스페인에서 온 정답.', '0계피가 기절했다.'],
  marsh: ['0구름에 간장이 내렸다.', '0말랑한 떡인 줄 알았다.', '0폭신한 탕수육은 없다.', '0치킨집 사장님이 나가라고 했다.', '0노란 구름. 비가 올 것 같다.', '0붉은 구름. 해가 질 것 같다.', '1퐁뒤 냄비에 넣는 사람이 실제로 있다.', '1핫초코에서 초코만 빠졌다.', '2캠핑의 이유.', '0초록 구름. 모두 대피하세요.'],
  bung: ['1팥과 간장. 일본 어딘가엔 있다.', '0매운탕이 됐다.', '0붕어 탕수육.', '0양념 붕어. 낚시꾼이 웃었다.', '0슈크림 붕어빵인 줄 알았는데.', '0붕어가 억울한 표정을 지었다.', '2치즈 붕어빵. 줄 서서 먹는다.', '2겨울 아침의 정답.', '2초코 붕어빵. 꼬리까지 초코.', '1생선엔 역시 와사비… 잠깐, 생선?'],
};

export const GUESTS = {
  kim: { name: '김대리', skin: 0xffd1a8, hair: 0x2b2118, style: 'office', hi: '점심시간 12분 남았어요.' },
  kid: { name: '초딩 민준', skin: 0xffc994, hair: 0x3b2412, style: 'cap', hi: '엄마한테는 비밀이에요.' },
  gran: { name: '욕쟁이 할머니', skin: 0xf3c19a, hair: 0xe9e9ee, style: 'perm', hi: '얼른 안 뛰고 뭐 혀!' },
  tuber: { name: '먹방 유튜버', skin: 0xffdcc0, hair: 0xff5fa2, style: 'bun', hi: '구독자님들, 소리 들어보세요.' },
  critic: { name: '미식 평론가', skin: 0xf6c7a4, hair: 0x6b4a2e, style: 'beret', hi: '흠. 기대는 안 합니다.' },
  alien: { name: '외계인 손님', skin: 0x8fe06a, hair: 0x4aa83c, style: 'alien', hi: '지구에서는 찍어 먹는다고 들었다.' },
  camper: { name: '캠핑 아저씨', skin: 0xe0a87c, hair: 0x5a3a22, style: 'beard', hi: '장비는 다 샀는데 먹을 게 이거뿐이야.' },
  boss: { name: '부먹 대마왕', skin: 0xd8452e, hair: 0x2a0d12, style: 'boss', hi: '소스는 붓는 것이다. 어디 한번 찍어 봐라.' },
};
export const REACT = {
  perfect: ['이 맛이야!', '인생 찍먹!', '와, 선 딱 맞췄어!', '장인이다, 장인.', '눈물 날 뻔했어.'],
  good: ['오, 제법인데?', '맛있다!', '단골 할게요.', '괜찮네, 괜찮아.'],
  bland: ['좀 싱거운데…', '찍은 거 맞지?', '소스가 스쳐 갔네.'],
  salty: ['물 좀 주세요.', '짜! 근데 맛있어.', '밥 한 공기 추가요.'],
  toobland: ['이건 그냥 튀김이잖아.', '소스가 눈치만 봤어.'],
  toosalty: ['짜!!! 소태야 소태!', '소스를 먹는 건지 음식을 먹는 건지.'],
  wrong: ['나 이거 안 시켰는데?', '주문을 뭘로 들은 거야?'],
  free: ['흠…'],
};
export const FAILS = {
  splat: ['철퍼덕!', ['3초 안에 주우면 괜찮아.', '상에 찍어 먹는 메뉴는 없어요.', '그릇은 저쪽인데요.', '상은 깨끗이 닦았습니다.']],
  dry: ['대롱대롱', ['소스 냄새만 맡고 왔다.', '면발 세 가닥을 다 썼다.', '허공을 찍어 먹었다.']],
  fly: ['파리가 먼저 먹었다', ['손님, 파리도 손님입니다.', '파리 평점 별 다섯 개.']],
  pour: ['부먹 당했다!', ['눅눅해졌다. 마음까지.', '이제 아무도 나를 찍지 않아.', '바삭함 0%.']],
  bite: ['한입만 당했다', ['한입만이 제일 많이 먹는다.', '한입이 이렇게 클 일인가.', '친구를 잃고 음식도 잃었다.']],
  time: ['손님이 나갔다', ['손님은 기다려 주지 않는다.']],
};

export const COURSES = [
  { name: '골목 분식집', sub: '찍먹의 기본을 배운다', sky: 0xffc93c, sky2: 0xff9a3c, table: 0x1f9d78, prop: 0xff5a36, slow: 0.25 },
  { name: '회전 중국집', sub: '부먹단이 나타났다', sky: 0xd3222f, sky2: 0x8f0f22, table: 0x7a2c16, prop: 0xffc23a, slow: 0.28 },
  { name: '심야 치킨집', sub: '한입만 빌런을 조심해라', sky: 0x3a2f8f, sky2: 0x17123f, table: 0xff8a2b, prop: 0x24d6c5, slow: 0.31 },
  { name: '디저트 카페', sub: '늘어나는 쫄면으로 뛴다', sky: 0xff9dbb, sky2: 0xff6f9f, table: 0xfff1f4, prop: 0x59c9b9, slow: 0.34 },
  { name: '별밤 캠핑장', sub: '바람이 불고 파리가 난다', sky: 0x1c7c86, sky2: 0x0b3350, table: 0xb9773f, prop: 0xffb02e, slow: 0.37 },
  { name: '부먹성', sub: '찍먹의 운명을 건 마지막 코스', sky: 0x6a1030, sky2: 0x22040f, table: 0x3b1420, prop: 0xffa51f, slow: 0.4 },
  { name: '달나라 식당', sub: '보너스 코스. 중력이 약해서 둥실둥실', sky: 0x1d2452, sky2: 0x070a1e, table: 0xc9ccd8, prop: 0x8f7bff, slow: 0.34 },
];
const d = (s, p) => ({ s, p });
const B = (s, x = 0, amp = 0, sp = 1, ph = 0) => ({ s, x, amp, sp, ph });
const fly = (x, y, amp = 3, sp = 1.6, ph = 0) => ({ t: 'fly', x, y, amp, sp, ph });
const jug = (x, y, on = 1.3, off = 1.5, ph = 0) => ({ t: 'jug', x, y, on, off, ph });
const bite = (side, y, reach = 0, per = 2.6, ph = 0) => ({ t: 'bite', side, y, reach: reach * 1, per, ph });
const wind = (y0, y1, f) => ({ t: 'wind', y0, y1, f });
const steam = (x, y0, y1, f = 14, w = 2.2) => ({ t: 'steam', x, y0, y1, f, w });
const path = (...p) => p;
export const ORDERS = [
  // 1 분식집
  { c: 0, food: 'mandu', guest: 'kid', H: 26, dips: [d('soy', 50)], bowls: [B('soy')], tip: '꾹 누르면 떨어지고, 떼면 면발이 잡아 줘요' },
  { c: 0, food: 'mandu', guest: 'kim', H: 30, dips: [d('soy', 30)], bowls: [B('soy', 3)], seeds: path([0, 22], [1, 18], [2, 14], [3, 10]), tip: '누른 채로 옆으로 끌면 움직여요' },
  { c: 0, food: 'gimmari', guest: 'kid', H: 32, dips: [d('tteok', 70)], bowls: [B('soy', 3), B('tteok', -3)], seeds: path([0, 25], [-1.5, 20], [-3, 15], [-3, 10]) },
  { c: 0, food: 'tteok', guest: 'gran', H: 34, dips: [d('tteok', 100)], bowls: [B('tteok', 0, 2.6, 0.9)], seeds: path([-2, 26], [2, 21], [-2, 16], [2, 11]) },
  { c: 0, food: 'shrimp', guest: 'gran', H: 36, dips: [d('soy', 30), d('tteok', 60)], bowls: [B('soy', -3), B('tteok', 3)], seeds: path([0, 28], [-2, 22], [-3, 16], [-3, 10]), tip: '주문이 두 개예요. 순서대로 찍어 주세요' },
  // 2 중국집
  { c: 1, food: 'tangsu', guest: 'kim', H: 32, dips: [d('tang', 50)], bowls: [B('tang', 0, 3, 1)], seeds: path([-3, 24], [-3, 19], [0, 14], [3, 9]) },
  { c: 1, food: 'mandu', guest: 'critic', H: 36, dips: [d('soy', 40)], bowls: [B('soy', 0)], hz: [jug(0, 17, 1.1, 1.9)], seeds: path([-3, 26], [-3, 20], [3, 14]), tip: '부먹단 주전자! 안 부을 때 들어가요' },
  { c: 1, food: 'tangsu', guest: 'gran', H: 40, dips: [d('soy', 30), d('tang', 70)], bowls: [B('soy', -3.5), B('tang', 3.5)], hz: [jug(0, 24, 1.6, 1.2)], seeds: path([-3, 30], [-3.5, 22], [-3.5, 14]) },
  { c: 1, food: 'shrimp', guest: 'critic', H: 42, dips: [d('tang', 100)], bowls: [B('tang', -2.5, 2, 1.2), B('soy', 4)], hz: [jug(2, 30), jug(-2, 20, 1.2, 1.6, 1)], seeds: path([-2, 32], [2, 25], [3, 18], [-2, 11]) },
  { c: 1, food: 'mandu', guest: 'kim', H: 46, dips: [d('tang', 50)], bowls: [B('tang', 0, 3.4, 1.4)], hz: [jug(-3, 34, 1.2, 1.8), jug(0, 27, 1.2, 1.8, 0.9), jug(3, 19, 1.2, 1.8, 1.8)], seeds: path([0, 36], [3, 30], [-3, 23], [0, 16]) },
  // 3 치킨집
  { c: 2, food: 'fries', guest: 'tuber', H: 36, dips: [d('ketchup', 40)], bowls: [B('must', -3.5), B('ketchup', 3.5)], seeds: path([0, 28], [3.5, 20], [3.5, 12]) },
  { c: 2, food: 'chicken', guest: 'kim', H: 40, dips: [d('yang', 60)], bowls: [B('yang', 0)], hz: [bite(1, 24, -1)], seeds: path([-3, 30], [-3, 24], [-3, 18], [0, 11]), tip: '"한입만~" 젓가락이 나오는 쪽을 피해요' },
  { c: 2, food: 'chicken', guest: 'tuber', H: 42, dips: [d('must', 50), d('yang', 50)], bowls: [B('must', -3.5), B('yang', 3.5)], hz: [bite(-1, 28, -1), bite(1, 18, -1, 2.6, 1.3)], seeds: path([3, 32], [3, 27], [-3, 18], [-3.5, 11]) },
  { c: 2, food: 'fries', guest: 'kid', H: 44, dips: [d('cheese', 80)], bowls: [B('cheese', 0, 3.2, 1.2)], noodle: 'udon', hz: [bite(1, 32, 0), bite(-1, 22, 0, 2.4, 1)], seeds: path([-3, 34], [-3, 30], [3, 22], [3, 15]), tip: '우동 면은 짧게 툭 멈춰요. 더 늦게 떼세요' },
  { c: 2, food: 'chicken', guest: 'critic', H: 50, dips: [d('yang', 30), d('cheese', 70)], bowls: [B('cheese', -4), B('must', 0), B('yang', 4)], hz: [bite(1, 38, -1.5), jug(0, 28), bite(-1, 20, 1, 2.8, 1)], seeds: path([-4, 40], [-3, 34], [3, 26], [4, 18]) },
  // 4 카페
  { c: 3, food: 'berry', guest: 'tuber', H: 40, dips: [d('choco', 60)], bowls: [B('choco', 0)], noodle: 'jjol', seeds: path([-2, 30], [2, 26], [-2, 22], [0, 16]), tip: '쫄면은 길게 늘어나요. 일찍 떼세요' },
  { c: 3, food: 'cookie', guest: 'kid', H: 42, dips: [d('milk', 50)], bowls: [B('choco', -3.5), B('milk', 3, 1, 1.4)], noodle: 'jjol', seeds: path([0, 32], [2, 27], [3, 21], [3, 15]) },
  { c: 3, food: 'churro', guest: 'critic', H: 44, dips: [d('choco', 70)], bowls: [B('choco', 2.5), B('milk', -2.5)], hz: [steam(2.5, 8, 26)], seeds: path([-2, 34], [2, 27], [2.5, 20], [2.5, 12]), tip: '김이 올라오는 곳은 천천히 떨어져요' },
  { c: 3, food: 'berry', guest: 'alien', H: 48, dips: [d('milk', 40), d('choco', 80)], bowls: [B('milk', -3, 1, 1.5), B('choco', 3, 1, 1.5, 2)], noodle: 'jjol', hz: [bite(1, 32, 0), steam(-3, 8, 20)], seeds: path([-3, 36], [-4, 30], [-3, 22]) },
  { c: 3, food: 'cookie', guest: 'critic', H: 52, dips: [d('milk', 30), d('choco', 50), d('milk', 70)], bowls: [B('milk', -3.5), B('choco', 3.5)], hz: [jug(0, 38), fly(0, 26, 4, 1.3)], seeds: path([-3, 42], [3, 34], [-3.5, 26], [-3.5, 15]) },
  // 5 캠핑장
  { c: 4, food: 'marsh', guest: 'camper', H: 42, dips: [d('choco', 50)], bowls: [B('choco', 0)], hz: [wind(12, 32, 90)], seeds: path([2, 34], [0, 28], [-2, 22], [0, 14]), tip: '바람이 밀어요. 반대쪽으로 끌어 주세요' },
  { c: 4, food: 'bung', guest: 'camper', H: 44, dips: [d('milk', 40)], bowls: [B('milk', 0, 2.5, 1.1)], hz: [fly(0, 32, 4, 1.5), fly(0, 22, 4, 1.9, 2)], seeds: path([-3, 36], [3, 27], [-3, 17]) },
  { c: 4, food: 'tteok', guest: 'alien', H: 48, dips: [d('cheese', 90)], bowls: [B('cheese', 3), B('choco', -3)], noodle: 'udon', hz: [wind(26, 42, -110), wind(8, 22, 110), fly(0, 24, 3, 1.4)], seeds: path([0, 38], [-2, 32], [2, 18], [3, 12]) },
  { c: 4, food: 'marsh', guest: 'tuber', H: 52, dips: [d('milk', 50), d('choco', 100)], bowls: [B('milk', 3, 1.5, 1.3), B('choco', -3, 1.5, 1.3)], hz: [steam(0, 30, 46, 16, 3), fly(0, 24, 4.5, 1.5), bite(1, 17, 0.5)], seeds: path([0, 42], [0, 36], [-4, 24], [-3, 17]) },
  { c: 4, food: 'bung', guest: 'camper', H: 58, dips: [d('cheese', 60)], bowls: [B('cheese', 0, 3.5, 1.5)], noodle: 'jjol', hz: [wind(36, 52, 100), bite(-1, 34, 0), fly(1, 27, 4, 1.7), wind(8, 22, -100)], seeds: path([-3, 48], [-3, 41], [4, 34], [0, 20]) },
  // 6 부먹성
  { c: 5, food: 'tangsu', guest: 'boss', H: 46, dips: [d('tang', 50)], bowls: [B('tang', 0, 3, 1.3)], hz: [jug(-3.5, 34, 1.5, 1.4), jug(3.5, 34, 1.5, 1.4, 1.4), jug(0, 19, 1, 2)], seeds: path([0, 36], [0, 30], [-3, 22], [3, 14]) },
  { c: 5, food: 'gimmari', guest: 'boss', H: 50, dips: [d('wasabi', 20), d('tteok', 80)], bowls: [B('wasabi', -4), B('soy', 0), B('tteok', 4)], noodle: 'udon', hz: [bite(1, 38, -1), fly(0, 29, 4, 1.8), jug(-2, 20)], seeds: path([-4, 42], [-4, 36], [4, 26], [-4, 14]) },
  { c: 5, food: 'chicken', guest: 'boss', H: 56, dips: [d('yang', 50), d('must', 50)], bowls: [B('yang', -3, 1.2, 1.6), B('must', 3, 1.2, 1.6, 3)], hz: [wind(38, 50, 110), jug(0, 36), bite(-1, 27, 0), fly(0, 18, 4, 1.6)], seeds: path([-2, 46], [-3, 40], [3, 27], [-3, 12]) },
  { c: 5, food: 'mandu', guest: 'boss', H: 60, dips: [d('soy', 70)], bowls: [B('soy', 0, 4, 1.7)], hz: [jug(-3.5, 48, 1.2, 1.9), jug(0, 41, 1.2, 1.9, 0.9), bite(1, 27, -1, 2.4), bite(-1, 19, 1, 2.4, 1.2)], seeds: path([0, 50], [4, 43], [-3, 34], [-4, 27], [4, 19]) },
  { c: 5, food: 'tangsu', guest: 'boss', H: 66, reel: 26, dips: [d('soy', 30), d('wasabi', 50), d('tang', 100)], bowls: [B('soy', -4), B('tang', 0), B('wasabi', 4)], hz: [fly(0, 54, 4.5, 1.6), jug(-1.5, 44, 1.2, 1.8), jug(3, 44, 1.2, 1.8, 1.5), bite(1, 32, -1), jug(0, 15, 0.9, 2.3)], seeds: path([-3, 56], [0, 48], [0, 40], [-4, 32], [-4, 14]), tip: '마지막 주문. 세 번 찍으면 찍먹의 승리!' },
  // 7 달나라 (g: 중력 배율)
  { c: 6, food: 'marsh', guest: 'alien', H: 32, g: 0.45, dips: [d('milk', 50)], bowls: [B('milk', 0, 2.5, 0.6)], seeds: path([-3, 26], [3, 21], [-3, 16], [0, 11]), tip: '달이라서 천천히 떨어지고 높이 튀어요' },
  { c: 6, food: 'cookie', guest: 'alien', H: 36, g: 0.45, dips: [d('cheese', 60)], bowls: [B('cheese', 3), B('milk', -3)], hz: [fly(0, 24, 4, 1.1)], seeds: path([-3, 29], [3, 24], [-3, 18], [3, 12]) },
  { c: 6, food: 'fries', guest: 'alien', H: 40, g: 0.45, dips: [d('ketchup', 30), d('cheese', 90)], bowls: [B('ketchup', -3.5), B('cheese', 3.5)], hz: [jug(0, 27, 1.4, 1.6), bite(1, 17, 0.5)], seeds: path([-3, 32], [-4, 25], [-3.5, 15]) },
  { c: 6, food: 'berry', guest: 'alien', H: 44, g: 0.45, dips: [d('choco', 100)], bowls: [B('choco', 0, 3.5, 0.9)], noodle: 'udon', hz: [wind(24, 38, 70), fly(0, 30, 4, 1.3), fly(0, 19, 4, 1.5, 2)], seeds: path([-3, 36], [3, 30], [-3, 24], [3, 14]) },
  { c: 6, food: 'mandu', guest: 'alien', H: 52, g: 0.45, reel: 24, dips: [d('soy', 50), d('tteok', 50), d('soy', 100)], bowls: [B('soy', -3.5), B('tteok', 3.5)], hz: [bite(-1, 41, 0), jug(1, 34, 1.4, 1.8), fly(0, 17, 4, 1.2)], seeds: path([3, 44], [3, 38], [-3, 30], [-3.5, 12]), tip: '만두, 달에서 간장을 찍다' },
];

// 깨로 사는 꾸미기
export const HATS = [
  { k: '', name: '맨몸', cost: 0 }, { k: 'helmet', name: '안전모', cost: 15 }, { k: 'egg', name: '계란프라이', cost: 30 }, { k: 'pa', name: '대파 머리', cost: 50 },
  { k: 'shades', name: '선글라스', cost: 75 }, { k: 'chef', name: '요리사 모자', cost: 100 }, { k: 'cape', name: '히어로 망토', cost: 140 }, { k: 'halo', name: '천사 고리', cost: 180 }, { k: 'crown', name: '찍먹 왕관', cost: 240 },
];

// 끝없는 주문: n번째 손님
export function makeEndless(n, rnd) {
  const pick = a => a[Math.floor(rnd() * a.length)], hard = Math.min(1, n / 22);
  const food = pick(FKEYS);
  const good = SKEYS.filter((s, i) => TASTE[food][i][0] !== '0');
  const nb = n < 2 ? 1 : n < 8 ? 2 : 3, sauces = [];
  while (sauces.length < nb) { const s = pick(sauces.length ? SKEYS : good); if (!sauces.includes(s)) sauces.push(s); }
  sauces.sort(() => rnd() - 0.5);
  const xs = { 1: [0], 2: [-3, 3], 3: [-4, 0, 4] }[nb], mv = n > 3 && rnd() < 0.35 + hard * 0.4;
  const bowls = sauces.map((s, i) => ({ s, x: xs[i], amp: mv ? (nb === 1 ? 3 : nb === 2 ? 1 : 0) : 0, sp: 0.9 + hard * 0.8, ph: i * 2 }));
  const nd = n > 5 && rnd() < 0.25 + hard * 0.35 ? 2 : 1, dips = [], opts = sauces.filter(s => good.includes(s));
  for (let i = 0; i < nd; i++) dips.push({ s: opts[(i + (rnd() * opts.length | 0)) % opts.length], p: pick([30, 40, 50, 60, 70, 80, 100]) });
  const H = Math.round(28 + hard * 30 + rnd() * 6), hz = [];
  const slots = []; for (let y = H - 11; y > 15; y -= 9) slots.push(y);
  const kinds = ['fly', 'jug', 'bite', 'wind', 'steam'].slice(0, n < 4 ? 1 : n < 7 ? 3 : 5);
  for (const y of slots) if (n > 1 && hz.length < 1 + hard * 4 && rnd() < 0.45 + hard * 0.4) {
    const k = pick(kinds), ph = rnd() * 3, side = rnd() < 0.5 ? -1 : 1;
    hz.push(k === 'fly' ? { t: 'fly', x: 0, y, amp: 4, sp: 1.3 + hard * 0.6, ph }
      : k === 'jug' ? { t: 'jug', x: pick([-3, 0, 3]), y, on: 1.3, off: 1.5, ph }
      : k === 'bite' ? { t: 'bite', side, y, reach: -0.5, per: 2.6, ph }
      : k === 'wind' ? { t: 'wind', y0: y - 5, y1: y + 4, f: side * 95 }
      : { t: 'steam', x: pick([-3, 0, 3]), y0: y - 5, y1: y + 4, f: 14, w: 2.4 });
  }
  const seeds = []; for (let y = H - 8; y > 10; y -= 6) seeds.push([(rnd() * 2 - 1) * 4, y]);
  return { c: Math.floor(n / 4) % 6, food, guest: pick(Object.keys(GUESTS).slice(0, 7)), H, dips, bowls, hz, seeds,
    noodle: n < 5 ? 'ramen' : pick(['ramen', 'ramen', 'jjol', 'udon']), time: 24 - hard * 8 };
}
