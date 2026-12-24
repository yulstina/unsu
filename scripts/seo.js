/* 2026-12-13 소율: "제일 중요한 건 마케팅이니까 SEO · AEO · GEO 최적화"
   앱은 해시 라우팅(#/...) 한 페이지라 검색엔진 · AI 검색이 읽을 글이 거의 없다. 그래서 빌드할 때
   ① 읽을 수 있는 정적 안내 페이지 /guide/<주제>/ (질문 → 첫 문장에 답 → 근거 → 앱으로 가는 버튼)
   ② 구조화 데이터(JSON-LD: Organization · WebSite · WebApplication · Article · FAQPage · BreadcrumbList)
   ③ sitemap.xml · robots.txt(AI 검색 크롤러 허용) · llms.txt · llms-full.txt
   ④ 홈 index.html 에 넣을 머리 태그 + JS가 뜨기 전 보이는 첫 화면 글(같은 내용, 숨기지 않음)
   를 만든다. 가격 · 무료 범위는 src/v2/app.js(V2P)와 api/_lib/shop.js 를 따른다 — 가격 바꾸면 여기 PRICE 도 같이.
   거짓 기한 · 가짜 후기 · 가짜 평점(aggregateRating)은 넣지 않는다. */
const fs = require('fs');
const path = require('path');

const SITE = 'https://woonijoa.com';
const FAV = require('crypto').createHash('md5').update(fs.readFileSync(path.join(__dirname, '..', 'public', 'icons', 'favicon-32.png'))).digest('hex').slice(0, 8);
const UPDATED = '2026-12-24';   /* 홈 · 모음 · llms.txt 날짜. 안내 글을 고치면 그 글의 upd 도 바꿀 것(dateModified · sitemap lastmod) */
/* 검색엔진 소유 확인 코드(공개값). 소율이 받은 content="…" 안쪽 글자만 넣으면 홈 <head> 에 들어간다. 빌드 환경변수로 넣어도 된다 */
const VERIFY = { google: process.env.GOOGLE_VERIFY || '', naver: process.env.NAVER_VERIFY || '', bing: process.env.BING_VERIFY || '' };
const DAUM_PIN = process.env.DAUM_PIN || '';   /* 다음 웹마스터도구가 주는 '#DaumWebMasterTool:…' 한 줄 → robots.txt 맨 아래 */
/* IndexNow(네이버 · 빙) 열쇠. 비밀이 아니다: /<열쇠>.txt 로 공개해 두는 값. 알림은 .github/workflows/indexnow.yml */
const INDEXNOW = '7c1e5b0f4a9d4e63b2f8d06a91c3e7f5';
const PRICE = { rep: 9900, repAfter: 12900, life: 19900, one: 2900, tj: 4900, salp: 4900, pass1: 3900, pass7: 9900, dayp: 4900, tarot: 2900 };
const won = n => n.toLocaleString('ko-KR') + '원';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = s => String(s).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

const ORG = {
  '@type': 'Organization', '@id': SITE + '/#org', name: '우니조아', legalName: '실로(SYLO)', alternateName: 'WooniJoa', url: SITE + '/',
  logo: SITE + '/icons/icon-512.png', email: 'woonijoa-support@googlegroups.com',
  contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: 'woonijoa-support@googlegroups.com', availableLanguage: 'ko' },
  description: '생년월일로 사주 · 2027 신년운세 · 토정비결 · 궁합 · 꿈해몽을 풀어 주는 웹 서비스. 기본 풀이는 무료예요.'
};

