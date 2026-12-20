/* 엽전 패키지와 무료 적립 규칙 — 서버 기준값. src/app.js 의 COIN_PACKS·보상값과 맞춘다
   2026-11-21 소율 결정: PG 심사(포인트·사이버머니 충전 = 위험업종) 때문에 엽전은 팔지 않는다.
   엽전은 출석·가입·선물로만 쌓는 무료 적립 포인트, 유료는 원화 단건 결제(WON) + 우니 패스.
   COIN_SALE=1(Vercel 환경변수)일 때만 예전 충전 패키지를 다시 판다 — PG 계약에서 충전이 허용된 뒤에만 켤 것 */
/* 2026-12-03 소율: 사주아이처럼 소액 묶음 충전. 300닢 = 990원 상품 하나. 큰 묶음일수록 보너스.
   만들어만 두고 COIN_SALE=1 은 토스페이먼츠 충전(선불) 심사 통과 뒤에만 켠다. src/app.js COIN_PACKS 와 같이 바꾼다 */
const PACKS = {
  p990:  { n: 300,  b: 0,   p: 990 },
  p2970: { n: 900,  b: 100, p: 2970 },
  p4950: { n: 1500, b: 200, p: 4950 },
  p9900: { n: 3000, b: 600, p: 9900 }
};
/* 무료 적립: kind → 한 번에 주는 양, 하루(한국 시간) 최대 횟수 */
const EARN = {
  att:     { n: 10,  max: 1 },   /* 출석 체크 */
  streak:  { n: 30,  max: 1 },   /* 7일 연속 보너스 */
  ad:      { n: 20,  max: 3 },   /* 광고 보상 (AD_LIMIT) */
  peek:    { n: 20,  max: 1 },   /* 우니 꾹 뽑기 */
  todo:    { n: 30,  max: 1 },   /* 오늘 할 일 3/3 */
  petgift: { n: 50,  max: 1 },   /* 우니의 선물 (2026-12-02 엽전 A안: 100×2 → 50×1) */
  invite:  { n: 20,  max: 5 }    /* 초대 수락 선물 */
};
/* 엽전으로 여는 상품 가격 — src/app.js 의 COST 와 같아야 한다. 서버는 브라우저가 보낸 금액 대신 이 값으로 차감한다 */
/* 2026-12-02 소율 엽전 A안: 엽전은 990원 상품에만, 300닢. 1,900원 이상(꿈 리포트·이야기책·재물 그릇·인연 시기·다섯 렌즈·중요한 날)과 패키지는 원화로만 */
const PRICES = { cat: 300, gh: 300, tj: 300, cal: 300, chat: 300, sal: 300, gw: 300, du: 300 };
/* 충전을 켜면(COIN_SALE=1) 원화 전용이던 상품도 엽전으로 연다 — 1,900원 = 600닢, 2,900원 = 900닢, 4,900원 = 1,500닢. src/app.js COST_SALE 과 같이 */
const PRICES_SALE = { dream: 600, ez: 600, lv: 600, wl: 600, fl: 900, tk: 1500 };
/* 광고 보상 엽전: 실제 보상형 광고(Google Ad Manager)가 연결되고 서버 확인이 붙기 전까지 꺼 둔다 → Vercel 환경변수 AD_COIN_ON=1 로 켠다 */
const AD_COIN_ON = process.env.AD_COIN_ON === '1';
/* 우니 패스: 원화 바로 결제하는 기간권. 기간 동안 엽전 콘텐츠를 엽전 없이 열고 광고를 숨긴다(자동 결제 아님).
   AI 를 쓰는 꿈 풀이 리포트만 하루 PASS_DREAM_MAX 번까지. 가격은 src/app.js PASS 와 같이 바꾼다 */
/* 원화 단건 결제 가격(원). 결제 즉시 그 콘텐츠 하나가 열린다. src/app.js 의 WON 과 같이 바꾼다.
   */
