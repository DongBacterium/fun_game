// 손님 명단. 손님 하나 = 객체 하나. 새 손님은 여기에 추가하고 days.js 의 근무표에 id 를 넣으면 끝.
//
// sig   : 밀어야 하는 진짜 신호 (이 말이 다 나온 순간부터 반응 시간을 잰다)
// bait  : 비슷하지만 밀면 안 되는 말
// idle  : 신호와 상관없는 핑계
// seq   : 순서가 중요한 손님만. (r, lv) => 대사 배열을 직접 돌려준다.
// 대사  : 문자열 또는 { t 글자, face 표정, pose 자세, fade 투명도, inst 한 번에 표시, hold 머무는 시간 }
// gag   : 떨어질 때 나오는 명장면. part 는 look 에서 만든 소품 이름.

export const CUSTOMERS = [
  {
    id: 'office', name: '한소심', tag: '회사 워크숍에 끌려옴', rule: ['번지!', '하면 밀어 주세요'],
    sig: ['번지!'],
    bait: ['번데기!', '번개!', '번지르르하네, 경치가', '번지수 잘못 찾았나?', '번호표는 뽑았는데', '번번이 죄송해요', '번아웃인가 봐요', '번쩍!', '번역기 돌려 볼까', '번지…점프 맞죠?'],
    idle: ['잠깐만요', '후…', '엄마…', '줄 튼튼하죠?', '보험 되죠?', '저 연차 쓸걸'],
    voice: 190, look: { skin: '#f3c9a5', hair: 'side', hairC: '#2a211d', top: '#e9eef6', bottom: '#39435c', shoes: '#2b2420', tie: '#d5392c', glasses: 1 },
    gag: { name: '안경 이륙', part: 'glasses', at: 1.0 },
    rev: { good: ['민 줄도 몰랐어요. 벌써 아래던데요?', '상사보다 타이밍을 잘 맞추시네요.'], early: ['번데기 얘기도 못 하나요?', '말을 끝까지 들어 주세요. 회사에서도 안 그러더니.'], late: ['기다리다 정신이 돌아왔어요. 환불요.'] },
  },
  {
    id: 'kid', name: '강하나', tag: '태권도 빨간 띠', rule: ['셋!', '하면 밀어 주세요'],
    sig: ['셋!'],
    seq(r, lv) {
      const s = ['하나!', '둘!'];
      const b = r.shuffle(['둘 반!', '둘 반의반!', '세상에, 높다', '셋째 이모 보고 싶다', '새 신발인데', '세 번만 연습할게요', '다시! 하나!', '둘… 다음이 뭐더라', '센 척 아니에요']);
      return s.concat(b.slice(0, r.int(Math.min(1, lv), 1 + lv)), ['셋!']);
    },
    voice: 330, look: { scale: .8, skin: '#f6cfae', hair: 'bowl', hairC: '#1d1a1a', top: '#fbfbf6', bottom: '#fbfbf6', shoes: '#e5533d', belt: '#d5392c', bare: 0 },
    gag: { name: '신발 이륙', part: 'shoe', at: .9 },
    rev: { good: ['관장님보다 세요!', '하나도 안 울었어요. 진짜예요.'], early: ['둘 반은 셋이 아니에요. 산수 다시 하세요.', '아직 셋 안 셌는데요!'], late: ['셋 하고 백까지 셌어요.'] },
  },
  {
    id: 'granny', name: '오복순', tag: '칠순 잔치 대신 옴', rule: ['됐다!', '하면 밀어라'],
    sig: ['됐다!'],
    bait: ['됐나?', '안 됐다!', '됐고, 밥은 먹었고?', '됐다 싶을 때가 위험해', '됐거든?', '되다 말았네', '돼지고기 먹고 싶다'],
    idle: ['총각, 밥은 먹었어?', '아이고 무릎이야', '우리 손주가 의사야', '사탕 하나 줄까?', '영감, 보고 있소?'],
    voice: 150, look: { scale: .86, skin: '#eebf9b', hair: 'perm', hairC: '#c9c6cf', top: '#b7468c', bottom: '#5b3f78', shoes: '#f2f2f2', dots: '#ffd84d', teeth: 1, wrinkle: 1 },
    gag: { name: '틀니 이륙', part: 'teeth', at: 1.15, face: 'gum' },
    rev: { good: ['아이고 시원하다! 한 번 더!', '손주보다 손이 낫네.'], early: ['요즘 것들은 어른 말을 안 들어.', '안 됐다고 했잖어!'], late: ['기다리다 칠순 하나 더 지났다.'] },
  },
  {
    id: 'boss', name: '나때식', tag: '부장. 말이 길다', rule: ['이상!', '하면 밀게'],
    sig: ['이상!'],
    bait: ['이상하네?', '이상적인 상사란 말이야', '이상기후야, 이상기후', '이상형은 아니지만', '끝으로!', '마지막으로!', '진짜 마지막으로!', '이 상황에서 말이야', '이상한 데서 밀지 마'],
    idle: ['나 때는 말이야', '줄도 없이 뛰었어', '요약하자면', '박수 세 번 시작', '다들 바쁘겠지만'],
    voice: 105, look: { skin: '#e7b48e', hair: 'bald', wig: '#1b1716', top: '#5a5148', bottom: '#3a352f', shoes: '#1d1a18', tie: '#c79a2b', belly: 1, brow: 1 },
    gag: { name: '가발 이륙', part: 'wig', at: 1.0 },
    rev: { good: ['훌륭해. 이번 분기 평가 A.', '자네, 우리 회사 올 생각 없나?'], early: ['이상하다고 한 거잖아, 이상하다고!', '말 끊는 거 아니야. 나 때는 말이야…'], late: ['이상이라고 했으면 이상인 거야.'] },
  },
  {
    id: 'influ', name: '하이텐', tag: '구독자 12명', rule: ['치즈!', '하면 밀어 주세요'],
    sig: ['치즈!'],
    bait: ['김치!', '치킨!', '치즈버거 먹고 싶다', '치약 짰나?', '치… 잠깐 필터!', '체다!', '치즈냥이 안녕', '스마일!', '치사하게 밀지 마요'],
    idle: ['턱 각도 잠깐만', '여러분 안녕!', '좋아요 눌러 주세요', '다시 찍을게요', '배터리 3퍼센트'],
    voice: 260, look: { skin: '#f8d5bd', hair: 'pony', hairC: '#f08fb5', top: '#45c5b8', bottom: '#f5f1e6', shoes: '#f08fb5', phone: 1, lash: 1 },
    gag: { name: '휴대폰 이륙', part: 'phone', at: .8 },
    rev: { good: ['구독자 13명 됐어요! 감사해요!', '무보정인데 잘 나왔어요.'], early: ['눈 감았잖아요! 다시 찍어요!', '김치는 반찬이고요.'], late: ['웃다가 얼굴에 쥐 났어요.'] },
  },
  {
    id: 'frog', name: '나반대', tag: '뭐든 거꾸로 말함', rule: ['밀지 마요!', '하면 미세요'],
    sig: ['밀지 마요!'],
    bait: ['미세요!', '지금이에요! 미세요!', '빨리 밀어요!', '왜 안 밀어요!', '밀지 그래요?', '밀… 밀가루!', '지금 지금 지금!', '밀어야 사람이지'],
    idle: ['하나도 안 무서워요', '아래가 참 가깝네', '오늘 안 춥네요', '저 개구리 아니에요'],
    voice: 230, look: { skin: '#f6cba6', hair: 'none', hood: '#58b947', top: '#58b947', bottom: '#58b947', shoes: '#f4c42f', tongue: 1 },
    gag: { name: '파리 사냥', part: 'tongue', at: 1.05, type: 'tongue', face: 'tongue' },
    rev: { good: ['최악이었어요. 다신 안 와요. (극찬)', '정말 못 미시네요! (진심 감동)'], early: ['참 잘하셨네요! (화남)', '밀라고 했다고 진짜 밀어요?'], late: ['엄청 빠르시네요. (비꼼)'] },
  },
  {
    id: 'rapper', name: 'MC 떨림', tag: '본명 김순둥', rule: ['드랍!', '하면 push'],
    sig: ['드랍!'],
    bait: ['드럽게 높네', '드라이브 갈까', '드르렁', '드라마 봐야 되는데', '두둠칫!', '드… 드… 드…', '드라이기 안 껐다'],
    idle: ['요! 요! 요!', '둠칫', '둠칫 둠칫', '마이크 체크', '다리 떨림 이건 춤임'],
    voice: 125, look: { skin: '#c98f66', hair: 'cap', hairC: '#1c1a22', capC: '#e5533d', top: '#2c2a38', bottom: '#4b5b8c', shoes: '#ffffff', chain: 1, shades: 1 },
    gag: { name: '금목걸이 이륙', part: 'chain', at: 1.0 },
    rev: { good: ['비트보다 정확한 손. 리스펙.', '이 바이브 그대로 음원 냅니다.'], early: ['비트도 안 떨어졌는데 내가 떨어졌네.', '박자 감각 무엇?'], late: ['곡 끝났어요.'] },
  },
  {
    id: 'foreign', name: '브라이언', tag: 'K-번지 체험하러 옴', rule: ['Bungee!', '하면 push please'],
    sig: ['Bungee!'],
    bait: ['Banana!', 'Bunny!', 'Bun… 붕어빵!', 'Bungalow!', 'Bingo!', 'Bon voyage!', '번데기? No!', 'Bulgogi!'],
    idle: ['Oh my god', '빨리빨리!', 'I love 김밥', '한국 높아요', 'So deep…'],
    voice: 140, look: { skin: '#f7c8ac', hair: 'curly', hairC: '#d98b35', top: '#3f7fd0', bottom: '#d9c394', shoes: '#7a5230', beard: '#d98b35', hat: '#e8d9a8', stripes: '#ffffff' },
    gag: { name: '모자 이륙', part: 'hat', at: .8 },
    rev: { good: ['대박! 사장님 최고예요!', 'Five stars. 그리고 김밥 two줄.'], early: ['붕어빵은 음식입니다, 친구.', 'I said banana!'], late: ['한국은 빨리빨리라면서요?'] },
  },
  {
    id: 'mute', name: '고요한', tag: '말 안 하기 3년째', rule: ['👍', '들면 밀어 달라고 적음'],
    sig: [{ t: '👍', inst: 1, pose: 'thumb', big: 1 }],
    bait: [{ t: '✌️', inst: 1, pose: 'thumb', big: 1 }, { t: '☝️', inst: 1, pose: 'up', big: 1 }, { t: '👎', inst: 1, pose: 'thumb', big: 1 }, { t: '👊', inst: 1, pose: 'thumb', big: 1 }, { t: '🤙', inst: 1, pose: 'up', big: 1 }, { t: '🖐️', inst: 1, pose: 'up', big: 1 }, { t: '👌', inst: 1, pose: 'thumb', big: 1 }],
    idle: [{ t: '…', inst: 1 }, { t: '……', inst: 1 }, { t: '🙏', inst: 1, big: 1 }],
    voice: 120, look: { skin: '#ecc19a', hair: 'bald', top: '#8d8f96', bottom: '#8d8f96', shoes: '#6b5138', scarf: '#c26b2c', calm: 1 },
    gag: { name: '3년 만의 한마디', type: 'shout', text: '으아아아아!', at: 1.0, face: 'scream' },
    rev: { good: ['…👍', '(눈물을 흘리며 고개를 끄덕임)'], early: ['…👎', '(3년 수행이 흔들리는 눈빛)'], late: ['(엄지에 쥐가 난 듯함)'] },
  },
  {
    id: 'propose', name: '나고백', tag: '전화로 프러포즈 중', rule: ['네!', '들리면 밀어 주세요'],
    sig: [{ t: '네!', phone: 1 }],
    bait: [{ t: '네가 누군데?', phone: 1 }, { t: '네이버에 물어봐', phone: 1 }, { t: '네모난 반지 싫어', phone: 1 }, { t: '네 명이서 만나자고?', phone: 1 }, { t: '내일 얘기해', phone: 1 }, { t: '넷플릭스 보는 중', phone: 1 }, { t: '냉면 먹을래?', phone: 1 }],
    idle: ['나랑 결혼해 줄래?', '듣고 있어?', '사랑해!', '여기 경치 좋다?', '제발…'],
    voice: 170, look: { skin: '#f1c4a0', hair: 'side', hairC: '#4a2f22', top: '#f6f2ea', bottom: '#f6f2ea', shoes: '#e7d9c0', bow: '#d5392c', ring: 1, phone: 1 },
    gag: { name: '반지 이륙', part: 'ring', at: .95 },
    rev: { good: ['청첩장 보낼게요. 꼭 오세요!', '인생에서 제일 높은 순간이었어요.'], early: ['아직 대답 못 들었다고요!', '대답 대신 비명만 들려줬어요.'], late: ['통화료가 결혼식 값이에요.'] },
  },
  {
    id: 'robot', name: '번지-3000', tag: '중고로 산 로봇', rule: ['100%', '되면 미십시오'],
    sig: [{ t: '100%', inst: 1, bar: 100 }],
    seq(r, lv) {
      const s = [{ t: `${r.int(3, 20)}%`, inst: 1, bar: 12 }, { t: `${r.int(40, 70)}%`, inst: 1, bar: 55 }, { t: '99%', inst: 1, bar: 99 }];
      const b = r.shuffle([{ t: '99.9%', inst: 1, bar: 99 }, { t: '98%', inst: 1, bar: 98 }, { t: '10%', inst: 1, bar: 10 }, { t: '100개 중 1개 완료', inst: 1, bar: 1 }, { t: '업데이트 확인 중', bar: 99 }, { t: '100년 남음', inst: 1, bar: 99 }, { t: '1%', inst: 1, bar: 1 }, { t: '저는 로봇이 아닙니다', bar: 99 }]);
      return s.concat(b.slice(0, r.int(1, 1 + lv)), [this.sig[0]]);
    },
    voice: 90, robot: 1, look: { head: 'box', skin: '#cfd8dc', hair: 'antenna', top: '#8fa3ad', bottom: '#6d7f88', shoes: '#4a575e', screen: 1 },
    gag: { name: '머리 분리', type: 'spring', at: 1.1 },
    rev: { good: ['만족도 100%. 오차 없음.', '인간치고 정확합니다.'], early: ['오류 404: 인내심을 찾을 수 없음.', '99%는 100%가 아닙니다.'], late: ['시간 초과. 재부팅합니다.'] },
  },
  {
    id: 'chicken', name: '닭사장', tag: '날 수 있다고 믿는 닭', rule: ['꼬끼오!', '하면 밀어 줘'],
    sig: ['꼬끼오!'],
    bait: ['꼬꼬댁!', '꼬꼬꼬꼬', '꼬마야, 안녕', '꼬리 밟지 마', '꼬끼리… 코끼리?', '꼬치는 싫어', '꼭이오?', '꼬르륵…'],
    idle: ['푸드덕', '나는 독수리다', '치킨 얘기 금지', '오늘은 난다'],
    voice: 300, look: { skin: '#fffdf4', hair: 'comb', hairC: '#e5392c', top: '#fffdf4', bottom: '#f5a623', shoes: '#f5a623', beak: 1, belly: 1 },
    gag: { name: '긴급 산란', type: 'spawn', spawn: 'egg', n: 7, at: 1.0 },
    rev: { good: ['방금 나 날았지? 봤지?', '계란 한 판 놓고 갑니다.'], early: ['꼬꼬댁이랑 꼬끼오는 달라!', '닭이라고 무시하는 거야?'], late: ['벌써 점심이야. 꼬끼오는 아침이고.'] },
  },
  {
    id: 'couple', name: '알콩과 달콩', tag: '오늘 1일', rule: ['나도!', '하면 밀어 주세요'],
    sig: [{ t: '나도!', who: 1 }],
    bait: [{ t: '나도 배고파', who: 1 }, { t: '나도 몰라', who: 1 }, { t: '나도 무서워', who: 1 }, { t: '나… 도망갈래', who: 1 }, { t: '나두나두', who: 1 }, { t: '나중에 말할게', who: 1 }],
    idle: ['사랑해!', '자기야, 나 사랑해?', '우리 오늘 1일이다', '손 놓지 마!'],
    voice: 200, voice2: 290, look: { skin: '#f3c9a5', hair: 'side', hairC: '#5a3826', top: '#ef5d60', bottom: '#4c6285', shoes: '#fff' },
    look2: { scale: .94, skin: '#f8d5bd', hair: 'bob', hairC: '#3a2320', top: '#ef5d60', bottom: '#f1e3d3', shoes: '#fff', lash: 1 },
    gag: { name: '손 놓음', type: 'split', at: 1.0, face: 'angry' },
    rev: { good: ['평생 기억할게요. 둘이서요.', '내려오자마자 화해했어요.'], early: ['대답을 끝까지 들었어야 했는데.', '배고프다는 거였대요.'], late: ['기다리는 동안 헤어졌어요.'] },
  },
  {
    id: 'sleep', name: '졸림', tag: '야근 72시간째', rule: ['Zzz', '잠들면 밀어 주세요'],
    sig: [{ t: 'Zzz', face: 'sleep' }],
    bait: [{ t: '안 자요', face: 'sleep' }, { t: '눈만 감은 거예요', face: 'sleep' }, { t: '쿨하게 뛸까요', face: 'sleep' }, { t: '음냐… 회의록…', face: 'sleep' }, { t: 'Zebra…', face: 'sleep' }, { t: '5분만…', face: 'sleep' }, { t: '하암…', face: 'scream' }],
    idle: ['커피 있어요?', '오늘 며칠이죠', '부장님 저 안 잤어요', { t: '…', face: 'sleep' }],
    voice: 150, look: { skin: '#e9c3a4', hair: 'messy', hairC: '#3b3230', top: '#6f88b9', bottom: '#6f88b9', shoes: '#e9a5b8', bags: 1, dots: '#dfe8f7', pillow: 1 },
    gag: { name: '베개 이륙', part: 'pillow', at: .85 },
    rev: { good: ['3년 만에 제일 푹 잤어요.', '꿈인 줄 알고 안 무서웠어요.'], early: ['눈만 감은 거라니까요!', '덕분에 잠이 싹 달아났네요.'], late: ['서서 8시간 잤어요. 개운해요.'] },
  },
  {
    id: 'ghost', name: '처녀귀신', tag: '퇴근 못 한 지 300년', rule: ['안 보이면', '밀어 줘'],
    sig: [{ t: '', fade: 0, inst: 1 }],
    bait: [{ t: '반만 숨었지', fade: .4 }, { t: '이히히', fade: .25 }, { t: '아직 보이지?', fade: .15 }, { t: '숨는다 숨는다', fade: .6 }, { t: '나 여기 있다', fade: 1 }],
    idle: ['내 다리 내놔', '300년 전엔 공짜였어', '무섭지?', '나도 무서워'],
    voice: 240, look: { skin: '#e8efe9', hair: 'long', hairC: '#15131a', top: '#f4f6f4', bottom: '#f4f6f4', shoes: '#f4f6f4', lips: 1, dress: 1 },
    gag: { name: '민낯 공개', type: 'hairflip', at: 1.1, face: 'cute' },
    rev: { good: ['한이 풀렸어. 이제 갈게.', '300년 체증이 내려가네.'], early: ['보이는데 왜 밀어!', '오늘 밤 네 꿈에 나간다.'], late: ['투명해도 기다리는 건 힘들어.'] },
  },
  {
    id: 'insure', name: '나약관', tag: '보험 설계사', rule: ['동의!', '하면 밀어 주세요'],
    sig: ['동의!'],
    bait: ['동의합니까?', '동의보감', '동의 못 합니다!', '동의어가 뭐죠?', '동이 트네요', '동의하기 전에 잠깐', '동네 사람들!', '비동의!'],
    idle: ['제3조 2항을 보시면', '추락은 보장 안 되고요', '서명은 여기요', '작은 글씨 읽으셨죠?'],
    voice: 165, look: { skin: '#efc19c', hair: 'slick', hairC: '#22201f', top: '#274a78', bottom: '#274a78', shoes: '#1d1a18', tie: '#f4c42f', glasses: 1 },
    gag: { name: '약관 살포', type: 'spawn', spawn: 'paper', n: 16, at: .9 },
    rev: { good: ['이 경험은 보장됩니다.', '만기까지 만족입니다.'], early: ['동의 못 한다고 했습니다. 녹음됐고요.', '약관 47쪽 위반입니다.'], late: ['보험 기간이 만료됐습니다.'] },
  },
  {
    id: 'stock', name: '박개미', tag: '어제 전 재산 투자', rule: ['가즈아!', '하면 밀어 주세요'],
    sig: ['가즈아!'],
    bait: ['가지 마…', '가스 불 껐나?', '가만있어 봐', '가즈아… 니야', '가자미!', '가지볶음!', '가격 좀 보고요', '가즈… 물렸다'],
    idle: ['떨어지는 건 익숙해요', '아직 안 팔았어요', '존버…', '이게 바닥이죠?', '지하실도 있나요'],
    voice: 180, look: { skin: '#f0c29c', hair: 'messy', hairC: '#241d1b', top: '#d5392c', bottom: '#2f3340', shoes: '#eee', bags: 1, antennae: 1 },
    gag: { name: '전 재산 이륙', type: 'spawn', spawn: 'bill', n: 18, at: .95 },
    rev: { good: ['내려간 만큼 다시 오르네요!', '제 주식보다 반등이 빨라요.'], early: ['가스 불 얘기였다고요!', '또 고점에서 밀렸네.'], late: ['타이밍 놓치는 건 저 하나로 충분해요.'] },
  },
  {
    id: 'fortune', name: '용하다', tag: '점쟁이. 자기 앞날은 모름', rule: ['지금이니라!', '하면 밀거라'],
    sig: ['지금이니라!'],
    bait: ['지금은 아니니라', '지금 몇 시냐?', '지금이 아니니라', '지긋이 기다려라', '지갑을 두고 왔느니라', '지금… 일까?', '지난번이 딱이었는데'],
    idle: ['보인다, 보여', '동쪽에서 귀인이 온다', '복채는 선불이니라', '오늘 높은 데 조심해라', '떨어질 운세로다'],
    voice: 210, look: { skin: '#f0c6a4', hair: 'bun', hairC: '#1b1718', top: '#c9253a', bottom: '#1f5fae', shoes: '#ffffff', lash: 1, lips: 1, dress: 1, dressC: '#1f5fae', belt: '#ffd84d' },
    gag: { name: '부적 살포', type: 'spawn', spawn: 'talisman', n: 14, at: .95 },
    rev: { good: ['이리될 줄 알고 있었느니라.', '자네, 미는 팔자를 타고났구먼.'], early: ['아니니라라고 했느니라!', '내가 이건 못 맞혔네.'], late: ['때를 놓칠 상이로구나.'] },
  },
  {
    id: 'student', name: '고삼이', tag: '합격 기원하러 옴', rule: ['합격!', '하면 밀어 주세요'],
    sig: ['합격!'],
    bait: ['불합격!', '합기도!', '합쳐서 3점…', '합창부 들걸', '합격… 하겠죠?', '학교 가기 싫다', '합성 사진 아니에요', '화학 어려워'],
    idle: ['이거 시험에 나와요?', '엿 드실래요?', '내려가면서 외울게요', '재수는 없다', '엄마한텐 비밀이에요'],
    voice: 215, look: { skin: '#f4cba9', hair: 'bowl', hairC: '#26201f', top: '#31456b', bottom: '#59616e', shoes: '#ffffff', glasses: 1, bags: 1, tie: '#f4c42f', pack: '#e5533d' },
    gag: { name: '문제집 살포', type: 'spawn', spawn: 'paper', n: 16, at: .9 },
    rev: { good: ['떨어지는 건 오늘로 끝이에요!', '만유인력, 몸으로 외웠어요.'], early: ['불합격에 밀다니, 너무해요.', '문제를 끝까지 읽으세요.'], late: ['시험 시간이 종료됐습니다.'] },
  },
  {
    id: 'santa', name: '산타', tag: '굴뚝 대신 연습 중', rule: ['메리 크리스마스!', '하면 밀어 주렴'],
    sig: ['메리 크리스마스!'],
    bait: ['메리야쓰!', '메리 추석!', '메리 크림빵!', '메리 크리스… 누구니?', '메리골드 예쁘구나', '머리 크리스마스?', '메롱!'],
    idle: ['호! 호! 호!', '착한 아이 맞니?', '루돌프는 휴가란다', '1년에 하루만 일해', '굴뚝보단 넓구나'],
    voice: 118, look: { skin: '#f6c3a4', hair: 'sides', hairC: '#ffffff', top: '#d5281f', bottom: '#d5281f', shoes: '#1d1712', belt: '#1d1712', belly: 1, beard3: '#ffffff', santa: 1 },
    gag: { name: '수염 이륙', part: 'beard', at: 1.0 },
    rev: { good: ['내년 선물은 기대해도 좋단다.', '호호호! 굴뚝보다 빠르구나!'], early: ['메리야쓰는 속옷이란다.', '나쁜 아이 명단에 적었다.'], late: ['벌써 설날이란다.'] },
  },
  {
    id: 'alien', name: '삐루삐루', tag: '지구 관광 마지막 날', rule: ['지구 안녕!', '하면 밀어라 삐루'],
    sig: ['지구 안녕!'],
    bait: ['지구 정복!', '지구본 샀다', '지구인 안녕?', '안녕 지구!', '지구… 배고프다', '지우개 안녕!', '지구는 둥글다'],
    idle: ['삐루삐루', '치킨 별에 가져간다', '너희 리더에게 안내해라', '우주선 주차 딱지 뗐다', '중력 신기하다'],
    voice: 350, robot: 1, look: { scale: .88, skin: '#8fe36b', hair: 'none', top: '#b9c4d6', bottom: '#b9c4d6', shoes: '#7a5cff', antennae: 1, hairC: '#5fbf45', alien: 1, belt: '#7a5cff' },
    gag: { name: '본체 등장', type: 'spring', at: 1.05 },
    rev: { good: ['지구 정복을 취소한다 삐루.', '별점 5개. 우리 별도 5개다.'], early: ['인사가 안 끝났다 삐루!', '너희 별을 기억해 두겠다.'], late: ['우주선 떠났다 삐루…'] },
  },
  {
    id: 'ceo', name: '우리 사장님', tag: '이 번지점프장 주인', rule: ['퇴근!', '하면 밀어'],
    sig: ['퇴근!'],
    bait: ['퇴사?', '퇴근은 무슨', '퇴근하고 싶지?', '퇴직금은 없고', '태근아!', '티켓은 팔았고?', '퇴… 회의!', '출근!'],
    idle: ['우린 가족이잖아', '주말에 시간 되지?', '월급은 다음 달에', '자네 요즘 잘하더라'],
    voice: 115, look: { skin: '#e9b78f', hair: 'sides', hairC: '#8b8b8b', top: '#f0b92d', bottom: '#4a3d2e', shoes: '#fff', belly: 1, shades: 1, chain: 1, mustache: '#6b6b6b' },
    gag: { name: '비상금 발각', type: 'spawn', spawn: 'bill', n: 22, at: .9 },
    rev: { good: ['좋아. 월급 올려 줄게. (거짓말)', '역시 내가 사람을 잘 뽑았어.'], early: ['퇴근은 무슨! 야근이야!', '시말서 써 와.'], late: ['그러니까 자네가 퇴근을 못 하는 거야.'] },
  },
];