/* 안내 페이지. a = 질문마다 첫 문장이 곧 답(AI 검색이 그대로 인용하기 좋게 40~80자), 이어서 근거 */
const GUIDES = [
  {
    slug: 'saju', title: '사주풀이란? 생년월일시로 보는 여덟 글자', kw: '사주풀이, 무료 사주, 평생 사주, 만세력, 여덟 글자',
    desc: '사주는 태어난 해 · 달 · 날 · 시를 천간과 지지 여덟 글자로 바꿔 타고난 기질과 운의 흐름을 읽는 동양 명리학이에요. 우니조아에서 무료로 내 여덟 글자를 확인하는 방법을 정리했어요.',
    app: ['#/r/life?s=1', '천계신녀에게 내 사주 무료로 보기'],
    qa: [
      ['사주는 무엇인가요?', '사주(四柱)는 태어난 해 · 달 · 날 · 시, 네 기둥을 말해요. 기둥마다 천간 하나와 지지 하나가 있어 모두 여덟 글자가 되기 때문에 사주팔자라고도 불러요. 여덟 글자에 담긴 목 · 화 · 토 · 금 · 수 다섯 기운의 많고 적음으로 타고난 성향과 운이 들어오는 때를 읽어요.'],
      ['태어난 시간을 모르면 사주를 볼 수 없나요?', '볼 수 있어요. 시간을 모르면 해 · 달 · 날 여섯 글자로 풀고, 자녀 · 말년처럼 시주가 꼭 필요한 부분만 정확도가 떨어져요. 우니조아는 생년월일만 넣어도 시작할 수 있고, 시간은 나중에 넣어도 돼요.'],
      ['양력과 음력 중 무엇으로 넣어야 하나요?', '알고 있는 날짜를 그대로 넣으면 돼요. 우니조아는 음력 · 윤달을 양력으로 바꾼 뒤, 해와 달의 경계를 입춘 · 절기 기준으로 계산하는 만세력을 써요.'],
      ['우니조아에서 무료로 볼 수 있는 건 어디까지인가요?', '타고난 기질 풀이, 여덟 글자 하나씩 읽기, 매일 바뀌는 행운 숫자, 토정비결 괘와 12달 흐름, 살풀이 1순위, 별자리, 부채 뽑기가 무료예요. 대운 10개와 9장 분량의 평생 사주 전체는 ' + won(PRICE.life) + '이에요.'],
      ['사주 풀이는 믿어도 되나요?', '사주는 오래 이어진 해석 체계이지만 과학적으로 검증된 예측은 아니에요. 우니조아는 단정하지 않고 "이런 흐름이 있으니 이렇게 해 보세요"처럼 참고할 수 있는 말로 풀어요. 건강 · 법률 · 투자 같은 중요한 결정은 전문가와 상의해 주세요.']
    ]
  },
  {
    slug: '2027-sinnyeon', title: '2027 신년운세 무료 · 정미년 내 사주로 보는 한 해', kw: '2027 신년운세, 2027 운세, 정미년, 양띠 해, 2027 토정비결',
    desc: '2027년은 천간 정(丁) · 지지 미(未)가 만나는 정미년, 붉은 양의 해예요. 사주 기준 새해는 2027년 2월 4일 입춘부터 시작해요. 내 사주로 2027년 12달 흐름을 보는 방법을 정리했어요.',
    app: ['#/r/y2027?s=1', '내 2027년 무료로 보기'],
    qa: [
      ['2027년은 무슨 해인가요?', '2027년은 정미년(丁未年)이에요. 정(丁)은 촛불 같은 불, 미(未)는 여름 끝의 메마른 흙이자 양을 뜻해 "붉은 양의 해"라고 불러요.'],
      ['2027년 운세는 언제부터 적용되나요?', '사주에서 해가 바뀌는 날은 1월 1일이나 설날이 아니라 입춘이에요. 2027년 입춘은 2월 4일이라, 그 전에 태어났거나 그 전의 일은 2026년(병오년) 기운으로 봐요.'],
      ['신년운세와 토정비결은 무엇이 다른가요?', '신년운세는 내 여덟 글자와 2027년 정미년 기운이 어떻게 만나는지를 보는 풀이고, 토정비결은 생년월일로 뽑은 괘(144괘 중 하나)에 적힌 한 해 풀이를 읽는 방식이에요. 우니조아는 둘 다 볼 수 있어요.'],
      ['2027 신년운세는 얼마인가요?', '올해 한 줄 풀이와 가장 좋은 달 하나는 무료예요. 12달 흐름과 7장 분량 전체 풀이는 출시 기념가 ' + won(PRICE.rep) + '(2027년 1월 31일까지, 이후 ' + won(PRICE.repAfter) + ')예요.']
    ]
  },
  {
    slug: 'tojeong', title: '2027 토정비결 무료 · 괘 보는 법과 12달 풀이', kw: '토정비결, 2027 토정비결, 무료 토정비결, 토정비결 보는 법, 이지함',
    desc: '토정비결은 조선 중기 학자 토정 이지함이 지었다고 전해지는 한 해 운세 풀이예요. 생년월일로 상괘 · 중괘 · 하괘를 뽑아 144괘 중 하나를 읽어요. 우니조아에서 괘와 총평, 12달 그래프는 무료예요.',
    app: ['#/tj', '2027 토정비결 무료로 보기'],
    qa: [
      ['토정비결은 무엇인가요?', '토정비결(土亭秘訣)은 조선 중기 학자 토정 이지함(1517~1578)이 지었다고 전해지는 한 해 신수 풀이예요. 정월이면 가족끼리 한 해 운을 보던 대표적인 세시 풍속이에요.'],
      ['토정비결 괘는 어떻게 뽑나요?', '태어난 해 · 달 · 날을 음력 기준 숫자로 바꿔 상괘(8) · 중괘(6) · 하괘(3)를 정하고, 셋을 이어 144괘 가운데 하나를 고르는 방식이에요. 같은 생일이면 같은 괘가 나와요.'],
      ['우니조아 토정비결은 무료인가요?', '내 괘 · 한 해 총평 · 상반기와 하반기 · 12달 운의 높낮이 그래프는 무료예요. 달별 상세 풀이, 좋은 달 순위, 마고할매의 처방은 ' + won(PRICE.tj) + ' 단품이에요.']
    ]
  },
  {
    slug: 'money', title: '사주 재물운 · 돈이 들어오는 달 보는 법', kw: '재물운, 사주 재물운, 2027 재물운, 금전운, 돈 들어오는 시기',
    desc: '사주에서 재물은 내가 다스리는 기운인 재성(財星)과 재주를 뜻하는 식상(食傷)으로 읽어요. 우니조아는 내 사주와 2027년 12달 기운을 맞대어 돈 흐름이 밝아지는 달을 짚어 드려요.',
    app: ['#/r/money?s=1', '느루에게 내 재물 흐름 무료로 보기'],
    qa: [
      ['사주로 재물운을 어떻게 보나요?', '일간(나)이 이기는 오행을 재성이라 하고, 재성이 얼마나 있고 힘이 있는지, 그리고 재주를 뜻하는 식상이 재성을 받쳐 주는지로 돈을 버는 방식과 모이는 때를 읽어요.'],
      ['돈이 들어오는 달은 어떻게 알 수 있나요?', '그 해와 그 달에 들어오는 글자가 내 사주에서 부족한 기운(용신)을 채우거나 재성을 살리면 흐름이 밝은 달로 봐요. 우니조아는 2027년 12달을 점수 그래프로 보여 드려요.'],
      ['재물운 풀이는 무료인가요?', '내 질문에 대한 풀이와 골든타임 달 하나는 무료예요. 7장 분량 전체 풀이는 출시 기념가 ' + won(PRICE.rep) + '예요. 투자 판단은 전문가와 상의해 주세요.']
    ]
  },
  {
    slug: 'love-gunghap', title: '연애운 · 궁합 사주 보는 법 (생년월일 궁합)', kw: '궁합, 사주 궁합, 생년월일 궁합, 연애운, 재회운, 결혼운',
    desc: '사주 궁합은 두 사람의 여덟 글자를 맞대어 서로 채워 주는 기운과 부딪히는 지점을 보는 풀이예요. 우니조아는 두 사람 생년월일로 궁합 점수와 부딪히는 지점을 무료로 보여 드려요.',
    app: ['#/r/duo?s=1', '적사도령에게 우리 궁합 무료로 보기'],
    qa: [
      ['사주 궁합은 무엇을 보나요?', '두 사람의 일간(나를 뜻하는 글자)끼리의 관계, 배우자 자리인 일지끼리 합이 되는지 충이 되는지, 그리고 서로 부족한 오행을 채워 주는지를 함께 봐요. 띠 궁합(육합 · 삼합)은 그중 일부예요.'],
      ['상대 생일 없이 궁합을 볼 수 있나요?', '정확한 궁합은 볼 수 없어요. 우니조아는 상대 생일이 없으면 상대를 판단하지 않고, 내 쪽에서 인연이 들어오는 해와 잘 맞는 띠만 알려 드려요.'],
      ['연애운 · 재회운은 어디서 보나요?', '연애운(내 인연은 언제, 어떤 사람일까)과 재회 궁합(다시 이어질 수 있을까)은 적사도령 메뉴에서 볼 수 있어요. 재회 궁합 한 화면 풀이는 무료이고, 연애운 · 두 사람 궁합 전체 풀이는 각 ' + won(PRICE.rep) + '(출시 기념가)예요.']
    ]
  },
  {
    slug: 'dream', title: '꿈해몽 무료 · 꿈 풀이 물어보기', kw: '꿈해몽, 무료 꿈해몽, 꿈 풀이, 길몽, 흉몽, 태몽',
    desc: '꿈해몽은 꿈에 나온 장면과 흐름을 상징으로 읽는 풀이예요. 우니조아에서는 구미호 야화에게 하루 1번 무료로 꿈을 물어볼 수 있고, 길몽 · 흉몽 갈림과 꿈 숫자를 함께 알려 드려요.',
    app: ['#/chat/3', '야화에게 꿈 물어보기 (하루 1번 무료)'],
    qa: [
      ['꿈해몽은 어떻게 하나요?', '꿈에 나온 대상(동물 · 사람 · 물 · 불 등)만 보지 않고, 그 대상이 어떻게 움직였고 내가 어떤 기분이었는지까지 이어서 읽어요. 같은 뱀 꿈이라도 물렸는지, 쫓겼는지, 품에 안았는지에 따라 풀이가 달라요.'],
      ['무료로 꿈해몽을 볼 수 있나요?', '네. 야화에게 하루 1번 무료로 꿈 이야기를 적으면 꿈의 흐름 · 길몽과 흉몽 갈림 · 꿈 숫자 2~3개를 알려 드려요. 시기와 처방까지 담은 자세한 풀이는 ' + won(PRICE.one) + '이에요.'],
      ['흉몽을 꾸면 나쁜 일이 생기나요?', '아니에요. 꿈은 요즘의 걱정과 마음 상태가 드러나는 경우가 많아요. 우니조아는 겁주는 말 대신 "이런 마음이 쌓여 있으니 이렇게 풀어 보세요"처럼 풀이해요.']
    ]
  },
  {
    slug: 'salpuri', title: '살풀이 · 공망, 이별살(고신·과숙), 형살 뜻과 확인법', kw: '살풀이, 공망, 고신살, 과숙살, 이별살, 형살, 삼형살, 도화살, 역마살',
    desc: '살(殺)은 사주에서 특정 글자의 조합이 만드는 치우친 기운이에요. 공망은 일주가 속한 순(旬)에서 빠진 두 지지, 고신 · 과숙은 태어난 해의 띠로 정하는 외로움의 기운, 형살은 서로 부딪히는 지지 조합이에요.',
    app: ['#/sal', '마고할매에게 내 살 무료로 보기'],
    qa: [
      ['공망은 무엇인가요?', '공망(空亡)은 천간 10개와 지지 12개를 짝지을 때 한 순(旬)에서 짝을 얻지 못하고 남는 지지 두 개예요. 내 일주가 속한 순으로 정하며, 공망이 든 자리의 일은 애써도 비어 있는 느낌이 들기 쉽다고 봐요.'],
      ['이별살(고신살 · 과숙살)은 어떻게 정하나요?', '태어난 해의 띠(연지) 방향으로 정해요. 해 · 자 · 축 띠는 인이 고신 · 술이 과숙, 인 · 묘 · 진 띠는 사 · 축, 사 · 오 · 미 띠는 신 · 진, 신 · 유 · 술 띠는 해 · 미가 해당돼요. 이 글자가 내 사주에 있으면 고신 · 과숙이 있다고 봐요.'],
      ['형살은 무엇인가요?', '형(刑)은 지지끼리 부딪혀 상처를 남기는 조합이에요. 인 · 사 · 신, 축 · 술 · 미가 모이는 삼형, 자와 묘의 상형, 진 · 오 · 유 · 해가 겹치는 자형이 있어요.'],
      ['살이 있으면 나쁜 건가요?', '살은 "조심할 방향"을 알려 주는 표시이지, 그 일이 반드시 일어난다는 뜻이 아니에요. 우니조아는 가장 센 살 하나를 무료로 풀어 드리고, 상세 풀이 · 조심할 해 · 처방 · 살막이 부적은 ' + won(PRICE.salp) + '이에요.']
    ]
  },
  {
    slug: 'star', title: '오늘의 별자리 운세 무료 · 12별자리 날짜와 성격', kw: '별자리 운세, 오늘의 별자리, 별자리 날짜, 12별자리',
    desc: '별자리 운세는 태어난 날 태양이 지나던 황도 12궁으로 성향과 오늘의 흐름을 보는 서양 점성술이에요. 우니조아에서는 은하수 까치 미리내가 내 별자리의 오늘을 무료로 알려 드려요.',
    app: ['#/star', '오늘의 별자리 무료로 보기'],
    body: [['12별자리 날짜 · 원소 · 성격', '<div class="tw"><table><caption>12별자리 한눈에 보기</caption><thead><tr><th scope="col">별자리</th><th scope="col">생일(양력)</th><th scope="col">원소</th><th scope="col">성격</th></tr></thead><tbody>' + [
      ['양자리', '3.21 ~ 4.19', '불', '먼저 시작하는 용기와 솔직함'], ['황소자리', '4.20 ~ 5.20', '흙', '느긋하지만 끝까지 해내는 꾸준함'], ['쌍둥이자리', '5.21 ~ 6.21', '바람', '호기심과 빠른 말솜씨'], ['게자리', '6.22 ~ 7.22', '물', '내 사람을 챙기는 다정함'],
      ['사자자리', '7.23 ~ 8.22', '불', '당당함과 무대 체질'], ['처녀자리', '8.23 ~ 9.22', '흙', '꼼꼼함과 정확한 눈'], ['천칭자리', '9.23 ~ 10.23', '바람', '균형 감각과 세련된 취향'], ['전갈자리', '10.24 ~ 11.22', '물', '깊은 집중력과 강한 의지'],
      ['사수자리', '11.23 ~ 12.21', '불', '자유로움과 모험심'], ['염소자리', '12.22 ~ 1.19', '흙', '책임감과 야무진 계획'], ['물병자리', '1.20 ~ 2.18', '바람', '독창성과 열린 생각'], ['물고기자리', '2.19 ~ 3.20', '물', '풍부한 감수성과 공감']
    ].map(x => `<tr><th scope="row">${x[0]}</th><td>${x[1]}</td><td>${x[2]}</td><td>${x[3]}</td></tr>`).join('') + '</tbody></table></div><p>별자리끼리는 불과 바람, 흙과 물이 서로 잘 맞는 짝으로 봐요. 같은 원소끼리도 편한 사이예요.</p>']],
    qa: [
      ['내 별자리는 어떻게 알 수 있나요?', '양력 생일로 정해요. 염소 12.22~1.19 · 물병 1.20~2.18 · 물고기 2.19~3.20 · 양 3.21~4.19 · 황소 4.20~5.20 · 쌍둥이 5.21~6.21 · 게 6.22~7.22 · 사자 7.23~8.22 · 처녀 8.23~9.22 · 천칭 9.23~10.23 · 전갈 10.24~11.22 · 사수 11.23~12.21이에요. 경계 날짜는 해마다 하루쯤 달라질 수 있어요.'],
      ['사주와 별자리는 무엇이 다른가요?', '사주는 태어난 해 · 달 · 날 · 시를 동양의 음양오행으로, 별자리는 태어난 날의 태양 위치를 서양 점성술로 읽어요. 우니조아는 별자리의 4원소(불 · 흙 · 바람 · 물)를 오행 색과 함께 보여 드려요.'],
      ['별자리 운세는 무료인가요?', '네. 오늘의 별자리 점수 · 한마디 · 잘 맞는 별자리 · 오늘 할 일은 모두 무료이고, 다른 별자리도 바로 눌러 볼 수 있어요.']
    ]
  },
  {
    slug: 'charm-fan', title: '오늘의 부적 · 부채 뽑기 (무료, 로그인 없이)', kw: '오늘의 부적, 행운 부적, 부채 뽑기, 오늘의 운세 무료, 행운 숫자',
    desc: '우니조아의 오늘의 부적과 부채 뽑기는 하루 한 번 무료로 즐기는 가벼운 운세예요. 부채 뽑기는 로그인도 생일 입력도 없이 바로 할 수 있고, 생일을 넣으면 내 사주에 맞춘 한마디로 바뀌어요.',
    app: ['#/draw', '부채 뽑기 바로 하기'],
    qa: [
      ['부채 뽑기는 어떻게 하나요?', '홍매 · 비취 · 자개 부채 세 개 중 마음 가는 하나를 고르면 부채가 펼쳐지며 오늘의 한마디가 나와요. 하루 한 번이고, 로그인이나 생일 입력 없이도 할 수 있어요.'],
      ['오늘의 부적에는 무엇이 나오나요?', '내 사주에 부족한 기운을 채우는 오늘의 색 · 방향 · 행운 아이템과 행운 숫자 세 개가 나와요. 부적 그림은 휴대폰에 저장할 수 있어요.'],
      ['행운 숫자는 어떻게 정해지나요?', '내 사주에 필요한 오행(용신 둘 · 희신 하나)과 그날의 기운을 맞춰 1~50 사이 숫자 세 개를 골라요. 같은 날 같은 사람이면 같은 숫자가 나와요.']
    ]
  },
  {
    slug: 'career', title: '사주로 보는 직업 적성 · 이직 시기', kw: '사주 직업, 사주 적성, 이직 시기, 사주 커리어, 맞는 직업',
    desc: '사주로 커리어를 볼 때는 타고난 오행의 균형과 십성(재주 · 재물 · 명예 자리)으로 맞는 일의 방향을, 대운과 해마다 드는 글자로 움직이기 좋은 해를 읽어요. 우니조아 커리어 풀이는 무료예요.',
    app: ['#/r/career', '느루에게 내 커리어 무료로 보기'],
    qa: [
      ['사주로 맞는 직업을 알 수 있나요?', '정확한 직업 이름보다 "맞는 일의 방향"을 알 수 있어요. 재주 자리(식상)가 강하면 콘텐츠 · 기획 · 마케팅처럼 표현하는 일, 명예 자리(관성)가 강하면 조직 · 공공 · 관리 쪽, 재물 자리(재성)가 강하면 영업 · 사업 · 금융 쪽이 잘 맞는 편이에요.'],
      ['지금 하는 일과 사주가 맞는지 볼 수 있나요?', '네. 우니조아 커리어 풀이에서 지금 분야(마케팅 · IT · 서비스업 · 패션 · 배우 · 금융 · 공무원 등 14가지)를 고르면, 내 사주의 일 순위와 비교해 잘 맞는지 알려 드려요.'],
      ['이직하기 좋은 해는 어떻게 보나요?', '앞으로 5년 동안 들어오는 해의 글자가 내 직장 자리 · 재주 자리를 살리는지 보고 움직이기 좋은 해를 골라요. 커리어 한 화면 풀이는 무료예요.']
    ]
  },
  {
    slug: 'ask-characters', title: '사주 캐릭터에게 물어보기 · 하루 1번 무료 상담', kw: '사주 상담, 무료 사주 상담, AI 사주, 운세 채팅',
    desc: '우니조아의 물어보기는 천계신녀 · 적사도령 · 느루 · 야화 · 우니조아, 다섯 캐릭터에게 내 사주를 바탕으로 고민을 묻는 채팅이에요. 캐릭터마다 하루 1번 무료예요.',
    app: ['#/chat/0', '천계신녀에게 물어보기'],
    qa: [
      ['누구에게 무엇을 물어보면 되나요?', '평생 사주 · 고민은 천계신녀, 연애 · 궁합 · 재회는 적사도령, 돈 · 일 · 2027년은 느루, 꿈은 야화, 오늘의 운과 행운은 우니조아에게 물어보면 돼요.'],
      ['물어보기는 무료인가요?', '캐릭터마다 하루 1번 무료예요. 더 묻고 싶으면 그 캐릭터의 대화 이용권(하루 ' + won(PRICE.pass1) + ' · 7일 ' + won(PRICE.pass7) + ', 하루 30번까지)이나 고민 하나 풀이(' + won(PRICE.one) + ')를 쓸 수 있어요.'],
      ['답은 누가 쓰나요?', '내 생년월일로 계산한 사주 값을 바탕으로 AI가 캐릭터 말투로 답해요. 답은 참고용이며 의료 · 법률 · 투자 판단을 대신하지 않아요.']
    ]
  }
];