/* 2026-11-27 fl 다섯 렌즈 풀이 1,900 · du 대운 10년 세운표 990 (Claude 제안값, 소율 확정 전) */
/* 2026-12-02 소율 가격표 3층: 맛보기 990 · 리포트 1,900(이야기책·재물 그릇 990→1,900) · 다섯 렌즈 2,900 · 중요한 날 4,900 */
const WON = { cat: 990, dream: 1900, gh: 990, ez: 1900, tk: 4900, tj: 990, cal: 990, lv: 1900, chat: 990, wl: 1900, sal: 990, gw: 990, fl: 2900, du: 990, ny: 2900 };
/* 결제창·구매 내역에 나오는 상품명 — '로또·당첨·번호 추천' 같은 말은 쓰지 않는다(PG 심사) */
const WON_NAMES = { sa: '내 이야기 5~7장', sb: '내 이야기 8~12장', cat: '분야별 운세', dream: '꿈 풀이 리포트', gh: '우리 둘 3단 궁합', ez: '사주 이야기책', tk: '중요한 날 잡기', tj: '2027 토정비결', cal: '2027 골든타이밍 달력', lv: '인연이 오는 해와 달', chat: '우니에게 묻기 질문권 10번', wl: '내 재물 그릇', sal: '나에게 든 살 풀이', gw: '나를 돕는 귀인 풀이', fl: '다섯 렌즈 사주 풀이', du: '대운 10년 세운표', ny: '2027 신년운세 12개월' };
const COIN_SALE = process.env.COIN_SALE === '1';
if (COIN_SALE) Object.assign(PRICES, PRICES_SALE);
/* 묶음 패키지(2026-11-24 소율 검토): 여러 풀이를 한 번에 원화 결제 → 결제 즉시 전부 열린다(충전·기간권 아님).
   items 는 WON 키. 결제가 끝나면 원장에 'spend:<item>' 구매 기록을 하나씩 남긴다. src/app.js PKG 와 같이 바꾼다.
   판매를 끄려면 Vercel 환경변수 PKG_SALE=0 */
/* 2026-12-02 소율: 패키지 2개.
   2026-12-04: ny(신년운세 12개월)도 단품 2,900원으로 판다 → '따로 사면' 합계가 실제 판매가라 할인 표시가 정직해진다 */
/* 2026-12-06 소율 결정(카드 "제안 그대로 시작" · "시안대로 진행"): 단건 대신 이야기형 3단.
   year·life 는 판매를 끝내고(off) 이미 산 사람의 열람 확인용으로만 남긴다.
   sa = 내 이야기 5~7장, sb = 8~12장 (묶음으로만 파는 항목). gh 는 3단 궁합 2쌍(화면이 쌍마다 연다).
   nc = 첫 결제 50% 쿠폰을 겹치지 않음(출시 기념가가 대신). full 은 출시 기념가 기간(LAUNCH)에 29,900, 그 뒤 44,000 */
const LAUNCH = { from: Date.parse('2026-12-14T00:00:00+09:00'), to: Date.parse('2027-01-31T23:59:59+09:00') };
const launchOn = () => process.env.LAUNCH_PRICE !== '0' && Date.now() <= LAUNCH.to;   /* 출시 전 미리보기 기간에도 기념가로 보여 준다 */
const FULL_ITEMS = ['sa', 'sb', 'wl', 'ny', 'du', 'lv', 'gw', 'sal', 'ez', 'fl', 'tj', 'cal'];
const PKGS = {
  year: { name: '2027 한 해 패키지', p: 4900, off: 1, items: ['ny', 'tj', 'cal', 'lv'] },
  life: { name: '평생 사주 패키지', p: 6900, off: 1, items: ['ez', 'wl', 'sal', 'gw', 'fl'] },
  secret: { name: '첫 비밀 풀이', p: 9900, nc: 1, items: ['sa', 'wl', 'ny'] },
  full: { name: '평생 사주 완전판', get p(){ return launchOn() ? 29900 : 44000; }, get was(){ return launchOn() ? 44000 : undefined; }, until: '12/14~1/31', nc: 1, items: FULL_ITEMS },
  duo: { name: '완전판 + 우리 둘', p: 69000, nc: 1, items: FULL_ITEMS.concat(['gh', 'tk']) }
};
const PKG_SALE = process.env.PKG_SALE !== '0';
/* 원화로 실제 판매하는 상품 (2026-11-21 GPT 최종 검토: 첫 판매는 3종만 — 사주 이야기책·궁합 상세·중요한 날 잡기).
   나머지 상품은 미리보기 + 무료 적립 엽전으로만 연다. PG 승인 범위가 넓어지면 Vercel 환경변수 WON_SALE=ez,gh,tk,tj 처럼 늘린다 */
