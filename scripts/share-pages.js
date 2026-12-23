/* 공유 링크 미리보기 (2026-12-23 소율: 화면마다 공유 이미지가 달라야 한다)
   카카오톡 같은 앱은 주소의 '#' 뒤를 읽지 않아서 /#/past 를 보내도 늘 홈 이미지가 떴다.
   → 공유 버튼은 /go/<slug>/ 를 보낸다. 이 정적 페이지는 그 화면의 og 정보만 담고, 사람이 열면 바로 앱 화면(#/…)으로 넘긴다.
   틀(로고·제목·한 줄·버튼)은 모두 같고 그림·글만 다르다. 그림 만들기: node scripts/og-share.js → src/img/og-<slug>.jpg
   slug = 화면 주소의 '/'를 '-'로 바꾼 것. 새 공유 화면을 만들면 여기 한 줄 + src/v2/app.js GO_PAGE + og-share.js 실행.
   칸: h 화면 주소 · art 그림(src/img) · y 그림 세로 위치(%) · fit 물건 그림(자르지 않음, bg = 뒤 배경 그림, rot = 기울기) · k 작은 이름 · t 이미지 제목(<br>은 줄바꿈) · p 이미지 한 줄 · b 버튼 · title/desc 카톡 카드 글 */
const PAGES = [
  { s:'past', h:'#/past', art:'v2-yahwa', y:16, k:'구미호 거울', t:'천 년 전, 당신은<br>누구였을까요', p:'야화의 거울이 전생을 비춰요', b:'내 전생 보기', title:'천 년 전, 나는 누구였을까', desc:'구미호 야화의 거울에 내 전생을 비춰 보세요. 생년월일만 넣으면 무료예요.' },
  { s:'tarot-one', h:'#/tarot/one', art:'v2-reader-tarot', y:22, k:'오늘의 타로', t:'오늘, 나에게 온<br>카드 한 장', p:'직접 섞고 직접 골라요', b:'내 카드 뽑기', title:'오늘의 타로 카드 한 장', desc:'직접 섞고 직접 뽑는 타로. 생년월일 없이 하루 한 번 무료예요.' },
  { s:'tarot-three', h:'#/tarot', art:'v2-reader-spread', y:48, k:'세 장 타로', t:'세 장의 카드가<br>고민에 답해요', p:'연애 · 돈 · 일, 하나만 골라요', b:'세 장 뽑기', title:'고민에 답하는 세 장 타로', desc:'마음에 걸리는 고민 하나를 골라 카드 세 장을 직접 뽑아 보세요.' },
  { s:'r-duo', h:'#/r/duo', art:'v2-duo', y:35, k:'우리 둘 궁합', t:'우리 둘은<br>몇 점일까요', p:'두 사람의 사주를 나란히 놓고 봐요', b:'궁합 점수 보기', title:'우리 둘, 궁합 몇 점일까', desc:'두 사람의 생년월일로 보는 사주 궁합. 점수와 이유는 무료예요.' },
  { s:'r-love', h:'#/r/love', art:'v2-love', y:35, k:'인연 풀이', t:'내 인연은 언제,<br>어떤 사람일까요', p:'적사도령이 붉은 실을 따라가요', b:'내 인연 보기', title:'내 인연은 언제, 어떤 사람일까', desc:'인연 기운이 열리는 해를 사주로 짚어 드려요. 무료 풀이부터 볼 수 있어요.' },
  { s:'r-reunion', h:'#/r/reunion', art:'scene-dory-thread', y:12, k:'재회 궁합', t:'다시 이어질 수<br>있을까요', p:'끊긴 실이 다시 당겨지는 해', b:'재회운 보기', title:'다시 이어질 수 있을까', desc:'적사도령이 인연의 실이 다시 당겨지는 해를 짚어 드려요.' },
  { s:'r-child', h:'#/r/child', art:'v2-reader', y:14, k:'자녀운', t:'아이는 언제<br>찾아올까요', p:'자녀 자리가 밝아지는 해', b:'자녀운 보기', title:'아이는 언제 찾아올까', desc:'자녀 자리가 밝아지는 해와 나는 어떤 부모일지 사주로 읽어 드려요.' },
  { s:'r-money', h:'#/r/money', art:'v2-money', y:32, k:'재물 풀이', t:'내 돈은<br>어디서 나올까요', p:'벌리는 자리와 새는 자리', b:'내 재물운 보기', title:'내 돈은 어디서 나올까', desc:'돈이 들어오는 자리와 새는 자리를 사주로 읽어 드려요. 무료 풀이부터 볼 수 있어요.' },
  { s:'r-career', h:'#/r/career', art:'v2-neuru', y:6, k:'커리어', t:'이직, 지금이<br>움직일 때일까요', p:'이직 · 합격 · 창업 시기', b:'내 일운 보기', title:'사주로 보는 내 커리어', desc:'이직 · 합격 · 창업, 움직이기 좋은 시기를 사주로 짚어 드려요.' },
  { s:'r-y2027', h:'#/r/y2027', art:'v2-2027', y:35, k:'2027 신년운세', t:'2027년, 나는<br>언제 움직일까요', p:'나에게 변화가 찾아오는 달', b:'내 2027년 보기', title:'2027년, 나는 언제 움직여야 할까', desc:'내 사주로 읽는 2027년 신년운세. 무료 풀이부터 볼 수 있어요.' },
  { s:'r-life', h:'#/r/life', art:'v2-life', y:50, k:'평생 사주', t:'나는 어떤 운을<br>타고났을까요', p:'여덟 글자에 적힌 내 이야기', b:'내 사주 펼치기', title:'타고난 내 운, 펼쳐 보기', desc:'타고난 기질과 큰 흐름을 여덟 글자로 읽어 드려요. 무료 풀이부터 볼 수 있어요.' },
  { s:'r-one', h:'#/r/one', art:'v2-one', y:55, k:'고민 하나', t:'해도 될까요,<br>기다릴까요', p:'말 못 한 고민 하나에 답해요', b:'내 고민 풀기', title:'해도 될까, 기다릴까', desc:'고민 하나만 고르면 되는 쪽인지 먼저 알려 드려요.' },
  { s:'rank', h:'#/rank', art:'scene-neuru-coins', y:14, k:'2027 운 순위', t:'2027년 내 운은<br>몇 위일까요', p:'올해와 내년, 친구와 비교해요', b:'내 순위 보기', title:'2027년 내 운, 몇 위일까', desc:'생년월일만 넣으면 내 순위가 나와요. 친구와 비교해 보세요.' },
  { s:'sal', h:'#/sal', art:'v2-mago', y:10, k:'마고할매 살풀이', t:'네 사주엔<br>무슨 살이 꼈을꼬', p:'마고할매가 하나씩 짚어 준다', b:'내 살 확인하기', title:'내 사주엔 무슨 살이 있을까', desc:'마고할매가 역마살 · 도화살부터 내 사주에 든 살을 짚어 드려요.' },
  { s:'tj', h:'#/tj', art:'scene-mago-event', y:8, k:'2027 토정비결', t:'2027년 네 괘는<br>무엇일꼬', p:'마고할매가 새해 괘를 뽑아 준다', b:'내 괘 뽑기', title:'2027 토정비결, 내 괘는?', desc:'144괘 가운데 내 2027년 괘와 열두 달 흐름을 무료로 볼 수 있어요.' },
  { s:'star', h:'#/star', art:'v2-star-ld', y:12, k:'오늘의 별자리', t:'오늘 내 별자리는<br>몇 점일까요', p:'열두 별자리의 오늘', b:'오늘 운세 보기', title:'오늘 내 별자리 운세', desc:'열두 별자리의 오늘 점수와 한마디를 무료로 볼 수 있어요.' },
  { s:'tti', h:'#/tti', art:'v2-reader-scroll', y:40, k:'오늘의 띠 운세', t:'오늘 내 띠는<br>몇 점일까요', p:'열두 띠의 오늘', b:'내 띠 운세 보기', title:'오늘 내 띠 운세', desc:'열두 띠의 오늘 점수와 한마디를 무료로 볼 수 있어요.' },
  { s:'draw', h:'#/draw', art:'v2-fan-trio', bg:'v2-reader-tarot', fit:1, y:50, k:'부채 뽑기', t:'부채 하나에 담긴<br>오늘의 한마디', p:'마음 가는 색을 골라요', b:'부채 고르기', title:'오늘의 부채 뽑기', desc:'부채 셋 중 하나를 고르면 오늘의 한마디가 펼쳐져요. 무료예요.' },
  { s:'charm', h:'#/charm', art:'charm-envelope', bg:'v2-star-ld', fit:1, y:50, rot:7, k:'오늘의 부적', t:'오늘 나를 지켜 줄<br>부적 한 장', p:'내 사주에 맞춰 매일 새로 와요', b:'내 부적 받기', title:'오늘 나를 지켜 줄 부적', desc:'내 사주에 맞춘 오늘의 부적을 무료로 받아 보세요.' },
  { s:'lucky', h:'#/lucky', art:'scene-unijoa-pouch', y:22, k:'오늘의 행운', t:'오늘 나에게 맞는<br>행운은 뭘까요', p:'우니와 조아가 복주머니를 열어요', b:'오늘 행운 받기', title:'오늘 나에게 맞는 행운', desc:'내 사주로 고른 오늘의 행운을 우니와 조아가 챙겨 드려요. 무료예요.' },
  { s:'invite', h:'#/', art:'inv-unijoa', y:40, k:'친구 초대', t:'우리, 같이<br>운세 볼래요?', p:'우니와 조아가 기다리고 있어요', b:'초대 열어 보기', title:'친구가 우니조아에 초대했어요', desc:'생년월일만 넣으면 내 사주 풀이를 무료로 볼 수 있어요. 같이 봐요!' }
];
/* 별자리는 열두 자리마다 따로(star-0 … star-11 = src/v2/app.js ZOD 순서). 별 그림은 앱과 같은 자리표(ZCON)를 그대로 읽어 와서 쓴다 */
const APP = require('fs').readFileSync(require('path').join(__dirname, '../src/v2/app.js'), 'utf8');
const pick = n => { const a = APP.indexOf('var ' + n + ' = ['), b = APP.indexOf('];', a); if (a < 0 || b < 0) throw new Error('app.js 에 ' + n + ' 가 없어요'); return new Function('return ' + APP.slice(APP.indexOf('[', a), b + 1))(); };
const ZOD = pick('ZOD'), ZCON = pick('ZCON');
ZOD.forEach((z, i) => PAGES.push({ s:'star-' + i, h:'#/star', art:'v2-star-ld', con:ZCON[i], y:12, k:'오늘의 별자리', t:'오늘 ' + z.n + ',<br>몇 점일까요', p:`${z.s[0]}월 ${z.s[1]}일 ~ ${z.e[0]}월 ${z.e[1]}일`, b:'내 별자리 보기', title:'오늘 ' + z.n + ' 운세', desc:'오늘 점수와 한마디, 잘 맞는 별자리까지 무료로 볼 수 있어요.' }));
const e = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
const SITE = 'https://woonijoa.com';
function page(P, ver){
  const u = SITE + '/go/' + P.s + '/', im = SITE + '/img/og-' + P.s + '.jpg?v=' + ver, t = P.title + ' | 우니조아';
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(t)}</title><meta name="robots" content="noindex"><meta name="description" content="${e(P.desc)}"><meta name="theme-color" content="#120B1E">
<meta property="og:type" content="website"><meta property="og:site_name" content="우니조아"><meta property="og:locale" content="ko_KR">
<meta property="og:url" content="${u}"><meta property="og:title" content="${e(t)}"><meta property="og:description" content="${e(P.desc)}">
<meta property="og:image" content="${im}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${e(P.k + ' — ' + P.t.replace(/<br>/g, ' '))}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${e(t)}"><meta name="twitter:description" content="${e(P.desc)}"><meta name="twitter:image" content="${im}">
<style>html{background:#120B1E}body{margin:0;min-height:100vh;display:grid;place-items:center;font:16px/1.6 sans-serif}a{color:#E9DFFB}</style>
<script>(function(){var m=/[?&]ref=([A-Z0-9]{8})(?:&|$)/.exec(location.search);location.replace('/'+(m?'?ref='+m[1]:'')+'${P.h}')})()</script>
</head><body><noscript><a href="/${P.h}">${e(P.title)} 열기</a></noscript></body></html>
`;
}
module.exports = { PAGES, page };