/* 2026-12-24 추가분(만세력 · 명리학 · 띠 · 삼재 · 절기 · 손 없는 날 · 꿈 사전 · 타로 …) + 먼저 있던 글의 묶음 · 공유 그림 · 함께 볼 글 */
const META = {
  saju: ['사주 · 명리', 'r-life', ['manse', 'myeongri', 'ilgan', 'saju-words', '2027-sinnyeon']],
  '2027-sinnyeon': ['2027년 · 띠', 'r-y2027', ['2027-tti', 'tojeong', 'samjae', 'julgi-2027', 'money']],
  tojeong: ['2027년 · 띠', 'tj', ['2027-sinnyeon', '2027-tti', 'samjae', 'son-eopneun-nal', 'saju']],
  money: ['돈 · 일', 'r-money', ['career', '2027-sinnyeon', 'dream-pig', 'myeongri', 'saju']],
  'love-gunghap': ['연애 · 궁합', 'r-duo', ['tti-gunghap', 'sinsal', 'ilgan', 'tarot', 'ask-characters']],
  dream: ['꿈해몽', null, ['dream-dictionary', 'dream-snake', 'dream-pig', 'dream-teeth', 'dream-taemong', 'dream-ancestor']],
  salpuri: ['사주 · 명리', 'sal', ['sinsal', 'samjae', 'saju', 'myeongri', 'charm-fan']],
  star: ['매일 무료', 'star', ['tti', 'today', 'tarot', 'love-gunghap', 'saju']],
  'charm-fan': ['매일 무료', 'charm', ['lucky-number', 'today', 'tti', 'tarot', 'salpuri']],
  career: ['돈 · 일', 'r-career', ['money', 'ilgan', '2027-sinnyeon', 'saju', 'tarot']],
  'ask-characters': ['매일 무료', null, ['saju', 'dream', 'love-gunghap', 'tarot', 'today']]
};
GUIDES.forEach(g => { const m = META[g.slug]; g.grp = m[0]; g.og = m[1]; g.rel = m[2]; g.upd = ['2027-sinnyeon', 'star'].includes(g.slug) ? '2026-12-24' : '2026-12-13'; });
GUIDES.push(...require('./seo-guides.js')({ won, PRICE }));
const GROUPS = ['사주 · 명리', '2027년 · 띠', '연애 · 궁합', '돈 · 일', '꿈해몽', '매일 무료', '날짜 · 절기'];
const BYSLUG = Object.fromEntries(GUIDES.map(g => [g.slug, g]));
GUIDES.forEach(g => { if (!GROUPS.includes(g.grp)) throw new Error('seo: 묶음 이름 확인 ' + g.slug); (g.rel || []).forEach(x => { if (!BYSLUG[x]) throw new Error('seo: rel 에 없는 글 ' + g.slug + ' → ' + x); }); });
const ogOf = g => SITE + (g.og ? `/img/og-${g.og}.jpg` : '/og.jpg');
let GA4 = '';