/* 2026-11-23 소율: 우니에게 묻기 질문권(chat)도 원화로 판다(2026-12-02: 24시간권 → 질문 10번)
   2026-11-23 소율: 엽전이 모자라면 막히지 않게 — 가격이 있는 모든 상품을 원화로 바로 열 수 있게 한다(기본값 = WON 전부) */
const WON_SALE = (process.env.WON_SALE || Object.keys(WON).join(',')).split(',').map(s => s.trim()).filter(k => WON[k]);
/* 우니 패스 판매: 첫 출시엔 끔(환불·한도 조건 확정 후 PASS_SALE=1) */
const PASS_SALE = process.env.PASS_SALE === '1';
const PASSES = { pass30: { days: 30, p: 12900, name: '우니 패스 30일' } };
const PASS_DREAM_MAX = 1;
/* 출시 기념 첫 결제 할인(2026-11-23 소율): 계정당 첫 원화 결제 1번, 기간 안에만. 서버가 금액을 정한다(10원 단위 올림) */
const COUPON = { rate: 50, until: Date.parse('2026-12-31T23:59:59+09:00'), name: '출시 기념 첫 결제 50%' };
const couponOn = () => process.env.COUPON_OFF !== '1' && Date.now() <= COUPON.until;
const couponPrice = won => Math.ceil(won * (100 - COUPON.rate) / 100 / 10) * 10;
/* 새해 복주머니 이벤트: 기간 안에 하루 1번, 무료 엽전을 서버가 뽑는다 */
const EVENT = {
  from: Date.parse(process.env.EVENT_FROM || '2026-12-14T00:00:00+09:00'),
  to: Date.parse(process.env.EVENT_TO || '2027-01-31T23:59:59+09:00'),
  prizes: [[10, 40], [20, 30], [30, 15], [50, 10], [100, 5]]   /* [엽전, 가중치%] */
};
const eventOn = () => { const t = Date.now(); return t >= EVENT.from && t <= EVENT.to; };
function bokPrize(rand){ let r = rand * 100; for (const [n, w] of EVENT.prizes){ if ((r -= w) < 0) return n; } return 10; }
const SPEND_MAX = 5000;
/* 개편판(v2) 리포트 가격 — 2026-12-09 소율 결정(PM 리뷰 카드 '리뷰대로 낮추기'):
   리포트 하나 12,900원(출시가 1/31까지 9,900원), 두 개 묶음 19,900원, 평생 사주 19,900원, 고민 하나 2,900원.
   전체 묶음은 평생 사주가 열릴 때까지 팔지 않는다(all: 0). 화면 src/v2/app.js 의 V2P 와 같이 바꾼다 */
const V2_END = Date.parse('2027-01-31T23:59:59+09:00');
const V2_LIVE = ['y2027', 'money', 'love', 'duo'];   /* 지금 파는 리포트 */
/* 2026-12-20 소율 결정(카드): 사람마다 따로 결제하는 상품. 주문 raw.pid = 그 사람 생년월일 지문(saju-ai pidOf), 궁합은 '나~상대'.
   고민 하나·타로(주문마다)·대화 이용권(캐릭터)은 사람과 상관없다. 화면 src/v2/app.js PER 와 같게 */