export const ME = {
  id: 'me', name: '나', tag: '일주일 일한 신입', voice: 185,
  look: { skin: '#f2c6a2', hair: 'cap', hairC: '#2a211d', capC: '#ffc800', top: '#ff7a1a', bottom: '#2f3646', shoes: '#fff', vest: 1 },
  gag: { name: '신입의 첫 점프', at: 1.0, type: 'shout', text: '나도 무서웠어어어!', face: 'scream' },
};

export const byId = Object.fromEntries(CUSTOMERS.map(c => [c.id, c]));

// 손님이 할 말의 순서를 만든다. lv 0(첫 손님) ~ 4(무한 근무 후반)
export function script(c, r, lv) {
  const norm = b => typeof b === 'string' ? { t: b } : { ...b };
  let beats;
  if (c.seq) beats = c.seq(r, lv).map(norm);
  else {
    const baits = r.shuffle(c.bait).slice(0, r.int(Math.max(1, lv - 1), 1 + lv));
    const idles = r.shuffle(c.idle).slice(0, r.int(1, 2));
    beats = r.shuffle(baits.concat(idles)).map(norm);
    beats.push(norm(r.pick(c.sig)));
  }
  beats[beats.length - 1].sig = true;
  return beats;
}

// 도중에 마음을 바꾸는 손님: 가짜였던 말이 새 신호가 되고, 원래 신호는 가짜가 된다. 바꿀 말이 없으면 null.
export function changeMind(c, r) {
  const t = b => typeof b === 'string' ? b : b.t, old = c.sig[0];
  if (c.seq || c.id === 'frog' || typeof old === 'object' && (old.inst || old.face)) return null;
  const pool = c.bait.filter(b => /^.{1,6}!$/.test(t(b))); if (!pool.length) return null;
  const nb = r.pick(pool), norm = b => typeof b === 'string' ? { t: b } : { ...b }, rest = r.shuffle(c.bait.filter(b => !t(b).includes(t(nb)))).slice(0, 2).map(norm);
  return [rest[0], { t: r.pick(['아, 바꿀게요', '잠깐, 다른 말로 할게요', '마음이 바뀌었어요']), change: t(nb), hold: 1.5 }, ...r.shuffle([norm(old), rest[1]]), { ...norm(nb), sig: true }];
}