/* 홈 FAQ — index.html FAQPage 와 첫 화면 글에 같이 쓴다 */
const HOME_FAQ = [
  ['우니조아는 어떤 서비스인가요?', '우니조아는 생년월일로 사주(만세력) · 2027 신년운세 · 토정비결 · 궁합 · 꿈해몽 · 띠별 운세 · 별자리 · 타로 · 오늘의 부적을 볼 수 있는 웹 서비스예요. 앱 설치나 회원가입 없이 woonijoa.com에서 바로 쓸 수 있어요.'],
  ['무료로 볼 수 있는 건 무엇인가요?', '타고난 기질 풀이, 매일 바뀌는 행운 숫자, 토정비결 괘와 12달 그래프, 살풀이 1순위, 커리어 · 재회 궁합 · 자녀운 풀이, 별자리, 부채 뽑기, 캐릭터별 하루 1번 물어보기가 무료예요.'],
  ['유료 풀이는 얼마인가요?', '2027 신년운세 · 재물운 · 연애운 · 두 사람 궁합 전체 풀이는 각 ' + won(PRICE.rep) + '(2027년 1월 31일까지 출시 기념가, 이후 ' + won(PRICE.repAfter) + '), 평생 사주 ' + won(PRICE.life) + ', 고민 하나 ' + won(PRICE.one) + ', 토정비결 상세 · 살풀이 상세 각 ' + won(PRICE.tj) + '이에요.'],
  ['회원가입 없이 결제할 수 있나요?', '네. 비회원으로 결제하면 보관 코드(WJ-로 시작)를 드려요. 다른 기기에서도 마이페이지에 보관 코드를 넣으면 산 풀이를 다시 열 수 있어요.'],
  ['사주 풀이는 얼마나 정확한가요?', '음력 · 윤달 · 절기를 반영한 만세력으로 여덟 글자를 계산하고, 판정마다 어느 글자 때문인지 근거를 함께 보여 드려요. 다만 사주는 참고용 해석이며 중요한 결정은 전문가와 상의해 주세요.']
];