const V2_PER = ['y2027', 'money', 'love', 'duo', 'life', 'tj', 'salp', 'dayp'];
const PID_RE = /^[0-9a-f]{8}$/, PID_DUO_RE = /^[0-9a-f]{8}~[0-9a-f]{8}$/;
const V2_NAMES = { y2027: '2027 신년운세 리포트', money: '재물운 리포트', love: '인연 리포트', duo: '우리 둘 궁합 리포트', life: '평생 사주 리포트', one: '고민 하나 상세 풀이', tj: '2027 토정비결 상세', salp: '마고할매 살풀이 상세', dayp: '중요한 날 잡기 모두 보기', tarot: '세 장 타로 깊은 풀이' };
/* 2026-12-13 소율 결정: 토정비결 상세 4,900원(단품), 캐릭터 대화 이용권 = 캐릭터별 하루(24시간) 3,900원 · 7일 9,900원.
   이용권은 기간제라 같은 캐릭터를 또 사면 끝나는 때부터 이어 붙인다(화면 src/v2/app.js passUntil). 30일권은 토스 '선결제' 확인 뒤 */
const V2_CAST = { reader: '천계신녀', dory: '적사도령', neuru: '느루', yahwa: '야화', unijoa: '우니·조아' };
const V2_PASS = { d1: { days: 1, name: '하루 이용권' }, d7: { days: 7, name: '7일 이용권' } };
function v2Price(){ const L = Date.now() <= V2_END; return { rep: L ? 9900 : 12900, two: 19900, all: 0, life: 19900, one: 2900, tj: 4900, salp: 4900, dayp: 4900, tarot: 2900, d1: 3900, d7: 9900 }; }
function v2Plan(key, plan, who){
  if (key === 'tj') return plan === 'one' ? { items: ['tj'], amount: v2Price().tj, name: V2_NAMES.tj } : null;
  /* 2026-12-13 소율 결정(카드 A): 마고할매 = 살풀이 할매. 가장 센 살 하나는 무료, 나머지 살 상세 · 조심할 해 · 처방 · 살풀이 부적 4,900원 단품 */
  if (key === 'dayp') return plan === 'one' ? { items: ['dayp'], amount: v2Price().dayp, name: V2_NAMES.dayp } : null;
  if (key === 'salp') return plan === 'one' ? { items: ['salp'], amount: v2Price().salp, name: V2_NAMES.salp } : null;
  /* 2026-12-13 소율 결정(카드 A): 세 장 타로 깊은 풀이 2,900원. 뽑을 때마다 따로 결제(고민 하나처럼). 화면 src/v2/app.js V2P.tarot */
  if (key === 'tarot') return plan === 'one' ? { items: ['tarot'], amount: v2Price().tarot, name: V2_NAMES.tarot } : null;
  if (key === 'chat'){
    if (!V2_PASS[plan] || !V2_CAST[who]) return null;
    return { items: ['chat.' + who], amount: v2Price()[plan], name: V2_CAST[who] + ' 대화 ' + V2_PASS[plan].name, pass: true };
  }
  /* 평생 사주·고민 하나는 단품만(2026-12-10 열림) */
  if (key === 'life' || key === 'one') return plan === 'one' ? { items: [key], amount: v2Price()[key], name: V2_NAMES[key] } : null;
  if (!V2_LIVE.includes(key)) return null;
  const P = v2Price(), pair = key === 'y2027' ? 'money' : 'y2027';
  if (plan === 'one') return { items: [key], amount: P.rep, name: V2_NAMES[key] };
  if (plan === 'two') return { items: [key, pair], amount: P.two, name: V2_NAMES[key] + ' 외 1개' };
  if (plan === 'all' && P.all) return { items: V2_LIVE.slice(), amount: P.all, name: '리포트 전체' };
  return null;
}
module.exports = { v2Price, v2Plan, V2_NAMES, V2_CAST, V2_PASS, V2_LIVE, V2_PER, PID_RE, PID_DUO_RE, PKGS, PKG_SALE, COUPON, couponOn, couponPrice, EVENT, eventOn, bokPrize, PACKS, WON, WON_NAMES, WON_SALE, PASS_SALE, COIN_SALE, EARN, PRICES, AD_COIN_ON, PASSES, PASS_DREAM_MAX, SPEND_MAX };