const jsonld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const faqLD = qa => ({ '@type': 'FAQPage', mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) });

const CSS = `:root{color-scheme:dark}html,a,img{-webkit-touch-callout:none}img{pointer-events:none;-webkit-user-drag:none}*{box-sizing:border-box}body{margin:0;background:#110B18;color:#E9E1F2;font:16px/1.8 'Pretendard Variable',Pretendard,system-ui,sans-serif;word-break:keep-all}
main{max-width:720px;margin:0 auto;padding:24px 20px 72px}a{color:#F3CB72}.crumb{font-size:14px;color:#A99BBE}.crumb a{color:#CDBFE0;text-decoration:none}
h1{font-family:'Gowun Batang',serif;color:#FFF3D6;font-size:27px;line-height:1.4;margin:18px 0 10px}h2{color:#FFF3D6;font-size:19px;line-height:1.5;margin:34px 0 8px}
.lead{font-size:17px;color:#F4EBDC}.meta{font-size:13px;color:#A99BBE}.cta{display:block;margin:22px 0;padding:15px 18px;border-radius:12px;background:linear-gradient(135deg,#F3CB72,#E5A94F);color:#1A1024;font-weight:700;text-align:center;text-decoration:none;font-size:17px}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;padding:0;list-style:none}.cards a{display:block;padding:14px 16px;border:1px solid rgba(243,203,114,.35);border-radius:12px;text-decoration:none;color:#F4EBDC;background:#1C1426;height:100%}.cards small{display:block;color:#A99BBE;font-size:13px;line-height:1.5;margin-top:4px}
.note{margin-top:36px;padding:14px 16px;border-radius:10px;background:#1C1426;color:#BFB2D3;font-size:14px}footer{margin-top:40px;padding-top:16px;border-top:1px solid rgba(255,255,255,.1);font-size:13px;color:#A99BBE}footer a{color:#CDBFE0}
.tw{overflow-x:auto;margin:12px 0 18px;-webkit-overflow-scrolling:touch}table{width:100%;border-collapse:collapse;font-size:15px;line-height:1.6}caption{text-align:left;color:#A99BBE;font-size:13px;padding-bottom:6px}th,td{padding:9px 10px;border-bottom:1px solid rgba(255,255,255,.12);text-align:left;vertical-align:top}thead th{color:#CDBFE0;font-size:14px;white-space:nowrap}tbody th{color:#FFF3D6;font-weight:600;min-width:86px}th small{display:block;color:#A99BBE;font-weight:400;font-size:12.5px}@media(max-width:560px){.stk thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}.stk tr,.stk tbody th,.stk td{display:block}.stk tr{padding:12px 0;border-bottom:1px solid rgba(255,255,255,.12)}.stk tbody th,.stk td{border:0;padding:2px 0}.stk tbody th{font-size:16.5px}.stk td::before{content:attr(data-l);display:block;color:#A99BBE;font-size:13px;margin-top:4px}}
dt{color:#FFF3D6;font-weight:600;margin-top:12px}dd{margin:2px 0 0}`;

function head(title, desc, url, kw, extraLD, og){
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | 우니조아</title>
<meta name="description" content="${esc(desc)}">${kw ? `\n<meta name="keywords" content="${esc(kw)}">` : ''}
<link rel="canonical" href="${url}"><meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
<meta property="og:type" content="article"><meta property="og:site_name" content="우니조아"><meta property="og:locale" content="ko_KR">
<meta property="og:url" content="${url}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${og || SITE + '/og.jpg'}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><link rel="alternate" type="application/rss+xml" href="/rss.xml" title="우니조아 운세 안내"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#110B18"><link rel="icon" href="/icons/favicon-32.png?v=${FAV}" type="image/png" sizes="32x32">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<style>${CSS}</style>
${GA4 ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA4}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA4}')</script>` : ''}
${jsonld({ '@context': 'https://schema.org', '@graph': [ORG].concat(extraLD) })}
</head><body><main>`;
}
let BIZ = '';
const FOOT_ = () => `<footer><a href="/">우니조아 홈</a> · <a href="/guide/">운세 안내 모음</a> · <a href="/terms/">이용약관</a> · <a href="/privacy/">개인정보처리방침</a> · <a href="/refund/">환불 정책</a><br>문의 woonijoa-support@googlegroups.com<div style="margin-top:10px">${BIZ}</div></footer></main></body></html>\n`;
const NOTE = '<p class="note">우니조아의 풀이는 전통 명리 해석을 바탕으로 한 참고용 콘텐츠예요. 건강 · 법률 · 투자처럼 중요한 결정은 전문가와 상의해 주세요.</p>';

function guidePage(g){
  const url = `${SITE}/guide/${g.slug}/`;
  const crumbs = { '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: '우니조아', item: SITE + '/' },
    { '@type': 'ListItem', position: 2, name: '운세 안내', item: SITE + '/guide/' },
    { '@type': 'ListItem', position: 3, name: g.title, item: url }] };
  const art = { '@type': 'Article', '@id': url + '#article', headline: g.title, description: g.desc, inLanguage: 'ko-KR', url, mainEntityOfPage: url,
    datePublished: META[g.slug] ? '2026-12-13' : g.upd, dateModified: g.upd, author: { '@id': SITE + '/#org' }, publisher: { '@id': SITE + '/#org' }, image: ogOf(g), keywords: g.kw };
  const terms = g.terms ? [{ '@type': 'DefinedTermSet', '@id': url + '#terms', name: g.title, inLanguage: 'ko-KR', hasDefinedTerm: g.terms.map(([n, d]) => ({ '@type': 'DefinedTerm', name: n, description: d, inDefinedTermSet: url + '#terms' })) }] : [];
  const app = `${SITE}/${g.app[0]}`;
  const others = g.rel.map(x => BYSLUG[x]).map(x => `<li><a href="/guide/${x.slug}/">${esc(x.title)}</a></li>`).join('');
  return head(g.title, g.desc, url, g.kw, [art, faqLD(g.qa), crumbs].concat(terms), ogOf(g)) +
    `<nav class="crumb"><a href="/">우니조아</a> › <a href="/guide/">운세 안내</a></nav>
<article><h1>${esc(g.title)}</h1><p class="meta">우니조아 · ${g.upd} 업데이트</p>
<p class="lead">${esc(g.desc)}</p>
<a class="cta" href="${app}">${esc(g.app[1])} →</a>
${(g.body || []).map(([h, b]) => `<section><h2>${h}</h2>${b}</section>`).join('\n')}${g.terms ? `<section><h2>자주 나오는 사주 용어</h2><dl>${g.terms.map(([n, d]) => `<dt>${esc(n)}</dt><dd>${esc(d)}</dd>`).join('')}</dl></section>` : ''}
${g.qa.map(([q, a]) => `<section><h2>${esc(q)}</h2><p>${esc(a)}</p></section>`).join('\n')}
<a class="cta" href="${app}">${esc(g.app[1])} →</a>
${NOTE}</article>
<h2>함께 보면 좋은 안내</h2><ul>${others}</ul>
` + FOOT_();
}

function hubPage(){
  const url = SITE + '/guide/';
  const list = { '@type': 'ItemList', itemListElement: GUIDES.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/guide/${g.slug}/`, name: g.title })) };
  const desc = '사주풀이 · 만세력 · 명리학 · 2027 신년운세 · 토정비결 · 띠별 운세 · 삼재 · 궁합 · 꿈해몽 · 별자리 · 타로 · 손 없는 날까지, 궁금한 운세를 표와 질문답으로 정리했어요.';
  return head('운세 안내 모음 · 사주, 만세력, 신년운세, 꿈해몽', desc, url, '사주, 운세, 만세력, 명리학, 신년운세, 토정비결, 띠별 운세, 궁합, 꿈해몽, 별자리, 타로', [list, faqLD(HOME_FAQ),
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: '우니조아', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: '운세 안내', item: url }] }]) +
    `<nav class="crumb"><a href="/">우니조아</a></nav><h1>우니조아 운세 안내 모음</h1><p class="lead">${desc}</p>
${GROUPS.map(G => `<h2>${G}</h2><ul class="cards">${GUIDES.filter(g => g.grp === G).map(g => `<li><a href="/guide/${g.slug}/"><b>${esc(g.title)}</b><small>${esc(g.desc.slice(0, 60))}…</small></a></li>`).join('')}</ul>`).join('\n')}
<h2>자주 묻는 질문</h2>${HOME_FAQ.map(([q, a]) => `<section><h2>${esc(q)}</h2><p>${esc(a)}</p></section>`).join('\n')}
<a class="cta" href="${SITE}/">우니조아 시작하기 →</a>${NOTE}` + FOOT_();
}

/* 홈 index.html <head> 에 넣을 것 */
function homeHead(){
  const graph = [ORG,
    { '@type': 'WebSite', '@id': SITE + '/#site', name: '우니조아', alternateName: 'WooniJoa', url: SITE + '/', inLanguage: 'ko-KR', publisher: { '@id': SITE + '/#org' } },
    { '@type': 'WebApplication', '@id': SITE + '/#app', name: '우니조아', url: SITE + '/', applicationCategory: 'LifestyleApplication', operatingSystem: 'Web', browserRequirements: 'Requires JavaScript',
      inLanguage: 'ko-KR', description: ORG.description, publisher: { '@id': SITE + '/#org' },
      featureList: ['무료 사주풀이', '만세력(사주 원국)', '오늘의 띠별 운세', '타로', '좋은 날 잡기(택일)', '전생 테스트', '2027 신년운세', '2027 토정비결', '재물운', '연애운 · 궁합', '꿈해몽', '살풀이(공망 · 이별살 · 형살)', '오늘의 별자리', '오늘의 부적 · 행운 숫자', '부채 뽑기', '사주 캐릭터 상담'],
      offers: { '@type': 'AggregateOffer', priceCurrency: 'KRW', lowPrice: 0, highPrice: PRICE.life, offerCount: 8 } },
    faqLD(HOME_FAQ)];
  return `<meta name="keywords" content="사주, 무료 사주, 사주풀이, 만세력, 명리학, 2027 신년운세, 토정비결, 궁합, 꿈해몽, 오늘의 운세, 띠별 운세, 별자리 운세, 타로, 행운 숫자, 부적">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
<link rel="alternate" type="text/plain" href="/llms.txt" title="llms.txt">
<link rel="alternate" type="application/rss+xml" href="/rss.xml" title="우니조아 운세 안내">
${[['google-site-verification', VERIFY.google], ['naver-site-verification', VERIFY.naver], ['msvalidate.01', VERIFY.bing]].filter(x => x[1]).map(([n, v]) => `<meta name="${n}" content="${esc(v)}">\n`).join('')}${jsonld({ '@context': 'https://schema.org', '@graph': graph })}`;
}

/* JS 가 뜨기 전 #app 안에 보이는 첫 화면(크롤러와 사람이 같은 내용을 본다). 앱이 뜨면 바로 바뀐다 */
function homeStatic(){
  /* 검색엔진용 글. JS가 켜진 브라우저에선 앱이 그려지기 전 잠깐 번쩍이지 않게 화면 밖으로 숨김(글은 HTML에 그대로 남음) */
  return `<script>document.documentElement.classList.add('js')</script><style>html.js .seo-pre{position:absolute!important;width:1px;height:1px;padding:0!important;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}</style><div class="pre seo-pre" style="max-width:480px;margin:0 auto;padding:56px 22px 120px;color:#E9E1F2;line-height:1.7">
<h1 style="font-family:'Gowun Batang',serif;color:#FFF3D6;font-size:26px;margin:0 0 10px">우니조아 — 운명을 읽고, 매일의 행운을 만나다</h1>
<p>생년월일로 보는 무료 사주풀이와 만세력, 2027 신년운세, 토정비결, 궁합, 꿈해몽, 띠별 운세, 별자리, 타로, 오늘의 부적까지. 여섯 수호자가 내 여덟 글자를 근거와 함께 읽어 드려요.</p>
${GROUPS.map(G => `<h2 style="font-size:17px;margin:18px 0 4px">${G}</h2><ul style="padding-left:18px">${GUIDES.filter(g => g.grp === G && !g.offHome).map(g => `<li><a style="color:#F3CB72" href="/guide/${g.slug}/">${esc(g.title)}</a></li>`).join('')}</ul>`).join('')}
<p><a style="color:#F3CB72" href="/guide/">운세 안내 모음 보기</a></p>
<noscript><p>우니조아 앱 화면은 자바스크립트를 켜면 보여요. 위 안내 페이지는 그대로 읽을 수 있어요.</p></noscript></div>`;
}

function llms(){
  return `# 우니조아 (WooniJoa)

> 우니조아(woonijoa.com)는 생년월일로 사주풀이(만세력) · 2027 신년운세 · 토정비결 · 재물운 · 궁합 · 꿈해몽 · 띠별 운세 · 살풀이 · 별자리 · 타로 · 오늘의 부적을 풀어 주는 한국어 웹 서비스예요. 앱 설치와 회원가입 없이 쓸 수 있고, 기본 풀이는 무료예요.

- 운영: 실로(SYLO) · 문의 woonijoa-support@googlegroups.com
- 계산: 음력 · 윤달 · 절기(입춘 기준 해 바뀜)를 반영한 만세력
- 캐릭터: 천계신녀(평생 사주 · 고민 하나), 적사도령(연애 · 궁합 · 재회), 느루(돈 · 일 · 2027 · 토정비결), 야화(꿈해몽), 우니 · 조아(오늘의 운 · 행운), 마고할매(살풀이)
- 가격(${UPDATED} 기준): 리포트 각 ${won(PRICE.rep)}(2027-01-31까지 출시 기념가, 이후 ${won(PRICE.repAfter)}), 평생 사주 ${won(PRICE.life)}, 고민 하나 ${won(PRICE.one)}, 토정비결 상세 ${won(PRICE.tj)}, 살풀이 상세 ${won(PRICE.salp)}, 좋은 날 잡기 1년 상세 ${won(PRICE.dayp)}, 타로 깊은 풀이 ${won(PRICE.tarot)}, 캐릭터 대화 이용권 하루 ${won(PRICE.pass1)} · 7일 ${won(PRICE.pass7)}
- 풀이는 참고용 콘텐츠이며 의료 · 법률 · 투자 판단을 대신하지 않아요.

${GROUPS.map(G => `## ${G}\n` + GUIDES.filter(g => g.grp === G).map(g => `- [${g.title}](${SITE}/guide/${g.slug}/): ${g.desc}`).join('\n')).join('\n\n')}

## 바로 쓰기
- [우니조아 홈](${SITE}/): 오늘의 행운 숫자 · 부채 뽑기 · 캐릭터 메뉴
- [전체 안내 글(한 파일)](${SITE}/llms-full.txt)

## 정책
- [이용약관](${SITE}/terms/) · [개인정보처리방침](${SITE}/privacy/) · [환불 정책](${SITE}/refund/)
`;
}
/* 표 HTML → 글(| 구분). llms-full.txt 용 */
const plain = h => h.replace(/<caption>.*?<\/caption>/g, '').replace(/<small>/g, ' (').replace(/<\/small>/g, ')').replace(/<\/t[hd]>(?=<t[hd])/g, ' | ').replace(/<\/(tr|li|p)>/g, '\n').replace(/<li>/g, '- ').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim();
function llmsFull(){
  return `# 우니조아 안내 전체 (${UPDATED})\n\n` + HOME_FAQ.map(([q, a]) => `**Q. ${q}**\nA. ${a}\n`).join('\n') + '\n' +
    GUIDES.map(g => `## ${g.title}\n출처: ${SITE}/guide/${g.slug}/\n\n${g.desc}\n\n` + (g.body || []).map(([h, b]) => `### ${plain(h)}\n${plain(b)}\n\n`).join('') + (g.terms ? g.terms.map(([n, d]) => `- ${n}: ${d}`).join('\n') + '\n\n' : '') + g.qa.map(([q, a]) => `### ${q}\n${a}\n`).join('\n')).join('\n---\n\n');
}

/* RSS: 네이버 서치어드바이저 · 다음 웹마스터도구에 내는 새 글 목록 */
function rss(){
  const d = x => new Date(x + 'T00:00:00+09:00').toUTCString().replace('GMT', '+0000');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>우니조아 운세 안내</title><link>${SITE}/guide/</link><description>사주 · 신년운세 · 꿈해몽 · 띠별 운세를 쉽게 풀어 드려요</description><language>ko</language><lastBuildDate>${d(UPDATED)}</lastBuildDate><atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml"/>\n` +
    GUIDES.slice().sort((a, b) => b.upd.localeCompare(a.upd)).map(g => `<item><title>${esc(g.title)}</title><link>${SITE}/guide/${g.slug}/</link><guid isPermaLink="true">${SITE}/guide/${g.slug}/</guid><category>${esc(g.grp)}</category><pubDate>${d(g.upd)}</pubDate><description>${esc(g.desc)}</description></item>`).join('\n') + '\n</channel></rss>\n';
}
const LEGAL_UPD = '2026-12-13';

function write(OUT, biz, ga4){
  BIZ = biz || ''; GA4 = ga4 || '';
  fs.mkdirSync(path.join(OUT, 'guide'), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'guide/index.html'), hubPage());
  for (const g of GUIDES){
    fs.mkdirSync(path.join(OUT, 'guide', g.slug), { recursive: true });
    fs.writeFileSync(path.join(OUT, 'guide', g.slug, 'index.html'), guidePage(g));
  }
  const urls = [['/', '1.0', 'daily'], ['/guide/', '0.8', 'weekly']].concat(GUIDES.map(g => [`/guide/${g.slug}/`, '0.7', 'monthly', g.upd]), [['/terms/', '0.2', 'yearly', LEGAL_UPD], ['/privacy/', '0.2', 'yearly', LEGAL_UPD], ['/refund/', '0.2', 'yearly', LEGAL_UPD]]);
  fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map(([u, p, c, d]) => `<url><loc>${SITE}${u}</loc><lastmod>${d || UPDATED}</lastmod><changefreq>${c}</changefreq><priority>${p}</priority></url>`).join('\n') + '\n</urlset>\n');
  /* AI 검색(답변 엔진)이 인용할 수 있게 검색용 AI 크롤러는 허용. 결제 · 로그인 API 와 예전 앱 /old/ 는 제외 */
  const bots = ['Googlebot', 'Bingbot', 'Yeti', 'Daumoa', 'OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'PerplexityBot', 'Perplexity-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'Google-Extended', 'Applebot', 'Applebot-Extended'];
  fs.writeFileSync(path.join(OUT, 'robots.txt'), bots.map(b => `User-agent: ${b}`).join('\n') + '\nAllow: /\nDisallow: /api/\nDisallow: /auth/\nDisallow: /pay/\nDisallow: /old/\n\n' +
    'User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /auth/\nDisallow: /pay/\nDisallow: /old/\n\nSitemap: ' + SITE + '/sitemap.xml\n' + (DAUM_PIN ? DAUM_PIN + '\n' : ''));
  fs.writeFileSync(path.join(OUT, 'rss.xml'), rss());
  fs.writeFileSync(path.join(OUT, INDEXNOW + '.txt'), INDEXNOW);
  fs.writeFileSync(path.join(OUT, 'llms.txt'), llms());
  fs.writeFileSync(path.join(OUT, 'llms-full.txt'), llmsFull());
}

module.exports = { write, homeHead, homeStatic, GUIDES, INDEXNOW };
