/* 우니조아 개편판(v2) — 2026-12-07 소율 결정: 결제 중심 판정 리포트 + 캐릭터 5명 + 매일 무료 행운 숫자.
   한 파일 SPA(해시 라우팅). 엔진·해설 사전은 /js/core.js(MS·EL_TEXT·SHARE 등)를 그대로 쓴다.
   1단계: 홈 · 분류(캐릭터) · 행운 숫자 · 2027 내 운 순위 · 신살 · 물어보기 · 생년월일 · 내 리포트(뼈대)
   2단계에서 판정 흐름(#/r/...)과 결제가 붙는다. */
(function(){
  'use strict';
  var IMG = '/img/';
  var $app = document.getElementById('app'), $tab = document.getElementById('tab');
  var KCH = (function(){ var m = document.querySelector('meta[name=wj-kch]'); var u = m && m.content; return /^https:\/\/pf\.kakao\.com\/_[A-Za-z0-9]+$/.test(u || '') ? u : ''; })();   /* 카카오톡 채널 주소(빌드 KAKAO_CHANNEL_URL). 없으면 홈의 채널 줄을 숨긴다 */

  /* ---------------- 데이터 ---------------- */
  var CAST = [
    { id:'reader', epi:'금빛 별가루로 여덟 글자를 비추는 신녀', legend:'달이 가장 밝은 밤, 천계에서 내려와 금빛 별가루를 그릇에 담아 비추는 신녀예요. 별가루 위로 태어난 날의 여덟 글자가 떠오르면, 그 사람이 걸어갈 길을 읽어 줘요.',  name:'천계신녀', short:'천계신녀', ch:'命', img:'v2-reader', pos:'50% 22%', tab:'평생사주·고민 하나', area:'평생 사주 · 고민 하나', topic:'etc',
      say:'고민 하나만 말씀해 주세요. 되는지, 그리고 언제인지까지 읽어 드릴게요.',
      hello:'{n}, 반가워요. 사주는 미리 펼쳐 두었어요. 궁금한 것 하나만 물어보세요.',
      chips:['올해 이직해도 될까요','저는 어떤 사람이에요','지금 힘든 게 언제 끝나요'],
      items:['one','life','child'], rec:'life' },
    { id:'dory', epi:'붉은 실의 매듭을 짓는 사랑의 신', legend:'눈을 가린 채 붉은 실(赤絲)의 매듭을 짓는 사랑의 신이에요. 보지 않고도 실이 엉킨 곳과 다시 이어질 자리를 알아요.',  name:'적사도령', short:'적사도령', ch:'緣', img:'v2-dory', pos:'50% 18%', tab:'연애·궁합·재회', area:'연애 · 궁합 · 재회', topic:'love',
      say:'인연은 실처럼 이미 이어져 있소. 어디쯤 걸려 있는지 함께 봅시다.',
      hello:'인연 이야기라면 내가 듣겠소. 그 사람 생일을 알면 더 또렷하게 보이오.',
      chips:['그 사람 속마음이 궁금해요','헤어진 사람, 다시 올까요','고백은 언제가 좋을까요'],
      items:['love','duo','reunion'], rec:'love' },
    { id:'neuru', epi:'돈의 흐름을 살피는 재물의 수호자', legend:'청록 도포에 금빛 자수를 두른 재물의 수호자예요. 돈이 어디에 고이고 어디로 흘러가는지 살펴요.',  name:'느루', short:'느루', ch:'財', img:'v2-neuru', pos:'50% 16%', tab:'돈·일·2027', area:'돈 · 일 · 2027 · 10년 운', topic:'money',
      say:'돌려 말 안 할게. 돈이 어디서 새고 언제 들어오는지, 딱 짚어 줄게.',
      hello:'돈이랑 일 얘기면 나한테 해. 돌려 말 안 하고 딱 짚어 줄게.',
      chips:['돈이 왜 안 모일까요','부업 해도 될까요','이직은 언제가 좋아요'],
      items:['money','y2027','career','tojeong'], rec:'money' },
    { id:'yahwa', epi:'아홉 꼬리로 꿈을 비추는 구미호', legend:'금실이 놓인 얇은 보라 겉옷 뒤로 아홉 꼬리가 펼쳐져요. 꼬리 끝에 남은 꿈을 손거울에 비춰, 꿈이 하려던 말을 읽어요.',  name:'야화', short:'야화', ch:'夢', img:'v2-yahwa', pos:'55% 30%', tab:'꿈 해몽', area:'꿈해몽', topic:'mind',
      say:'후후… 어젯밤 꿈, 그냥 흘려보내긴 아깝죠. 꼬리 끝에 걸린 이야기를 들려줄게요.',
      hello:'어젯밤엔 무얼 봤어요? 흐릿해도 괜찮아요… 장면 하나만 건네주면, 나머진 제 거울이 읽어요.',
      chips:['뱀이 나오는 꿈','돌아가신 분이 나온 꿈','이가 빠지는 꿈'],
      items:['dream'], rec:'dream' },
    { id:'unijoa', epi:'오늘의 편지와 복주머니를 챙기는 달토끼', legend:'보라 망토 우니는 새벽마다 좋은 말 한 줄을 편지에 담아 와요. 한쪽 귀가 살짝 접힌 분홍 망토 조아는 복주머니에 오늘의 행운 숫자 세 개를 숨겨 둬요.',  name:'우니와 조아', short:'우니·조아', ch:'福', img:'v2-joa', pos:'50% 30%', cute:true, tab:'매일 무료', area:'매일 무료 · 행운 숫자', topic:'day',
      say:'오늘 것은 우리가 챙길게요! 매일 자정에 새로 바뀌어요.',
      hello:'우니랑 조아가 오늘 것 챙겨 왔어요. 궁금한 거 있으면 편하게 물어봐요!',
      chips:['오늘 조심할 거 있어?','오늘 입으면 좋은 색','오늘 연락해도 될까?'],
      items:['lucky','rank','sal','today'], rec:'lucky' }
  ];
  /* 캐릭터 부름: 2026-12-09 소율 '멘트가 온 사람을 민망하게 함' → 전부 다정한 해요체(쯧쯧·반말·하오체 뺌), 값은 엔진 결과만 씀. 가린 값(mask)은 리포트에서 공개 */
  var EL_K = ['나무', '불', '흙', '쇠', '물'];
  function mask(t){ return '<span class="mask" aria-label="리포트에서 공개">' + t + '</span>'; }
  function weakEl(r){ var m = 0; for (var i = 1; i < 5; i++) if (r.cnt[i] < r.cnt[m]) m = i; return m; }
  var CALL = {
    reader:function(n, r){ return [n + ', 여덟 글자를 펼쳐 두었어요.',
      '타고난 힘은 <b>' + r.strength + '</b>이에요. 이 힘을 어디에 쓰면 좋은지부터 보여 드릴게요.',
      '고민 하나만 골라 주세요. 되는지, 그리고 ' + mask('○○월') + '까지 짚어 드릴게요.']; },
    dory:function(n, r){ var d = salCheck('dohwa', r);
      return [bare(n, '그대') + ', 인연의 붉은 실을 따라와 보았소.',
        d.has.length ? '사주에 도화(桃花)가 있구려. 사람이 먼저 다가오는 사주요.' : '도화는 없으나, 조용한 자리에서 단단히 이어지는 인연이오.',
        '그 실이 당겨지는 해는 ' + mask('0000년') + '이오.']; },
    neuru:function(n, r){ var j = (r.dEl + 2) % 5, c = r.cnt[j];
      return [bare(n, '왔구나') + ', 사주부터 볼게. 돌려 말 안 할 거야.',
        '돈 자리인 <b>' + EL_K[j] + '</b> 기운이 ' + (c ? c + '글자 있어. ' + (c >= 2 ? '그릇은 넉넉한데, 새는 데가 하나 있어.' : '그릇이 작은 게 아니야. 아직 덜 열린 거지.') : '비어 있어. 벌어도 손에 오래 안 남은 게 이것 때문이야.'),
        '돈 기운이 제일 크게 열리는 달은 ' + mask('○○월') + '이야. 그 전엔 서두르지 마.']; },
    yahwa:function(n, r){ var w = weakEl(r);
      return [n + ', 어젯밤 꿈 기억나세요?',
        '사주에 <b>' + EL_K[w] + '</b> 기운이 ' + (r.cnt[w] ? '옅어요' : '비어 있어요') + '. 꿈은 늘 모자란 쪽으로 말을 걸어요.',
        '그 꿈이 맞아떨어지는 때는 ' + mask('○일 안') + '이에요. 편하게 들려주세요.']; },
    unijoa:function(n, r){ return [n + ', 오늘 것 챙겨 왔어요!',
        '오늘 가장 필요한 건 <b>' + EL_K[r.yong] + '</b> 기운이에요. 숫자 3개랑 색까지 골라 뒀어요.',
        '매일 자정에 새로 바뀌니까 내일도 꼭 와요!']; }
  };
  var CALL0 = {
    reader:['반가워요. 아직 별자리를 펼치지 못했어요.', '생년월일을 알려 주시면 고민 하나를 날짜까지 읽어 드릴게요.'],
    dory:['인연 이야기라면 내가 듣겠소.', '생년월일을 알려 주시오. 실이 어디로 이어졌는지 보여 드리리다.'],
    neuru:['왔구나. 돈 얘기는 짧고 정확하게 할게.', '생년월일 알려 줘. 돈 그릇부터 읽어 줄게.'],
    yahwa:['꿈 이야기라면… 꼬리 끝까지 귀 기울일게요.', '생년월일을 살짝 알려 줘요. 그 꿈이 어디서 흘러왔는지 거울에 비춰 볼게요.'],
    unijoa:['안녕하세요! 우니랑 조아예요.', '생년월일만 알려 주면 오늘의 숫자랑 색을 바로 챙겨 줄게요!']
  };
  var PROD = {
    y2027:{ hook:'2027년, 나에게 변화가 찾아오는 달은 언제일까?', cta:'내 2027년 무료로 보기', cta2:'나의 2027년 전체 보기', title:'프리미엄 2027 신년운세', free:'올해 한 줄 풀이, 가장 좋은 달 하나', meta:'7장 · 12달 흐름', price:'19,900원', img:'v2-2027', cat:'올해와 앞으로', href:'#/r/y2027' },
    money:{ hook:'열심히 버는데 왜 돈이 모이지 않을까?', cta:'내 재물 흐름 알아보기', cta2:'나의 재물운 전체 읽기', title:'내 돈은 어디서 나올까', free:'내 질문 풀이, 골든타임 달', meta:'7장', price:'19,900원', img:'v2-money', cat:'돈·일·시험', href:'#/r/money' },
    love:{ hook:'나와 잘 맞는 인연은 어떤 사람일까?', cta:'내 인연 이야기 열기', cta2:'내 인연 이야기 전체 보기', title:'내 인연은 언제, 어떤 사람일까', free:'인연이 오는 해', meta:'7장', price:'19,900원', img:'v2-love', cat:'연애·재회', href:'#/r/love' },
    duo:{ hook:'좋아하는 마음만으로 충분할까?', cta:'우리 둘의 궁합 확인', title:'우리 둘 궁합', free:'궁합 점수, 부딪히는 지점', meta:'7장', price:'19,900원', img:'v2-duo', cat:'연애·재회', href:'#/r/duo' },
    life:{ hook:'나는 왜 늘 비슷한 선택을 할까?', cta:'내 평생 사주 펼치기', cta2:'평생 사주 전체 읽기', title:'타고난 내 운, 전부 펼치기', free:'타고난 기질 풀이 · 여덟 글자 하나씩', meta:'9장 · 대운 10개', price:'19,900원', img:'v2-life', cat:'나라는 사람', href:'#/r/life' },
    one:{ hook:'말 못 한 고민, 해도 될까 기다릴까?', cta:'고민 하나 풀어 보기', cta2:'시기까지 전부 읽기', title:'고민 하나, 시기까지 풀이', free:'되는 쪽인지 먼저', meta:'4장 · 질문마다', price:'2,900원', img:'v2-one', cat:'고민 하나', href:'#/r/one' },
    dream:{ title:'어젯밤 꿈, 야화에게 물어보기', free:'꿈의 흐름과 길흉', meta:'', price:'야화에게 하루 1번 무료', img:'v2-dream', href:'#/chat/3' },
    lucky:{ title:'오늘 내 사주의 행운 숫자', free:'숫자 3개와 고른 이유', price:'무료', img:'v2-joa', href:'#/lucky' },
    reunion:{ title:'재회 궁합 · 다시 이어질 수 있을까', free:'다시 당겨지는 해 · 피할 해', price:'무료', img:'v2-dory', href:'#/r/reunion' },
    tojeong:{ title:'2027 토정비결', free:'내 괘 · 상·하반기 · 12달 한 줄', price:'무료', img:'v2-neuru', href:'#/tj' },
    child:{ title:'자녀운 · 아이는 언제 찾아올까', free:'자녀 자리가 밝아지는 해 · 어떤 부모일까', price:'무료', img:'v2-reader', href:'#/r/child' },
    career:{ title:'사주로 보는 커리어', free:'이직 · 합격 · 창업 시기, 맞는 일 순위', price:'무료', img:'v2-neuru', href:'#/r/career' },
    rank:{ title:'2027 내 운 순위', free:'재물 · 연애 · 건강, 친구랑 비교', price:'무료', href:'#/rank' },
    sal:{ title:'마고할매의 살풀이', free:'공망 · 이별살 · 형살 · 삼재 · 2027 위험한 달', price:'1순위 무료 · 상세 4,900원', href:'#/sal' },
    today:{ title:'오늘 챙길 색 · 방향 · 할 일', free:'행운 숫자와 함께 매일 바뀌어요', price:'무료', href:'#/lucky' }
  };
  /* 가격은 여기 한 곳(V2P)과 서버 api/_lib/shop.js V2 를 같이 바꾼다 */
  /* 2026-12-09 소율 결정(PM 리뷰 카드 '리뷰대로 낮추기'): 리포트 하나 12,900원, 1/31까지 출시가 9,900원 · 두 개 19,900 · 평생 19,900 · 고민 하나 2,900.
     전체 묶음(all)은 평생 사주가 열릴 때까지 0 = 숨김 */
  var V2_LAUNCH = Date.now() <= Date.UTC(2027, 0, 31, 14, 59, 59);
  var V2P = { rep:V2_LAUNCH ? 9900 : 12900, after:12900, two:19900, all:0, life:19900, one:2900, tj:4900, salp:4900, dayp:4900, tarot:2900, pass1:3900, pass7:9900 };
  function wonS(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '원'; }
  ['y2027', 'money', 'love', 'duo'].forEach(function(k){ PROD[k].price = wonS(V2P.rep); }); PROD.life.price = wonS(V2P.life); PROD.one.price = wonS(V2P.one); PROD.sal.price = '1순위 무료 · 상세 ' + wonS(V2P.salp);
  var HOME_REPORTS = ['y2027', 'money', 'love', 'duo', 'life', 'one'];
  /* 아직 흐름이 없는 상품: 누르면 막다른 화면이 되므로 목록에서 '곧 열려요'로만 보인다(2026-12-09) */
  var SOON = {};   /* 2026-12-10 평생 사주·고민 하나 열림 */
  function priceOf(k){ return k === 'life' ? V2P.life : k === 'one' ? V2P.one : V2P.rep; }
  var ARR = '<svg class="arr" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var TABS = ['전체', '고민 하나', '연애·재회', '돈·일·시험', '올해와 앞으로', '나라는 사람'];
  var WORRIES = [
    { tag:'신년운세', q:'2027년, 언제 움직일까', ch:'未', to:'#/r/y2027' },
    { tag:'재물운', q:'왜 돈이 안 모일까', ch:'財', to:'#/r/money' },
    { tag:'인연·궁합', q:'내 인연은 언제 올까', ch:'緣', to:'#/r/love' },
    { tag:'고민상담', q:'말 못 한 고민 하나', ch:'問', to:'#/chat/0' }
  ];
  var PIL_K = { year:'년주(태어난 해)', month:'월주(태어난 달)', day:'일주(태어난 날)', hour:'시주(태어난 시간)' };
  var EL_SHORT = ['나무(木)', '불(火)', '흙(土)', '쇠(金)', '물(水)'];

  /* 신살: 엔진에 있는 것은 엔진 결과(shinsal)를, 없는 것(홍염·백호)은 여기서 판정한다 */
  var SAL = {
    dohwa:{ name:'도화살', hanja:'桃花煞', who:1, prod:'love',
      desc:'복숭아꽃처럼 사람을 끄는 기운이다. 있으면 눈에 띄고 사람이 모이지만, 그만큼 말도 따라붙는다.',
      how:'寅午戌 → 卯 · 巳酉丑 → 午 · 申子辰 → 酉 · 亥卯未 → 子<br>태어난 해 또는 날의 지지를 기준으로 본다.',
      next:'도화가 들어오는 해에 오는 인연은 어떤 사람일까' },
    hongyeom:{ name:'홍염살', hanja:'紅艶煞', who:1, prod:'love',
      desc:'붉은 꽃처럼 은근하게 끌리는 매력이다. 도화가 눈에 띄는 매력이라면, 홍염은 가까이 갈수록 빠져드는 쪽이다.',
      how:'태어난 날의 천간으로 본다. 甲·乙 → 午 · 丙 → 寅 · 丁 → 未 · 戊·己 → 辰 · 庚 → 戌 · 辛 → 酉 · 壬 → 子 · 癸 → 申',
      next:'홍염이 드는 해, 내 매력은 누구에게 닿을까' },
    yeokma:{ name:'역마살', hanja:'驛馬煞', who:2, prod:'y2027',
      desc:'길 위의 말처럼 움직이는 기운이다. 이사, 이직, 출장, 여행이 잦고 옮길수록 풀리는 편이다.',
      how:'寅午戌 → 申 · 巳酉丑 → 亥 · 申子辰 → 寅 · 亥卯未 → 巳<br>태어난 해 또는 날의 지지를 기준으로 본다.',
      next:'역마가 드는 해, 옮기면 좋은 달은 언제일까' },
    baekho:{ name:'백호살', hanja:'白虎煞', who:0, prod:'life',
      desc:'흰 호랑이처럼 센 기운이다. 예전엔 다치는 살이라 했지만, 요즘은 위기에 강하고 결단이 빠른 힘으로 읽는다.',
      how:'네 기둥 중에 甲辰 · 乙未 · 丙戌 · 丁丑 · 戊辰 · 壬戌 · 癸丑 이 있으면 백호다.',
      next:'센 기운을 내 편으로 쓰는 법' },
    goegang:{ name:'괴강살', hanja:'魁罡煞', who:0, prod:'life',
      desc:'우두머리 별이다. 고집과 카리스마가 세고, 한 분야의 끝까지 가는 사람이 많다.',
      how:'태어난 날이 庚辰 · 庚戌 · 壬辰 · 壬戌 · 戊戌 이면 괴강이다.',
      next:'우두머리 기질이 빛나는 자리는 어디일까' },
    cheoneul:{ name:'천을귀인', hanja:'天乙貴人', who:2, prod:'money',
      desc:'하늘이 보낸 귀인이다. 어려울 때 도와주는 사람이 나타나는 복이지. 살 중에 가장 반가운 별이다.',
      how:'태어난 날의 천간으로 본다. 甲·戊·庚 → 丑·未 · 乙·己 → 子·申 · 丙·丁 → 亥·酉 · 辛 → 寅·午 · 壬·癸 → 巳·卯',
      next:'귀인이 드는 해, 나를 돕는 사람은 어디서 올까' },
    /* 2026-12-13 소율 결정: '살과 귀인'으로 묶는다. 귀인 하나 더(문창귀인 — 글·시험·배움의 복) */
    munchang:{ name:'문창귀인', hanja:'文昌貴人', who:2, prod:'y2027', gw:1,
      desc:'글과 배움의 별이다. 시험·자격증·글쓰기처럼 머리로 하는 일에 복이 붙고, 말과 글로 사람을 움직이는 힘이 있다.',
      how:'태어난 날의 천간으로 본다. 甲 → 巳 · 乙 → 午 · 丙·戊 → 申 · 丁·己 → 酉 · 庚 → 亥 · 辛 → 子 · 壬 → 寅 · 癸 → 卯',
      next:'문창이 드는 해, 시험·이직 운은 언제 열릴까' }
  };
  SAL.cheoneul.gw = 1;
  var MUNCH = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];
  var SAL_KEYS = ['cheoneul', 'munchang', 'dohwa', 'hongyeom', 'yeokma', 'baekho', 'goegang'];

  /* ---------------- 유틸 ---------------- */
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]; }); }
  function bat(w){ var c = String(w).slice(-1).charCodeAt(0); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 > 0; }
  function josa(w, a, b){ return w + (bat(w) ? a : b); }
  function ls(k, v){ try { if (v === undefined){ var s = localStorage.getItem(k); return s == null ? null : JSON.parse(s); } localStorage.setItem(k, JSON.stringify(v)); } catch(e){ return null; } }
  function today(){ var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  var IMGV = '?v=1213e';  /* 그림을 같은 이름으로 바꿨을 때 휴대폰에 남은 옛 그림을 다시 받게 한다. 그림 바꾸면 숫자도 바꿀 것 */
  function img(name, alt, style){ return name ? '<img src="' + IMG + name + '.webp' + IMGV + '" alt="' + esc(alt || '') + '" loading="lazy"' + (style ? ' style="' + style + '"' : '') + '>' : ''; }
  /* 2026-12-09 소율: 캐릭터 영상화. 영상은 소리 없이 반복, 화면 밖이면 멈춤, 동작 줄이기 설정·실패 시 정지 그림 */
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function vid(name, poster, alt, style){
    if (RM) return img(poster, alt, style);
    return '<video class="mv" muted loop playsinline autoplay preload="metadata" poster="' + IMG + poster + '.webp' + IMGV + '"' + (alt ? ' aria-label="' + esc(alt) + '"' : ' aria-hidden="true"') + (style ? ' style="' + style + '"' : '') + '><source src="' + IMG + name + '.mp4' + IMGV + '" type="video/mp4"></video>';
  }
  /* 2026-12-20 소율 '캐릭터가 움직이게' → 짧은 반복 영상(카드 결정). 그림과 같은 이름의 mp4(src/img/<이름>.mp4, 3~5초·소리 없음·처음=끝)를 넣고
     여기 MV에 이름만 true로 적으면 그 그림 자리가 영상으로 바뀐다. 동작 줄이기·느린 기기(lite)·영상 실패 땐 그 그림(포스터) 그대로 */
  var MV = {};
  function pic(name, alt, style){ return MV[name] && document.documentElement.getAttribute('data-perf') !== 'lite' ? vid(name, name, alt, style) : img(name, alt, style); }
  var vidIO = window.IntersectionObserver ? new IntersectionObserver(function(es){ es.forEach(function(e){ var v = e.target; if (e.isIntersecting){ var pr = v.play(); if (pr && pr.catch) pr.catch(function(){}); } else v.pause(); }); }, { threshold:.15 }) : null;
  function bindVideos(){ $app.querySelectorAll('video.mv').forEach(function(v){ v.muted = true; if (vidIO) vidIO.observe(v); v.addEventListener('error', function(){ v.removeAttribute('autoplay'); }, true); }); }
  /* 영상이 없는 캐릭터: 가이드(모션 일러스트)대로 캐릭터마다 다른 움직임을 그림 위에 얹는다(transform·opacity만) */
  /* 2026-12-11 달빛 서고: 캐릭터마다 서사에서 나온 시그니처 모션을 그림 위에 얹는다(transform·opacity·stroke만, 동작 줄이기면 CSS가 끔)
     천계신녀 = 금빛 별가루와 여덟 글자 천체도가 돈다 · 적사 = 붉은 실이 그려지며 매듭이 지어진다 · 느루 = 엽전이 금빛 물결을 따라 흐르다 고인다
     야화 = 아홉 꼬리 빛이 일렁이고 손거울이 반짝인다 · 우니·조아 = 별빛이 돌고 복주머니에서 금가루가 오른다 */
  function fx(id){
    function n(k, cls){ var o = ''; for (var i = 0; i < k; i++) o += '<i class="' + cls + '" style="--i:' + i + '"></i>'; return o; }
    var G8 = '';
    for (var a = 0; a < 8; a++){ var t = a / 8 * Math.PI * 2 - Math.PI / 2; G8 += '<circle class="g8" style="--i:' + a + '" cx="' + (100 + Math.cos(t) * 78).toFixed(1) + '" cy="' + (100 + Math.sin(t) * 78).toFixed(1) + '" r="3.2"/>'; }
    var inner = {
      reader:'<svg class="astro" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92" class="o"/><circle cx="100" cy="100" r="78" class="o d"/><circle cx="100" cy="100" r="52" class="o"/><path class="o" d="M100 8v184M8 100h184M35 35l130 130M165 35 35 165"/>' + G8 + '</svg><i class="bell"><i></i></i>' + n(8, 'dust'),
      dory:'<svg class="thread" viewBox="0 0 200 260" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 80 C 40 30, 70 140, 100 120 S 170 60, 220 100"/><path class="t2" d="M-10 190 C 40 150, 80 220, 100 170 S 180 150, 220 200"/></svg><svg class="knot" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 6c6 0 6 8 0 8s-6-8 0-8zm0 20c6 0 6 8 0 8s-6-8 0-8zM6 20c0-6 8-6 8 0s-8 6-8 0zm20 0c0-6 8-6 8 0s-8 6-8 0zM14 14l12 12M26 14 14 26"/></svg>' + n(6, 'petal'),
      neuru:'<i class="sheen"></i><i class="wave"></i><i class="wave w2"></i>' + n(6, 'coin'),
      yahwa:'<i class="mist"></i><span class="tails">' + n(9, 'tail') + '</span><i class="mirror"></i>' + n(6, 'fire'),
      unijoa:'<i class="orbit">' + n(5, 'star') + '</i>' + n(6, 'gold')
    }[id];
    return inner ? '<span class="fx fx-' + id + '" aria-hidden="true">' + inner + '</span>' : '';
  }
  /* 캐릭터 아치 줄: 넘길 때 가운데 카드는 크게, 멀어질수록 작고 흐리게(부드럽게) */
  function bindCast(){
    $app.querySelectorAll('.cast').forEach(function(row){
      var cards = row.querySelectorAll('a'), raf = 0;
      function upd(){ raf = 0; var mid = row.scrollLeft + row.clientWidth / 2, span = row.clientWidth * .62;
        cards.forEach(function(a){ var d = Math.min(1, Math.abs(a.offsetLeft + a.offsetWidth / 2 - mid) / span); a.style.setProperty('--s', (1 - d * .14).toFixed(3)); a.style.setProperty('--o', (1 - d * .38).toFixed(3)); }); }
      row.addEventListener('scroll', function(){ if (!raf) raf = requestAnimationFrame(upd); }, { passive:true });
      upd();
    });
  }
  /* 중요한 말에 밑줄(형광 밑줄): 기운·글자 수·해·합충·가린 달 */
  function hl(t){ return String(t).replace(/(\d{4}년|\d+글자|[가-힣]+\s기운|[가-힣]+(?:\(合\)|\(沖\)|\(三合\))|돈이 내 힘보다 큰 구조\(재다신약\)|상위 \d+%)/g, '<u class="hl">$1</u>'); }
  function arch(c, w, h){
    var inner = c.img ? img(c.img, c.name, 'object-position:' + (c.pos || '50% 30%') + (c.fit ? ';object-fit:' + c.fit : ''))
      : '<span class="ph"><b>' + c.ch + '</b><small>' + esc(c.name) + ' 그림 준비 중</small></span>';
    return '<span class="arch' + (c.cute ? ' cute' : '') + '"' + (w ? ' style="width:' + w + 'px;height:' + h + 'px"' : '') + '>' + inner + fx(c.id) + '</span>';
  }
  /* 아바타는 얼굴만 잘라 둔 그림(v2-face-<id>.webp)을 쓴다 */
  function av(c){ return '<span class="av' + (c.cute ? ' cute' : '') + '">' + img('v2-face-' + c.id, '') + '</span>'; }
  function h2(t){ return '<div class="h2row"><h2>' + t + '</h2><span class="dia" aria-hidden="true">◆</span></div>'; }
  /* 2026-12-17 소율: 뒤로 = 바로 전 단계. 화살표는 앱 안에서 온 길이 있으면 브라우저 뒤로와 똑같이(history.back), 처음 연 화면이면 href 로.
     extra = 오른쪽 위 아이콘(예: 인트로 다시 보기) */
  function back(t, to, extra){ return '<div class="back"><a href="' + (to || '#/') + '" aria-label="뒤로" data-hback><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></a><span>' + t + '</span>' + (extra || '') + '</div>'; }
  var REPLAY_IC = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3.5 4v4.5H8"/><path d="M10.2 9.2v5.6l4.6-2.8z" fill="currentColor" stroke="none"/></svg>';
  function replayBtn(k){ return '<button type="button" class="stre" data-replay="' + k + '" aria-label="인트로 다시 보기" title="인트로 다시 보기">' + REPLAY_IC + '<small>인트로</small></button>'; }
  function backMy(t, to){ return back(t, to).replace(/<\/div>$/, '<nav class="hnav bkmy">' + HN() + '</nav></div>'); }
  /* 하단 탭 화면(사주 · 타로 · 별자리) 머리: 뒤로가기 대신 제목 + 마이페이지 */
  function tabTop(t){ return '<header class="top tight"><span class="logo">' + t + '</span><nav class="hnav">' + HN() + '</nav></header>'; }
  /* 2026-12-23 소율: 오른쪽 위는 로그인 상태만 보여 준다. 비회원 = 보관함 아이콘 + 금빛 '로그인', 회원 = 프로필 사진(홈은 이름까지).
     예전엔 비회원도 사주에 넣은 이름이 떠서 로그인한 것처럼 보였다. 로그인 칸은 서버 답이 온 뒤에 그린다(acctPaint) */
  function HN(home){ return SHIC + '<span class="acs" data-acs="' + (home ? 1 : 0) + '">' + acsHTML(home) + '</span>'; }
  function acsHTML(home){
    var u = ACCT && ACCT.user;
    if (u) return home ? '<a href="#/my" class="mebtn on" aria-label="마이페이지, ' + (PROV_KO[u.provider] || '') + ' 로그인 중">' + MYIC.replace(/^<a[^>]*>/, '<span class="myic in">').replace(/<\/a>$/, '</span>') + '<span>' + esc((u.nick || '회원').slice(0, 6)) + '</span></a>' : MYIC;
    return MYIC + (ACCT && lgList().length ? '<button type="button" class="lgpill" data-act="login">로그인</button>' : '');
  }
  function acctPaint(){ document.querySelectorAll('.acs').forEach(function(e){ e.innerHTML = acsHTML(+e.dataset.acs); }); }
  function toast(t){ var e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.textContent = t; document.body.appendChild(e); setTimeout(function(){ e.remove(); }, 2600); }
  function go(h){ if (location.hash === h) route(); else location.hash = h; }

  /* ---------------- 내 정보 ---------------- */
  function importOld(){
    var list = ls('unsu_list'), id = ls('unsu_me');
    if (!Array.isArray(list) || !list.length) return null;
    var e = list.filter(function(x){ return x.id === id; })[0] || list.filter(function(x){ return !x.sample; })[0];
    if (!e || e.sample) return null;
    return { name:e.name || '', gender:e.gender === 'M' ? 'M' : 'F', cal:e.cal || 'solar', leap:!!e.leap, y:e.y, m:e.m, d:e.d, unknown:!!e.unknown, hour:e.hour, minute:e.minute };
  }
  function getMe(){ var m = ls('v2_me'); if (m && m.y) return m; m = importOld(); if (m) ls('v2_me', m); return m; }
  var CALC = { key:null, r:null };
  function calc(me){
    if (!me) return null;
    var k = JSON.stringify(me);
    if (CALC.key === k) return CALC.r;
    var r = MS.calc({ y:me.y, m:me.m, d:me.d, cal:me.cal, leap:me.leap, hour:me.unknown ? null : me.hour, minute:me.unknown ? null : me.minute, unknownTime:me.unknown, gender:me.gender, lonCorr:true, lon:127 });
    CALC.key = k; CALC.r = r.error ? null : r; return CALC.r;
  }
  function callName(me){ var n = me && me.name ? me.name.trim() : ''; return n ? n + ' 님' : '당신'; }
  /* 느루(반말)·적사도령(하오체)은 '님'을 붙이지 않음 (2026-12-12 소율) */
  function bare(n, alt){ return !n || n === '당신' ? alt : n.replace(/ 님$/, ''); }
  /* 2026-12-23 소율 '내 정보에서 뒤로가면 계속 내 정보만 뜬다': 생일이 없어 넘길 때 새 칸을 쌓으면(location.hash) 뒤로 → 원래 화면 → 다시 내 정보로 갇힌다.
     그래서 넘기는 칸은 쌓지 않고 바꿔 끼운다(swap). 저장 · 뒤로 화살표도 같은 규칙 */
  function needMe(next){ if (getMe()) return false; swap('#/birth?next=' + encodeURIComponent(next)); return true; }
  function swap(h){
    if (location.hash === h) return route();
    var stk = route.stk || []; if (stk.length && stk[stk.length - 1] === location.hash) stk.pop();
    location.replace(h);
  }
  /* 입력을 마치고 나갈 때: 바로 전 화면이 갈 곳이면 뒤로(같은 화면이 두 칸 쌓이지 않게), 아니면 바꿔 끼우기 */
  function leave(h){
    var stk = route.stk || [], n = function(x){ return x === '' ? '#/' : x; };
    if (stk.length > 1 && stk[stk.length - 1] === location.hash && n(stk[stk.length - 2]) === n(h)) history.back(); else swap(h);
  }


  /* 출시가 기한 바: 진짜 기한(2027-01-31 23:59:59 KST)만 센다. 새로고침해도 줄지 않는 가짜 시계 금지 */
  var DEAL_END = Date.UTC(2027, 0, 31, 14, 59, 59), dealT = 0;
  function dealText(){
    var ms = DEAL_END - Date.now(); if (ms <= 0) return '';
    /* 12-13 UI/UX 피드백 9번: 초 단위 카운트다운은 압박형으로 읽힌다 → 날짜만 차분하게 */
    return '<b>출시가 ' + wonS(V2P.rep) + '</b><span class="aft">2027년 1월 31일까지 · 2월 1일부터 ' + wonS(V2P.after) + '</span>';
  }
  /* 2026-12-09 소율: 화면 아래 고정 띠가 버튼·글을 가림 → 고정 띠를 없애고 본문 속 한 줄(.dealbar)로 둔다 */
  /* 2026-12-12 소율: "왜 이벤트가 더 비싸?" → 출시가가 걸린 단품(9,900원)에서만 띠를 보인다. 평생 사주·고민 하나 화면엔 안 보임 */
  function dealHTML(k){ if (k && priceOf(k) !== V2P.rep) return ''; var t = dealText(); return t ? '<div class="dealbar">' + t + '</div>' : ''; }
  function dealTick(){
    clearInterval(dealT); return;   /* 매초 갱신 안 함(9번) */
    dealT = setInterval(function(){ var x = dealText(), els = $app.querySelectorAll('.dealbar'); if (!els.length){ clearInterval(dealT); return; } els.forEach(function(e){ if (x) e.innerHTML = x; }); }, 1000);
  }
  /* ---------------- 행운 숫자 (무료, 매일 자정 바뀜) ----------------
     PG 안전 규칙(2026-11-21): 숫자는 무료로만, 판매 상품에 넣지 않음, 로또·추첨·당첨 같은 말 금지. 서버 LUCKY_NUMS=0 이면 숨김 */
  var NUMS_ON = true;
  function luck(me, r){
    var seed = [me.y, me.m, me.d, me.unknown ? 'u' : me.hour + ':' + me.minute, today(), 'v2luck'].join('|');
    var rand = SHARE.mulberry32(SHARE.seedHash(seed));
    function pool(el){ var dg = EL_TEXT[el].num.map(function(n){ return n % 10; }), p = []; for (var i = 1; i <= 50; i++) if (dg.indexOf(i % 10) > -1) p.push(i); return p; }
    function take(p){ var ix = Math.floor(rand() * p.length); return p.splice(ix, 1)[0]; }
    var py = pool(r.yong), ph = pool(r.hee), out = [];
    for (var a = 0; a < 2; a++) out.push({ n:take(py), el:r.yong, k:'y' });
    var h = take(ph.filter(function(x){ return !out.some(function(o){ return o.n === x; }); }));
    out.push({ n:h, el:r.hee, k:'h' });
    out.sort(function(p, q){ return p.n - q.n; });
    var Y = EL_TEXT[r.yong], H = EL_TEXT[r.hee], yd = Y.num.map(function(n){ return n % 10; }).join('·'), hd = H.num.map(function(n){ return n % 10; }).join('·');
    var firstY = true;
    out.forEach(function(o){
      if (o.k === 'h') o.why = '두 번째로 나를 돕는 ' + EL_SHORT[r.hee] + ' 기운의 숫자예요. 끝자리가 ' + hd + '인 숫자 중에서 골랐어요.';
      else if (firstY){ firstY = false; o.why = '사주에 가장 필요한 ' + EL_SHORT[r.yong] + ' 기운의 숫자예요. 끝자리가 ' + yd + '인 숫자가 이 기운에 속해요.'; }
      else o.why = '같은 ' + EL_SHORT[r.yong] + ' 기운에서 오늘 날짜로 하나 더 골랐어요.';
    });
    return { nums:out, el:Y, hee:H };
  }

  /* ---------------- 신살 판정 ---------------- */
  var GRP_DOHWA = { 2:3, 1:6, 0:9, 3:0 }, GRP_YEOKMA = { 2:8, 1:11, 0:2, 3:5 };
  var HONG = [6, 6, 2, 7, 4, 4, 10, 9, 0, 8];
  var BAEKHO = ['갑진', '을미', '병술', '정축', '무진', '임술', '계축'], GOEGANG = ['경진', '경술', '임진', '임술', '무술'];
  var CHEON = [[1,7],[0,8],[11,9],[11,9],[1,7],[0,8],[1,7],[2,6],[5,3],[5,3]];
  var STEM_K = ['갑','을','병','정','무','기','경','신','임','계'], BR_K = ['자','축','인','묘','진','사','오','미','신','유','술','해'];
  function salCheck(key, r){
    var P = r.pillars, keys = ['year', 'month', 'day', 'hour'].filter(function(k){ return P[k]; });
    function at(brs){ return keys.filter(function(k){ return brs.indexOf(P[k].br) > -1; }); }
    var targets = [], has = [], pil = null;
    if (key === 'dohwa' || key === 'yeokma'){
      var M = key === 'dohwa' ? GRP_DOHWA : GRP_YEOKMA;
      targets = [M[P.year.br % 4], M[P.day.br % 4]].filter(function(v, i, a){ return a.indexOf(v) === i; });
      has = at(targets);
    } else if (key === 'hongyeom'){ targets = [HONG[P.day.stem]]; has = at(targets); }
    else if (key === 'cheoneul'){ targets = CHEON[P.day.stem]; has = at(targets); }
    else if (key === 'munchang'){ targets = [MUNCH[P.day.stem]]; has = at(targets); }
    else if (key === 'baekho'){ pil = BAEKHO; has = keys.filter(function(k){ return BAEKHO.indexOf(P[k].name) > -1; }); }
    else if (key === 'goegang'){ pil = GOEGANG; has = GOEGANG.indexOf(P.day.name) > -1 ? ['day'] : []; }
    var next = null, y0 = new Date().getFullYear();
    for (var y = y0 + 1; y < y0 + 61 && !next; y++){
      var br = ((y - 4) % 12 + 12) % 12, st = ((y - 4) % 10 + 10) % 10;
      if (pil ? pil.indexOf(STEM_K[st] + BR_K[br]) > -1 : targets.indexOf(br) > -1) next = y;
    }
    return { has:has, next:next };
  }

  /* ---------------- 화면 ---------------- */
  var V = {};

  /* ---------------- 홈 (2026-12-11 달빛 서고 개편) ----------------
     소율: "카테고리 중 따라가기 내용이 제일 중요" → 맨 위에 캐릭터별 무료 '따라가기' 카드를 넘겨 보며 바로 들어가게 한다.
     그다음 2열(우니의 편지 = 오늘 운세 · 조아의 복주머니 = 시크릿 넘버) → 리포트 서가 → 빠른 메뉴 → 캐릭터 이야기 */
  var FOLLOW = [ { c:0, k:'life' }, { c:1, k:'love' }, { c:2, k:'money' }, { c:3, k:'dream' } ];
  function followHref(f, me){
    var p = PROD[f.k], to = FL[f.k] ? p.href.replace(/^#\//, '') + '?s=1' : p.href.replace(/^#\//, '');
    return me ? '#/' + to : '#/birth?next=' + encodeURIComponent(to);
  }
  function letterOf(me, r){ try { return DAILY.today(me, r, new Date()); } catch(e){ return null; } }
  /* ===== 12-15 소율 '홈 첫 화면이 복잡함 · 아이콘 헷갈림 · 그림이 뭔지 내려야 보임' → 홈 다시 짜기(home4) =====
     고르는 단계는 하나: '무엇이 궁금한지' 그림 카드 4장(캐릭터 얼굴 + 주제 이름) → 누르면 바로 그 캐릭터 따라가기(무료).
     맨 위 아이콘 줄(QICO) · 분야 탭(HCAT) · 캐릭터 얼굴 탭 + 큰 넘김 카드(오늘의 부름)는 홈에서 뺐다.
     매일 무료는 '그림 + 이름' 칸 하나로 모음(뜻이 바로 보이게). 행운 숫자는 전부 무료(결제 줄에 엮지 않음) */
  var TOPIC = [
    { f:0, t:'평생 사주', s:'타고난 성격과 큰 흐름' },
    { f:1, t:'연애 · 궁합', s:'인연이 오는 때와 사람' },
    { f:2, t:'재물 · 일', s:'돈이 모이는 때 · 커리어' },
    { f:3, t:'꿈해몽', s:'어젯밤 꿈 풀이' }
  ];
  function topicGrid(me){
    return '<nav class="h4top" aria-label="궁금한 주제 고르기">' + TOPIC.map(function(o){ var f = FOLLOW[o.f], c = CAST[f.c];
      var HIMG = { reader:['v2-reader-home', '50% 22%'] }, hi = HIMG[c.id];   /* 2026-12-20 소율: 홈 평생 사주 카드만 별가루 그릇 천계신녀 그림으로 */
      return '<a class="h4t" href="' + followHref(f, me) + '" data-tv="follow_' + c.id + '" style="--acc:var(--c-' + c.id + ')">' + pic(hi ? hi[0] : c.img, '', 'object-position:' + (hi ? hi[1] : c.pos)) +
        '<i class="pfree' + (f.k === 'dream' ? ' day' : '') + '">' + (f.k === 'dream' ? '하루 1번 무료' : '부분 무료') + '</i>' +   /* 2026-12-20 소율 6-1: 무료 → 유료로 이어지는 풀이는 '부분 무료' */
        '<span class="h4tx"><small>' + esc(c.short) + '</small><b>' + o.t + '</b><span>' + o.s + '</span></span>' +
        '<em class="h4go">' + (f.k === 'dream' ? '꿈 들려주기' : '무료 풀이부터') + ARR + '</em></a>'; }).join('') + '</nav>';
  }
  /* 2026-12-15 소율: 달력으로 좋은 날 받는 '중요한 날 잡기'를 홈 첫 화면에 바로 보이게(전엔 맨 아래 '더 알아보기' 안에만 있었음) */
  function dayCard(me){
    /* 2026-12-23 소율: 그림자·작은 달력 그림 카드 → 오늘부터 7일을 진짜로 계산해 보여 주는 카드.
       날짜는 #/day 첫 화면(개업 기준)과 같은 셈이라 눌러 들어가도 같은 날이 좋은 날로 나온다 */
    var r = calc(me), t0 = new Date(), on = !!(r && window.TAEKIL), week = '', near = null;
    for (var i = 0; i < 60; i++){
      if (i >= 7 && (!on || near)) break;
      var d = new Date(t0.getFullYear(), t0.getMonth(), t0.getDate() + i), good = on && TAEKIL.scoreDay(me, r, 'open', d).tier === 'good';
      if (good && !near) near = d;
      if (i < 7) week += '<li class="' + (good ? 'good' : '') + '"><small>' + (i ? WK[d.getDay()] : '오늘') + '</small><b>' + d.getDate() + '</b>' + (good ? '<span class="vh">좋은 날</span>' : '') + '</li>';
    }
    return '<a class="dayx" href="#/day" data-tv="day_home">' +
      '<span class="dxh"><span><b>좋은 날 받기</b><small>개업, 이사, 계약, 결혼할 날을 내 사주로 골라요</small></span></span>' +
      '<ul class="dxw">' + week + '</ul>' +
      '<span class="dxf"><span>' + (near ? '개업하기 좋은 가장 가까운 날 <b>' + (near.getMonth() + 1) + '월 ' + near.getDate() + '일 (' + WK[near.getDay()] + ')</b>' : on ? '두 달 안의 추천일을 달력에서 확인해요' : '생일을 넣으면 좋은 날이 표시돼요') + '</span>' +
      '<small>3개월 무료, 1년 상세 <em>' + wonS(V2P.dayp) + '</em></small></span><span class="dxb">' + (on ? '좋은 날 더 보기' : '내 좋은 날 찾기') + ARR + '</span></a>';
  }
  /* 매일 무료: 아이콘 대신 그 화면에 실제로 나오는 그림 + 또렷한 이름 */
  var FREEG = [
    ['#/charm', 'ic-charm', '오늘 부적', '50% 50%'],   /* 2026-12-20 소율: 봉투 · 펼친 부채 · 구미호의 전생 거울을 칸에 꽉 차게(ic-* 정사각 그림) */
    ['#/tti', '🐯', '띠별 운세'],
    ['#/tarot/one', 'tarot-back', '타로 한 장', '50% 50%'],
    ['#/draw', 'ic-fan', '부채 뽑기', '50% 50%'],
    ['#/star', 'v2-star-ld', '별자리', '50% 12%'],
    ['#/tj', 'v2-2027', '2027 토정비결', '50% 62%', 1],
    ['#/rit', 'v2-face-unijoa', '오늘 개운법', '50% 40%'],
    ['#/past', 'ic-mirror', '구미호 거울', '50% 50%']   /* 2026-12-20 소율: 전생 체험 → '구미호 거울'(야화가 비춰 줌) */
  ];
  function freeGrid(){
    return '<nav class="h4free" aria-label="매일 무료">' + FREEG.map(function(q){
      var pic = /\.|-/.test(q[1]) ? img(q[1], '', 'object-position:' + q[3]) : '<span class="emo" aria-hidden="true">' + q[1] + '</span>';
      return '<a href="' + q[0] + '"><i aria-hidden="true">' + pic + (q[4] ? '<b class="pfb">부분 무료</b>' : '') + '</i><span>' + q[2] + '</span></a>'; }).join('') + '</nav>';
  }
  V.home = function(){
    var me = getMe(), r = calc(me), L = me && r ? luck(me, r) : null, D = me && r ? letterOf(me, r) : null;
    var opened = ls('v2_pouch') === today(), read = ls('v2_letter') === today();
    var nums = L && NUMS_ON ? L.nums.map(function(o, i){ return '<span class="num" style="--i:' + i + '">' + o.n + '</span>'; }).join('') : '';
    var dt = new Date(), dlabel = (dt.getMonth() + 1) + '월 ' + dt.getDate() + '일 ' + '일월화수목금토'.charAt(dt.getDay()) + '요일';
    var uni = '<article class="dcard uni" style="--acc:var(--c-unijoa)"><span class="dimg">' + img('v2-uni', '편지를 든 우니') + '</span>' +
      '<span class="dt"><small>우니의 편지 · 오늘 운세</small>' +
      (D ? (read ? '<b class="dl">' + esc(D.head) + '</b><span class="score"><em>' + D.total + '</em>점</span>' : '<b class="dl">새벽에 온 편지 한 통</b>') +
           '<button type="button" class="dbtn" data-act="letter">' + (read ? '편지 다시 보기' : '편지 펼치기') + '</button>'
         : '<b class="dl">매일 새벽, 좋은 말 한 줄</b><a class="dbtn" href="#/birth?next=">생년월일 넣기</a>') + '</span></article>';
    var joa = '<article class="dcard joa' + (opened ? ' open' : '') + '" style="--acc:var(--c-joa)"><span class="dimg">' + img('v2-joa', '복주머니를 안은 조아') + '<span class="burst" aria-hidden="true">' + [0,1,2,3,4,5,6,7].map(function(i){ return '<i style="--i:' + i + '"></i>'; }).join('') + '</span></span>' +
      '<span class="dt"><small>조아의 복주머니 · 행운 숫자</small>' +
      (L ? (NUMS_ON ? '<span class="nums" aria-live="polite">' + (opened ? nums : '<span class="num q">?</span><span class="num q">?</span><span class="num q">?</span>') + '</span>' : '<b class="dl">오늘의 색·방향</b>') +
           (opened ? '<a class="dbtn" href="#/lucky">왜 이 숫자일까</a>' : '<button type="button" class="dbtn" data-act="pouch">복주머니 열기</button>')
         : '<b class="dl">오늘의 숫자 세 개</b><a class="dbtn" href="#/birth?next=lucky">무료로 받기</a>') + '</span></article>';
    var shelf = HOME_REPORTS.filter(function(k){ return !SOON[k]; }).map(function(k){
      var p = PROD[k], c = CAST[(FL[k] || FL_DUO).cast];
      return '<a class="book" href="' + p.href + '" style="--acc:var(--c-' + c.id + ')"><span class="cov">' + img(p.img, '', '') + '<em>' + esc(c.short) + '</em></span><small>' + esc(p.cat) + '</small><b>' + esc(p.title) + '</b><span class="pr"><i>부분 무료 · 무료 풀이 먼저</i>' + p.price + '</span></a>';
    }).join('');
    /* 더 알아보기: 위에 없는 것만(토정 · 전생은 매일 무료 칸으로 옮김) */
    var MORE = [['#/r/one', 'ask', '問', '고민 하나', '되는지 · 언제인지 · ' + wonS(V2P.one), 0], ['#/r/duo', 'knot', '合', '두 사람 궁합', '생일 둘로 보는 우리 사이', 1], ['#/r/career', 'brief', '職', '커리어 시기', '이직 · 합격 · 창업', 2], ['#/r/reunion', 'knot', '緣', '재회 궁합', '다시 이어질까', 1],
      ['#/r/child', 'baby', '子', '자녀운', '아이는 언제 올까', 0], ['#/day', 'cal', '日', '중요한 날 잡기', '개업 · 이사 · 계약', 2], ['#/rank', 'bars', '順', '2027 운 순위', '친구랑 비교', 2], ['#/lucky', 'star', '數', '오늘의 행운 숫자', '무료 · 매일 자정에 새로', 4]];
    function gtile(q){ var c = CAST[q[5]]; return '<a href="' + q[0] + '" class="gt" style="--acc:var(--c-' + c.id + ')"><span class="wm" aria-hidden="true">' + q[2] + '</span><i aria-hidden="true">' + ico(q[1]) + '</i><b>' + q[3] + '</b><small>' + q[4] + '</small><em>보기' + ARR + '</em></a>'; }
    var hero = '<section class="h4hero">' +
      '<h1>' + (me ? esc(callName(me)) + ',<br>무엇이 궁금하세요?' : '생년월일 하나로 보는<br>내 사주 · 오늘 운세') + '</h1>' +
      '<p>' + (me ? '고르면 그 풀이꾼이 무료 풀이부터 들려줘요.' : '궁금한 것을 고르면 무료 풀이부터 바로 시작해요.') + '</p></section>';
    var today4 = '<section class="sec ujsec" aria-labelledby="dh"><div class="ujhd"><span class="ujfaces" aria-hidden="true">' + img('v2-face-unijoa', '') + '</span><div><h2 class="h2" id="dh">우니 · 조아의 오늘</h2><p>매일 자정에 새로 챙겨 둬요. 언제나 무료예요.</p></div></div>' +
      '<div class="daily">' + uni + joa + '</div></section>';
    return '<div class="scr home3 home4">' +
      '<header class="top"><span class="logo ujlogo">우니조아</span><nav class="hnav">' + HN(1) + '</nav></header>' +
      hero + topicGrid(me) + dayCard(me) + invBanner() + today4 +
      '<section class="sec">' + h2('매일 무료로 가볍게') + freeGrid() + '</section>' +
      (me ? '' : freeSajuCard()) +
      newRow() +
      '<section class="sec">' + h2('많이 보는 사주 풀이') + '<p class="note" style="margin:-6px 0 14px">모두 무료 풀이부터 보고, 마음에 들 때만 열어요. <a href="#/sample">풀이 샘플 미리 보기</a></p><div class="shelf">' + shelf + '</div>' + dealHTML() + '</section>' +
      magoHome() +
      '<section class="sec">' + h2('더 알아보기') + '<div class="quick gq">' + MORE.map(gtile).join('') + '</div></section>' +
      (KCH ? '<section class="sec"><a class="row dash" href="' + KCH + '" target="_blank" rel="noopener" data-act="kakao"><span class="t"><b>우니조아 소식을 카톡으로</b><small>새 풀이와 절기 소식을 보내 드려요</small></span><em>채널 추가</em></a></section>' : '') +
      foot() + '</div>';
  };
  /* 아이콘(8번 피드백): 한자 대신 뜻이 보이는 선 그림. stroke = currentColor */
  var ICO = {
    pen:'<path d="M4 20l.9-4L15.8 5.1a1.9 1.9 0 0 1 2.7 0l.4.4a1.9 1.9 0 0 1 0 2.7L8 19.1 4 20z"/><path d="M14 7l3 3"/>',
    user:'<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20.5c1.4-3.6 4.2-5.5 7.5-5.5s6.1 1.9 7.5 5.5"/>', share:'<path d="M12 3v12"/><path d="M7.5 7.5 12 3l4.5 4.5"/><path d="M5 12v6.5A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V12"/>', gift:'<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8.5h14V12M12 8v12.5M12 8c-1.5-3.5-5.5-4-5.5-1.5S10 8 12 8zm0 0c1.5-3.5 5.5-4 5.5-1.5S14 8 12 8z"/>',
    ask:'<path d="M5 5h14a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 16h-7l-4.5 3.5V16H5a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 5 5z"/><path d="M10 9.2a2 2 0 1 1 2.6 1.9c-.4.2-.6.5-.6.9v.4M12 14.2v.1"/>',
    hexa:'<path d="M5 6h14M5 10h5.5M13.5 10H19M5 14h14M5 18h5.5M13.5 18H19"/>',
    brief:'<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5M3.5 12.5h17"/>',
    knot:'<path d="M3 16c3 0 4-8 8-8s3 8 7 8 3-3 3-3"/><circle cx="11" cy="12" r="2.6"/>',
    baby:'<circle cx="12" cy="10" r="5"/><path d="M10 9.5h.01M14 9.5h.01M10.3 12c1 .8 2.4.8 3.4 0M7 19c1.4-1.4 3.1-2 5-2s3.6.6 5 2"/>',
    cal:'<rect x="4" y="5.5" width="16" height="14" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/><path d="m10 14.5 1.5 1.5 3-3"/>',
    bars:'<path d="M5 20v-6M10 20V9M15 20v-8M20 20V5"/>',
    mirror:'<ellipse cx="12" cy="9.5" rx="5.5" ry="6.5"/><path d="M12 16v4.5M9 20.5h6M10 7.5c.6-1 1.4-1.5 2.5-1.6"/>',
    star:'<path d="M12 3.5l2.4 5.1 5.6.6-4.2 3.8 1.2 5.5L12 15.7l-5 2.8 1.2-5.5L4 9.2l5.6-.6z"/>',
    charm:'<rect x="7" y="3.5" width="10" height="17" rx="1"/><path d="M9.5 7.5h5M12 7.5v9M9.5 12h5M9.5 16.5h5"/>',
    sun:'<circle cx="12" cy="12" r="3.6"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M5.6 18.4l1.6-1.6M16.8 7.2l1.6-1.6"/>'
  };  /* ===== 12-13 소율 '고칠 점 · 가져올 점 다 적용' — 홈 맨 위 아이콘 줄 · 분야 탭 · 생일 전 무료 사주 카드 · 새로 나온 풀이 ===== */
  ICO.bag = '<path d="M6 8h12l1 12.5H5z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>';
  ICO.key = '<circle cx="8" cy="15.5" r="4"/><path d="m11 12.7 8.5-8.5M16 7.7l2.8 2.8"/>';
  ICO.doc = '<path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4M10 12h5M10 15.5h5"/>';
  ICO.lock = '<rect x="5.5" y="10.5" width="13" height="10" rx="2"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/>';
  ICO.trash = '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13.5h9l1-13.5"/>';
  ICO.out = '<path d="M14 4H6v16h8M10.5 12H20M16.5 8.5 20 12l-3.5 3.5"/>';
  ICO.link = '<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.300l-1.200 1.200"/><path d="M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1.200-1.200"/>';
  var CHV = '<svg class="chv" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
  ICO.cardi = '<rect x="5.5" y="3.5" width="13" height="17" rx="2"/><path d="M12 8.2l1.2 2.4 2.6.4-1.9 1.8.5 2.6L12 14.2l-2.4 1.2.5-2.6-1.9-1.8 2.6-.4z"/>';
  ICO.fan = '<path d="M12 20 4 9a10 10 0 0 1 16 0z"/><path d="M12 20 8.5 6.6M12 20l3.5-13.4M12 20V6"/>';
  ICO.conste = '<circle cx="5" cy="17" r="1.3"/><circle cx="10" cy="9" r="1.3"/><circle cx="15.5" cy="13" r="1.3"/><circle cx="19.5" cy="5" r="1.3"/><path d="M6 16l3.3-6M11.1 9.8l3.3 2.4M16.2 12l2.7-5.9"/>';
  /* ===== 2026-12-23 소율: 사주 카드 새 디자인 =====
     sajuTiles = 여덟 글자(명식) 타일, elRing = 나무→불→흙→쇠→물 다섯 빛기둥. 높이 = 글자 수, 누르면 그 기운 설명.
     홈(생일 전 예시) · 마이(내 사주) · 리포트/샘플(elBars)이 같은 조각을 쓴다. 클래스에 .top 을 쓰지 말 것(머리줄 .top 규칙과 겹쳐 예전 카드의 구슬이 어긋났다) */
  var EL_PW = ['시작하고 키워 가는 힘이에요.', '드러내고 표현하는 힘이에요.', '품고 버텨 내는 힘이에요.', '자르고 정리하는 힘이에요.', '헤아리고 스며드는 힘이에요.'];
  function sajuTiles(r){
    var P = r.pillars;
    return '<div class="sjg" role="group" aria-label="여덟 글자">' + [['year', '태어난 해'], ['month', '달'], ['day', '날'], ['hour', '시간']].map(function(q){
      var p = P[q[0]];
      function t(el, k, h, me){ return '<span class="sjx e' + el + (me ? ' ilg' : '') + '"><b>' + k + '</b><i lang="zh-Hant">' + h + '</i></span>'; }
      return '<div class="sjc1' + (q[0] === 'day' ? ' sjme' : '') + '"><small>' + (q[0] === 'day' ? '날, 나' : q[1]) + '</small>' + (p ? t(p.sEl, p.name.charAt(0), p.hanja.charAt(0), q[0] === 'day') + t(p.bEl, p.name.charAt(1), p.hanja.charAt(1)) : '<span class="sjx no">모름</span><span class="sjx no">모름</span>') + '</div>';
    }).join('') + '</div>';
  }
  /* 2026-12-23 소율: 고리·구슬·달 모두 아쉽다 → 다섯 기운을 오로라 빛기둥으로. 기둥 높이 = 글자 수(0 이면 불씨만), 누르면 설명 */
  function elRing(r){
    var mx = Math.max.apply(null, r.cnt), on = r.cnt.indexOf(mx);
    return '<div class="wux"><div class="wxm" role="group" aria-label="다섯 기운">' + EL_K.map(function(k, i){ var n = r.cnt[i];
        return '<button type="button" data-wux="' + i + '" class="e' + i + (n ? '' : ' nil') + '" aria-pressed="' + (i === on) + '" aria-label="' + k + ' 기운 ' + n + '개"><span class="ray" aria-hidden="true"><i style="--h:' + (n ? Math.round(24 + 76 * n / mx) : 0) + '%;--i:' + i + '"></i></span><b>' + k + '</b><small>' + n + '</small></button>'; }).join('') + '</div>' +
      '<div class="wxt" aria-live="polite">' + EL_K.map(function(k, i){
        var n = r.cnt[i], tag = i === r.yong ? '나에게 필요한 기운' : n === mx ? '가장 많은 기운' : !n ? '비어 있는 기운' : '';
        return '<div class="e' + i + '" data-wxt="' + i + '"' + (i === on ? '' : ' hidden') + '><b>' + k + ' ' + n + '개</b>' + (tag ? '<em>' + tag + '</em>' : '') + '<p>' + EL_PW[i] + '</p></div>'; }).join('') + '</div></div>';
  }
  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-wux]'); if (!b) return; var w = b.closest('.wux');
    w.querySelectorAll('[data-wux]').forEach(function(x){ x.setAttribute('aria-pressed', x === b); });
    w.querySelectorAll('[data-wxt]').forEach(function(x){ x.hidden = x.dataset.wxt !== b.dataset.wux; });
  });
  /* 생일 넣기 전: 가상 인물 샘플의 실제 엔진 값 */
  function freeSajuCard(){
    var r = calc(SAMPLE_ME), I = ILGAN[r.pillars.day.stem];
    return '<section class="sec fsaju">' + h2('내 사주엔 어떤 기운이 많을까') +
      '<article class="sjcard"><div class="sjart">' + img('scene-reader-pillars', '') + '<span class="sjtag">예시 사주</span><div class="sjt"><b>' + I.img + ' 같은 사람</b><p>' + I.kw.slice(0, 3).map(function(k){ return '<span>' + k + '</span>'; }).join('') + '</p></div></div>' +
      sajuTiles(r) + elRing(r) + '<a class="btn" href="#/birth?next=">내 사주 무료로 보기' + ARR + '</a></article></section>';
  }
  /* 새로 나온 풀이: 진짜 출시일 기준 14일 동안만 NEW */
  var NEWS = [['#/tarot', 'v2-reader-tarot', '직접 섞고 뽑는 타로', '2026-12-13'], ['#/sal', 'v2-mago', '마고할매의 살풀이', '2026-12-13'], ['#/tti', 'scene-unijoa-pouch', '오늘의 띠별 운세', '2026-12-14'], ['#/r/y2027', 'v2-2027', '프리미엄 2027 신년운세', '2026-12-14']];
  function newRow(){ var t = new Date(today()).getTime();
    return '<section class="sec">' + h2('새로 나온 풀이') + '<div class="newrow">' + NEWS.map(function(n){ var d = (t - new Date(n[3]).getTime()) / 864e5, isNew = d >= -1 && d < 14;
      return '<a class="nwc" href="' + n[0] + '"><span class="nwi">' + img(n[1], '') + (isNew ? '<em>NEW</em>' : '') + '</span><b>' + n[2] + '</b></a>'; }).join('') + '</div></section>'; }

  function ico(k){ return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (ICO[k] || ICO.star) + '</svg>'; }
  /* ---------------- 2026-12-11 23시 소율: 전생 체험 (무료 · 금빛 연출) ----------------
     값은 모두 내 여덟 글자에서 나온다: 시대 = 일간·년지, 신분 = 일간 오행 × 일지, 재능 = 가장 많은 기운, 인연 = 일지 육합 띠,
     가져온 물건 = 용신, 지금과의 고리 = jobRank 1순위. '이번 생 숙제'만 평생 사주(유료)에서 열린다 */
  var PAST_ERA = ['신라 서라벌', '백제 사비성', '고구려 국내성', '발해 상경', '고려 개경', '고려 벽란도 포구', '조선 한양', '조선 동래 포구'];
  var PAST_ROLE = [
    [['약초를 캐던 의원', '醫員'], ['아이들을 가르치던 서당 훈장', '訓長'], ['궁궐 정원을 돌보던 원정', '園丁']],
    [['궁중 잔치의 악사', '樂師'], ['단청을 그리던 화원', '畫員'], ['등불 축제를 이끌던 연희패 우두머리', '演戲']],
    [['가마에 불을 지키던 도공', '陶工'], ['큰 객주를 꾸리던 상인', '客主'], ['마을 곳간을 지키던 촌주', '村主']],
    [['왕의 곁을 지키던 무관', '武官'], ['금박 장신구를 만들던 장인', '金匠'], ['송사를 가리던 관리', '刑吏']],
    [['비단길을 오가던 역관', '譯官'], ['별을 읽던 관상감 관원', '觀象'], ['먼 바다를 건너던 선장', '船長']]];
  var PAST_TXT = [
    '사람을 살리고 키우는 일을 했어요. 누군가 아프거나 길을 잃으면 가장 먼저 당신을 찾아왔어요.',
    '사람들의 눈과 귀를 즐겁게 했어요. 당신이 들어서면 자리가 환해진다는 말을 늘 들었어요.',
    '사람과 물건이 모이는 자리를 지켰어요. 믿을 만하다는 이름 하나로 평생을 살았어요.',
    '흐트러진 것을 바로잡고 끝을 맺는 일을 했어요. 말보다 결과로 증명하던 사람이었어요.',
    '먼 곳의 말과 소식을 잇는 일을 했어요. 남들이 모르는 것을 먼저 알아채던 사람이었어요.'];
  var PAST_TAL = ['기르고 가르치는 손', '사람을 끄는 말과 빛', '버티고 모으는 힘', '끝맺는 결단', '읽고 꿰뚫는 눈'];
  var PAST_ITEM = ['손때 묻은 약초 주머니', '붉은 비단 등불', '흙빛 찻사발', '은빛 노리개', '먹 향 밴 붓 한 자루'];
  function pastOf(r){
    var y = r.pillars.year && r.pillars.year.bh ? brIdx(r.pillars.year.bh) : 0, b = brIdx(r.pillars.day.bh), sh = String(r.pillars.day.sh || '').charCodeAt(0) || 0;
    var role = PAST_ROLE[r.dEl][(b < 0 ? 0 : b) % 3], top = 0; for (var i = 1; i < 5; i++) if (r.cnt[i] > r.cnt[top]) top = i;
    var hap = b < 0 ? 0 : [1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2][b], job = jobRank(r)[0];
    return { era:PAST_ERA[(sh + Math.max(y, 0)) % 8], role:role[0], han:role[1], txt:PAST_TXT[r.dEl], tal:PAST_TAL[top], tie:TTI[hap] + '로 태어난 사람', item:PAST_ITEM[r.yong], weak:EL_K[weakEl(r)], job:job ? job[0] : '' };
  }
  function dust(n, seed){ var h = ''; for (var i = 0; i < n; i++){ var a = (i * 37 + (seed || 7)) % 100; h += '<i style="--x:' + a + '%;--d:' + (i * .45 % 5).toFixed(2) + 's;--t:' + (4 + i % 4) + 's;--s:' + (2 + i % 3) + 'px;--w:' + ((i % 2 ? -1 : 1) * (6 + i % 18)) + 'px"></i>'; } return '<span class="gdust" aria-hidden="true">' + h + '</span>'; }
  /* 2026-12-13 소율: 전생 거울 배경을 '전생의 문' 그림처럼 — 대리석 아치 회랑 너머 보름달 · 안개 낀 산 · 물에 비친 달빛.
     GPT 배경 그림(v2-past-bg.webp)이 오면 PAST_IMG=true 로 바꾸면 그림이 위에 깔린다. 그 전엔 SVG로 같은 구도를 그린다 */
  var PAST_IMG = true;
  function pastBG(){
    return '<div class="pastbg" aria-hidden="true">' + (PAST_IMG ? img('v2-past-bg', '') : '') +
      '<svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice"><defs>' +
        '<linearGradient id="pbSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140c24"/><stop offset=".45" stop-color="#3a2650"/><stop offset=".62" stop-color="#6b4a6e"/><stop offset=".7" stop-color="#2a1d3a"/><stop offset="1" stop-color="#0d0815"/></linearGradient>' +
        '<radialGradient id="pbMoon" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6e0"/><stop offset=".7" stop-color="#f1dcb4"/><stop offset="1" stop-color="#d9bf93"/></radialGradient>' +
        '<radialGradient id="pbGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="rgba(255,226,170,.45)"/><stop offset="1" stop-color="rgba(255,226,170,0)"/></radialGradient>' +
        '<linearGradient id="pbCol" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2b2033"/><stop offset=".45" stop-color="#8a7a72"/><stop offset=".6" stop-color="#b9a891"/><stop offset="1" stop-color="#3a2d3c"/></linearGradient>' +
        '<linearGradient id="pbWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2a4e"/><stop offset="1" stop-color="#0d0815"/></linearGradient>' +
      '</defs>' +
      '<rect width="390" height="844" fill="url(#pbSky)"/>' +
      '<g fill="#fff3d6" class="pbstar"><circle cx="90" cy="150" r="1.1"/><circle cx="300" cy="120" r="1.3"/><circle cx="250" cy="210" r=".9"/><circle cx="120" cy="250" r="1"/><circle cx="320" cy="300" r=".8"/><circle cx="80" cy="330" r="1.2"/></g>' +
      '<circle cx="195" cy="395" r="230" fill="url(#pbGlow)"/>' +
      '<path d="M0 520 L50 470 L95 495 L150 440 L205 488 L262 452 L318 500 L362 470 L390 486 L390 600 L0 600Z" fill="#5a4366" opacity=".7"/>' +
      '<path d="M0 560 L70 520 L130 548 L200 510 L268 546 L330 522 L390 540 L390 620 L0 620Z" fill="#33253f" opacity=".92"/>' +
      '<path d="M0 600 Q195 585 390 600 V620 H0Z" fill="#1d1428" opacity=".8"/>' +
      '<rect y="612" width="390" height="232" fill="url(#pbWater)"/>' +
      '<g class="pbref"><ellipse cx="195" cy="640" rx="70" ry="3" fill="#f6e3bb" opacity=".45"/><ellipse cx="195" cy="662" rx="52" ry="2.4" fill="#f6e3bb" opacity=".32"/><ellipse cx="195" cy="688" rx="80" ry="2" fill="#f6e3bb" opacity=".2"/><ellipse cx="195" cy="716" rx="40" ry="1.6" fill="#f6e3bb" opacity=".16"/></g>' +
      '<g>' +
        '<path d="M8 140 H44 V780 H8Z" fill="url(#pbCol)" opacity=".85"/><path d="M346 140 H382 V780 H346Z" fill="url(#pbCol)" opacity=".85"/>' +
        '<g stroke="#2a2030" stroke-width="1" opacity=".35"><path d="M17 150V770M26 150V770M35 150V770M355 150V770M364 150V770M373 150V770"/></g>' +
        '<path d="M0 118 H52 V140 H0Z M338 118 H390 V140 H338Z" fill="#b9a891" opacity=".8"/>' +
        '<path d="M0 0 H390 V118 H340 Q195 -10 50 118 H0Z" fill="#1a1222" opacity=".96"/>' +
        '<path d="M50 118 Q195 -10 340 118" fill="none" stroke="#c9b48f" stroke-width="3" opacity=".55"/>' +
        '<path d="M0 780 H390 V844 H0Z" fill="#100a17"/><path d="M0 780 H390" stroke="#b9a891" stroke-width="1.5" opacity=".35"/>' +
      '</g>' +
      '<g class="pbblos"><path d="M390 380 Q360 400 344 440 Q336 470 350 500" fill="none" stroke="#4a3040" stroke-width="2.4"/>' +
        '<g fill="#efc2d6" opacity=".85"><circle cx="356" cy="398" r="5"/><circle cx="346" cy="420" r="4.5"/><circle cx="360" cy="430" r="4"/><circle cx="340" cy="446" r="5"/><circle cx="352" cy="462" r="4"/><circle cx="344" cy="482" r="4.5"/><circle cx="366" cy="414" r="3.4"/></g></g>' +
      '</svg><span class="pbveil"></span></div>';
  }
  V.past = function(s){
    var me = getMe(), r = calc(me); if (!r) return V.soon('past');
    var head = back('구미호 거울 · 전생', '#/') + pastBG();
    if (+s !== 1){
      var zod = '子丑寅卯辰巳午未申酉戌亥'.split('').map(function(c, i){ return '<i style="--i:' + i + '"><b>' + c + '</b></i>'; }).join('');
      /* 2026-12-23 소율: 최신 게임처럼 쫄깃한 손맛 → 누르면 거울이 쑥 눌리고, 열두 띠 글자가 하나씩 켜지며 차오르다가, 다 차면 한 번 움츠렸다 터진다 */
      return '<div class="scr past pastmir">' + dust(20, 3) + head +
        '<h1>천 년 전,<br>당신은 누구였을까요</h1><p class="lede">' + esc(callName(me)) + '의 여덟 글자에는 지난 생의 흔적이 조금 남아 있어요. 야화가 거울에 비춰 드릴게요.</p>' +
        '<button type="button" class="mir" id="mirror" aria-label="거울을 길게 눌러 전생 비추기"><span class="mrb"><span class="mrz" aria-hidden="true">' + zod + '</span>' +
        '<span class="mrg">' + img('v2-yahwa', '') + '<span class="mrm"></span><span class="mrh"></span><span class="mrf" aria-hidden="true"><b>前生</b><em>꾹 누르기</em></span></span></span><span class="mrs" aria-hidden="true"></span></button>' +
        '<p class="hint" aria-live="polite">거울을 꾹 누르고 계세요</p><p class="pnote">무료 · 내 생년월일로만 계산해요</p></div>';
    }
    var P = pastOf(r), life = PROD.life;
    /* 2026-12-23 소율: 금테 카드 + 네모 칸 넷 → 그림 위에 큰 제목이 바로 놓이고, 아래에서 어두운 한 장이 올라오는 구성 */
    var rows = [['지난 생의 재능', P.tal], ['그때 나를 도운 사람', P.tie], ['이번 생에 가져온 것', P.item], ['다 못 채운 기운', P.weak + ' 기운']];
    return '<div class="scr past pastr">' + dust(18, 11) + head +
      '<header class="pthd"><span class="pthan" aria-hidden="true">' + P.han + '</span><p class="ptera">' + esc(P.era) + '에서 당신은</p><h1>' + esc(P.role) + '</h1><p class="pttx">' + esc(P.txt) + '</p></header>' +
      '<div class="ptsheet"><dl class="ptdl">' + rows.map(function(x){ return '<div><dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl>' +
      (P.job ? '<section class="ptnow"><small>그래서 지금도</small><b>' + esc(P.job) + '이 잘 맞아요</b><p>' + esc(P.role) + '로 쌓은 감각이 이번 생에도 남아 있어요. 처음 해 보는 일인데 낯설지 않았다면, 그때 익힌 손이 기억하는 거예요.</p></section>' : '') +
      '<section class="ptlock"><div class="ptlh">' + av(CAST[0]) + '<span><small>천계신녀가 이어서 읽어 드려요</small><b>이번 생에 남은 숙제 하나</b></span></div><p class="bl" aria-hidden="true">지난 생에 끝내 말하지 못한 한마디가 있어요. 그 말을 꺼내는 해가 오면 막혀 있던 일이 한꺼번에 풀려요.</p>' +
        '<a class="btn" href="#/r/life" data-act="buy" data-past="1">평생 사주에서 숙제 열기 · ' + life.price + ARR + '</a></section>' +
      '<div class="pact"><button type="button" class="dbtn" data-act="share">전생 공유하기</button><a class="dbtn" href="#/past?again=1">거울 다시 보기</a></div>' + foot() + '</div></div>';
  };
  /* 2026-12-22 소율: '꾹 누르기' 자리에서 폰 브라우저의 이미지 저장 · 복사 메뉴가 뜨지 않게. 꾹 누르는 버튼을 새로 만들면 꼭 이걸 부를 것.
     touchstart 를 막으면 click 이 안 오므로 누르기는 pointer 이벤트로 처리한다(CSS 짝: 뒤에 깔린 그림은 pointer-events:none) */
  function noHold(el){
    el.addEventListener('touchstart', function(e){ if (e.cancelable) e.preventDefault(); }, { passive:false });
    el.addEventListener('contextmenu', function(e){ e.preventDefault(); });
  }
  /* 2026-12-23 소율: 구미호 거울 로딩 — 야화가 거울을 닦고(그림 1) → 거울에 달빛 호수가 고이면(그림 2) → 그 거울 속으로 빨려 들어가 전생의 문 앞에 선다.
     거울 테두리(그림)와 거울 속(문 그림)을 같은 비율·같은 속도로 키워 한 몸처럼 보인다. 끝 장면 = 뒤 화면 배경(.pastbg)과 같은 자리라 이음매가 없다 */
  function foxLD(){
    if (RM || document.querySelector('.ld')) return;
    var W = Math.min(480, innerWidth), H = innerHeight, S = Math.max(W * 1.25, H * .75), L = W / 2 - S * .6,
      MX = L + S * .755, MY = S / .75 * .37, R0 = S * .1, K = Math.hypot(W, H) / R0, done = false, el = document.createElement('div');
    el.className = 'ld foxld'; el.setAttribute('role', 'status');
    el.innerHTML = '<div class="fxc" style="--S:' + S.toFixed(0) + 'px;--L:' + L.toFixed(0) + 'px"><div class="fxs">' + img('st-yahwa-2', '') + img('scene-yahwa-mirror', '') + '</div><div class="fxp">' + img('v2-past-bg', '') + '</div><span class="fxv"></span>' +
      '<div class="fxt"><p>거울을 닦을게요.<br>잠깐, 숨을 고르고요.</p><p>달빛이 고였어요.<br>이제 들어가 볼까요?</p></div><button type="button" class="fxskip">건너뛰기</button></div>';
    el.querySelectorAll('img').forEach(function(i){ i.loading = 'eager'; });
    document.body.appendChild(el);
    var stage = el.querySelector('.fxs'), im = stage.querySelectorAll('img'), port = el.querySelector('.fxp'), tx = el.querySelectorAll('.fxt p');
    function end(){ if (done) return; done = true; el.classList.add('out'); setTimeout(function(){ el.remove(); }, 500); }
    el.querySelector('.fxskip').onclick = end; window.addEventListener('hashchange', end, { once:true });
    function an(e, k, d, t, ez){ return e.animate(k, { duration:d, delay:t, easing:ez || 'ease-out', fill:'both' }); }
    function play(){
      if (done) return;
      var c0 = 'circle(' + R0 + 'px at ' + MX + 'px ' + MY + 'px)', c1 = 'circle(' + R0 * K + 'px at ' + W / 2 + 'px ' + H * .4 + 'px)', dive = 'cubic-bezier(.55,.02,.8,.45)';
      an(im[0], [{ opacity:0 }, { opacity:1 }], 500, 0);
      an(im[0], [{ transform:'scale(1)' }, { transform:'scale(1.07)' }], 2400, 0, 'linear');
      an(tx[0], [{ opacity:0 }, { opacity:1, offset:.22 }, { opacity:1, offset:.8 }, { opacity:0 }], 1900, 150);
      an(im[1], [{ opacity:0 }, { opacity:1 }], 700, 1700);
      an(tx[1], [{ opacity:0 }, { opacity:1, offset:.25 }, { opacity:1, offset:.8 }, { opacity:0 }], 1800, 2000);
      an(port, [{ opacity:0 }, { opacity:1 }], 600, 2900);
      stage.style.transformOrigin = (MX - L) + 'px ' + MY + 'px';
      an(stage, [{ transform:'translate(0,0) scale(1)' }, { transform:'translate(' + (W / 2 - MX) + 'px,' + (H * .4 - MY) + 'px) scale(' + K + ')' }], 1700, 3400, dive);
      an(port, [{ clipPath:c0 }, { clipPath:c1 }], 1700, 3400, dive);
      an(port.firstChild, [{ transform:'scale(1.5)' }, { transform:'scale(1)' }], 2000, 3400, 'cubic-bezier(.3,0,.2,1)');
      setTimeout(end, 5450);
    }
    var ok = false, go = function(){ if (!ok){ ok = true; play(); } };
    Promise.all(Array.prototype.map.call(el.querySelectorAll('img'), function(i){ return i.decode ? i.decode().catch(function(){}) : 0; })).then(go); setTimeout(go, 2500);
  }
  V.past.bind = function(s, again){
    if (+s === 1){
      var b = $app.querySelector('[data-past]'); if (b) b.onclick = function(e){ e.preventDefault(); track('past_life_unlock'); sheetOpen('life'); };
      track('view_past_life'); return;
    }
    var m = document.getElementById('mirror'); if (!m) return; if (!again) foxLD();
    var p = 0, t0 = 0, raf = 0, down = false, done = false, lit = 0, DUR = RM ? 300 : 900, Z = m.querySelectorAll('.mrz i'), hint = $app.querySelector('.past .hint');
    function setP(v){ p = v; m.style.setProperty('--p', v.toFixed(3));
      var n = Math.min(12, Math.floor(v * 12.01)); if (n > lit) buzz(6 + n); if (n !== lit){ lit = n; Z.forEach(function(z, i){ z.classList.toggle('on', i < n); }); } }
    function ring(big){ if (RM) return; var r = document.createElement('i'); r.className = 'mrr' + (big ? ' big' : ''); m.appendChild(r); setTimeout(function(){ r.remove(); }, 900); }
    function open(){
      if (done) return; done = true; down = false; setP(1); m.classList.remove('hold'); m.classList.add('boom'); buzz([12, 60, 45]);
      var veil = document.createElement('div'); veil.className = 'ptveil'; veil.setAttribute('aria-hidden', 'true');
      setTimeout(function(){ if (RM) return; ring(true); ring(); var rc = m.getBoundingClientRect(); sparks(rc.left + rc.width / 2, rc.top + rc.height / 2, 22, 150); }, 190);
      /* 결과는 달빛이 번졌다가 걷히면서 천천히 열린다 */
      setTimeout(function(){ document.body.appendChild(veil); }, RM ? 0 : 330);
      setTimeout(function(){ route.noVT = true; location.replace('#/past?s=1'); setTimeout(function(){ veil.classList.add('out'); setTimeout(function(){ veil.remove(); }, 1200); }, 60); }, RM ? 60 : 960);
    }
    function tick(ts){
      if (!t0) t0 = ts; var dt = Math.min(60, ts - t0); t0 = ts; if (done) return;
      setP(Math.max(0, Math.min(1, p + (down ? dt / DUR : -dt / 420))));
      if (p >= 1) return open();
      if (down || p > 0) raf = requestAnimationFrame(tick); else raf = 0;
    }
    function start(){ if (done || down) return; down = true; m.classList.remove('back'); m.classList.add('hold'); buzz(14); ring(); if (hint) hint.textContent = '그대로, 조금만 더요'; if (!raf){ t0 = 0; raf = requestAnimationFrame(tick); } }
    function stop(){ if (!down || done) return; down = false; m.classList.remove('hold'); m.classList.add('back'); if (hint) hint.textContent = p > .15 ? '앗, 놓쳤어요. 다시 꾹 눌러 주세요' : '거울을 꾹 누르고 계세요'; if (!raf && p > 0){ t0 = 0; raf = requestAnimationFrame(tick); } }
    var sx = 0, sy = 0; m.addEventListener('pointermove', function(e){ if (down && (Math.abs(e.clientY - sy) > 26 || Math.abs(e.clientX - sx) > 30)) stop(); });
    m.addEventListener('pointerdown', function(e){ sx = e.clientX; sy = e.clientY; start(); }); m.addEventListener('pointerup', stop); m.addEventListener('pointerleave', stop); m.addEventListener('pointercancel', stop);
    noHold(m);
    m.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); open(); } });
  };
  /* 우니의 편지: 접힌 편지가 펼쳐지며 오늘 운세 전문이 나온다(DAILY.today = 예전 앱과 같은 일진 계산) */
  function letterOpen(){
    var me = getMe(), r = calc(me), D = me && r ? letterOf(me, r) : null; if (!D) return;
    var d = new Date(), el = document.createElement('div'), S = D.scores;
    ls('v2_letter', today());
    el.className = 'shwrap lwrap'; el.innerHTML = '<div class="shbg" data-x></div><section class="letter scroll" role="dialog" aria-modal="true" aria-labelledby="ltT">' +
      '<span class="rod top" aria-hidden="true"><i></i></span><div class="scl"><div class="paper"><small>' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 · 우니가 새벽에 쓴 편지</small>' +
      '<h2 id="ltT">' + esc(D.head) + '</h2><p>' + esc(callName(me)) + '께. ' + esc(D.body) + '</p>' +
      '<div class="lscore"><span><small>재물</small><b>' + S.w + '</b></span><span><small>연애</small><b>' + S.l + '</b></span><span><small>일</small><b>' + S.j + '</b></span></div>' +
      '<p class="ltip">오늘 곁에 두면 좋은 것: <b>' + esc(D.tip.color) + '</b> · <b>' + esc(D.tip.item) + '</b> · <b>' + esc(D.tip.food) + '</b></p>' +
      '<p class="lsign">— 보라 망토 우니</p><button type="button" class="btn ink" data-x>두루마리 말기</button></div></div><span class="rod bot" aria-hidden="true"><i></i></span><span class="tie" aria-hidden="true"></span></section>';
    document.body.appendChild(el); document.body.classList.add('noscroll');
    function close(){ el.classList.add('out'); setTimeout(function(){ el.remove(); document.body.classList.remove('noscroll'); }, RM ? 0 : 520); document.removeEventListener('keydown', k1); route(); }
    function k1(e){ if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', k1);
    el.querySelectorAll('[data-x]').forEach(function(b){ b.onclick = close; });
    setTimeout(function(){ var b = el.querySelector('button[data-x]'); if (b) b.focus({ preventScroll:true }); var sc = el.querySelector('.scl'); if (sc) sc.scrollTop = 0; }, 40);
    setTimeout(function(){ var sc = el.querySelector('.scl'); if (sc) sc.classList.add('done'); }, RM ? 0 : 1800);
    track('click_lucky', { item:'letter' });
  }
  V.home.bind = function(){
    $app.classList.remove('hcon');
    invStat(function(){ var b = $app.querySelector('.invban'); if (b) b.outerHTML = invBanner(); });
    $app.querySelectorAll('.h4t').forEach(function(a){ a.addEventListener('click', function(){ track('select_report', { item:a.dataset.tv }); }); });
    var lb = $app.querySelector('[data-act=letter]'); if (lb) lb.onclick = function(){ var c = lb.closest('.dcard'); c.classList.add('opening'); setTimeout(letterOpen, RM ? 0 : 420); };
    var pb = $app.querySelector('[data-act=pouch]');
    if (pb) pb.onclick = function(){
      var card = pb.closest('.dcard'), me = getMe(), r = calc(me), Lk = luck(me, r);
      ls('v2_pouch', today()); card.classList.add('shake'); pb.disabled = true; track('click_lucky', { item:'pouch' });
      setTimeout(function(){
        card.classList.remove('shake'); card.classList.add('open', 'pop');
        var ns = card.querySelector('.nums'); if (ns && NUMS_ON){ ns.innerHTML = Lk.nums.map(function(o, i){ return '<span class="num" style="--i:' + i + '">' + o.n + '</span>'; }).join(''); fireNums(ns); }
        var a = document.createElement('a'); a.className = 'dbtn'; a.href = '#/lucky'; a.textContent = '왜 이 숫자일까'; pb.replaceWith(a);
      }, RM ? 0 : 620);
    };
  };
  function repCard(k){
    var p = PROD[k];
    var tag = SOON[k] ? 'div' : 'a';
    return '<' + tag + ' class="rep' + (SOON[k] ? ' soon" aria-disabled="true"' : '" href="' + p.href + '"') + '><span class="arch">' + (p.img ? img(p.img, '') : '<span class="ph"><b style="font-size:34px">問</b></span>') + '</span>' +
      '<span class="t">' + (p.hook ? '<i class="hk">' + p.hook + '</i>' : '') + '<b>' + p.title + '</b><small>무료로 먼저: ' + p.free + '</small><span class="m"><span>' + (p.meta ? p.meta + ' · ' : '') + p.price + '</span>' +
      (SOON[k] ? '<em class="soontag">곧 열려요</em>' : '<em class="cta">' + (p.cta || '무료 풀이') + ' ' + ARR + '</em>') + '</span></span></' + tag + '>';
  }
  function foot(){ return '<footer class="foot">실로(SYLO) · 대표 홍소율 · 사업자등록번호 471-06-03822<br>운세와 행운 숫자는 전통 명리 이론을 바탕으로 한 참고용 콘텐츠예요.<br>리포트 본문과 물어보기 답은 생성형 AI(Anthropic Claude)가 사주 계산값을 바탕으로 써요.<br><a href="/terms">이용약관</a> · <a href="/privacy">개인정보처리방침</a> · <a href="/refund">환불 규정</a></footer>'; }

  V.cat = function(i){
    i = Math.max(0, Math.min(CAST.length - 1, +i || 0));
    var c = CAST[i];
    var items = c.items.map(function(k){
      if (k.charAt(0) === '@'){ var s = k.slice(1).split('|'); return '<div class="item soon" aria-disabled="true"><span class="t"><b>' + s[0] + '</b><small>' + s[1] + '</small></span><em class="soontag">곧 열려요</em></div>'; }
      var p = PROD[k]; if (SOON[k]) return '<div class="item soon" aria-disabled="true"><span class="t"><b>' + p.title + '</b><small>' + p.free + '</small></span><em class="soontag">곧 열려요</em></div>';
      return '<a class="item" href="' + p.href + '"><span class="t"><b>' + p.title + '</b><small>' + (/무료/.test(p.price) ? '' : '무료로 먼저: ') + p.free + (p.meta ? ' · ' + p.meta : '') + '</small></span><span class="go"><em>' + p.price + '</em>' + ARR + '</span></a>';
    }).join('');
    return '<div class="scr" style="--acc:var(--c-' + c.id + ')"><header class="top tight"><span class="logo">사주</span><nav class="hnav">' + HN() + '</nav></header><div class="chips" style="padding-top:4px;margin:0" role="tablist">' +
      CAST.map(function(x, j){ return '<a class="chip' + (j === i ? ' on' : '') + '" role="tab" aria-selected="' + (j === i) + '" href="#/cat/' + j + '">' + x.tab + '</a>'; }).join('') + '</div>' +
      /* 12-15 소율 '그림 때문에 무슨 메뉴인지 내려야 보임' → 홈과 같이 그림은 낮은 띠로, 캐릭터 이야기는 맨 아래로 */
      '<section class="arch bigarch catban' + (c.cute ? ' cute' : '') + '">' + img(c.img, c.name, 'object-position:' + (c.pos || '50% 30%')) + fx(c.id) +
        '<span class="cap"><small>' + c.area + '</small><b>' + c.name + '</b><span class="epi">' + esc(c.epi) + '</span></span></section>' +
      (function(){
        var me = getMe(), r = calc(me), n = me ? callName(me) : '', L = r ? CALL[c.id](esc(n), r) : CALL0[c.id], rp = PROD[c.rec];
        return '<section class="callbox" aria-label="' + esc(c.name) + '의 말">' + av(c) + '<div class="lines">' +
          L.map(function(t, k){ return '<p class="cl" style="animation-delay:' + (.2 + k * .7) + 's">' + t + '</p>'; }).join('') + '</div>' +
          '<a class="btn" href="' + (r ? rp.href + (FL[c.rec] ? '?s=1' : '') : '#/birth?next=' + encodeURIComponent('cat/' + i)) + '">' + (r ? (c.cute ? '오늘의 숫자 보기' : '따라가기') : '생년월일 알려 주기') + ARR + '</a>' +
          (r && FL[c.rec] ? '<p class="tiny fnote">질문 3개 · 1분 · 풀이까지 무료</p>' : '') +
          (r && !c.cute && !FL[c.rec] ? '<p class="tiny fnote">' + rp.title + ' · 무료로 먼저: ' + rp.free + '</p>' : '') + '</section>';
      })() +
      '<section class="sec" style="padding-top:24px">' + h2(josa(c.name, '이', '가') + ' 보는 풀이') + items +
        (c.id !== 'unijoa' ? '<a class="row dash" style="margin-top:22px" href="#/chat/' + i + '"><span class="t"><b>' + josa(c.short, '에게', '에게') + ' 직접 물어보기</b><small>' + c.short + '에게 하루 1번 무료</small></span><em>물어보기</em></a>' : '') +
      '</section><section class="sec catlg"><small>' + esc(c.name) + ' 이야기</small><p class="legend">' + c.legend + '</p></section><div style="height:30px"></div></div>';
  };

  /* 12-13 UI/UX 피드백 2번: 기본값(여성 · 1990-01-01 · 09시)이 채워져 있어 그대로 누르면 틀린 사주가 나온다 → 빈 값으로 시작, 시간은 시진(12개) 고르기 · '몰라요' · 정확한 시각 */
  var SIJIN = [['자시', '23:30~01:29', 0, 50], ['축시', '01:30~03:29', 2, 30], ['인시', '03:30~05:29', 4, 30], ['묘시', '05:30~07:29', 6, 30], ['진시', '07:30~09:29', 8, 30], ['사시', '09:30~11:29', 10, 30],
    ['오시', '11:30~13:29', 12, 30], ['미시', '13:30~15:29', 14, 30], ['신시', '15:30~17:29', 16, 30], ['유시', '17:30~19:29', 18, 30], ['술시', '19:30~21:29', 20, 30], ['해시', '21:30~23:29', 22, 30]];
  V.birth = function(next, fresh, edit){
    var ed = edit != null && edit !== '' ? people()[+edit] : null;
    var me = ed || (!fresh && getMe()) || { cal:'solar' };
    var y = new Date().getFullYear(), tm = !me.y ? '' : me.sj != null ? String(me.sj) : me.unknown || me.hour == null ? 'unk' : 'exact';
    function opts(a, b, sel, pad, u, ph){ var s = '<option value=""' + (sel == null ? ' selected' : '') + ' disabled>' + ph + '</option>'; for (var i = a; i <= b; i++) s += '<option value="' + i + '"' + (i === sel ? ' selected' : '') + '>' + (pad && i < 10 ? '0' + i : i) + (u || '') + '</option>'; return s; }
    function yopts(sel){ var s = '<option value=""' + (sel == null ? ' selected' : '') + ' disabled>년도</option>'; for (var i = y; i >= 1930; i--) s += '<option value="' + i + '"' + (i === sel ? ' selected' : '') + '>' + i + '년</option>'; return s; }
    return '<div class="scr">' + back(ed ? '사주 수정' : fresh === '2' ? '다른 생일로 보기' : fresh ? '새 사람 사주 넣기' : '내 정보', fresh === '2' ? '#/' + (next || '') : ed || fresh ? '#/people' : next === 'my' ? '#/my' : '#/') + '<form class="form bform" id="bf" novalidate>' +
      (ed ? '<h1>바꿀 내용만<br>고쳐 주세요.</h1>' : fresh === '2' ? '<h1>누구의 사주로 볼까요?<br>생년월일을 알려 주세요.</h1>' : fresh ? '<h1>가족·친구의 생년월일을<br>알려 주세요.</h1>' : '<h1>생년월일만 알려 주세요.<br>나머지는 제가 읽을게요.</h1>') +
      '<div><label for="nm">이름 또는 별명 (선택)</label><input id="nm" maxlength="12" autocomplete="nickname" value="' + esc(me.name || '') + '" placeholder="예: 운수"></div>' +
      '<div class="segrow"><div><span class="sr" id="gl">성별</span><div class="seg" role="group" aria-labelledby="gl"><button type="button" data-g="F" aria-pressed="' + (me.gender === 'F') + '">여성</button><button type="button" data-g="M" aria-pressed="' + (me.gender === 'M') + '">남성</button></div></div>' +
      '<div><span class="sr" id="cl">양력 음력</span><div class="seg" role="group" aria-labelledby="cl"><button type="button" data-c="solar" aria-pressed="' + (me.cal !== 'lunar') + '">양력</button><button type="button" data-c="lunar" aria-pressed="' + (me.cal === 'lunar') + '">음력</button></div>' +
        '<label class="check" id="leapw" style="' + (me.cal === 'lunar' ? '' : 'display:none') + '"><input type="checkbox" id="leap"' + (me.leap ? ' checked' : '') + '><span class="box" aria-hidden="true"></span><span>윤달이에요</span></label></div></div>' +
      '<div><label for="by">태어난 날</label><div class="two dates"><select id="by" aria-label="년">' + yopts(me.y || null) + '</select><select id="bm" aria-label="월">' + opts(1, 12, me.m || null, 1, '월', '월') + '</select><select id="bd" aria-label="일">' + opts(1, 31, me.d || null, 1, '일', '일') + '</select></div></div>' +
      '<div id="btw"><label for="bs">태어난 시간</label><select id="bs" class="wide"><option value=""' + (tm ? '' : ' selected') + ' disabled>시간 고르기</option><option value="unk"' + (tm === 'unk' ? ' selected' : '') + '>시간을 몰라요 (여섯 글자로 볼게요)</option>' +
        SIJIN.map(function(x, i){ return '<option value="' + i + '"' + (tm === String(i) ? ' selected' : '') + '>' + x[0] + ' · ' + x[1] + '</option>'; }).join('') +
        '<option value="exact"' + (tm === 'exact' ? ' selected' : '') + '>정확한 시각을 알아요</option></select>' +
        '<div class="two" id="bex"' + (tm === 'exact' ? '' : ' hidden') + ' style="margin-top:8px"><select id="bh" aria-label="시">' + opts(0, 23, tm === 'exact' ? me.hour : null, 1, '시', '시') + '</select><select id="bi" aria-label="분">' + opts(0, 59, tm === 'exact' ? (me.minute || 0) : null, 1, '분', '분') + '</select></div>' +
        '<p class="tiny" style="margin:6px 0 0">시진은 두 시간 단위예요. 대략만 알아도 괜찮아요.</p></div>' +
      '<p class="err" id="er" role="alert"></p>' +
      '<button class="btn" type="submit">' + (ed ? '수정 저장' : next === 'lucky' ? '내 행운 숫자 받기' : '저장하고 계속하기') + '</button>' +
      '<p class="tiny">생년월일은 이 기기에만 저장돼요. 결제한 리포트는 보관 코드로 다른 기기에서도 열 수 있어요.</p></form></div>';
  };
  V.birth.bind = function(next, edit, fresh){
    var f = document.getElementById('bf');
    f.querySelectorAll('[data-g]').forEach(function(b){ b.onclick = function(){ f.querySelectorAll('[data-g]').forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); }; });
    f.querySelectorAll('[data-c]').forEach(function(b){ b.onclick = function(){ f.querySelectorAll('[data-c]').forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); document.getElementById('leapw').style.display = b.dataset.c === 'lunar' ? '' : 'none'; }; });
    var bs = document.getElementById('bs'), bex = document.getElementById('bex');
    bs.onchange = function(){ bex.hidden = bs.value !== 'exact'; };
    f.onsubmit = function(e){
      e.preventDefault();
      var er = document.getElementById('er'), g = f.querySelector('[data-g][aria-pressed=true]'), v = function(id){ return document.getElementById(id).value; };
      if (!g){ er.textContent = '성별을 골라 주세요.'; return; }
      if (!v('by') || !v('bm') || !v('bd')){ er.textContent = '태어난 년 · 월 · 일을 모두 골라 주세요.'; return; }
      if (!bs.value){ er.textContent = '태어난 시간을 고르거나 "시간을 몰라요"를 골라 주세요.'; bs.focus(); return; }
      var unknown = bs.value === 'unk', hour = null, minute = null;
      if (bs.value === 'exact'){ if (v('bh') === '' || v('bi') === ''){ er.textContent = '시와 분을 골라 주세요.'; return; } hour = +v('bh'); minute = +v('bi'); }
      else if (!unknown){ var S = SIJIN[+bs.value]; hour = S[2]; minute = S[3]; }
      var me = { name:document.getElementById('nm').value.trim().slice(0, 12), gender:g.dataset.g, cal:f.querySelector('[data-c][aria-pressed=true]').dataset.c,
        leap:document.getElementById('leap').checked, y:+v('by'), m:+v('bm'), d:+v('bd'), unknown:unknown, hour:hour, minute:minute, sj:bs.value };
      if (me.cal !== 'lunar') me.leap = false;
      var r = MS.calc({ y:me.y, m:me.m, d:me.d, cal:me.cal, leap:me.leap, hour:me.hour, minute:me.minute, unknownTime:me.unknown, gender:me.gender, lonCorr:true, lon:127 });
      if (r.error){ er.textContent = r.error; return; }
      var L = people(), ei = edit != null && edit !== '' ? +edit : -1, cur = getMe();
      if (ei > -1 && L[ei]){ var wasCur = cur && pKey(L[ei]) === pKey(cur); L[ei] = me; ls('v2_people', L); if (wasCur) ls('v2_me', me); toast('수정했어요'); }
      else {
        if (cur && !fresh){ var k0 = pKey(cur), i0 = -1; L.forEach(function(x, j){ if (i0 < 0 && pKey(x) === k0) i0 = j; }); if (i0 > -1){ L[i0] = me; ls('v2_people', L); } }
        ls('v2_me', me);
      }
      CALC.key = null; track('birth_complete'); invJoin();
      leave('#/' + (next || ''));
    };
  };
  V.lucky = function(){
    var me = getMe(), r = calc(me); if (!r) return '';
    var L = luck(me, r), N = callName(me);
    var d = new Date(), ds = (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
    var numsHtml = NUMS_ON ? '<div class="nums">' + L.nums.map(function(o){ return '<span class="num">' + o.n + '</span>'; }).join('') + '</div>' : '';
    var lack = r.cnt[r.yong] === 0 ? '하나도 없는' : '모자란';
    return '<div class="scr">' + back('오늘 내 사주의 행운 숫자') +
      '<section class="luckbox">' + img('v2-joa', '') + '<p class="tiny" style="font-size:13px;color:var(--sub)">' + ds + ' · ' + esc(N) + '</p>' + numsHtml +
        '<p style="font-family:var(--serif);font-size:16px;line-height:1.5;color:var(--head)">' + EL_SHORT[r.yong] + ' 기운이 필요한 사주라,<br>오늘은 이 기운 쪽 숫자가 붙어요.</p></section>' +
      (NUMS_ON ? '<section class="sec" style="padding-top:24px">' + h2('왜 이 숫자인지') + L.nums.map(function(o){ return '<div class="nwhy"><b>' + o.n + '</b><span>' + hl(o.why) + '</span></div>'; }).join('') : '<section class="sec" style="padding-top:24px">' + h2('오늘 챙길 것')) +
        '<div class="trip"><span>행운 색<br><b>' + L.el.color.split(',')[0] + '</b></span><span>방향<br><b>' + L.el.dir + '</b></span><span>하면 좋은 일<br><b>' + L.el.act.split(',')[0] + '</b></span></div></section>' +
      '<section class="papercard"><small>숫자보다 궁금한 게 있다면</small><b>' + EL_SHORT[r.yong] + ' 기운이 ' + lack + ' 사주는<br>돈 기운이 열리는 때가 따로 있어요.<br>' + esc(N) + '은 언제부터일까요?</b><a class="btn ink" href="#/r/money">무료 풀이 먼저 보기</a></section>' +
      '<div class="trio pad" style="margin-top:14px"><a href="#/chat/4">우니·조아에게 묻기</a><a href="#" data-act="share">공유하기</a></div>' +
      '<p class="tiny pad" style="margin-top:18px">행운 숫자는 사주 오행을 바탕으로 매일 바뀌는 참고용 재미 콘텐츠예요. 매일 자정에 새로 나와요.</p><div style="height:30px"></div></div>';
  };

  V.rank = function(){
    var me = getMe(), r = calc(me); if (!r) return '';
    var s = V2SCORE.score(r, me.gender), T = window.V2RANK, N = callName(me);
    var GRP = ['내 힘이 붙는 해예요. 대신 나가는 돈도 커지기 쉬워요.', '손과 재주로 버는 해예요.', '돈의 별이 직접 들어오는 해예요.', '책임이 늘고 자리가 바뀌는 해예요.', '배우고 준비하는 쪽이 이득인 해예요.'];
    var star = me.gender === 'M' ? 2 : 3;
    var notes = {
      money: GRP[s.why.gS === 2 || s.why.gB === 2 ? 2 : s.why.gS === 1 || s.why.gB === 1 ? 1 : s.why.gS],
      love: (s.why.gS === star || s.why.gB === star) ? '인연의 별이 들어오는 해예요.' : s.why.dr === 'hap' || s.why.dr === 'samhap' ? '내 자리와 2027이 손을 잡는 해예요. 소개가 잘 붙어요.' : s.why.dr === 'chung' ? '흔들림이 있는 해예요. 서두르지 않는 쪽이 좋아요.' : '잔잔한 해예요. 먼저 움직이는 쪽이 유리해요.',
      health: r.cnt[1] === 0 || r.cnt[2] === 0 ? '모자란 기운을 2027이 채워 줘요.' : r.cnt[1] >= 3 || r.cnt[2] >= 4 ? '넘치는 기운이 더해지는 해예요. 쉬는 시간을 꼭 챙기세요.' : '무난한 해예요. 잠만 잘 챙기면 돼요.'
    };
    var rows = [['money', '재물'], ['love', '연애'], ['health', '건강']].map(function(a){
      var p = V2SCORE.topPct(T, a[0], s[a[0]]);
      return '<div class="bar"><div class="k"><span>' + a[1] + '</span><em>상위 ' + p + '%</em></div><div class="tr"><i style="width:' + (100 - p) + '%"></i></div><small>' + hl(notes[a[0]]) + '</small></div>';
    }).join('');
    return '<div class="scr">' + back('2027 내 운 순위') +
      '<section class="rank"><div class="hd"><b>' + esc(N) + '의 2027</b><small>정미년 · 붉은 양</small></div>' + rows +
        '<p class="tiny" style="margin:0">1940~2010년에 태어난 모든 생일·시간(' + Math.round(T.n / 10000) + '만 개 사주)와 비교해 매긴 순위예요. 우니조아 자체 명리 점수로 본 비교값이라, 실제 사람들의 성공률이나 일이 일어날 확률은 아니에요.</p></section>' +
      '<div class="pad" style="margin-top:16px"><button class="btn" type="button" data-act="share">친구랑 순위 비교하기</button><p class="note" style="text-align:center">링크를 받은 친구도 생일을 넣으면 자기 순위를 볼 수 있어요.</p></div>' +
      '<a class="tease" href="#/r/y2027">' + img('v2-neuru', '') + '<span class="t"><small>느루가 이어서 봐요</small><b>재물이 가장 높은 달은 <span class="mask" aria-label="리포트에서 공개">○○월</span>이에요</b><span>2027 리포트에서 12달 모두 보기 · 무료 풀이부터</span></span></a><div style="height:30px"></div></div>';
  };

  function salOld(key){
    if (!SAL[key]) key = 'cheoneul';
    var me = getMe(), r = calc(me); if (!r) return '';
    var S = SAL[key], c = CAST[S.who], R = salCheck(key, r), N = callName(me), p = PROD[S.prod];
    var P = r.pillars, pstr = ['year', 'month', 'day', 'hour'].filter(function(k){ return P[k]; }).map(function(k){ return P[k].name; }).join(' ');
    var body = R.has.length
      ? '<b>' + josa(N, '은', '는') + ' 타고났다</b><p>' + R.has.map(function(k){ return PIL_K[k]; }).join(', ') + '에 ' + S.name + '이 앉아 있다. ' + (key === 'cheoneul' ? '어려운 순간마다 손을 내미는 사람이 나타나는 사주다.' : '이 기운을 어떻게 쓰느냐에 따라 장점도 되고 짐도 된다.') + '</p>'
      : '<b>타고난 사주에는 없다</b><p>' + S.name + '은 ' + S.how.split('<br>')[0].replace(/^태어난 날의 천간으로 본다\. /, '') + ' 기준으로 찾는데, ' + josa(N, '의', '의').replace(/의의$/, '의') + ' 네 기둥에는 없다.</p>';
    body += R.next ? '<p>대신 ' + S.name + '은 해마다 들어오기도 한다. 다음에 들어오는 해는 <span class="mask" aria-label="리포트에서 공개">0000년</span>이다.</p>' : '';
    /* 한눈에 보기: 귀인(반가운 별) 2개 + 살(센 기운) 5개, 있는지 없는지 */
    var board = '<section class="salboard" aria-label="내 사주의 살과 귀인 한눈에">' + [['반가운 별 · 귀인', SAL_KEYS.filter(function(k){ return SAL[k].gw; })], ['센 기운 · 살', SAL_KEYS.filter(function(k){ return !SAL[k].gw; })]].map(function(g){
      return '<div class="sbg"><small>' + g[0] + '</small><div class="sbr">' + g[1].map(function(k){ var h = salCheck(k, r).has.length;
        return '<a href="#/sal/' + k + '" class="sb' + (h ? ' has' : '') + (k === key ? ' cur' : '') + (SAL[k].gw ? ' gw' : '') + '"><b>' + SAL[k].hanja.slice(0, 2) + '</b><span>' + SAL[k].name + '</span><em>' + (h ? '있어' : '없어') + '</em></a>'; }).join('') + '</div></div>'; }).join('') + '</section>';
    return '<div class="scr">' + back(SAL[key].name, '#/sal') +
      '<div class="chips" style="margin:0;padding-top:4px">' + SAL_KEYS.map(function(k){ return '<a class="chip' + (k === key ? ' on' : '') + '" href="#/sal/' + k + '">' + SAL[k].name + '</a>'; }).join('') + '</div>' + board +
      '<div class="salhead"><h1>' + S.name + ' ' + S.hanja + '</h1><p>' + S.desc + '</p></div>' +
      '<section class="verdict"><small>' + esc(N) + ' 사주 · ' + pstr + '</small>' + body + '</section>' +
      '<a class="tease" style="margin-top:20px" href="' + p.href + '">' + (p.img ? img(p.img, '') : '') + '<span class="t"><small>' + josa(c.name, '이', '가') + ' 이어서 봐 준다</small><b>' + S.next + '</b><span>' + p.title + ' · 무료 풀이부터</span></span></a>' +
      '<section class="sec" style="padding-top:24px"><h2 style="margin:0 0 8px;font-size:15px;color:var(--head)">' + S.name + '을 찾는 법</h2><p class="note" style="margin:0;line-height:1.8">' + S.how + '</p></section><div style="height:30px"></div></div>';
  }

  /* ================= 2026-12-13 소율 결정(카드 A): 마고할매 = 살풀이 할매 + 부적 =================
     #/sal = '마고할매의 살풀이'. 엔진 원국으로 공망 · 이별살(고신·과숙) · 형살을 새로 판정하고, 예전 살(백호·괴강·도화·홍염·역마)까지 센 순서로 줄 세운다.
     무료 = 한눈에 보기 + 가장 센 살 하나는 끝까지(rkRow 규칙: 1순위 통째로 무료). 4,900원(salp) = 나머지 살 상세 · 조심할 해 · 처방 · 살풀이 부적 이미지.
     말은 할매답게 세게, 그래도 '~할 수밖에 없다' 같은 단정은 쓰지 않고 '이렇게 눌러 쓴다'는 처방으로 바꾼다(코디네이터 메모) */
  var SALX = {
    hyeong:{ name:'형살', hanja:'刑煞', short:'믿은 데서 새는 살',
      desc:'부딪히고 깎이는 기운이다. 믿었던 사람한테 뒤통수를 맞거나, 사기 · 소송 같은 법 문제, 쓰기도 전에 돈이 빠져나가는 일로 나타나기 쉽다.',
      rx:['보증 · 동업 · 말로만 한 약속은 피하고, 돈이 오가면 꼭 글로 남긴다.', '법 · 의료 · 군경 · 감사 · 품질 검사처럼 잘못을 바로잡는 일에 이 기운을 쓰면 오히려 무기가 된다.', '조심할 해엔 큰 계약 · 투자를 한 해 미루고, 들어온 돈은 바로 묶어 둔다.'],
      mago:'칼은 남한테 휘두르면 살이고, 바로잡는 데 쓰면 업이다.' },
    gongmang:{ name:'공망', hanja:'空亡', short:'채울 자리가 비어 있는 살',
      desc:'필요한 기운이 들어가야 할 자리가 비어 있는 살이다. 애쓴 만큼 손에 안 잡히고, 일이 뜻대로 안 굴러간다는 느낌이 자주 든다.',
      where:{ year:'어릴 적 집안 도움이 약하게 와서, 일찍부터 혼자 서야 했던 자리다.', month:'부모 · 형제나 첫 직장이 기대만큼 받쳐 주지 않는 자리다.', hour:'자녀와 노후 자리가 비어, 늦게까지 네 손으로 챙겨야 하는 자리다.' },
      rx:['가르치는 일 · 연구 · 상담 · 봉사처럼 남에게 내주는 일로 빈자리를 채운다.', '결과보다 과정에 점수를 매긴다. 기대를 반만 걸면 비어도 덜 아프다.', '공망이 드는 해엔 새로 벌이기보다 정리하고 배우는 쪽으로 간다.'],
      mago:'빈자리는 억지로 채우려 들면 더 샌다. 남 주는 일로 채워라.' },
    ibyeol:{ name:'이별살', hanja:'孤辰寡宿', short:'가까운 사람과 멀어지는 살',
      desc:'고신 · 과숙이라고도 한다. 가까운 사람과 멀어지기 쉽고, 사람들 사이에 있어도 혼자인 것 같은 마음이 자주 든다.',
      rx:['인연은 서두르지 말고 천천히 맺는다. 일찍 맺은 인연이라면 서로 숨 쉴 틈을 꼭 둔다.', '각자 일과 시간이 있는 관계(각자 취미, 주말 부부처럼)가 오히려 오래 간다.', '상담 · 법률 · 간호 · 사회복지처럼 남의 이별과 아픔을 다루는 일로 이 기운을 눌러 쓴다.'],
      mago:'혼자 있는 시간을 미워하지 마라. 그게 네 힘이다.' },
    baekho:{ rx:['운전 · 운동 · 칼질처럼 다치기 쉬운 자리에선 한 번 더 확인한다.', '응급 · 운동 · 위기 대응처럼 센 기운을 쓰는 일에 힘을 싣는다.', '화가 났을 때 정하지 않는다. 큰 결정은 하루 미룬다.'], mago:'센 건 죄가 아니다. 다룰 줄 모르는 게 죄지.' },
    goegang:{ rx:['고집은 일에 쓰고, 사람한테는 한 발 물러선다.', '한 분야를 끝까지 파는 전문직 · 리더 자리가 맞는다.', '가까운 사람 말은 한 번은 끝까지 듣고 답한다.'], mago:'우두머리는 혼자 서는 법부터 배워야 한다.' },
    dohwa:{ rx:['사람이 몰릴 때 말을 아낀다. 소문은 말끝에서 난다.', '사람 앞에 서는 일(서비스 · 방송 · 영업)로 끼를 쓴다.', '연애는 남에게 알리기 전에 충분히 지켜본다.'], mago:'꽃이 피면 벌이 온다. 고르는 건 너다.' },
    hongyeom:{ rx:['가까워지는 속도를 내가 정한다.', '꾸미고 보여 주는 일(디자인 · 뷰티 · 콘텐츠)로 매력을 쓴다.', '마음이 흔들릴 땐 밤에 연락하지 않는다.'], mago:'끌리는 대로 다 가면 남는 게 없다.' },
    yeokma:{ rx:['한곳에 묶이면 답답해 병 난다. 일부러 움직일 일을 만든다.', '이동 · 출장 · 무역 · 여행과 닿은 일이 맞는다.', '이사 · 이직은 역마가 드는 해에 맞춰 한 번에 옮긴다.'], mago:'가만있으면 썩는다. 움직여라.' }
  };
  var SAL_RANK = ['hyeong', 'gongmang', 'ibyeol', 'baekho', 'goegang', 'yeokma', 'dohwa', 'hongyeom'];
  var GOSIN = [2, 2, 5, 5, 5, 8, 8, 8, 11, 11, 11, 2], GWASUK = [10, 10, 1, 1, 1, 4, 4, 4, 7, 7, 7, 10];   /* 연지 방합 → 고신 · 과숙 */
  function salName(k){ return SALX[k] && SALX[k].name || SAL[k].name; }
  function salHanja(k){ return SALX[k] && SALX[k].hanja || SAL[k].hanja; }
  function yrName(y){ return y + '년(' + TTI[((y - 4) % 12 + 12) % 12].replace('띠', '') + '해)'; }
  /* 살 하나: 있는지(at: 자리), 세기(w), 앞으로 조심할 해(yrs) */
  function salX(k, r){
    var P = r.pillars, keys = ['year', 'month', 'day', 'hour'].filter(function(q){ return P[q]; }), y0 = new Date().getFullYear(), at = [], w = 0, trig = [];
    if (k === 'gongmang'){
      var d = P.day, g = [((d.br - d.stem) % 12 + 22) % 12, ((d.br - d.stem) % 12 + 23) % 12];
      at = keys.filter(function(q){ return q !== 'day' && g.indexOf(P[q].br) > -1; }); w = at.length ? 2 + at.length : 0; trig = g;
    } else if (k === 'ibyeol'){
      var yb = P.year.br, t = [GOSIN[yb], GWASUK[yb]];
      at = keys.filter(function(q){ return q !== 'year' && t.indexOf(P[q].br) > -1; }); w = at.length ? 3 : 0; trig = t;
    } else if (k === 'hyeong'){
      var B = keys.map(function(q){ return P[q].br; }), G = [[2, 5, 8], [1, 10, 7]];
      G.forEach(function(gr){ var n = gr.filter(function(b){ return B.indexOf(b) > -1; }).length; if (n >= 2){ w = Math.max(w, n === 3 ? 5 : 4); trig = trig.concat(gr); at = at.concat(keys.filter(function(q){ return gr.indexOf(P[q].br) > -1; })); } });
      if (B.indexOf(0) > -1 && B.indexOf(3) > -1){ w = Math.max(w, 3); trig = trig.concat([0, 3]); at = at.concat(keys.filter(function(q){ return P[q].br === 0 || P[q].br === 3; })); }
      [4, 6, 9, 11].forEach(function(b){ var hit = keys.filter(function(q){ return P[q].br === b; }); if (hit.length >= 2){ w = Math.max(w, 2); trig.push(b); at = at.concat(hit); } });
      at = at.filter(function(v, i, a){ return a.indexOf(v) === i; });
      if (!w){ trig = { 2:[5, 8], 5:[2, 8], 8:[2, 5], 1:[10, 7], 10:[1, 7], 7:[1, 10], 0:[3], 3:[0] }[P.day.br] || [P.day.br]; }   /* 타고나진 않아도 해마다 드는 형 */
    } else {
      var R = salCheck(k, r); at = R.has; w = at.length ? ({ baekho:3, goegang:2, yeokma:1, dohwa:1, hongyeom:1 }[k] || 1) : 0;
      if (k === 'baekho' || k === 'goegang'){ var L = k === 'baekho' ? BAEKHO : GOEGANG, yl = [];
        for (var yy = y0; yy < y0 + 61 && yl.length < 2; yy++) if (L.indexOf(STEM_K[((yy - 4) % 10 + 10) % 10] + BR_K[((yy - 4) % 12 + 12) % 12]) > -1) yl.push(yy);
        return { k:k, at:at, w:w, yrs:yl }; }
      trig = k === 'hongyeom' ? [HONG[P.day.stem]] : [(k === 'dohwa' ? GRP_DOHWA : GRP_YEOKMA)[P.year.br % 4], (k === 'dohwa' ? GRP_DOHWA : GRP_YEOKMA)[P.day.br % 4]];
    }
    var yrs = []; for (var y = y0; y < y0 + 13 && yrs.length < 3; y++) if (trig.indexOf(((y - 4) % 12 + 12) % 12) > -1) yrs.push(y);
    return { k:k, at:at, w:w, yrs:yrs };
  }
  function salAll(r){ return SAL_RANK.map(function(k){ return salX(k, r); }).sort(function(a, b){ return b.w - a.w || SAL_RANK.indexOf(a.k) - SAL_RANK.indexOf(b.k); }); }
  function salWhere(o){ var S = SALX[o.k] || {};
    return o.at.map(function(q){ return PIL_K[q]; }).join(', ') + '에 앉아 있다.' + (S.where ? ' ' + o.at.map(function(q){ return S.where[q] || ''; }).join(' ') : ''); }
  function salCard(o, open, nb){
    var S = SALX[o.k] || {}, d = S.desc || SAL[o.k].desc;
    return '<article class="slc' + (open ? ' open' : '') + '"><header><b class="slh" aria-hidden="true">' + salHanja(o.k).slice(0, 2) + '</b><span><small>' + (S.short || '타고난 살') + '</small><h3>' + salName(o.k) + '</h3></span><em>' + (o.w >= 4 ? '세게 낌' : o.w >= 2 ? '끼어 있음' : '살짝') + '</em></header>' +
      '<p>' + d + '</p><p class="slw"><span>어디에</span>' + salWhere(o) + '</p>' +
      (open ? '<div class="slrx"><small>할매 처방</small><ol>' + S.rx.map(function(t){ return '<li>' + t + '</li>'; }).join('') + '</ol></div>' +
        (o.yrs.length ? '<p class="slw"><span>조심할 해</span>' + o.yrs.map(yrName).join(' · ') + '</p>' : '') +
        '<p class="slmg">“' + esc(nb) + ', ' + S.mago + '”</p>' : '') + '</article>';
  }
  /* 오늘 부적 → 살이 센 사주면 할매의 살막이 부적으로 잇는다 */
  function salmagiRow(r){ var t = salAll(r)[0]; if (!t || t.w < 2) return '';
    return '<a class="magohome slrow" href="#/sal">' + mgAv() + '<span class="t"><small class="mhtag">마고할매</small><b>' + salName(t.k) + '이 낀 사주다</b><span>오늘 부적만으론 모자란다. 살막이 부적은 할매가 따로 써 주마.</span><em class="ol">살풀이 보기' + ARR + '</em></span></a>'; }

  /* ===== 12-13 소율: 살과 귀인 보충 — 형충파해(+원진) · 십이신살 · 삼재 자세히. 외부 글은 개념만 참고해 우리 말로 새로 씀 =====
     기둥 자리 뜻: 연지 = 집안 · 어린 시절, 월지 = 부모 · 형제 · 일터, 일지 = 나와 배우자, 시지 = 자녀 · 노후 · 계획 */
  var PIL_AREA = { year:'집안 · 어린 시절', month:'부모 · 형제 · 일터', day:'나와 배우자', hour:'자녀 · 노후 · 앞날 계획' };
  var HC_PAIRS = [
    /* [종류, a, b, 짧은 이름, 쉬운 뜻, 이렇게 쓴다] */
    ['충', 0, 6, '子午 부딪힘', '마음이 출렁이고 사는 곳이 자주 바뀌기 쉽다.', '잠 · 밥 · 운동 시간부터 박아 둬라. 그럼 덜 흔들린다.'],
    ['충', 1, 7, '丑未 부딪힘', '일 · 땅 · 몸 쪽에 변동이 생기기 쉽다.', '건강 검진과 돈 관리 날짜를 달력에 박아 둬라.'],
    ['충', 2, 8, '寅申 부딪힘', '이동이 많고 길 위에서 놀랄 일이 생기기 쉽다.', '먼 길은 시간을 넉넉히 잡고, 급하게 나서지 마라.'],
    ['충', 3, 9, '卯酉 부딪힘', '사람 사이 경쟁이나 이별이 생기기 쉽다.', '서운한 건 쌓아 두지 말고 그날그날 짧게 말해라.'],
    ['충', 4, 10, '辰戌 부딪힘', '큰 변화나 서류 · 땅 문제가 끼기 쉽다.', '계약서는 한 줄씩 읽고, 도장은 하루 자고 찍어라.'],
    ['충', 5, 11, '巳亥 부딪힘', '관계가 끊기거나 일터 · 나라를 옮기기 쉽다.', '바뀌는 때로 보고 미리 준비하면 오히려 기회가 된다.'],
    ['파', 0, 9, '子酉 깨짐', '친구 · 연인 사이에 금이 가기 쉽다.', '농담도 상대가 웃을 때까지만 해라.'],
    ['파', 1, 4, '丑辰 깨짐', '일 · 돈 · 믿음에 금이 가기 쉽다.', '돈 약속은 꼭 글로 남겨라.'],
    ['파', 2, 11, '寅亥 깨짐', '윗사람 · 부모와 생각이 엇갈리기 쉽다.', '부탁보다 고맙다는 말을 먼저 해라. 그럼 풀린다.'],
    ['파', 3, 6, '卯午 깨짐', '계획이 틀어지고 약속이 깨지기 쉽다.', '중요한 일정은 하루 전에 한 번 더 확인해라.'],
    ['파', 5, 8, '巳申 깨짐', '이동 중에 물건 · 몸이 상하기 쉽다.', '짐과 몸을 챙기는 습관 하나를 만들어라.'],
    ['파', 10, 7, '戌未 깨짐', '돈 · 집 · 땅에 금이 가기 쉽다.', '큰돈은 혼자 정하지 말고 한 사람한테 꼭 물어봐라.'],
    ['해', 0, 7, '子未 상처', '마음에 생채기가 남기 쉽다.', '속상한 건 글로 적어 두고 하루 뒤에 말해라.'],
    ['해', 1, 6, '丑午 상처', '함께하는 사람한테 서운함이 쌓이기 쉽다.', '고마운 일도 소리 내서 말해 줘라.'],
    ['해', 2, 5, '寅巳 상처', '윗사람 · 부모와 맞서기 쉽다.', '네 말이 맞을 때도 말투는 낮게 가져가라.'],
    ['해', 3, 4, '卯辰 상처', '가까운 사람 때문에 손해 보기 쉽다.', '가까울수록 선을 정해 둬라.'],
    ['해', 8, 11, '申亥 상처', '이동 · 취업 길에 방해가 끼기 쉽다.', '서류와 일정을 두 번 챙겨라.'],
    ['해', 9, 10, '酉戌 상처', '일터 · 돈에서 새는 일이 생기기 쉽다.', '고정 지출부터 한 번 줄여 봐라.'],
    ['원진', 2, 9, '寅酉 원진', '끌리면서도 자꾸 미워지는 사이가 되기 쉽다.', '서로 혼자 있는 시간을 꼭 남겨 둬라.'],
    ['원진', 3, 8, '卯申 원진', '좋다가도 말 한마디에 틀어지기 쉽다.', '말끝을 부드럽게 맺는 연습을 해라.'],
    ['원진', 4, 11, '辰亥 원진', '오해가 쌓여 멀어지기 쉽다.', '애매한 건 바로 물어봐라.'],
    ['원진', 5, 10, '巳戌 원진', '고집끼리 부딪혀 서운함이 길어지기 쉽다.', '먼저 한 발 물러서는 쪽이 이긴다.']
  ];
  var HC_KIND = { '충':'부딪힘(沖)', '파':'깨짐(破)', '해':'상처(害)', '원진':'미움과 끌림(怨嗔)' };
  function hcFind(r){
    var P = r.pillars, ks = ['year', 'month', 'day', 'hour'].filter(function(q){ return P[q]; }), out = [];
    for (var i = 0; i < ks.length; i++) for (var j = i + 1; j < ks.length; j++){
      var a = P[ks[i]].br, b = P[ks[j]].br;
      HC_PAIRS.forEach(function(h){ if ((h[1] === a && h[2] === b) || (h[1] === b && h[2] === a)) out.push({ h:h, p:[ks[i], ks[j]] }); });
    }
    /* 원진 子未 · 丑午 는 해(害)와 같은 짝이라 '해'에 '원진도 함께'로 붙인다 */
    out.forEach(function(o){ if (o.h[0] === '해' && (o.h[1] === 0 || o.h[1] === 1)) o.wj = 1; });
    var rk = { '충':0, '원진':1, '해':2, '파':3 }; return out.sort(function(x, y){ return rk[x.h[0]] - rk[y.h[0]] || (x.p.indexOf('day') > -1 ? -1 : 1); });
  }
  function hcItem(o, open){
    var h = o.h;
    return '<article class="slc' + (open ? ' open' : '') + '"><header><b class="slh" aria-hidden="true">' + h[3].slice(0, 2) + '</b><span><small>' + HC_KIND[h[0]] + (o.wj ? ' · 원진도 함께' : '') + '</small><h3>' + h[3] + '</h3></span></header>' +
      '<p class="slw"><span>어디끼리</span>' + o.p.map(function(q){ return PIL_AREA[q]; }).join(' ↔ ') + '</p>' +
      (open ? '<p>' + h[4] + '</p><div class="slrx"><small>이렇게 쓴다</small><ol><li>' + h[5] + '</li></ol></div>' : '<p>' + mask('어떻게 나타나고 어떻게 누르는지') + '</p>') + '</article>';
  }
  function hcSec(r, full, nb){
    var L = hcFind(r);
    var intro = '<p class="note" style="margin:0 0 12px">네 여덟 글자 중 아래 줄 네 글자(지지)끼리 서로 밀거나 깎는 짝이 있는지 본다. 부딪힘(충) · 깨짐(파) · 상처(해) · 미움과 끌림(원진)이 있다. 형(刑)은 위 살풀이에서 따로 봤고. 짝이 있다고 나쁜 일이 정해진 건 아니다. 어느 쪽을 챙길지 알려 주는 표시다.</p>';
    if (!L.length) return '<section class="sec">' + h2('형충파해 · 내 글자끼리 부딪히는 곳') + intro + '<article class="slc"><p>' + esc(nb) + ', 네 글자끼리는 크게 부딪히는 짝이 없다. 사주 안이 조용한 편이야. 대신 해마다 들어오는 글자와 부딪히는 건 위 위험한 달에서 봐라.</p></article></section>';
    return '<section class="sec">' + h2('형충파해 · 내 글자끼리 부딪히는 곳') + intro +
      '<p class="slw" style="margin:0 0 10px"><span>찾은 짝</span>' + L.length + '개 · ' + L.map(function(o){ return o.h[3]; }).join(' · ') + '</p>' +
      L.map(function(o, i){ return hcItem(o, full || i === 0); }).join('') + '</section>';
  }
  /* 십이신살: 태어난 해의 띠 묶음(삼합)으로 열두 살 자리를 정하고, 달 · 날 · 시 글자가 어디에 앉았는지 본다 */
  var SS12 = [
    ['겁살', '劫', '밖에서 빼앗기는 기운', '뜻밖의 손해를 조심하라는 표시다. 머리가 빠르고 판단이 날카로운 사람이 많다.'],
    ['재살', '災', '갇히고 묶이는 기운', '병원 · 서류 · 법 문제를 조심하라는 표시다. 혼자일 땐 약하고, 다른 살과 겹칠 때 커진다.'],
    ['천살', '天', '하늘에서 오는 일', '네 뜻과 상관없이 생기는 일에 미리 대비하라는 표시다. 보험 · 비상금이 힘이 된다.'],
    ['지살', '地', '땅을 옮기는 기운', '이사 · 이직 · 환경 변화가 잦다. 역마와 비슷하지만 떠밀려 움직이는 쪽이다.'],
    ['도화', '桃', '사람을 끄는 꽃', '매력 · 인기 · 예술 감각이 있다. 사람 앞에 서는 일에 써라.'],
    ['월살', '月', '말라붙는 시기', '일이 막히고 외로울 때가 있다. 안으로 실력을 쌓는 때로 써라.'],
    ['망신', '亡', '드러나는 기운', '네가 쉽게 드러난다. 방심하면 실수고, 잘 쓰면 표현력 · 홍보력이다.'],
    ['장성', '將', '장수의 별', '앞장서는 힘 · 리더십이다. 이름과 달리 반가운 별이다.'],
    ['반안', '攀', '말 안장에 오르는 별', '차근차근 오르는 운이다. 사람 복과 승진 운이 붙는다.'],
    ['역마', '驛', '길 위의 말', '이동 · 출장 · 해외와 닿은 일이 맞는다. 움직일수록 풀린다.'],
    ['육해', '六', '얽히는 기운', '가까운 사이에 엇갈림이 생기기 쉽다. 애쓰면 충분히 넘는다.'],
    ['화개', '華', '꽃 덮개', '배움 · 예술 · 종교 · 혼자 파고드는 힘이다. 외로울 순 있어도 깊이가 생긴다.']
  ];
  var SS12_GOOD = [7, 8, 11, 4];
  function ss12(r){
    var P = r.pillars, yb = P.year.br, sj = { 2:2, 0:8, 1:5, 3:11 }[yb % 4], st = (sj + 9) % 12;
    return ['month', 'day', 'hour'].filter(function(q){ return P[q]; }).map(function(q){ return { q:q, j:(P[q].br - st + 12) % 12 }; });
  }
  function ss12Sec(r, full){
    var L = ss12(r), got = {}; L.forEach(function(o){ (got[o.j] = got[o.j] || []).push(o.q); });
    return '<section class="sec">' + h2('십이신살 · 내 사주의 열두 별') +
      '<p class="note" style="margin:0 0 12px">태어난 해의 띠를 기준으로 열두 가지 별(살)을 정하고, 달 · 날 · 시 글자가 그중 어디에 앉았는지 본다. 이름이 무서워도 장성 · 반안 · 화개처럼 반가운 별이 많다.</p>' +
      '<div class="ss12">' + SS12.map(function(x, j){ var h = got[j];
        return '<div class="s12' + (h ? ' has' : '') + (SS12_GOOD.indexOf(j) > -1 ? ' good' : '') + '"><b>' + x[1] + '</b><span>' + x[0] + '</span><small>' + (h ? h.map(function(q){ return { month:'달', day:'날', hour:'시' }[q]; }).join(' · ') + '에' : x[2]) + '</small></div>'; }).join('') + '</div>' +
      '<article class="slc">' + L.map(function(o, i){ var x = SS12[o.j]; return '<p class="slw"><span>' + { month:'태어난 달', day:'태어난 날', hour:'태어난 시' }[o.q] + ' · ' + x[0] + '</span>' + (full || i === 0 ? x[3] + ' (' + PIL_AREA[o.q] + ' 쪽에서 드러난다)' : mask('이 별이 내게 하는 일')) + '</p>'; }).join('') + '</article></section>';
  }
  /* 삼재 자세히: 들·눌·날, 입춘 기준, 12년에 한 번, 내 사주로 본 복삼재 · 악삼재 */
  function samjaeMore(r, sm, nb){
    if (!sm) return '';
    var P = r.pillars, ak = P.day.br === 1 || (P.month && P.month.br === 1), bok = r.yong === 1 || r.yong === 2;
    var type = !sm.on ? '' : ak ? '악삼재' : bok ? '복삼재' : '보통 삼재';
    var tline = !sm.on ? '' : ak ? '2027년 글자 未가 네 ' + (P.day.br === 1 ? '날 자리' : '달 자리') + ' 丑과 정면으로 부딪힌다. 집 · 일 · 가까운 사람 쪽을 특히 챙겨라.'
      : bok ? '2027년 정미(丁未)의 불 · 흙 기운이 네 사주에 필요한 기운(' + EL_K[r.yong] + ')이다. 삼재라도 오히려 득 보는 쪽이다.' : '2027년 기운과 네 사주가 크게 부딪히지도, 크게 돕지도 않는다. 마무리만 잘하면 된다.';
    return '<details class="smmore"><summary>삼재가 뭔지 쉽게 듣기</summary>' +
      '<ul class="smli"><li><b>12년에 한 번, 3년</b> 띠마다 12년에 한 번, 3년 동안 온다. 첫해 들삼재(들어옴) → 둘째 해 눌삼재(머묾) → 셋째 해 날삼재(나감).</li>' +
      '<li><b>입춘부터</b> 1월 1일이 아니라 입춘(2월 4일 무렵)부터 다음 입춘 전날까지다. 그래서 2027년 1월은 아직 2026년 기준이다.</li>' +
      '<li><b>2027년은</b> 돼지 · 토끼 · 양띠의 날삼재다. 2025년부터 이어진 일을 정리하는 해고, 2028년 입춘부터는 호랑이 · 말 · 개띠가 들삼재다.</li>' +
      '<li><b>무조건 나쁜 해는 아니다</b> 네 사주에 필요한 기운이 들어오면 복삼재, 네 글자와 부딪히면 악삼재라고 한다. 띠보다 네 여덟 글자가 더 중요하다.</li>' +
      '<li><b>이사 · 결혼을 미룰 필요는 없다</b> 삼재만 보고 큰일을 미루지 말고, 위험한 달을 피해서 날을 골라라.</li></ul>' +
      (type ? '<p class="slw"><span>내 삼재</span><b>' + type + '</b> — ' + esc(nb) + ', ' + tline + '</p>' : '') + '</details>';
  }
  /* ===== 12-14 소율: "살과 귀인 몇 개 없어서 신뢰 없어 보여" → 귀인 12가지 + 살 8가지 더(전통 신살표를 엔진 원국으로 판정, 설명은 우리 말로 새로 씀)
     천간 0甲 1乙 2丙 3丁 4戊 5己 6庚 7辛 8壬 9癸 · 지지 0子 1丑 2寅 3卯 4辰 5巳 6午 7未 8申 9酉 10戌 11亥 ===== */
  var GW2 = [
    /* [키, 이름, 한자, 한 줄, 쉬운 뜻, 이렇게 쓰기, 찾는 법] */
    ['cheoneul', '천을귀인', '天乙', '하늘이 보낸 도움', '막힐 때 손을 내밀어 주는 사람이 나타나는 별이다. 귀인 중에 으뜸으로 친다. 큰 어려움이 와도 결국 길이 열리는 쪽으로 흘러가기 쉽다.', '도움 청하는 걸 부끄러워하지 마라. 받은 도움을 꼭 갚으면 다음 귀인이 또 온다.', '태어난 날 첫 글자로 정한 지지가 네 기둥에 있으면'],
    ['munchang', '문창귀인', '文昌', '글과 시험의 별', '머리로 하는 일, 글과 말, 시험과 자격증에 복이 붙는다. 배운 걸 정리해 남한테 전하는 힘이 좋다.', '글 쓰거나 가르치는 일을 곁에 둬라. 시험은 미루지 말고 봐라.', '태어난 날 첫 글자 기준'],
    ['cheondeok', '천덕귀인', '天德', '하늘의 덕', '위험한 일이 와도 크게 다치지 않고 비켜 가게 돕는 별이다. 마음 씀씀이가 넉넉해서 사람들이 믿고 따른다.', '남 돕는 일, 봉사, 나눔을 하면 이 별이 더 밝아진다.', '태어난 달 글자로 정한 글자가 사주에 있으면'],
    ['woldeok', '월덕귀인', '月德', '달의 덕', '천덕과 짝을 이루는 별이다. 집안과 가까운 사람 사이에서 다툼이 커지지 않게 누그러뜨려 준다. 둘 다 있으면 복이 겹친다.', '가족·동료 사이에서 중재하는 역할을 맡아 봐라. 덕을 쌓을수록 돌아온다.', '태어난 달의 띠 묶음 기준'],
    ['hakdang', '학당귀인', '學堂', '배움의 집', '배우는 걸 좋아하고 빨리 익힌다. 공부와 연구, 전문 지식으로 이름을 얻기 쉽다.', '평생 배울 거리 하나를 정해 둬라. 자격증·학위가 길을 넓혀 준다.', '태어난 날 첫 글자가 힘을 얻기 시작하는 자리'],
    ['geumyeo', '금여록', '金輿', '금수레', '금으로 만든 수레를 탄다는 뜻이다. 생활이 넉넉해지고 좋은 배우자·동반자를 만나는 복으로 읽는다.', '사람 사이의 품위를 지키면 이 복이 오래간다. 차·집처럼 몸을 싣는 것도 아껴 써라.', '태어난 날 첫 글자 기준'],
    ['amrok', '암록', '暗祿', '숨은 녹봉', '드러나지 않게 들어오는 도움과 돈이다. 남모르게 챙겨 주는 사람, 뜻밖의 수입이 생기기 쉽다.', '받은 걸 티 내지 말고 조용히 갚아라. 숨은 복은 조용할수록 커진다.', '태어난 날 첫 글자 기준'],
    ['geonrok', '건록', '建祿', '내 힘의 자리', '너를 뜻하는 글자가 가장 튼튼해지는 자리다. 스스로 벌어 스스로 서는 힘, 자립심과 건강한 체력을 뜻한다.', '남한테 기대기보다 네 손으로 일구는 일이 잘 맞는다.', '태어난 날 첫 글자 기준'],
    ['taegeuk', '태극귀인', '太極', '근원의 별', '처음과 끝을 꿰뚫는 별이다. 생각이 깊고, 학문·종교·철학처럼 근본을 파고드는 일에 복이 있다. 끝이 좋은 편이다.', '한 가지를 오래 파고들어라. 시간이 쌓일수록 빛난다.', '태어난 날 첫 글자 기준'],
    ['cheonju', '천주귀인', '天廚', '하늘의 부엌', '먹을 복, 베푸는 복이다. 음식·요리·살림·사람 대접과 닿은 일에서 복이 들어온다.', '사람을 먹이고 대접하는 자리를 만들어라. 인복이 는다.', '태어난 날 첫 글자 기준'],
    ['hongran', '홍란성', '紅鸞', '붉은 난새', '경사와 인연의 별이다. 연애·결혼·좋은 소식과 닿아 있다. 사람들한테 호감을 주는 밝은 기운이다.', '좋은 소식은 나눠라. 소개 자리를 피하지 마라.', '태어난 해의 띠 기준'],
    ['cheonhui', '천희성', '天喜', '하늘의 기쁨', '홍란과 짝을 이루는 기쁨의 별이다. 집안 경사, 출산, 축하할 일과 닿아 있다.', '기쁜 일은 미루지 말고 챙겨라. 작은 축하가 큰 복을 부른다.', '태어난 해의 띠 기준']
  ];
  var SL2 = [
    ['yangin', '양인살', '羊刃', '날 선 칼', '너를 뜻하는 글자의 힘이 넘쳐 칼날처럼 서 있는 꼴이다. 추진력·승부욕이 세고 위기에 강하지만, 성급하면 다치거나 다투기 쉽다.', '의료·군경·운동·기술처럼 칼을 다루는 일에 쓰면 무기가 된다. 화났을 땐 결정을 하루 미뤄라.', '태어난 날 첫 글자(양의 글자)의 다음 자리'],
    ['gwimun', '귀문관살', '鬼門關', '예민한 문', '감각이 예민하고 직감이 뛰어나다. 남이 못 느끼는 걸 느끼지만, 그만큼 생각이 많고 잠을 설치기 쉽다.', '예술·상담·연구처럼 감각을 쓰는 일이 맞는다. 잠과 휴식은 꼭 챙겨라.', '아래 줄 네 글자 중 子酉·丑午·寅未·卯申·辰亥·巳戌 짝'],
    ['hyeonchim', '현침살', '懸針', '매달린 바늘', '바늘처럼 뾰족한 글자가 많은 사주다. 손재주와 말솜씨가 날카롭고 꼼꼼하다. 말이 날카로워 상처를 주기도 한다.', '의료·디자인·편집·기술처럼 정밀한 일에 써라. 말끝은 한 번 둥글게.', '甲·辛·卯·午·申 글자가 날 기둥에 있거나 두 개 넘게'],
    ['goran', '고란살', '孤鸞', '외로운 난새', '혼자서도 잘 사는 독립적인 기운이다. 연애에서 눈이 높아 마음에 차는 사람을 만나기까지 시간이 걸리기 쉽다.', '서두르지 말고, 각자의 시간을 존중하는 사람을 골라라.', '태어난 날이 갑인·을사·정사·무신·신해'],
    ['eumyang', '음양차착살', '陰陽差錯', '엇갈린 짝', '마음과 때가 엇갈리기 쉬운 날에 태어났다. 가까운 사이에서 생각이 어긋나거나 인연이 늦게 맞춰지는 편이다.', '중요한 이야기는 짐작하지 말고 말로 확인해라. 늦게 맞춘 인연이 더 오래간다.', '태어난 날이 정해진 12개 날 중 하나'],
    ['cheonra', '천라지망', '天羅地網', '하늘 그물·땅 그물', '그물에 걸린 듯 일이 묶이기 쉬운 기운이다. 대신 남을 살피고 돌보는 일(의료·법·종교·상담)에서는 큰 힘이 된다.', '혼자 다 짊어지지 말고 서류·법 문제는 전문가한테 맡겨라.', '戌·亥가 함께(천라) 또는 辰·巳가 함께(지망)'],
    ['geupgak', '급각살', '急脚', '급한 다리', '다리와 관절, 갑자기 넘어지는 일을 조심하라는 표시다. 서두르다 생기는 사고로 읽는다.', '계단·운동·운전에서 한 박자 천천히. 다리 근력을 꾸준히 길러라.', '태어난 계절로 정한 글자가 날·시에 있으면'],
    ['tanghwa', '탕화살', '湯火', '끓는 물과 불', '뜨거운 것, 불, 화상과 감정이 터지는 걸 조심하라는 표시다. 한번 불붙으면 끝까지 가는 열정이기도 하다.', '불·뜨거운 물을 다룰 땐 한 번 더 확인. 감정은 식힌 뒤에 말해라.', '태어난 날 寅·午·丑과 짝 글자']
  ];
  function sal2Has(k, r){
    var P = r.pillars, ks = ['year', 'month', 'day', 'hour'].filter(function(q){ return P[q]; }), ds = P.day.stem, db = P.day.br, mb = P.month.br, yb = P.year.br;
    function br(list, ex){ return ks.filter(function(q){ return q !== ex && list.indexOf(P[q].br) > -1; }); }
    function st(list, ex){ return ks.filter(function(q){ return q !== ex && list.indexOf(P[q].stem) > -1; }); }
    switch (k){
      case 'cheoneul': return salCheck('cheoneul', r).has;
      case 'munchang': return salCheck('munchang', r).has;
      case 'cheondeok': var T = [[5,'b'],[6,'s'],[3,'s'],[8,'b'],[8,'s'],[7,'s'],[11,'b'],[0,'s'],[9,'s'],[2,'b'],[2,'s'],[1,'s']][mb]; return T[1] === 's' ? st([T[0]]) : br([T[0]], 'month');
      case 'woldeok': return st([[8, 6, 2, 0][mb % 4]]);
      case 'hakdang': return br([[11,6,2,9,2,9,5,0,8,3][ds]]);
      case 'geumyeo': return br([[4,5,7,8,7,8,10,11,1,2][ds]]);
      case 'amrok': return br([[11,10,8,7,8,7,5,4,2,1][ds]]);
      case 'geonrok': return br([[2,3,5,6,5,6,8,9,11,0][ds]]);
      case 'taegeuk': return br([[0,6],[3,9],[4,10,1,7],[2,11],[5,8]][ds >> 1]);
      case 'cheonju': return br([[5,6,5,6,8,9,11,0,2,3][ds]]);
      case 'hongran': return br([(3 - yb + 12) % 12], 'year');
      case 'cheonhui': return br([(9 - yb + 12) % 12], 'year');
      case 'yangin': return ds % 2 ? [] : br([{ 0:3, 2:6, 4:6, 6:9, 8:0 }[ds]]);
      case 'gwimun': var G = [[0,9],[1,6],[2,7],[3,8],[4,11],[5,10]], o = [];
        for (var i = 0; i < ks.length; i++) for (var j = i + 1; j < ks.length; j++) G.forEach(function(g){ var a = P[ks[i]].br, b = P[ks[j]].br; if ((g[0] === a && g[1] === b) || (g[0] === b && g[1] === a)) o.push(ks[i], ks[j]); });
        return o.filter(function(v, i, a){ return a.indexOf(v) === i; });
      case 'hyeonchim': var hs = ks.filter(function(q){ return [0, 7].indexOf(P[q].stem) > -1 || [3, 6, 8].indexOf(P[q].br) > -1; }), n = 0;
        ks.forEach(function(q){ if ([0, 7].indexOf(P[q].stem) > -1) n++; if ([3, 6, 8].indexOf(P[q].br) > -1) n++; });
        return hs.indexOf('day') > -1 || n >= 2 ? hs : [];
      case 'goran': return ['갑인', '을사', '정사', '무신', '신해'].indexOf(P.day.name) > -1 ? ['day'] : [];
      case 'eumyang': return ['병자', '병오', '정축', '정미', '무인', '무신', '신묘', '신유', '임진', '임술', '계사', '계해'].indexOf(P.day.name) > -1 ? ['day'] : [];
      case 'cheonra': var B = ks.map(function(q){ return P[q].br; });
        return (B.indexOf(10) > -1 && B.indexOf(11) > -1) ? br([10, 11]) : (B.indexOf(4) > -1 && B.indexOf(5) > -1) ? br([4, 5]) : [];
      case 'geupgak': return ks.filter(function(q){ return (q === 'day' || q === 'hour') && [[1,4],[1,4],[11,0],[11,0],[11,0],[3,7],[3,7],[3,7],[2,10],[2,10],[2,10],[1,4]][mb].indexOf(P[q].br) > -1; });
      case 'tanghwa': var TG = { 2:[5, 8], 6:[4, 1], 1:[10, 7] }[db]; return TG ? (br(TG, 'day').length ? ['day'].concat(br(TG, 'day')) : []) : [];
    }
    return [];
  }
  var AREA_S = { year:'해', month:'달', day:'날', hour:'시' };
  function sal2Sec(r, full, nb){
    function row(L, gw){
      var got = L.map(function(x){ return { x:x, at:sal2Has(x[0], r) }; }), yes = got.filter(function(o){ return o.at.length; }), paid = 0;
      return '<div class="sbr s2">' + got.map(function(o){ return '<span class="sb' + (gw ? ' gw' : '') + (o.at.length ? ' has' : '') + '"><b' + (o.x[2].length > 2 ? ' class="h4"' : '') + '>' + o.x[2] + '</b><span>' + o.x[1] + '</span><em>' + (o.at.length ? '있어' : '없어') + '</em></span>'; }).join('') + '</div>' +
        '<p class="slw" style="margin:12px 0 10px"><span>' + (gw ? '네게 있는 귀인' : '네게 있는 살') + '</span>' + (yes.length ? yes.length + '개 · ' + yes.map(function(o){ return o.x[1]; }).join(' · ') : '없다') + '</p>' +
        yes.map(function(o){ var x = o.x, open = gw || full || !paid++;
          return '<article class="slc' + (open ? ' open' : '') + '"><header><b class="slh" aria-hidden="true">' + x[2].slice(0, 2) + '</b><span><small>' + x[3] + '</small><h3>' + x[1] + '</h3></span><em>' + o.at.map(function(q){ return AREA_S[q]; }).join(' · ') + '</em></header>' +
            '<p>' + x[4] + '</p><p class="slw"><span>어디에</span>' + o.at.map(function(q){ return PIL_AREA[q]; }).join(' · ') + ' 쪽에서 드러난다.</p>' +
            (open ? '<div class="slrx"><small>' + (gw ? '복을 키우는 법' : '이렇게 쓴다') + '</small><ol><li>' + x[5] + '</li></ol></div>' : '<p>' + mask('이 살을 누르고 쓰는 법') + '</p>') +
            '<p class="tiny" style="margin:8px 0 0">찾는 법: ' + x[6] + '</p></article>'; }).join('');
    }
    return '<section class="sec" id="gw2">' + h2('반가운 별 · 귀인 12가지') +
      '<p class="note" style="margin:0 0 12px">옛 명리책에서 복을 주는 별로 꼽은 열두 가지를 네 여덟 글자에 하나씩 대어 봤다. 귀인은 하나만 있어도 든든하고, 없다고 복이 없는 것도 아니다. 귀인 풀이는 다 공짜다.</p>' + row(GW2, 1) + '</section>' +
      '<section class="sec">' + h2('그 밖의 살 8가지') +
      '<p class="note" style="margin:0 0 12px">위에서 본 살 말고도 자주 입에 오르는 살 여덟 가지를 더 봤다. 살은 겁낼 게 아니라 성질을 알고 쓰는 거다. ' + (full ? '' : '첫 번째는 공짜, 나머지 쓰는 법은 살풀이 상세 안에 적어 놨다.') + '</p>' + row(SL2, 0) + '</section>';
  }
  V.sal = function(key){
    if (key && SAL[key] && !SALX[key]) return salOld(key);
    if (key && SAL[key] && SALX[key] && !SALX[key].desc) return salOld(key);
    var me = getMe(), r = calc(me); if (!r) return '';
    var A = salAll(r), has = A.filter(function(o){ return o.w > 0; }), top = has[0], full = owned('salp'), nb = bare(callName(me), '야');
    var hy = A.filter(function(o){ return o.k === 'hyeong'; })[0];
    SHARE_LAST = { h:'sal', t:top ? '마고할매가 내 사주에서 ' + salName(top.k) + '부터 짚었어요. 당신 사주엔 무슨 살이 낄까요?' : '마고할매가 내 사주를 보고 살이 거의 없대요. 당신 사주는요?' };
    var board = '<section class="salboard slb" aria-label="내 사주에 낀 살 한눈에"><div class="sbg"><small>마고할매가 푸는 살</small><div class="sbr">' + SAL_RANK.map(function(k){ var o = A.filter(function(x){ return x.k === k; })[0];
        return '<span class="sb' + (o.w ? ' has' : '') + (o === top ? ' cur' : '') + '"><b>' + salHanja(k).slice(0, 2) + '</b><span>' + salName(k) + '</span><em>' + (o.w ? '있어' : '없어') + '</em></span>'; }).join('') + '</div></div>' +
      '<div class="sbg"><small>반가운 별 · 귀인 <button type="button" data-scroll="gw2" style="background:none;border:0;padding:4px 6px;font:inherit;color:var(--gold);margin-left:4px;cursor:pointer">12가지 모두 보기 ↓</button></small><div class="sbr">' + ['cheoneul', 'munchang'].map(function(k){ var h = salCheck(k, r).has.length;
        return '<a href="#/sal/' + k + '" class="sb gw' + (h ? ' has' : '') + '"><b>' + SAL[k].hanja.slice(0, 2) + '</b><span>' + SAL[k].name + '</span><em>' + (h ? '있어' : '없어') + '</em></a>'; }).join('') + '</div></div></section>';
    var intro = '<section class="mgcard slintro"><div class="mghd">' + mgAv() + '<span><small>마고할매의 살풀이</small><b>그래, 들어왔냐. 네 사주에 낀 살부터 보자.</b></span></div>' +
      '<p class="mgl">' + (top ? esc(nb) + ', 네 여덟 글자에 살이 ' + has.length + '개 끼어 있다. 제일 센 건 <b>' + salName(top.k) + '</b>이다.' : esc(nb) + ', 타고난 사주엔 센 살이 거의 없구나. 그래도 해마다 들어오는 살은 있다.') + '</p>' +
      '<p class="mgl">살은 없애는 게 아니다. 어디에 쓰느냐로 누르는 거다. 제일 센 놈 하나는 공짜다. 나머진 다음 장에서 들려주마.</p></section>';
    var list = has.length ? '<section class="sec">' + h2('센 순서로 본 내 살') + '<section class="rkset">' + has.slice(0, 3).map(function(o, i){ return rkRow(i, salName(o.k) + ' ' + salHanja(o.k), (SALX[o.k] && SALX[o.k].short || '') + ' · ' + salWhere(o), i === 0 || full); }).join('') + '</section>' + (full ? '' : '<p class="rknote">1순위는 공짜로 열어 뒀다. 2·3순위는 살풀이 상세에서 이유까지 짚어 주마.</p>') + '</section>' : '';
    var free = top ? '<section class="sec">' + h2('제일 센 살 · ' + salName(top.k)) + salCard(top, true, nb) + '</section>'
      : '<section class="sec">' + h2('해마다 드는 형살') + '<article class="slc"><p>' + SALX.hyeong.desc + '</p><p class="slw"><span>조심할 해</span>' + (full ? hy.yrs.map(yrName).join(' · ') : mask('0000년') + ' · ' + mask('0000년')) + '</p></article></section>';
    /* 12-13 소율: 할매 콘텐츠 보강 — 삼재(무료로 해당 여부) + 2027 위험한 달(유료) */
    var sm = samjae(r), dg = danger27(r);
    var sam = '<section class="sec">' + h2('삼재 · 2027 위험한 달') + '<article class="slc">' +
      '<p class="slw"><span>2027 삼재 띠</span>' + (sm ? sm.ttis.join(' · ') : '') + (sm && sm.on ? ' — <b>너다. ' + sm.kind + '</b>' : '') + '</p>' +
      '<p>' + (sm && sm.on ? esc(nb) + ', 2027년이 네 ' + sm.kind + '다. ' + { '들삼재':'들어오는 해라 일을 크게 벌이면 꼬인다.', '눌삼재':'눌러앉는 해라 몸과 돈이 같이 무겁다.', '날삼재':'나가는 해라 마지막에 방심하면 크게 샌다.' }[sm.kind] + ' 해 바뀌기 전에 막아라.'
        : esc(nb) + ', 2027년엔 삼재가 아니다. 네 삼재는 ' + (sm ? sm.yrs[0].y + '~' + sm.yrs[2].y + '년' : '') + '이다. 그래도 달마다 부딪히는 건 따로 있다.') + '</p>' +
      '<p class="slw"><span>2027 위험한 달</span>' + (dg.length ? (full ? dg.map(function(d){ return d.m; }).join(' · ') : dg.map(function(){ return mask('0월'); }).join(' · ')) + ' <small>(' + dg.length + '개)</small>' : '크게 부딪히는 달은 없다') + '</p>' +
      (full && dg.length ? '<ul class="slrx">' + dg.map(function(d){ return '<li><b>' + d.m + '</b> ' + d.why + '. 큰 계약 · 이사 · 다툼은 이 달을 피해라.</li>'; }).join('') + '</ul>' : '') + samjaeMore(r, sm, nb) + '</article></section>' + hcSec(r, full, nb) + ss12Sec(r, full) + sal2Sec(r, full, nb);
    var rest = has.slice(1);
    var paid = full ? (rest.length ? '<section class="sec">' + h2('나머지 살과 처방') + rest.map(function(o){ return salCard(o, true, nb); }).join('') + '</section>' : '') +
        '<section class="sec">' + h2('살풀이 부적') + '<div class="slcharm"><span class="charm_slip slbu" aria-hidden="true"><img src="/img/charm-talisman.webp" alt="" width="150" height="223" loading="lazy" decoding="async"><span class="charm_glyph">' + (top ? salHanja(top.k).slice(0, 1) : '刑') + '</span></span>' +
          '<div><b>' + esc(callName(me)) + '의 살막이 부적</b><p>' + (top ? salName(top.k) + '을 누르는 부적이다. ' + SALX[top.k] .rx[0] : '해마다 드는 형을 막는 부적이다. ' + SALX.hyeong.rx[0]) + '</p><button type="button" class="btn ghost" data-act="salimg">부적 이미지로 저장</button></div></div></section>'
      : '<section class="sec tjlock sllock"><div class="freecut"><span>여기까지 무료</span></div>' +
        (rest.length ? '<div class="tjpeek" aria-hidden="true">' + rest.slice(0, 3).map(function(o){ return '<div class="tjmc"><em>' + salName(o.k) + '</em><b>' + (SALX[o.k] && SALX[o.k].short || '타고난 살') + '</b><p>어디에 · 처방 세 가지 · 조심할 해</p></div>'; }).join('') + '</div>' : '') +
        '<ol class="tjtoc free">' + ['2027 위험한 달 ' + dg.length + '개와 피할 일', (rest.length ? '나머지 살 ' + rest.length + '개 상세 (어디에 · 어떻게 나타나나)' : '해마다 드는 형살과 조심할 해'), '살마다 조심할 해 (앞으로 12년)', '살마다 할매 처방 세 가지 (일 · 습관 · 사람)', '살막이 부적 이미지 (내 이름 · 내 살)'].map(function(t){ return '<li>' + t + '</li>'; }).join('') + '</ol>' +
        '<section class="mgcard"><div class="mghd">' + mgAv() + '<span><small>마고할매</small><b>나머지도 볼 테냐</b></span></div>' +
          '<p class="mgl">' + (rest.length ? '제일 센 놈은 짚어 줬다. 남은 ' + rest.length + '개가 언제 고개를 드는지는 아직 안 말했다.' : '타고난 살은 없어도, 해마다 들어오는 형은 피해 갈 수 없다. 언제 오는지 알아야 막지.') + '</p>' +
          '<p class="mgl hot">' + (sm && sm.on ? '너 2027년 ' + sm.kind + '다. 해 바뀌기 전에 막는 법, 할매가 다 적어 놨다.' : '언제 맞을지 모르고 사는 게 제일 무섭다. 살막이 부적까지 써 주마.') + '</p><button type="button" class="btn mgbuy" data-salbuy data-act="buy">살풀이 상세 열기 · ' + won(V2P.salp) + '</button></section></section>';
    return '<div class="scr salp">' + back('마고할매의 살풀이', '#/') + intro + board + list + free + sam + paid +
      (full ? '<section class="sec"><button type="button" class="btn ghost shr" data-act="share">내 살풀이 공유하기</button></section>' : '') +
      '<a class="tease" style="margin-top:20px" href="#/charm"><span class="t"><small>매일 챙기기</small><b>오늘의 부적도 뽑아 가라</b><span>색 · 방향 · 숫자, 매일 자정에 새로 나온다</span></span></a>' +
      '<p class="note pad" style="margin-top:18px">살은 태어난 해 · 날의 글자로 찾는 전통 풀이다. 정해진 운명이 아니라 조심할 쪽을 알려 주는 참고로 봐라. 공망은 일주 순(旬), 이별살은 연지 방합, 형살은 삼형 · 상형 · 자형 기준이다.</p><div style="height:30px"></div></div>';
  };
  function salSheet(){
    var el = document.createElement('div'), price = V2P.salp, me = getMe(), r = calc(me), A = r ? salAll(r).filter(function(o){ return o.w > 0; }) : [];
    track('view_paywall', { item:'salp' });
    el.className = 'shwrap'; el.style.setProperty('--acc', '#E5C694');
    el.innerHTML = '<div class="shbg" data-x></div><section class="sheet psheet" role="dialog" aria-modal="true" aria-labelledby="slT"><span class="grab" aria-hidden="true"></span>' +
      '<div class="pshd">' + mgAv() + '<p class="shsay">“' + esc(['살은 알면 누르고, 모르면 눌린다. 볼 테냐 말 테냐.', '언제 고개 드는지 다 적어 놨다. 하나씩 짚어 주마.', '위험한 달 모르고 2027 넘기려고? 할매가 다 짚어 주마.'][SHARE.seedHash(today()) % 3]) + '”</p></div>' +
      '<h2 id="slT">마고할매 살풀이 상세</h2><p class="shlead">' + (A.length ? '내 살 ' + A.length + '개 · ' : '') + '살마다 상세 · 조심할 해 · 할매 처방 · 살막이 부적</p>' +
      '<ol class="tjtoc">' + ['2027 위험한 달과 피할 일 · 삼재 처방', '살마다 어디에 앉았고 어떻게 나타나나', '살마다 조심할 해 (앞으로 12년)', '할매 처방 세 가지 (일 · 습관 · 사람)', '내 글자끼리 부딪히는 곳(형충파해)과 열두 별 풀이 전부', '살막이 부적 이미지 저장'].map(function(t){ return '<li>' + t + '</li>'; }).join('') + '</ol>' +
      '<div class="pbwrap">' + payBreak('마고할매 살풀이 상세', price, price, '한 번 결제 · 보관 코드로 다시 보기') + '</div>' +
      '<ul class="trust" aria-label="결제 안내"><li><i aria-hidden="true">✓</i>로그인 없이</li><li><i aria-hidden="true">✓</i>결제 즉시 열림</li><li><i aria-hidden="true">✓</i>정기결제 없음</li></ul>' +
      '<button type="button" class="btn paygo" data-go>' + won(price) + ' 결제하고 살풀이 전부 보기</button>' +
      '<p class="tiny" style="text-align:center;margin:10px 0 0">결제가 끝나면 보관 코드를 드려요. 디지털 콘텐츠라 열람 뒤에는 환불이 어려워요 · <a href="/refund">환불 규정</a></p>' +
      '<button type="button" class="shx" data-x aria-label="닫기">✕</button></section>';
    forWho(el, 'salp'); var close = sheetUX(el), go1 = el.querySelector('[data-go]');
    go1.onclick = function(){ v2Pay('salp', 'one', go1, close, { back:'#/sal' }); };
    setTimeout(function(){ go1.focus(); }, 30);
  }
  /* 살막이 부적 이미지: GPT 부적 그림(charm-talisman) 위에 살 글자 · 이름 · 처방 한 줄 */
  function salImg(){
    var me = getMe(), r = calc(me); if (!r) return; var top = salAll(r).filter(function(o){ return o.w > 0; })[0], k = top ? top.k : 'hyeong';
    var im = new Image(); im.onload = function(){
      var cv = document.createElement('canvas'), W = 1080, H = 1600, x = cv.getContext('2d'); cv.width = W; cv.height = H;
      x.fillStyle = '#110B18'; x.fillRect(0, 0, W, H);
      var iw = 760, ih = iw * im.height / im.width; x.drawImage(im, (W - iw) / 2, 120, iw, ih);
      x.textAlign = 'center'; x.fillStyle = '#8E2621'; x.font = '700 260px "Noto Serif KR", serif'; x.fillText(salHanja(k).slice(0, 1), W / 2, 120 + ih * .56);
      x.fillStyle = '#F3CB72'; x.font = '700 54px Pretendard, sans-serif'; x.fillText(callName(me) + '의 살막이 부적', W / 2, 120 + ih + 110);
      x.fillStyle = '#E8DCC6'; x.font = '400 36px Pretendard, sans-serif'; x.fillText(salName(k) + ' 누르기 · 마고할매', W / 2, 120 + ih + 170);
      x.fillStyle = '#9C8FB0'; x.font = '400 28px Pretendard, sans-serif'; x.fillText('woonijoa.com', W / 2, H - 60);
      var a = document.createElement('a'); a.download = 'woonijoa-salmagi.png'; a.href = cv.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove();
      toast('살막이 부적, 저장해 뒀다'); track('save_salmagi', { k:k });
    };
    im.src = '/img/charm-talisman.webp';
  }
  V.sal.bind = function(){
    var b = $app.querySelector('[data-salbuy]'); if (b) b.onclick = function(){ track('mago_buy', { item:'salp' }); salSheet(); };
    $app.querySelectorAll('.salp [data-act=buy]').forEach(function(x){ x.onclick = function(e){ e.preventDefault(); salSheet(); }; });
    var s = $app.querySelector('[data-act=salimg]'); if (s) s.onclick = salImg;
  };

  /* 물어보기: /api/chat (서버가 원국을 다시 계산, 키 없으면 규칙 답). 하루 1번 무료(이 기기 기준) */
  /* 2026-12-11 소율: 꿈해몽 카테고리 더 많이 → 야화 물어보기 첫 화면에 꿈 분류 칩 + 분류별 예시 장면(누르면 입력창에 채워 덧붙여 쓰게) */
  var DREAM_CATS = [
    { k:'animal', t:'동물', e:'🐍', q:['뱀이 나오는 꿈','호랑이를 본 꿈','돼지가 집에 들어온 꿈','개한테 물린 꿈','고양이가 따라오는 꿈','물고기를 잡은 꿈'] },
    { k:'dead', t:'돌아가신 분', e:'🕯️', q:['돌아가신 분이 나온 꿈','돌아가신 분이 웃으며 무언가 준 꿈','돌아가신 분과 함께 밥 먹은 꿈','돌아가신 분이 말없이 서 있던 꿈'] },
    { k:'people', t:'가족·사람', e:'👪', q:['헤어진 사람이 나온 꿈','엄마가 우는 꿈','모르는 사람과 다툰 꿈','연예인을 만난 꿈','친구가 다친 꿈'] },
    { k:'body', t:'몸·이빨', e:'🦷', q:['이가 빠지는 꿈','머리카락이 빠지는 꿈','피를 흘리는 꿈','다쳐서 병원에 간 꿈','몸이 움직이지 않는 꿈'] },
    { k:'baby', t:'태몽·아기', e:'👶', q:['태몽 같은 꿈','아기를 안고 있는 꿈','복숭아나 과일을 받은 꿈','큰 구렁이가 품에 안긴 꿈'] },
    { k:'love', t:'연애·결혼', e:'💍', q:['결혼식을 올리는 꿈','좋아하는 사람이 고백한 꿈','연인이 바람피운 꿈','반지를 받은 꿈'] },
    { k:'money', t:'돈·재물', e:'💰', q:['돈을 줍는 꿈','지갑을 잃어버린 꿈','금이나 보석을 받은 꿈','복권에 당첨된 꿈'] },
    { k:'toilet', t:'볼일·똥', e:'🚽', q:['똥을 밟은 꿈','똥이 몸이나 옷에 묻은 꿈','화장실에서 시원하게 볼일 본 꿈','변기에 똥이 넘친 꿈','똥을 손으로 치운 꿈','화장실이 막혀 볼일을 못 본 꿈'] },
    { k:'water', t:'물·바다·비', e:'🌊', q:['맑은 물에 들어간 꿈','홍수가 난 꿈','바다에 빠진 꿈','비를 흠뻑 맞은 꿈'] },
    { k:'fire', t:'불·하늘', e:'🔥', q:['집에 불이 난 꿈','해나 달이 품에 들어온 꿈','하늘을 나는 꿈','무지개를 본 꿈','별이 떨어지는 꿈'] },
    { k:'chase', t:'쫓김·위험', e:'🏃', q:['누군가에게 쫓기는 꿈','높은 곳에서 떨어지는 꿈','길을 잃은 꿈','지진이나 건물이 무너진 꿈'] },
    { k:'death', t:'죽음·장례', e:'⚰️', q:['내가 죽는 꿈','장례식에 간 꿈','관을 본 꿈','누가 죽었다는 소식을 들은 꿈'] },
    { k:'home', t:'집·장소', e:'🏠', q:['이사 가는 꿈','낯선 집에 들어간 꿈','화장실을 찾아 헤맨 꿈','학교로 돌아간 꿈'] },
    { k:'work', t:'시험·일', e:'📝', q:['시험에 늦는 꿈','시험을 망친 꿈','회사에서 혼난 꿈','합격 소식을 들은 꿈'] },
    { k:'thing', t:'물건·음식', e:'🎁', q:['선물을 받은 꿈','신발을 잃어버린 꿈','밥을 배불리 먹은 꿈','거울이 깨지는 꿈','열쇠를 받은 꿈'] }
  ];
  var CHAT = { who:0, log:{}, dc:'animal', pre:null };
  /* 2026-12-12 22:24 소율: 무료는 캐릭터(분야)마다 하루 1번씩. 두 번째부터는 잠긴 답 + 결제(고민 하나 2,900 주문에 질문을 담음) */
  function chatBy(){ var c = ls('v2_chat') || {}; return c.day === today() && c.by ? c.by : {}; }
  function chatLeft(i){ var c = CAST[i == null ? CHAT.who : i]; if (passOn(c.id)) return Math.max(0, PASS_DAY - (chatBy()[c.id] || 0)); return chatBy()[c.id] ? 0 : 1; }
  /* 2026-12-13 소율 결정: 캐릭터 대화 이용권 — 캐릭터별 하루(24시간) 3,900원 · 7일 9,900원. 무료(하루 1번)를 쓰면 입력창을 잠그고 이용권을 권한다.
     기간 = 보관 코드로 결제한 'chat.<캐릭터>' 주문을 결제 순서대로 이어 붙임(서버 api/_lib/shop.js V2_PASS 와 같은 규칙). 하루 30번까지(공정 사용) */
  var PASS_DAY = 30, PASS_PLAN = { d1:{ days:1, name:'하루 이용권', sub:'24시간' }, d7:{ days:7, name:'7일 이용권', sub:'7일(하루 ' + won(Math.round(V2P.pass7 / 7)) + '꼴)' } };
  function passUntil(id){
    var end = 0;
    (ls('v2_orders') || []).slice().sort(function(a, b){ return Date.parse(a.at || 0) - Date.parse(b.at || 0); }).forEach(function(o){
      if (!o.items || o.items.indexOf('chat.' + id) < 0 || !PASS_PLAN[o.plan]) return;
      var at = Date.parse(o.at) || 0; end = Math.max(at, end) + PASS_PLAN[o.plan].days * 864e5; });
    return end;
  }
  function passOn(id){ return passUntil(id) > Date.now(); }
  function passLeftTxt(id){ var ms = passUntil(id) - Date.now(), h = Math.floor(ms / 36e5); return h >= 48 ? Math.floor(h / 24) + '일 남음' : h >= 1 ? h + '시간 남음' : Math.max(1, Math.ceil(ms / 6e4)) + '분 남음'; }
  function chatUse(i){ var c = ls('v2_chat') || {}; if (c.day !== today() || !c.by) c = { day:today(), by:{} }; var id = CAST[i].id; c.by[id] = (c.by[id] || 0) + 1; ls('v2_chat', c); }
  function chatPill(i){ var f = $app.querySelector('.freepill'); if (f && CHAT.who === i){ f.classList.add('off'); f.innerHTML = esc(CAST[i].short) + ' 무료 <b>0</b>번'; }
    var x = $app.querySelector('[data-who="' + i + '"] .frb'); if (x) x.remove(); }
  /* 두 번째 질문에 캐릭터가 먼저 하는 말(말투는 캐릭터마다) */
  var QLOCK_SAY = [
    ['오늘 펼쳐 둔 첫 장은 이미 읽어 드렸어요. 그런데 이 질문… 당신 여덟 글자 속에 답이 벌써 반짝이고 있어요.', '되는 쪽인지, 언제 움직여야 하는지까지 한 장씩 적어 둘게요. 아래에서 펼쳐요.'],
    ['오늘 그대 몫의 첫 물음은 이미 풀어 주었소. 허나 이 물음엔 실 하나가 더 얽혀 있구려.', '매듭이 어느 쪽으로 풀리는지, 언제 당겨야 하는지 적어 두겠소. 아래를 보시오.'],
    ['오늘 공짜 질문은 아까 썼잖아. 근데 이 질문, 답 벌써 보여.', '되는지 안 되는지, 언제 움직여야 돈이 붙는지까지 정리해 줄게. 아래 열어 봐.'],
    ['후후… 오늘 거울은 한 번 이미 비춰 드렸죠. 그런데 이 꿈… 그냥 보내기엔 아까운 얼굴이에요.', '얼굴 두 개는 보여 드릴게요. 언제 현실에 닿는지는… 거울 속에 적어 둘게요.'],
    ['오늘 무료 질문은 아까 썼어요! 그래도 이 질문, 우니가 사주 펼쳐 놓고 벌써 들여다보고 있어요.', '답이랑 좋은 때까지 조아가 4장에 꼭꼭 적어 줄게요. 아래에서 열어 봐요!']];
  /* 고민 하나 분야(ONE_CAT) 고르기: 질문 글자 먼저, 없으면 캐릭터 분야 */
  function chatCat(q, i){
    var R = [[6, /(아이|자녀|임신|출산|아들|딸|육아|부모님|엄마|아빠|가족)/], [1, /(연애|사랑|남친|여친|남자친구|여자친구|결혼|재회|썸|고백|이별|헤어|인연|그 사람|그사람)/], [5, /(시험|합격|공부|수능|자격증|면접|입시)/], [3, /(이사|집|부동산|매매|전세|월세|청약)/], [4, /(건강|병원|수술|우울|불안|마음|스트레스|잠)/], [0, /(돈|재물|주식|코인|투자|월급|이직|취업|퇴사|사업|창업|직장|회사|일)/], [2, /(친구|동료|상사|사람|관계|싸움|다툼)/]];
    for (var k = 0; k < R.length; k++) if (R[k][1].test(q)) return R[k][0];
    return [2, 1, 0, 4, 2][i] || 0;
  }
  function qlockCard(t){
    var c = CAST[t.who];
    return '<section class="qlock" style="--acc:var(--c-' + c.id + ')" aria-label="이 질문의 답 열기"><div class="dlock"><p class="qk"><small>이 질문의 답 · 4장</small>“' + esc(t.q.length > 46 ? t.q.slice(0, 46) + '…' : t.q) + '”</p><ol>' + FL.one.toc.map(function(x, k){ return '<li><span class="n">' + (k + 1) + '</span><b>' + x + '</b><span class="blurl" aria-hidden="true"><i></i><i></i></span></li>'; }).join('') + '</ol>' +
      pushHTML(t.who, 'cta') +
      '<button type="button" class="btn dpay" data-qpay="' + t.who + '" data-qq="' + esc(t.q.slice(0, 80)) + '">이 질문 답 열기 · ' + wonS(V2P.one) + '</button><p class="tiny">한 번 결제 · 보관 코드로 언제든 다시 보기<br>' + josa(c.short, '에게', '에게') + ' 무료 질문은 내일 다시 1번 열려요</p></div></section>';
  }
  /* 2026-12-09 소율: 물어보기 UIUX 전면 개편. 얼굴 아바타로 상대 고르기 → 상대 소개 카드 → 대화 → 추천 질문 → 입력 */
  V.chat = function(i){
    i = Math.max(0, Math.min(CAST.length - 1, +i || 0)); CHAT.who = i;
    var c = CAST[i], me = getMe(), r = calc(me), N = callName(me), left = chatLeft(i);
    var turns = CHAT.log[c.id] || [];
    var mine = r ? '<p class="ctx"><span class="dot" aria-hidden="true"></span>' + esc(N) + ' 사주(태어난 날 ' + r.pillars.day.name + ')를 펼쳐 놓고 답해요</p>'
      : '<a class="ctx link" href="#/birth?next=' + encodeURIComponent('chat/' + i) + '"><span class="dot" aria-hidden="true"></span>생년월일을 알려 주시면 내 사주로 답해요 ›</a>';
    return '<div class="scr chat2">' +
      '<header class="chtop"><a class="chback" href="#/" aria-label="홈으로"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></a><h1>물어보기</h1>' + (passOn(c.id) ? '<span class="freepill pass">이용권 · ' + passLeftTxt(c.id) + '</span>' : '<span class="freepill' + (left ? '' : ' off') + '">' + esc(c.short) + ' 무료 <b>' + left + '</b>번</span>') + '</header>' +
      '<div class="who2" role="tablist" aria-label="물어볼 상대">' + CAST.map(function(x, j){
        return '<button type="button" role="tab" data-who="' + j + '" aria-selected="' + (j === i) + '"><span class="fav' + (x.cute ? ' cute' : '') + '">' + img('v2-face-' + x.id, '') + '</span><span class="nm">' + x.short + '</span>' + (passOn(x.id) ? '<i class="frb ps">이용권</i>' : chatLeft(j) ? '<i class="frb">무료</i>' : '') + '</button>'; }).join('') + '</div>' +
      '<section class="chcard" style="--acc:var(--c-' + c.id + ')">' + img(CHAT_IMG[c.id] || c.img, '', 'object-position:50% 30%') + '<span class="fav big' + (c.cute ? ' cute' : '') + '">' + img('v2-face-' + c.id, '') + '</span><span class="t"><b>' + c.name + '</b><small>' + c.epi + '</small><span class="tags">' +
        c.area.split(' · ').map(function(a){ return '<i>' + a + '</i>'; }).join('') + '</span></span></section>' +
      '<div class="log2" id="log">' + mine + '<p class="ainote">답은 생성형 AI가 내 사주로 써요 · 재미와 참고용이에요</p>' +
        '<div class="msg"><span class="fav sm' + (c.cute ? ' cute' : '') + '">' + img('v2-face-' + c.id, '') + '</span><div class="col"><span class="nm">' + c.short + '</span><p class="bub">' + esc(c.hello.replace('{n}', N)) + '</p></div></div>' +
        (turns.length ? '' : c.id === 'yahwa' ? dreamPick() : '<div class="sugg"><p>이렇게 물어보세요</p>' + c.chips.map(function(q){ return '<button type="button" data-q="' + esc(q) + '"><span>' + esc(q) + '</span>' + ARR + '</button>'; }).join('') + '</div>') +
        turns.map(function(t, ti){ return renderTurn(t, ti); }).join('') + '</div>' +
      (left ? '' : chatLockBar(i)) +
      '<form class="composer2' + (left ? '' : ' locked') + '" id="cf"' + (left ? '' : ' aria-disabled="true"') + '><label for="cq" class="sr">질문 적기</label><span class="cqw"><textarea id="cq" rows="1" maxlength="' + CQ_MAX + '" autocomplete="off" enterkeyhint="send" placeholder="' + (!left ? '오늘 무료 대화를 다 썼어요' : c.id === 'yahwa' ? '어젯밤 꿈을 장면대로 적어 주세요' : josa(c.short, '에게', '에게') + ' 궁금한 것 하나') + '"' + (left ? '' : ' disabled') + '></textarea><small class="cqn" aria-live="polite"></small></span><button type="submit" aria-label="보내기"' + (left ? '' : ' disabled') + '><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg></button></form></div>';
  };
  function dreamPick(){
    var cur = DREAM_CATS.filter(function(x){ return x.k === CHAT.dc; })[0] || DREAM_CATS[0];
    return '<div class="dpick"><p>어떤 꿈이었어요? <small>' + DREAM_CATS.length + '가지 중 골라 보세요</small></p>' +
      '<div class="dcats" role="tablist" aria-label="꿈 분류">' + DREAM_CATS.map(function(x){
        return '<button type="button" role="tab" data-dc="' + x.k + '" aria-selected="' + (x === cur) + '"><span aria-hidden="true">' + x.e + '</span>' + x.t + '</button>'; }).join('') + '</div>' +
      '<div class="sugg dex"><p>' + cur.t + ' 꿈 · 누르면 입력창에 담겨요. 장면을 한 줄 더 적으면 더 또렷해요</p>' + cur.q.map(function(q){
        return '<button type="button" data-dq="' + esc(q) + '"><span>' + esc(q) + '</span>' + ARR + '</button>'; }).join('') + '</div></div>';
  }
  var DOTS = '<p class="bub dots"><span class="typing" aria-label="답을 쓰는 중"><i></i><i></i><i></i></span></p>';
  /* 2026-12-22 소율: 답에서 포인트가 되는 말은 형광펜(결론 한 문장) · 밑줄(때 · 기운, 해 볼 일 한 문장)로.
     api/chat.js 답 순서(첫 문단 결론 → 가운데 근거 → 끝 문단 해 볼 일)를 따라 화면에서 고른다. 한 답에 형광펜 1곳, 문단마다 밑줄 1곳까지. 안내 · 오류 말(t.rec 없음)엔 긋지 않는다 */
  var MK_SKIP = /^(후후|흠|음+|그래|자[,. ]|들었|돌려 말|왔|안녕|좋아[,.]?$)/, MK_DO = /(보세요|봐요|두세요|하세요|보시오|두시오|하시오|보오|해 봐|해봐|적어 봐|해 둬|둬|봐)[.!…~]*$/,
    MK_KEY = /(20\d\d년(?: ?\d{1,2}월)?|\d{1,2}월(?: ?(?:초|중순|말))?|(?:올|이번|다가오는|내년) ?(?:봄|여름|가을|겨울)|(?:초|늦)?(?:봄|여름|가을|겨울)(?=[에이부까]))/, MK_EL = /(?:나무|불|흙|쇠|물|목|화|토|금|수) 기운/;   /* 때가 있으면 때 먼저, 없으면 기운 */
  function sents(p){ return (p.match(/[^.!?…]+[.!?…]*["”’)]*\s*/g) || [p]); }
  function markAns(t){
    var A = t.a || [], n = A.length; if (!t.rec) return A.map(esc);
    var hp = -1, hs = '';
    function pick(re){ for (var i = 0; i < n && hp < 0; i++) sents(A[i]).some(function(s){ var x = s.trim(); if (x.length < 9 || MK_SKIP.test(x) || (re && !re.test(x))) return false; hp = i; hs = x; return true; }); }
    if (t.dream) pick(/(길몽|흉몽).*(가까|쪽|이에요|예요)/);
    if (hp < 0) pick();
    function wrap(p, w, c){ var k = w ? p.indexOf(w) : -1; return k < 0 ? null : esc(p.slice(0, k)) + '<mark class="' + c + '">' + esc(w) + '</mark>' + esc(p.slice(k + w.length)); }
    return A.map(function(p, i){
      if (i === hp) return wrap(p, hs, 'mkh') || esc(p);
      if (i === n - 1){ var d = sents(p).map(function(s){ return s.trim(); }).filter(function(s){ return s.length > 8 && MK_DO.test(s); }).pop(); if (d) return wrap(p, d, 'mku'); }
      var m = p.match(MK_KEY) || p.match(MK_EL); return (m && wrap(p, m[0], 'mku')) || esc(p);
    });
  }
  function renderTurn(t, ti){
    var c = CAST[t.who], sh = t.wait ? 0 : t.shown == null ? t.a.length : t.shown, done = !t.wait && sh >= t.a.length;
    var ans = t.wait ? DOTS : markAns(t).slice(0, sh).map(function(a){ return '<p class="bub">' + a + '</p>'; }).join('') + (done ? '' : DOTS);
    var p = PROD[c.rec];
    var rec = done && t.dream ? dreamCard(t) : done && t.lock ? qlockCard(t) : done && t.rec ? '<a class="rec rec2" href="' + p.href + '" style="--acc:var(--c-' + c.id + ')">' + (p.img ? img(p.img, '') : '') + '<span class="t"><small>이어서 보면 좋은 풀이</small><b>' + p.title + '</b><span>' + (p.price === '무료' ? '무료' : '무료 풀이부터 · ' + p.price) + '</span></span><em class="recgo">' + (p.price === '무료' ? '무료로 보기' : '풀이 보기') + ARR + '</em></a>' : '';
    return '<div class="turn' + (!t.wait && sh ? ' seen' : '') + '" data-ti="' + ti + '"><p class="me">' + esc(t.q) + '</p><div class="msg"><span class="fav sm' + (c.cute ? ' cute' : '') + '">' + img('v2-face-' + c.id, '') + '</span><div class="col"><span class="nm">' + c.short + '</span>' + ans + rec + '</div></div></div>';
  }
  var CQ_MAX = 600, CQ_MIN = 10;
  /* 서버(api/chat.js BAN)와 같은 금지어. 서버가 최종 판정, 화면은 먼저 알려 주기만 */
  var CQ_BAN = /(씨발|씨바|시발|ㅅㅂ|ㅆㅂ|병신|ㅂㅅ|좆|개새|개색|지랄|ㅈㄹ|미친놈|미친년|느금|니애미|애미|섹스|보지|자지|창녀|꺼져|닥쳐|뒤져|죽여버|한남|김치녀|틀딱)/;
  /* 2026-12-12 소율: 꿈은 상황에 따라 길몽·흉몽이 갈린다 → 갈림 표 · 꿈 숫자 2~3개 · 야화의 경고 한 줄(무료),
     정말 궁금한 부분(맞아떨어지는 때·대처법)은 흐리게 잠그고 구미호 말로 결제까지. 결제는 '고민 하나'(2,900원) 주문에 꿈 글을 담아 같은 리포트로 연다 */
  /* 2026-12-12 06:40 소율: 구미호 말투로, 캡처한 사전 문장을 그대로 옮기지 말 것. 길몽·흉몽은 한 줄씩 위아래로 */
  var DGB = {
    m:['그 기운을 품에 안고 깼다면, 반짝이는 게 당신 주머니 쪽으로 굴러와요. 묶여 있던 돈길이 풀리는 거죠.', '꺼림칙하게 깼다면… 쥔 것이 손가락 사이로 새어 나가려는 거예요. 말 한마디가 돈을 끌고 나가기도 하고요.'],
    g:['애써 온 걸 누군가 드디어 알아봐요. 계단 하나쯤은 사뿐히 올라설 거예요.', '꿈에서 미끄러졌다면 들뜬 발끝을 조심하라는 거예요. 잘 풀릴 때 한 번 더 살피면 돼요.'],
    t:['오래 품어 온 게 이제 여물어요. 새 식구든, 공들인 일이든요.', '손에서 놓쳤다면 조급함이 열매를 늦춰요. 조금만 더 익혀 두세요.'],
    l:['당신 쪽으로 걸어오는 발소리가 들려요. 손 내밀어 줄 사람, 반가운 인연이요.', '등 돌리고 다퉜다면 가까운 사이로 작은 오해가 스며들고 있어요.'],
    c:['닫혀 있던 문 하나가 슬며시 열려요. 옮기고 바꾸는 일이 순하게 흘러가요.', '헤매다 깼다면 마음이 아직 갈림길에 서 있어서예요. 서두를 이유는 없어요.'],
    w:['무서운 걸 이겨 내고 깼다면 거꾸로 읽어요. 짓누르던 걱정이 빠져나가는 꿈이에요.', '끝까지 쫓기다 숨 막히게 깼다면, 몸과 약속과 돈 거래를 조용히 단속하라는 귀띔이에요.'],
    x:['편안하게 깼다면 요즘 흐름이 순해요. 이대로 흘러가면 돼요.', '뒤숭숭하게 깼다면 쌓인 피로가 꿈으로 새어 나온 거예요.']
  };
  var DLOCK = ['이 꿈이 나에게 하는 한 줄 말과 그렇게 본 이유', '내 사주로 보는 이 꿈의 뿌리', '꿈이 현실로 맞아떨어지는 때와 피할 때', '지금 해 볼 대처법 하나'];
  function dreamCard(t){
    var D = t.dream, gb = DGB[D.cat] || DGB.x, q = t.q;
    var good = /(기뻤|기쁘|좋았|시원|개운|행복|웃었|웃으|설레|신났|반가)/.test(q), bad = /(무서|두려|불쾌|찝찝|더럽|더러|답답|울었|슬펐|놀랐|불안|창피|당황|민망)/.test(q);
    var mood = good && !bad ? '깨고 나서 기분이 밝았다면… 저는 <b>길몽 쪽</b>에 꼬리를 걸게요.' : bad && !good ? '마음이 무겁게 깼다면 <b>조심하라는 쪽</b>이에요. 그래도 먼저 안 사람은 비켜 갈 수 있어요.' : '깼을 때 기분이 어땠는지 떠올려 봐요. 길흉은 거기서 갈리거든요.';
    return '<section class="dcard" aria-label="야화의 꿈 풀이 더 보기">' +
      '<div class="dflow"><h4>후후, 이 꿈은 얼굴이 둘이에요</h4>' +
        '<p class="gl g"><small>길몽으로 비치면</small>' + gb[0] + '</p>' +
        '<p class="gl b"><small>흉몽으로 비치면</small>' + gb[1] + '</p>' +
        '<p class="mood">' + mood + '</p>' +
        /* 12-15 소율 '번호를 만들어 행운 숫자로 보여 주는 건 전부 무료로': 꿈 대화는 두 번째부터 이용권이 드니 숫자를 여기 두지 않고, 늘 무료인 행운 숫자 화면으로 잇는다 */
        /* 2026-12-20 소율 8-2: 꿈 풀이엔 오늘의 행운 숫자가 아니라 '꿈속 단어에 숨은 숫자'(최대 5개, 단어와 짝, 1~99). 12-15 규칙대로 무료 대화(t.free)에서만 — 이용권 대화엔 숫자 없이 행운 숫자 화면으로 */
        (NUMS_ON ? (t.free && dreamNums(D).length ? '<div class="dwn"><small>꿈속 단어에 숨은 숫자</small><ul>' + dreamNums(D).map(function(x){ return '<li><i>' + esc(x.w) + '</i><b>' + x.n + '</b></li>'; }).join('') + '</ul><p>낱말의 기운(오행)으로 읽은 꿈의 표시예요. 재미로 간직해 두세요.</p></div>'
          : '<a class="dnum2 dnl" href="#/lucky"><small>숫자가 궁금하다면</small>오늘의 행운 숫자는 언제나 무료로 볼 수 있어요' + ARR + '</a>') : '') +
        '<p class="rx">' + esc(RXC(D)) + '</p></div>' +
      '<div class="dlock"><ol>' + DLOCK.map(function(x, i){ return '<li><span class="n">' + (i + 1) + '</span><b>' + x + '</b><span class="blurl" aria-hidden="true"><i></i><i></i></span></li>'; }).join('') + '</ol>' +
        '<div class="tempt"><span class="fav sm">' + img('v2-face-yahwa', '') + '</span><p>꼬리 아홉 중 여덟은 아직 감춰 뒀어요. 이 꿈이 <b>언제 현실에 닿는지</b>, 그 전에 무얼 해 두면 좋은지는… 거울을 조금 더 기울여야 보여요. 들여다볼래요?</p></div>' +
        '<button type="button" class="btn dpay" data-dpay="' + esc(q.slice(0, 74)) + '">거울 더 기울여 보기 · ' + wonS(V2P.one) + '</button><p class="tiny">4장 · 보관 코드로 언제든 다시 보기</p></div></section>';
  }
  /* 꿈속 단어 → 숫자: 단어가 속한 꿈 갈래의 오행 수(水1·6 火2·7 木3·8 金4·9 土5·10)를 십의 자리로, 단어 글자에서 일의 자리를. 같은 단어면 늘 같은 숫자 */
  var DW_EL = { m:[4, 9], g:[3, 8], t:[1, 6], l:[2, 7], c:[5, 0], w:[1, 6], x:[5, 0] };
  function dreamNums(D){
    var out = [], seen = {};
    (D && D.symbols || []).forEach(function(sy){ var w = String(sy.word || sy.label || '').replace(/^(맑은|큰|작은|하얀|검은|붉은)\s+/, ''); if (out.length >= 5 || !w || seen[w] || /[았었웠했였렸졌]$|[다고서며면]$/.test(w)) return;   /* 움직임 말(주웠·잡았)은 빼고 사물 낱말만 */ seen[w] = 1;
      var h = 2166136261; Array.from(w).forEach(function(ch){ h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; });
      var el = DW_EL[sy.cat] || DW_EL.x, n = el[h % 2] * 10 + (h >>> 5) % 10; if (n < 1) n = 10;
      while (out.some(function(x){ return x.n === n; })) n = n % 99 + 1;
      out.push({ w:w, n:n }); });
    return out;
  }
  /* 경고 상자 대신 흐르는 귀띔 한 줄(주의 + 조언) */
  function RXC(D){ var m = { m:'돈이 오가는 자리에선 숫자를 두 번 세어 봐요. 마음이 들뜨는 결정은 하룻밤 재워 두고요.', g:'좋은 소식은 조금 늦게 자랑할수록 오래가요. 맡은 일은 끝맺음까지 손에 쥐고 있어요.', t:'서두르지 말고 키워 온 걸 차분히 매듭지어요. 몸을 무리하게 쓰는 일정은 살짝 비켜 가고요.', l:'반가운 사람일수록 약속 시간을 지키고, 말은 한 번 더 골라서 건네요.', c:'바뀌는 물살에 휩쓸리지 말고, 새로 시작하는 건 하나만 골라요.', w:'급한 약속과 큰 결정은 며칠 미뤄 둬요. 물가, 계단, 운전대 앞에선 평소보다 한 박자 천천히요.', x:'푹 자고 따뜻한 걸 챙겨 먹어요. 몸이 편해야 꿈도 맑아지거든요.' };
    var c = m[D.cat] || m.x; return '하나만 귀띔해 둘게요. ' + c; }
  function bindTurn(){
    $app.querySelectorAll('[data-dpay]').forEach(function(b){ b.onclick = function(){
      var qq = '꿈 · ' + b.dataset.dpay; track('view_paywall', { item:'dream' });
      sheetOpen('one', { title:'야화의 꿈 풀이', lead:'“' + esc(b.dataset.dpay.slice(0, 60)) + (b.dataset.dpay.length > 60 ? '…' : '') + '”<br>', cast:3, q:qq, cat:4 }); }; });
    $app.querySelectorAll('[data-qpay]').forEach(function(b){ b.onclick = function(){
      var ci = +b.dataset.qpay, qq = b.dataset.qq; track('view_paywall', { item:'chat_q', who:CAST[ci].id });
      sheetOpen('one', { title:josa(CAST[ci].short, '이', '가') + ' 풀어 주는 이 질문', lead:'“' + esc(qq.slice(0, 60)) + (qq.length > 60 ? '…' : '') + '”<br>', cast:ci, q:qq, cat:chatCat(qq, ci), pname:'이 질문 풀이 하나', psub:'4장 · 되는 쪽 · 움직일 때 · 할 일' }); }; });
  }
  function nearBottom(){ return window.innerHeight + window.scrollY >= document.body.scrollHeight - 160; }
  /* 2026-12-23 소율: 글자가 써지는 효과 대신 메신저처럼 — '…' 말풍선이 잠깐 생각하다가 말풍선 하나가 통째로 나오고, 읽을 틈을 둔 뒤 다시 '…'.
     모든 말풍선이 나온 뒤에만 추천 카드를 붙이고, t.lock 이면 '계속 대화하기' 잠금 띠를 붙인다 */
  function playTurn(t, ti){
    function box(){ return $app.querySelector('.turn[data-ti="' + ti + '"]'); }
    function lockLater(){ if (!t.lock) return; t.lock = 0; setTimeout(function(){ chatLock(CHAT.who); }, RM ? 0 : 700); }
    function full(){ t.shown = t.a.length; var b = box(); if (b) b.outerHTML = renderTurn(t, ti); bindTurn(); lockLater(); }
    if (RM){ full(); return; }
    function think(ms){   /* '…' 이 떠 있는 동안 → 그 자리에 말풍선 하나 */
      setTimeout(function(){
        var b = box(), d = b && b.querySelector('.bub.dots'); if (!d){ t.shown = t.a.length; return; }
        var stick = nearBottom(), len = t.a[t.shown].length;
        d.outerHTML = '<p class="bub pop mkgo">' + markAns(t)[t.shown] + '</p>'; t.shown++;
        if (stick) scrollLog();
        /* 방금 나온 말을 읽을 틈: 글 길이에 맞춰 0.8~2.6초 */
        setTimeout(function(){
          var b2 = box(); if (!b2){ t.shown = t.a.length; return; }
          var st = nearBottom();
          if (t.shown >= t.a.length){ full();   /* 추천 카드가 길어도 맨 아래로 건너뛰지 않게, 마지막 말풍선이 위쪽에 남는 데까지만 내린다 */
            var b3 = box(), bs = b3 ? b3.querySelectorAll('.col > .bub') : [], lb = bs[bs.length - 1];
            if (st && lb) window.scrollTo({ top:Math.min(document.body.scrollHeight - window.innerHeight, window.scrollY + lb.getBoundingClientRect().top - 110), behavior:'smooth' }); return; }
          var all = b2.querySelectorAll('.bub'); all[all.length - 1].insertAdjacentHTML('afterend', DOTS); if (st) scrollLog();
          think(Math.max(1300, Math.min(2200, 900 + t.a[t.shown].length * 14)));
        }, Math.max(800, Math.min(2600, len * 26)));
      }, ms);
    }
    /* 첫 말풍선: 답을 받아 오느라 이미 '…' 이 떠 있던 시간을 빼고, 합쳐서 1.8초는 생각한다 */
    think(Math.max(500, 1800 - (Date.now() - (t.at || 0))));
  }
  /* 문단이 길면 말풍선 하나가 화면을 덮으니, 문장이 끝나는 곳에서 90자 안팎으로 나눈다 */
  function bubbles(arr){
    var out = []; arr.forEach(function(p){ if (p.length <= 110){ out.push(p); return; }
      var cur = ''; sents(p).forEach(function(x){ if (cur && (cur + x).trim().length > 90){ out.push(cur.trim()); cur = ''; } cur += x; });
      cur = cur.trim(); if (cur.length && cur.length < 16 && out.length) out[out.length - 1] += ' ' + cur; else if (cur) out.push(cur); });
    return out;
  }
  /* 모델이 지시문을 되뇌는 문단('사용자의 질문은 … 보여요', '면책 문구는 쓰지 않아요')은 말풍선에 보이지 않게 거른다 */
  function cleanAns(arr){
    var META = /(사용자|유저|질문자)(의|가|는)|질문은 .{0,20}(보여요|보입니다|같아요)|면책|목록은|원국 자료|형식으로|프롬프트|시스템|지시(문|사항)|답변(을|은) (써|작성|구성)/;
    var out = arr.filter(function(a){ return !META.test(a); });
    return out.length ? out : arr.slice(-1);
  }
  V.chat.bind = function(i){
    $app.querySelectorAll('[data-who]').forEach(function(b){ b.onclick = function(){ go('#/chat/' + b.dataset.who); }; });
    $app.querySelectorAll('[data-q]').forEach(function(b){ b.onclick = function(){ send(b.dataset.q); }; });
    $app.querySelectorAll('[data-dc]').forEach(function(b){ b.onclick = function(){
      CHAT.dc = b.dataset.dc; var y = window.scrollY, box = $app.querySelector('.dpick'); if (box) box.outerHTML = dreamPick(); window.scrollTo(0, y); V.chat.bind(i);
      var on = $app.querySelector('[data-dc="' + CHAT.dc + '"]'); if (on && on.scrollIntoView) on.scrollIntoView({ block:'nearest', inline:'center' }); }; });
    $app.querySelectorAll('[data-dq]').forEach(function(b){ b.onclick = function(){
      var f = document.getElementById('cq'); f.value = b.dataset.dq + '을 꿨어요. '; f.dispatchEvent(new Event('input')); f.focus(); try { f.setSelectionRange(f.value.length, f.value.length); } catch(e){}
      track('select_dream_cat', { cat:CHAT.dc }); }; });
    var cq = document.getElementById('cq'), cqn = $app.querySelector('.cqn');
    function grow(){ cq.style.height = 'auto'; cq.style.height = Math.min(cq.scrollHeight, 132) + 'px'; var n = cq.value.length; cqn.textContent = n ? n + ' / ' + CQ_MAX : ''; cqn.classList.toggle('max', n >= CQ_MAX); }
    cq.oninput = grow; if (CHAT.pre && chatLeft(i)){ cq.value = CHAT.pre.slice(0, CQ_MAX); CHAT.pre = null; setTimeout(function(){ cq.focus(); }, 300); } grow();
    cq.onkeydown = function(e){ if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(hover:hover)').matches){ e.preventDefault(); document.getElementById('cf').requestSubmit ? document.getElementById('cf').requestSubmit() : document.getElementById('cf').onsubmit(e); } };
    document.getElementById('cf').onsubmit = function(e){ e.preventDefault(); var v = cq.value.trim(); if (v){ send(v); } };
    bindTurn(); bindLock();
    function send(q){
      if (needMe('chat/' + i)) return;
      var c = CAST[i], arr = CHAT.log[c.id] = CHAT.log[c.id] || [];
      if (q.length < CQ_MIN){ toast(CQ_MIN + '자 이상 적어 주세요'); return; }
      if (CQ_BAN.test(q.replace(/\s+/g, ''))){ toast('쓸 수 없는 말이 들어 있어요'); return; }
      if (window.TXT && TXT.junk(q)){ toast('알아볼 수 있는 문장으로 적어 주세요'); return; }
      if (q.length > CQ_MAX) q = q.slice(0, CQ_MAX);
      /* 12-13 소율: 무료를 다 쓰면 입력을 막고 이용권 결제창(아래에서 올라옴)을 띄운다. 적던 글은 그대로 둔다 */
      if (!chatLeft(i)){ track('view_paywall', { item:'chat_pass', who:c.id }); passSheet(i); return; }
      document.getElementById('cq').value = '';
      var me = getMe(), t = { who:i, q:q, wait:true, at:Date.now(), free:!passOn(c.id) }; arr.push(t);
      route(); scrollLog();
      if (c.id === 'yahwa' && window.DREAM) try { t.dream = DREAM.analyze(q, { name:me.name || '' }); } catch(e){ t.dream = null; }
      var hist = arr.filter(function(x){ return x !== t && !x.wait && x.a; }).slice(-2).map(function(x){ return { q:x.q, a:x.a.join('\n\n') }; });
      fetch('/api/chat', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ q:q, topic:c.topic, who:c.id, name:me.name || '', hist:hist,
        birth:{ y:me.y, m:me.m, d:me.d, cal:me.cal, leap:me.leap, hour:me.hour, minute:me.minute, unknown:me.unknown, gender:me.gender, corr:true } }) })
        .then(function(res){ return res.json(); })
        .then(function(j){
          if (j && j.error === 'banned_word'){ t.a = ['그 말은 받아 적을 수가 없어요. 다른 말로 다시 물어봐 주세요.']; }
          else if (j && j.error === 'personal_info'){ t.a = ['전화번호나 주민번호 같은 건 빼고 다시 적어 주세요.']; }
          else if (j && j.error === 'junk'){ t.a = ['질문을 조금만 더 또렷하게 적어 주시겠어요?']; }
          else if (!j || !j.answer){ t.a = ['지금은 답을 가져오지 못했어요. 잠시 뒤에 다시 물어봐 주세요.']; }
          else { t.a = bubbles(cleanAns(String(j.answer).split(/\n\s*\n/).map(function(s){ return s.trim(); }).filter(Boolean))); t.rec = true; chatUse(i); chatPill(i); if (!chatLeft(i)) t.lock = 1; }   /* 2026-12-20 소율: 답은 문단 수로 자르지 않고 전부. 무료 끝 잠금 띠는 말풍선이 다 나온 다음에(playTurn 끝) */
        })
        .catch(function(){ t.a = ['연결이 잠깐 끊겼어요. 다시 보내 주세요.']; })
        .then(function(){ if (!t.rec) t.dream = null; t.wait = false; t.shown = 0;
          if (CHAT.who === i && /^#\/chat/.test(location.hash)) { var ti = arr.indexOf(t), b = $app.querySelector('.turn[data-ti="' + ti + '"]'); if (b) b.outerHTML = renderTurn(t, ti); playTurn(t, ti); } else t.shown = t.a.length; });
    }
  };
  function scrollLog(){ setTimeout(function(){ window.scrollTo({ top:document.body.scrollHeight, behavior:'smooth' }); }, 30); }
  /* 무료 끝 라벨: 입력창 바로 위에 붙는 잠금 띠(캐릭터 얼굴 + 결제 한마디 + 이용권 버튼) */
  function chatLockBar(i){
    var c = CAST[i];
    return '<div class="chlock" role="region" aria-label="무료 대화 끝" style="--acc:var(--c-' + c.id + ')">' + av(c) +
      '<span class="t"><small>오늘 ' + esc(c.short) + ' 무료 대화 끝 · 자정에 1번 다시</small><b>' + esc(passPush(i, 'bar')) + '</b></span>' +
      '<button type="button" class="chpass" data-pass="' + i + '">계속 대화하기<small>' + wonS(V2P.pass1) + '부터</small></button></div>';
  }
  function chatLock(i){
    if (CHAT.who !== i || !/^#\/chat/.test(location.hash) || $app.querySelector('.chlock')) return;
    var f = document.getElementById('cf'); if (!f) return;
    f.insertAdjacentHTML('beforebegin', chatLockBar(i)); f.classList.add('locked'); f.setAttribute('aria-disabled', 'true');
    var cq = document.getElementById('cq'); cq.disabled = true; cq.placeholder = '오늘 무료 대화를 다 썼어요'; f.querySelector('button[type=submit]').disabled = true;
    bindLock();
  }
  function bindLock(){
    $app.querySelectorAll('[data-pass]').forEach(function(b){ b.onclick = function(){ track('view_paywall', { item:'chat_pass', who:CAST[+b.dataset.pass].id }); passSheet(+b.dataset.pass); }; });
    var f = $app.querySelector('.composer2.locked'); if (f) f.onclick = function(e){ if (e.target.closest('.cqw,button')){ e.preventDefault(); passSheet(CHAT.who); } };
  }

  V.my = function(){
    keepMe();
    var me = getMe(), r = calc(me), own = (ls('v2_owned') || []).filter(function(k){ return PROD[k]; }), code = ls('v2_vault');
    /* 2026-12-23 소율: 마이 새 디자인. 맨 위(acctbox)가 로그인 전 = 그림 + 로그인 버튼, 로그인 후 = 프로필 + 숫자 세 칸으로 완전히 다르다.
       그 아래는 둘 다 내 사주 → 내 풀이 → 접는 목록(구매 내역 · 보관 코드 · 도움말) */
    var reps = own.filter(function(k){ return k !== 'one'; }).map(function(k){
        /* 2026-12-20 사람마다 따로: 누구 풀이인지 같이 적고, 지금 보는 사주 것이 아니면 저장한 사주에서 바꾸게 */
        var mine = !PER[k] || owned(k), who = PER[k] ? people().filter(function(p){ return owned(k, p); }).map(function(p){ return esc(p.name || '이름 없음'); }) : [];
        return rdRow(mine ? '#/rep/' + k : '#/people', PROD[k].img, PROD[k].title, (who.length ? who.join(', ') + ' 님 풀이, ' : '') + (FL[k] || FL_DUO).toc.length + '장' + (mine ? '' : '. 그 사람 사주로 바꾸면 열려요'), mine ? '읽기' : '바꾸기'); })
      .concat(tOrders().map(function(o){ return rdRow('#/tarot/rep?o=' + o.o, 'v2-reader-tarot', '세 장 타로', '“' + esc(o.q || '내 고민') + '”', '읽기'); }))
      .concat(oneOrders().map(function(o){ var x = xqParse(o), dr = /^꿈 · /.test(o.q || ''); return rdRow('#/rep/one?o=' + o.o, dr ? 'v2-dream' : 'v2-one', dr ? '야화의 꿈 풀이' : x ? x.name + ' 상세 풀이' : '고민 하나', '“' + esc(dr ? o.q.slice(4) : x ? x.ask : o.q || '내 고민') + '”', '읽기'); }));
    return '<div class="scr mypage"><header class="top tight"><span class="logo">마이페이지</span><nav class="hnav">' + SHIC + '</nav></header>' +
      '<section class="sec myhero"><div id="acctbox" class="acct">' + (ACCT ? acctHTML(ACCT) : '<div class="mhcard wait"><span class="mhav" aria-hidden="true"></span><span class="mht"><b>계정 확인 중…</b></span></div>') + '</div></section>' +
      '<section class="sec">' + h2('내 사주') +
        (me && r ? '<article class="sjcard mine"><div class="sjart">' + img('scene-reader-pillars', '') + '<a class="sjed" href="#/birth?next=my">수정</a><div class="sjt"><small>' + esc(me.name || '이름 없음') + ', ' + me.y + '.' + me.m + '.' + me.d + (me.cal === 'lunar' ? ' 음력' : '') + ', ' + tmTxt(me) + ', ' + (me.gender === 'M' ? '남' : '여') + '</small><b>' + ILGAN[r.pillars.day.stem].img + ' 같은 사람</b></div></div>' +
            sajuTiles(r) + elRing(r) + '</article>'
          : '<a class="myadd" href="#/birth?next=my"><i aria-hidden="true">+</i><span><b>생년월일 넣기</b><small>여덟 글자와 다섯 기운을 무료로 보여 드려요</small></span></a>') + '</section>' +
      '<section class="sec" id="myreps">' + h2('내 풀이') + (reps.length ? '<div class="rdl">' + reps.join('') + '</div>' +
          (code ? '<div class="vault mycode"><span><small>보관 코드</small><b>' + code + '</b></span><button type="button" class="cpy" data-act="copycode">복사</button></div><p class="tiny">다른 기기에서 이 코드를 넣으면 같은 풀이가 열려요.</p>' : '')
        : '<div class="myempty">' + img('empty-vault', '') + '<span><b>아직 연 풀이가 없어요</b><small>결제한 풀이가 여기 쌓여요.</small><a href="#/cat/0">무료 풀이 둘러보기</a></span></div>') + '</section>' + myMore() + foot() + '</div>';
  };
  function rdRow(href, im, t, sub, cta){ return '<a class="rdr" href="' + href + '"><span class="rdi" aria-hidden="true">' + img(im, '') + '</span><span class="rdt"><b>' + t + '</b><small>' + sub + '</small></span><em>' + cta + '</em></a>'; }
  /* 2026-12-13 소율: 예전 앱에 있던 로그인 · 데이터 초기화 같은 '내 계정' 메뉴를 마이페이지로 모음.
     개편판은 아직 로그인이 없어서(비회원 + 보관 코드) 로그인 줄은 '준비 중'으로 솔직하게 보여 준다 */
  function myMore(){
    var od = (ls('v2_orders') || []).slice().sort(function(a, b){ return Date.parse(b.at || 0) - Date.parse(a.at || 0); });
    function onm(o){ var it = (o.items || [])[0] || ''; if (/^chat\./.test(it)){ var c = CAST.filter(function(x){ return x.id === it.slice(5); })[0]; return (c ? c.short : '캐릭터') + ' 대화 · ' + (o.plan === 'd7' ? '7일' : '하루') + ' 이용권'; }
      if (it === 'tj') return '2027 토정비결 상세'; if (it === 'tarot') return '세 장 타로 깊은 풀이'; if (it === 'salp') return '마고할매 살풀이 상세'; if (it === 'dayp') return '중요한 날 잡기 · 모두 보기'; if (it === 'one') return /^꿈 · /.test(o.q || '') ? '야화의 꿈 풀이' : xqParse(o) ? xqParse(o).name + ' 상세 풀이' : '고민 하나'; return (PROD[it] && PROD[it].title) || '풀이'; }
    function dt(a){ var d = new Date(a || 0); return isNaN(d) ? '' : d.getFullYear() + '.' + (d.getMonth() + 1) + '.' + d.getDate(); }
    var pass = CAST.filter(function(c){ return passOn(c.id); });
    function fold(id, ic, t, v, body, open){ return '<details class="mfold" id="' + id + '"' + (open ? ' open' : '') + '><summary><i aria-hidden="true">' + ico(ic) + '</i><b>' + t + '</b>' + (v ? '<em>' + v + '</em>' : '') + CHV + '</summary><div class="mfb">' + body + '</div></details>'; }
    function link(href, ic, t, v){ return '<a class="mfold" href="' + href + '"><i aria-hidden="true">' + ico(ic) + '</i><b>' + t + '</b>' + (v ? '<em>' + v + '</em>' : '') + CHV + '</a>'; }
    return (pass.length ? '<section class="sec" id="mypass">' + h2('대화 이용권') + '<div class="rdl">' + pass.map(function(c){ return rdRow('#/chat/' + CAST.indexOf(c), 'v2-face-' + c.id, esc(c.short) + ' 대화 이용권', passLeftTxt(c.id), '대화하기'); }).join('') + '</div></section>' : '') +
      '<section class="sec"><div class="mgrp">' + link('#/people', 'user', '저장한 사주', people().length + '명') +
        fold('fo-buy', 'bag', '구매 내역', od.length ? od.length + '건' : '', od.length ? '<ul class="mylist">' + od.slice(0, 20).map(function(o){ return '<li><span><b>' + esc(onm(o)) + '</b><small>' + dt(o.at) + '</small></span><em>' + (o.amount ? won(o.amount) : '') + '</em></li>'; }).join('') + '</ul>' : '<p class="mfn">아직 결제한 내역이 없어요. 결제하면 날짜와 금액이 여기 남아요.</p>') +
        fold('fo-code', 'key', '보관 코드로 풀이 찾기', '', '<p class="mfn">결제할 때 받은 12자리 코드를 넣어 주세요.</p><div class="codef"><label class="sr" for="code">보관 코드</label><input id="code" placeholder="WJ-7K3Q-M2PA" autocapitalize="characters" maxlength="12"><button class="btn" type="button" data-act="code">찾기</button></div><p class="err" id="cerr" role="alert"></p>') + '</div></section>' +
      '<section class="sec"><div class="mgrp">' + link('mailto:' + CS_MAIL, 'ask', '고객센터', '문의하기').replace('<a ', '<a data-act="mail" ') + link('/refund', 'doc', '환불 규정') + link('/terms', 'doc', '이용약관') + link('/privacy', 'lock', '개인정보처리방침') + '</div></section>' +
      '<section class="sec"><div class="mgrp"><span id="acctend">' + (ACCT ? acctEnd(ACCT) : '') + '</span>' +
        fold('fo-reset', 'trash', '이 기기 데이터 초기화', '', '<p class="mfn">이 기기에 저장된 내 정보, 저장한 사주, 오늘 기록(부적, 부채, 대화 횟수)을 지워요. 결제한 풀이는 서버에 남아서, 보관 코드' + (ls('v2_vault') ? ' <b>' + ls('v2_vault') + '</b>' : '') + '로 언제든 다시 불러올 수 있어요.</p><button type="button" class="btn ghost danger" data-act="reset">이 기기 데이터 초기화</button>') + '</div></section>';
  }

  /* ---------------- 2026-12-11 소율: 예전 기능을 새 디자인으로 — 오늘 부적 뽑기 · 개운법 · 중요한 날 잡기 · 사주 저장 목록 ---------------- */
  var CHARM_NM = ['푸른 숲 부적', '붉은 해 부적', '누런 땅 부적', '흰 쇠 부적', '검은 물 부적'], EL_HAN = ['木', '火', '土', '金', '水'];
  function charmSlip(el, width, height){
    return '<span class="charm_slip" aria-hidden="true">' +
      '<img src="/img/charm-talisman.webp" alt="" width="' + width + '" height="' + height + '" loading="lazy" decoding="async">' +
      '<span class="charm_glyph">' + EL_HAN[el] + '</span></span>';
  }

  V.charm = function(){
    var me = getMe(), r = calc(me); if (!r) return '';
    var D = letterOf(me, r), L = luck(me, r), on = ls('v2_charm') === today(), d = new Date(), E = EL_TEXT[r.yong];
    var date = (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
    var top = back('오늘 부적', '#/');
    var screen = '<div class="scr charm" data-el="' + r.yong + '">' + top;
    if (!on) {
      var envelope = '<img src="/img/charm-envelope.webp" alt="" width="248" height="329" loading="lazy" decoding="async">';
      return screen +
        '<section class="charm_draw" aria-labelledby="charm_title">' +
          '<header><p class="charm_date">' + date + ' · 하루 한 장</p><h1 id="charm_title">오늘의 부적을 열어 보세요</h1></header>' +
          '<button type="button" class="charm_open" data-act="draw" aria-label="봉투를 열어 오늘의 부적 뽑기">' +
            '<span class="charm_halo" aria-hidden="true"></span><span class="charm_ring" aria-hidden="true"></span>' +
            '<span class="charm_envelope" aria-hidden="true"><span class="charm_closed">' + envelope + '</span>' +
              '<span class="charm_inside"></span>' + charmSlip(r.yong, 158, 235) +
              '<span class="charm_pocket">' + envelope + '</span><span class="charm_flap">' + envelope + '</span>' +
            '</span>' +
          '</button>' +
          '<p class="charm_hint" role="status">봉투를 누르면 ' + esc(callName(me)) + '의 사주에 맞는 부적이 나와요.</p>' +
        '</section></div>';
    }
    var S = D ? D.scores : { w:60, l:60, j:60 };
    function score(label, value){
      return '<li><span>' + label + '</span><meter min="0" max="100" value="' + value + '" aria-label="' + label + '"></meter><strong aria-hidden="true">' + value + '</strong></li>';
    }
    return screen +
      '<article class="charm_result" aria-labelledby="cpT">' +
        '<header class="charm_cover">' + charmSlip(r.yong, 128, 190) +
          '<div><p class="charm_date">' + date + ' · ' + esc(callName(me)) + '</p>' +
            '<h1 id="cpT" tabindex="-1">' + CHARM_NM[r.yong] + '</h1>' +
            '<p class="charm_line">' + (D ? esc(D.head) : '') + '</p></div></header>' +
        '<section class="charm_detail" aria-label="부적 풀이">' +
          '<ul class="charm_scores" aria-label="오늘의 흐름">' + score('재물', S.w) + score('연애', S.l) + score('일', S.j) + '</ul>' +
          '<dl class="charm_tiles"><div><dt>행운 색</dt><dd>' + esc(D ? D.tip.color : E.color.split(',')[0]) + '</dd></div><div><dt>방향</dt><dd>' + esc(E.dir) + '</dd></div>' +
            '<div><dt>지닐 물건</dt><dd>' + esc(D ? D.tip.item : '') + '</dd></div><div><dt>먹으면 좋은 것</dt><dd>' + esc(D ? D.tip.food : '') + '</dd></div></dl>' +
          (NUMS_ON ? '<div class="charm_numbers"><strong>오늘의 숫자</strong><ul>' + L.nums.map(function(o){ return '<li>' + o.n + '</li>'; }).join('') + '</ul></div>' : '') +
          '<p class="charm_why">' + EL_SHORT[r.yong] + ' 기운이 필요한 사주라, 오늘은 이 기운을 채우는 부적이 나왔어요.</p>' +
        '</section>' +
      '</article>' +
      '<nav class="charm_links" aria-label="부적 관련 메뉴"><a href="#/rit">오늘의 개운법</a><a href="#/lucky">숫자 고른 이유</a><button type="button" data-act="share">공유하기</button></nav>' +
      '<p class="charm_note">부적은 사주 오행을 바탕으로 매일 바뀌는 참고용 콘텐츠예요.</p>' + salmagiRow(r) + '</div>';
  };
  V.charm.bind = function(){
    var button = $app.querySelector('.charm_open');
    if (!button) return;
    var slip = button.querySelector('.charm_slip');
    var pane = button.closest('.charm_draw');
    var hint = pane.querySelector('.charm_hint');
    button.onclick = async function(){
      if (button.disabled) return;
      button.disabled = true;
      button.setAttribute('aria-busy', 'true');
      hint.textContent = '봉투를 열고 있어요.';
      var reduce = RM || matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduce) {
        await Promise.all(Array.from(button.querySelectorAll('img'), function(image){
          return image.decode ? image.decode().catch(function(){}) : Promise.resolve();
        }));
      }
      if (!button.isConnected) return;
      if (!reduce) {
        var completion = new Promise(function(resolve){
          slip.addEventListener('animationend', resolve, { once:true });
          setTimeout(resolve, 1350);
        });
        pane.setAttribute('data-opening', '');
        await completion;
      }
      if (!button.isConnected) return;
      ls('v2_charm', today());
      track('draw_charm', {});
      route();
      window.scrollTo(0, 0);
      var title = $app.querySelector('#cpT');
      if (title) title.focus({ preventScroll:true });
    };
  };

  function ritState(){ var s = ls('v2_rit') || {}; if (s.d !== today()){ s.d = today(); s.done = []; } s.days = s.days || []; return s; }
  function ritStreak(s){ var n = 0, d = new Date(); for (var i = 0; i < 90; i++){ var k = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); if (s.days.indexOf(k) > -1) n++; else if (i) break; d.setDate(d.getDate() - 1); } return n; }
  V.rit = function(){
    var me = getMe(), r = calc(me); if (!r || !window.LENS) return '';
    var R = LENS.rituals(r, today()), s = ritState(), n = s.done.length, st = ritStreak(s), E = EL_TEXT[R.el];
    return '<div class="scr rit">' + back('오늘의 개운법', '#/') +
      '<section class="rhead"><span class="rel" aria-hidden="true">' + EL_HAN[R.el] + '</span><div><small>' + esc(callName(me)) + '의 열쇠 기운</small><h1>' + EL_SHORT[R.el] + ' 채우기</h1>' +
        '<p>' + esc((R.why || []).join(' · ')) + (R.why && R.why.length ? '에서 골랐어요.' : '') + '</p></div></section>' +
      '<section class="sec" style="padding-top:8px">' + h2('오늘 해 볼 세 가지') +
        '<ul class="rlist">' + R.list.map(function(x){ var on = s.done.indexOf(x.k) > -1; return '<li><button type="button" data-rit="' + x.k + '" aria-pressed="' + on + '"><em>' + x.t + '</em><span>' + esc(x.x) + '</span><i aria-hidden="true"></i></button></li>'; }).join('') + '</ul>' +
        '<p class="rprog">' + (n === 3 ? '오늘 세 가지를 다 했어요. 기운이 단단히 채워졌어요.' : '해 본 것을 눌러 체크해요 · <b>' + n + '/3</b>') + (st > 1 ? ' · <b>' + st + '일째</b> 이어 가는 중' : '') + '</p></section>' +
      '<section class="sec">' + h2('늘 곁에 두면 좋은 것') +
        '<div class="trip"><span>색<br><b>' + E.color.split(',')[0] + '</b></span><span>방향<br><b>' + E.dir + '</b></span><span>하면 좋은 일<br><b>' + E.act.split(',')[0] + '</b></span></div></section>' +
      '<section class="papercard" style="margin-top:22px"><small>기운을 채우는 때가 궁금하다면</small><b>' + EL_SHORT[R.el] + ' 기운이 크게 들어오는 해와 달은<br>평생 사주에서 짚어 드려요.</b><a class="btn ink" href="#/r/life?s=1">천계신녀 따라가기 · 무료</a></section>' +
      '<div style="height:30px"></div></div>';
  };
  V.rit.bind = function(){
    $app.querySelectorAll('[data-rit]').forEach(function(b){ b.onclick = function(){
      var s = ritState(), k = b.dataset.rit, i = s.done.indexOf(k), t = today();
      if (i > -1) s.done.splice(i, 1); else { s.done.push(k); if (navigator.vibrate) navigator.vibrate(10); }
      s.days = s.days.filter(function(x){ return x !== t; }); if (s.done.length) s.days.push(t); s.days = s.days.slice(-90);
      ls('v2_rit', s); var y = window.scrollY; route(); window.scrollTo(0, y);
      if (s.done.length === 3 && i < 0) toast('오늘의 개운법 완료! 내일도 만나요');
    }; });
  };

  /* ===== 2026-12-12 소율: 토정비결 (신년 사주와 다름) =====
     신년 사주 = 내 여덟 글자와 2027 정미년 기운이 어떻게 만나는지.
     토정비결 = 음력 생년월일로 144괘 중 하나를 짓고, 그 괘 글로 한 해와 12달을 읽는 전통 풀이.
     계산은 예전 앱(src/app.js tjCalc) 그대로 옮김. 무료, 새 가격 없음. */
  var TJ_YEAR = 2027, TJ_SNUM = [9,8,7,6,5,9,8,7,6,5], TJ_BNUM = [9,8,7,6,5,4,9,8,7,6,5,4];
  var TJ_SANG = [null,
    { g:'건(乾) · 하늘', head:'높은 곳에서 해가 비치는 해', s:2, d:'하늘이 활짝 열린 괘다. 미뤄 둔 큰일을 시작하기 좋고, 윗사람 눈에 띄어 자리가 올라가기 쉽다. 다만 해가 높을수록 그림자도 길어지는 법이니, 잘될 때 말과 자세를 낮춰라. 그래야 복이 오래간다.' },
    { g:'태(兌) · 연못', head:'고인 물에 꽃이 비치는 해', s:1, d:'사람이 모이고 웃음이 많은 괘다. 말 한마디로 기회가 오고, 모임과 인연에서 좋은 소식이 들린다. 즐거움이 지나치면 지출이 느니 재미와 절약의 선을 정해 둬라.' },
    { g:'리(離) · 불', head:'어둠 속에 등불을 켜는 해', s:2, d:'숨어 있던 재능이 밝게 드러나는 괘다. 이름이 알려지고, 문서와 계약에서 좋은 결과가 나온다. 불은 빨리 타오르는 만큼 금방 식기도 하니, 시작한 일은 끝까지 지켜봐라.' },
    { g:'진(震) · 우레', head:'천둥 뒤에 새싹이 돋는 해', s:0, d:'놀랄 만한 변화가 찾아오는 괘다. 처음엔 흔들려도 그 변화가 새 길을 열어 준다. 겁먹고 피하지 말고 한 걸음 먼저 움직여라. 그쪽이 이기는 해다.' },
    { g:'손(巽) · 바람', head:'순한 바람이 돛을 미는 해', s:1, d:'부드럽게 스며드는 괘다. 억지로 밀지 말고 흐름을 타면 일이 술술 풀린다. 멀리서 오는 소식, 이동과 거래에 운이 있다. 마음이 자주 바뀌지 않게 중심만 잡아라.' },
    { g:'감(坎) · 물', head:'깊은 물을 건너 언덕에 오르는 해', s:-1, d:'건너야 할 물이 보이는 괘다. 한두 번 막혀도 서두르지만 않으면 반드시 건넌다. 돈과 보증, 큰 약속은 한 번 더 확인하고, 건강과 잠부터 챙겨라.' },
    { g:'간(艮) · 산', head:'산에 올라 쉬며 멀리 보는 해', s:0, d:'멈추고 다지는 괘다. 새로 벌이기보다 가진 걸 지키고 실력을 쌓을 때 운이 커진다. 지금 쌓은 게 다음 해의 발판이 되니 조급해하지 마라.' },
    { g:'곤(坤) · 땅', head:'너른 땅에 씨앗을 심는 해', s:1, d:'받아들이고 길러 내는 괘다. 혼자보다 함께할 때, 앞에 나서기보다 뒤에서 받쳐 줄 때 더 큰 몫이 돌아온다. 집과 가족, 부동산과 닿은 일에 좋은 기운이 있다.' }
  ];
  var TJ_JUNG = [null,
    { t:'봄에 씨를 뿌려 여름에 싹이 트는 형국', d:'상반기는 준비한 일을 꺼내 놓기 좋은 때다. 새로 만나는 사람이 일을 도와주고, 수입도 조금씩 는다.' },
    { t:'물가에 앉아 고기를 기다리는 형국', d:'상반기는 기다려야 하는 때다. 결과가 늦게 와도 방향은 맞으니 꾸준히 가라. 돈은 들어오는 것보다 새는 걸 막는 게 먼저다.' },
    { t:'귀한 손님이 문을 두드리는 형국', d:'상반기에 반가운 사람이 찾아온다. 소개, 추천, 제안이 들어오면 가볍게 넘기지 말고 들어 봐라. 그 인연이 한 해를 바꿀 수 있다.' },
    { t:'두 갈래 길 앞에 선 형국', d:'상반기에 고를 일이 생긴다. 욕심을 덜어 낸 쪽이 결국 맞는 길이다. 계약과 서류는 날짜와 금액을 꼼꼼히 봐라.' },
    { t:'비 온 뒤 땅이 굳는 형국', d:'상반기 초반엔 흔들려도 그 덕에 관계와 자리가 단단해진다. 다투더라도 오래 끌지 말고 먼저 손을 내밀어라.' },
    { t:'곳간에 곡식이 차오르는 형국', d:'상반기에 애쓴 값이 들어온다. 보너스, 부수입, 오래 기다린 돈이 들어올 수 있다. 들어온 몫의 일부는 꼭 따로 모아 둬라.' }
  ];
  var TJ_HA = [null,
    { t:'가을 들판에 열매가 익는 형국', d:'하반기는 거두는 때다. 상반기에 시작한 일이 열매를 맺고, 연말엔 웃으며 한 해를 돌아보게 된다.' },
    { t:'달이 차면 기우는 형국', d:'하반기는 지키는 때다. 잘된 일일수록 욕심을 줄이고, 몸과 마음을 쉬게 해라. 그래야 다음 해 운까지 이어진다.' },
    { t:'눈 속에서 매화가 피는 형국', d:'하반기 늦게 좋은 소식이 온다. 가을까지 답답해도 겨울 무렵 길이 열리니 끝까지 놓지 마라.' }
  ];
  var TJ_MON = {
    '비겁':['사람이 모이는 달이다. 함께하면 힘이 되지만 돈 거래는 선을 그어라.', '경쟁이 생기는 달이다. 네 몫을 분명히 말하면 손해 볼 일 없다.'],
    '식상':['생각이 술술 나오는 달이다. 말과 글로 너를 드러내 봐라.', '즐거운 일이 많은 달이다. 다만 말실수와 충동구매는 조심해라.'],
    '재성':['돈이 움직이는 달이다. 작은 투자보다 수입을 늘리는 쪽에 힘을 써라.', '실속을 챙기는 달이다. 미뤄 둔 정산과 계약을 마무리하기 좋다.'],
    '관성':['책임이 커지는 달이다. 맡은 일을 해내면 인정이 따라온다.', '규칙과 약속이 중요한 달이다. 서두르지 말고 순서를 지켜라.'],
    '인성':['도움을 받는 달이다. 어른이나 선배의 조언에 답이 있다.', '배우기 좋은 달이다. 공부, 자격증, 책 한 권이 다음을 열어 준다.']
  };
  function tjDayNum(y, m, d){ var j = MS.jd(y, m, d, 0) + 0.5, d60 = ((Math.floor(j) + 49) % 60 + 60) % 60; return TJ_SNUM[d60 % 10] + TJ_BNUM[d60 % 12]; }
  function tjCalc(r){
    var L = r.lunar || { y:r.solar.y, m:r.solar.m, d:r.solar.d };
    var age = TJ_YEAR - L.y + 1, ys = (TJ_YEAR - 4) % 10, yb = (TJ_YEAR - 4) % 12;
    var tae = TJ_SNUM[ys] + TJ_BNUM[yb];
    var m = L.m, mStem = ((ys % 5) * 2 + 2 + m - 1) % 10, mBr = (m + 1) % 12;
    var wolgeon = TJ_SNUM[mStem] + TJ_BNUM[mBr];
    var s1 = MS.lunarToSolar(TJ_YEAR, m, 1, false), s2 = m < 12 ? MS.lunarToSolar(TJ_YEAR, m + 1, 1, false) : MS.lunarToSolar(TJ_YEAR + 1, 1, 1, false);
    var days = (s1 && s2) ? Math.round((Date.UTC(s2.y, s2.m - 1, s2.d) - Date.UTC(s1.y, s1.m - 1, s1.d)) / 864e5) : 30;
    var bd = Math.min(L.d, days), sb = MS.lunarToSolar(TJ_YEAR, m, bd, false) || { y:TJ_YEAR, m:m, d:bd };
    var sang = (age + tae) % 8 || 8, jung = (wolgeon + days) % 6 || 6, ha = (L.d + tjDayNum(sb.y, sb.m, sb.d)) % 3 || 3;
    var dS = r.pillars.day.stem, months = [];
    for (var i = 1; i <= 12; i++){
      var st = ((ys % 5) * 2 + 2 + i - 1) % 10, g = TEN_TO_GROUP[MS.tenGod(dS, st)];
      var sc = Math.max(40, Math.min(96, 70 + TJ_SANG[sang].s * 6 + ({ '인성':6, '재성':5, '식상':3, '관성':0, '비겁':-3 })[g] + (((sang * 7 + jung * 5 + ha * 3 + i * 11) % 13) - 6) * 2));
      months.push({ m:i, g:g, sc:sc, line:TJ_MON[g][(sang + jung + ha + i) % 2] });
    }
    return { no:'' + sang + jung + ha, sang:sang, jung:jung, ha:ha, age:age, months:months };
  }
  /* 2026-12-13 소율 결정: 토정비결 = 괘·총평·상하반기·12달 그래프 모양은 무료, 달별 상세·좋은 달 순위·조심할 달 대처·마고할매 처방·달마다 길일은 4,900원 단품(서버 key 'tj').
     달별 상세는 그 달 천간이 내 일간에 주는 십성(비겁·식상·재성·관성·인성) + 괘 번호로 고른다 — 모두 엔진 값 */
  var TJ_DET = {
    '비겁':{ money:['돈은 들어오는 만큼 나간다. 빌려주는 돈은 못 받을 셈 치고 정해라.', '함께 버는 돈이 생긴다. 다만 나눌 몫은 처음에 글로 남겨 둬라.'],
      work:['동료와 손발이 맞는 달이다. 혼자 끌지 말고 같이 할 사람을 찾아라.', '경쟁자가 눈에 띈다. 비교하지 말고 네 속도를 지키면 이긴다.'],
      people:['오래된 친구한테서 연락이 온다. 반가운 만남이 다음 일을 연다.', '가까운 사람과 자존심 싸움이 붙기 쉽다. 먼저 한 발 물러서라.'],
      body:['기운이 넘치는 달이다. 운동을 시작하기 좋다.', '무리하기 쉽다. 잠은 줄이지 마라.'],
      do:'함께할 사람과 역할을 나눠 적어 두기', dont:'보증 · 큰돈 빌려주기' },
    '식상':{ money:['재주가 돈이 되는 달이다. 부업이나 작은 판매를 시험해 봐라.', '쓰는 돈이 는다. 즐거움에 쓰는 돈엔 한도를 정해라.'],
      work:['네 생각이 인정받는다. 회의에서 먼저 말을 꺼내라.', '말이 앞서면 일이 꼬인다. 약속은 지킬 만큼만 해라.'],
      people:['새 사람이 쉽게 다가온다. 소개팅·모임에 나가 봐라.', '농담이 상처가 될 수 있다. 단체방 말은 한 번 더 읽고 보내라.'],
      body:['표정이 밝아지는 달이다. 취미 하나가 기운을 채운다.', '목·입·소화기를 조심해라. 늦은 야식은 줄이고.'],
      do:'미뤄 둔 기획 · 글 · 영상 하나 내놓기', dont:'충동구매 · 홧김에 한 말' },
    '재성':{ money:['돈이 움직이는 달이다. 수입을 늘릴 기회부터 잡아라.', '정산·계약을 마무리하기 좋다. 받을 돈은 이 달에 받아 둬라.'],
      work:['성과가 숫자로 보이는 달이다. 실적을 정리해 둬라.', '현실적인 선택이 답이다. 꿈보다 조건을 따져라.'],
      people:['이성 인연이 들어오는 달이다. 소개를 마다하지 마라.', '아버지나 윗사람과 돈 이야기가 오간다. 차분하게 숫자로 말해라.'],
      body:['몸이 가볍다. 다만 일에 빠져 끼니를 거르지 마라.', '허리·관절을 챙겨라. 오래 앉아 있지 말고.'],
      do:'통장 쪼개기 · 미수금 받기 · 계약서 꼼꼼히', dont:'남의 말만 믿고 하는 투자' },
    '관성':{ money:['고정 수입이 단단해지는 달이다. 큰 지출은 다음 달로 미뤄라.', '세금·과태료 같은 나갈 돈이 생긴다. 미리 챙기면 피한다.'],
      work:['책임이 커지고 이름이 알려진다. 맡은 일은 끝까지 해내라.', '규칙과 절차가 중요하다. 서류 한 장도 빠뜨리지 마라.'],
      people:['믿을 만한 사람이 곁에 온다. 진지한 만남이 이어진다.', '윗사람과 부딪히기 쉽다. 감정은 빼고 사실만 말해라.'],
      body:['긴장이 쌓이는 달이다. 어깨·두통을 조심해라.', '스트레스가 몸으로 온다. 주말엔 꼭 쉬어라.'],
      do:'자격증 · 승진 · 공식 서류 처리', dont:'규칙을 건너뛰는 지름길' },
    '인성':{ money:['도움으로 들어오는 돈이 있다. 지원금·혜택을 찾아봐라.', '돈보다 배움에 쓰는 달이다. 그 돈은 나중에 몇 배로 돌아온다.'],
      work:['배운 게 바로 쓰이는 달이다. 공부·시험에 힘을 실어라.', '결정은 천천히 해도 된다. 선배의 조언에 답이 있다.'],
      people:['어른·선배가 손을 내민다. 부탁을 망설이지 마라.', '어머니나 집안 어른과 시간을 보내면 마음이 풀린다.'],
      body:['마음이 편안해지는 달이다. 잠이 보약이다.', '생각이 많아 잠이 얕아질 수 있다. 자기 전엔 화면을 꺼라.'],
      do:'공부 시작 · 상담 받기 · 조언 구하기', dont:'혼자 끙끙 앓기' }
  };
  var TJ_ICO = { '비겁':'比', '식상':'食', '재성':'財', '관성':'官', '인성':'印' };
  var CLASH = [6, 7, 8, 9, 10, 11, 0, 1, 2, 3, 4, 5], YUKHAP = [1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2];
  function tjGoodDays(r, mo){
    /* 그 달(양력 2027년)에서 날 천간이 내 용신 기운이고, 날 지지가 내 일지와 부딪히지(충) 않는 날 두 개 */
    var out = [], db = r.pillars.day.br, n = new Date(2027, mo, 0).getDate();
    for (var d = 1; d <= n && out.length < 2; d++){
      var j = MS.jd(2027, mo, d, 0) + 0.5, g = ((Math.floor(j) + 49) % 60 + 60) % 60;
      if (STEM_EL[g % 10] === r.yong && g % 12 !== CLASH[db]) out.push(d);
    }
    return out;
  }
  function tjDetail(r, T){
    var k = T.sang + T.jung + T.ha;
    return T.months.map(function(o, i){ var D = TJ_DET[o.g], a = (k + i) % 2;
      return { m:o.m, g:o.g, sc:o.sc, line:o.line, money:D.money[a], work:D.work[(a + 1) % 2], people:D.people[a], body:D.body[(a + i) % 2], do:D.do, dont:D.dont, days:tjGoodDays(r, o.m) }; });
  }
  function tjSheet(){
    var el = document.createElement('div'), price = V2P.tj, me = getMe(), r = calc(me), T = r ? tjCalc(r) : null;
    track('view_paywall', { item:'tj' });
    el.className = 'shwrap'; el.style.setProperty('--acc', '#E5C694');
    el.innerHTML = '<div class="shbg" data-x></div><section class="sheet psheet" role="dialog" aria-modal="true" aria-labelledby="tjT"><span class="grab" aria-hidden="true"></span>' +
      '<div class="pshd">' + mgAv() + '<p class="shsay">“' + esc(['볼 테냐, 말 테냐. 열두 달 다 짚어 놨다.', '돈 붙는 달, 사람 조심할 달. 모르고 지나가면 네 손해다.', '할매가 직접 쓴 처방이다. 아끼지 말고 봐라.'][SHARE.seedHash(today()) % 3]) + '”</p></div>' +
      '<h2 id="tjT">2027 토정비결 상세</h2><p class="shlead">' + (T ? T.no + '괘 · ' : '') + '열두 달 상세 · 좋은 달 순위 · 조심할 달 대처 · 마고할매 처방 · 달마다 길일</p>' +
      '<ol class="tjtoc">' + ['열두 달 상세 풀이 (돈 · 일 · 사람 · 몸)', '좋은 달 1·2·3순위와 이유', '조심할 달 두 개와 넘기는 법', '달마다 길일 두 날', '마고할매 처방 (색 · 방향 · 귀인 띠 · 피할 띠)'].map(function(t){ return '<li>' + t + '</li>'; }).join('') + '</ol>' +
      '<div class="pbwrap">' + payBreak('2027 토정비결 상세', price, price, '한 번 결제 · 2027년 한 해 내내 다시 보기') + '</div>' +
      '<ul class="trust" aria-label="결제 안내"><li><i aria-hidden="true">✓</i>로그인 없이</li><li><i aria-hidden="true">✓</i>결제 즉시 열림</li><li><i aria-hidden="true">✓</i>정기결제 없음</li></ul>' +
      '<button type="button" class="btn paygo" data-go>' + won(price) + ' 결제하고 열두 달 전부 보기</button>' +
      '<p class="tiny" style="text-align:center;margin:10px 0 0">결제가 끝나면 보관 코드를 드려요. 디지털 콘텐츠라 열람 뒤에는 환불이 어려워요 · <a href="/refund">환불 규정</a></p>' +
      '<button type="button" class="shx" data-x aria-label="닫기">✕</button></section>';
    forWho(el, 'tj'); var close = sheetUX(el), go1 = el.querySelector('[data-go]');
    go1.onclick = function(){ v2Pay('tj', 'one', go1, close, { back:'#/tj' }); };
    setTimeout(function(){ go1.focus(); }, 30);
  }
  function tjFull(me, r, T, good, bad){
    var D = tjDetail(r, T), E = EL_TEXT[r.yong], db = r.pillars.day.br, nb = bare(callName(me), '야');
    var ord = D.slice().sort(function(a, b){ return b.sc - a.sc; }), low = D.slice().sort(function(a, b){ return a.sc - b.sc; }).slice(0, 2);
    var WHY = { '비겁':'내 편이 늘어나는 기운', '식상':'재주가 밖으로 나가는 기운', '재성':'돈과 결과가 붙는 기운', '관성':'이름과 책임이 서는 기운', '인성':'도움과 배움이 드는 기운' };
    return '<section class="sec">' + h2('좋은 달 순위') + '<section class="rkset">' + ord.slice(0, 3).map(function(o, i){ return rkRow(i, o.m + '월 · 흐름 ' + o.sc + '점', WHY[o.g] + '이 들어온다. ' + o.money, true); }).join('') + '</section></section>' +
      '<section class="sec">' + h2('조심할 달과 넘기는 법') + low.map(function(o){ return '<div class="tjwarn"><em>' + o.m + '월</em><b>' + esc(o.line) + '</b><p><span>넘기는 법</span>' + esc(o.do) + '부터 하고, ' + esc(o.dont) + '은 피해라.</p></div>'; }).join('') + '</section>' +
      '<section class="sec">' + h2('열두 달 상세') + '<div class="tjfull">' + D.map(function(o){
        var k = good.indexOf(o.m) > -1 ? ' up' : bad.indexOf(o.m) > -1 ? ' dn' : '';
        return '<article class="tjmd' + k + '"><header><em>' + o.m + '월</em><i title="' + o.g + '">' + TJ_ICO[o.g] + '</i><span class="bar" aria-hidden="true"><i style="width:' + o.sc + '%"></i></span><b>' + o.sc + '점</b></header>' +
          '<p class="hd">' + esc(o.line) + '</p><dl><dt>돈</dt><dd>' + esc(o.money) + '</dd><dt>일</dt><dd>' + esc(o.work) + '</dd><dt>사람</dt><dd>' + esc(o.people) + '</dd><dt>몸</dt><dd>' + esc(o.body) + '</dd></dl>' +
          '<p class="dd"><span>해 볼 일</span>' + esc(o.do) + '</p><p class="dd no"><span>피할 일</span>' + esc(o.dont) + '</p>' +
          (o.days.length ? '<p class="dd gd"><span>이 달 길일</span>' + o.days.map(function(d){ return o.m + '월 ' + d + '일'; }).join(' · ') + '</p>' : '') + '</article>'; }).join('') + '</div></section>' +
      '<section class="sec"><div class="mgcard mgrx"><div class="mghd">' + mgAv() + '<span><small>마고할매 처방</small><b>' + esc(nb) + ', 이것만 지켜라</b></span></div>' +
        '<div class="rxg"><span><small>지닐 색</small><b>' + E.color.split(',')[0] + '</b></span><span><small>좋은 방향</small><b>' + E.dir + '</b></span><span><small>귀인 띠</small><b>' + TTI[YUKHAP[db]] + '</b></span><span><small>부딪히는 띠</small><b>' + TTI[CLASH[db]] + '</b></span></div>' +
        '<p class="mgl">' + E.act.split(',').slice(0, 2).join(', ') + '. 한 해 내내 이 두 가지만 해라. 좋은 달엔 크게 움직이고, 조심할 달엔 ' + esc(low[0].dont) + '부터 끊어라.</p></div></section>';
  }
  V.tj = function(){
    var me = getMe(), r = calc(me); if (!r) return '';
    var T = tjCalc(r), S = TJ_SANG[T.sang], J = TJ_JUNG[T.jung], H = TJ_HA[T.ha], E = EL_TEXT[r.yong], L = r.lunar || r.solar;
    var ord = T.months.slice().sort(function(a, b){ return b.sc - a.sc; }), good = ord.slice(0, 3).map(function(o){ return o.m; }).sort(function(a, b){ return a - b; }), bad = ord.slice(-2).map(function(o){ return o.m; }).sort(function(a, b){ return a - b; });
    var nb = bare(callName(me), '자'), full = owned('tj') || invOK();   /* 2026-12-20: 친구 초대 2명이면 토정 상세가 열림 */
    SHARE_LAST = { h:'tj', t:'내 2027 토정비결은 ' + T.no + '괘, “' + S.head + '”래요. 당신 괘는 뭘까요?' };
    return '<div class="scr tj">' + back('2027 토정비결', '#/cat/2') +
      '<section class="tjhead"><small>음력 ' + L.y + '년 ' + L.m + '월 ' + L.d + '일 · 2027년 ' + T.age + '세</small>' +
        '<div class="tjno" aria-label="' + T.no + '괘"><b>' + T.no + '</b><span>괘</span></div>' +
        '<h1>' + esc(S.head) + '</h1><p class="tjg">' + esc(S.g) + '</p></section>' +
      '<section class="callbox tjsay" style="--acc:#E5C694">' + mgAv() + '<div class="lines"><p>' + esc(nb) + ', 토정비결은 신년 사주랑 다르다. 신년 사주는 네 여덟 글자랑 2027년 기운이 부딪히는 걸 보는 거고, 이건 음력 생일로 괘 하나를 지어서 그 괘 글로 한 해를 읽는 거다. 할매가 직접 뽑았다.</p></div></section>' +
      '<section class="sec">' + h2('한 해의 흐름') + '<p class="tjp">' + esc(S.d) + '</p></section>' +
      '<section class="sec">' + h2('상반기 · 하반기') +
        '<div class="tjhalf"><div><small>1~6월</small><b>' + esc(J.t) + '</b><p>' + esc(J.d) + '</p></div><div><small>7~12월</small><b>' + esc(H.t) + '</b><p>' + esc(H.d) + '</p></div></div></section>' +
      '<section class="sec">' + h2('2027 열두 달 흐름') + '<div class="tjgw">' + storyGraph(T.months.map(function(o){ return { l:o.m + '월', v:o.sc }; }), !full) + '</div>' +
        '<p class="tiny" style="margin:8px 0 0">괘 번호와 달마다 들어오는 기운으로 매긴 흐름 점수다. 재미로 보는 참고로 삼아라.</p></section>' +
      (full ? tjFull(me, r, T, good, bad) :
      '<section class="sec tjlock"><div class="freecut"><span>여기까지 무료</span></div>' +
        '<div class="tjpeek" aria-hidden="true">' + T.months.slice(0, 3).map(function(o){ return '<div class="tjmc"><em>' + o.m + '월</em><b>' + esc(o.line) + '</b><p>돈 · 일 · 사람 · 몸 · 길일 두 날</p></div>'; }).join('') + '</div>' +
        '<ol class="tjtoc free">' + ['열두 달 상세 풀이 (돈 · 일 · 사람 · 몸)', '좋은 달 1·2·3순위와 이유', '조심할 달 두 개와 넘기는 법', '달마다 길일 두 날', '마고할매 처방 (색 · 방향 · 귀인 띠 · 피할 띠)'].map(function(t){ return '<li>' + t + '</li>'; }).join('') + '</ol>' +
        magoBox('tj') + '</section>') +
      (full ? '<section class="sec"><button type="button" class="btn ghost shr" data-act="share">내 토정비결 공유하기</button></section>' : '') +
      '<section class="papercard" style="margin-top:22px"><small>내 여덟 글자로 본 2027년이 궁금하다면</small><b>토정비결은 괘로, 신년 사주는 네 사주로 본다.<br>둘을 같이 보면 더 또렷하다.</b><a class="btn ink" href="#/r/y2027?s=1">느루 따라가기 · 신년 사주 무료</a></section>' +
      '<p class="note pad" style="margin-top:18px">토정비결은 음력 생년월일과 그해 간지로 괘를 짓는 전통 풀이다. 풀이 글은 우니조아가 새로 썼고, 재미로 보는 참고로 삼아라.</p>' +
      '<div style="height:30px"></div></div>';
  };

  var DAYV = { p:'open', m:0, sel:null }, DAY_FREE_MONTHS = 3;
  var WK = ['일', '월', '화', '수', '목', '금', '토'];
  function dayMonth(M){ return M.y + '년 ' + M.m + '월'; }
  function dayRecommendation(o, rank){
    return '<button type="button" class="tkb" data-jump="' + o.key + '" data-month="' + o.mi + '"><span class="no">' + rank + '</span><b>' + (o.date.getMonth() + 1) + '월 ' + o.date.getDate() + '일 (' + WK[o.date.getDay()] + ')</b><em>' + o.score + '점</em></button>';
  }
  V.day = function(){
    var me = getMe(), r = calc(me); if (!r || !window.TAEKIL) return '';
    var Y = TAEKIL.scanYear(me, r, DAYV.p, new Date()), full = owned('dayp');
    var limit = full ? Y.months.length : DAY_FREE_MONTHS;
    DAYV.m = Math.max(0, Math.min(DAYV.m, limit - 1));
    var M = Y.months[DAYV.m], P = TAEKIL.PURPOSES[DAYV.p], lastMonth = DAYV.m === limit - 1;
    var first = new Date(M.y, M.m - 1, 1).getDay(), cells = '';
    for (var i = 0; i < first; i++) cells += '<span class="e"></span>';
    M.days.forEach(function(o){ var dd = o.date.getDate(), sel = DAYV.sel === o.key;
      cells += '<button type="button" class="dc' + (o.tier ? ' ' + o.tier : '') + (o.past ? ' gone' : '') + (sel ? ' sel' : '') + '" data-day="' + o.key + '"' + (o.past ? ' disabled' : '') + ' aria-label="' + M.m + '월 ' + dd + '일 ' + (o.tier === 'good' ? '좋은 날' : o.tier === 'bad' ? '피할 날' : '보통') + '"><b>' + dd + '</b>' + (o.son ? '<i>손없</i>' : '') + '</button>'; });
    var pick = M.days.filter(function(o){ return o.key === DAYV.sel; })[0] || M.best;
    return '<div class="scr taek">' + back('중요한 날 잡기', '#/') +
      '<section class="sec" style="padding-top:6px"><h1 class="tkh">' + esc(callName(me)) + '에게 좋은 날을<br>사주로 골라 드려요</h1>' +
        '<div class="tkp" role="tablist" aria-label="무슨 일">' + Object.keys(TAEKIL.PURPOSES).map(function(k){ return '<button type="button" role="tab" data-tp="' + k + '" aria-selected="' + (k === DAYV.p) + '">' + TAEKIL.PURPOSES[k].name + '</button>'; }).join('') + '</div>' +
        (DAYV.p === 'marriage' ? '<p class="tkmarriage">지금 선택한 사주 한 사람의 기준으로 골라 드려요.</p>' : '') + '</section>' +
      '<section class="sec tkplan">' +
        (full ? '' : '<div class="tkrange"><span class="dsh" aria-hidden="true"></span><b>무료로 볼 수 있는 3개월</b><span>' + dayMonth(Y.months[0]) + ' ~ ' + dayMonth(Y.months[limit - 1]) + '</span><small>달마다 추천일 1개를 볼 수 있어요.</small></div>') +
        '<div class="tkm"><button type="button" data-mm="-1"' + (DAYV.m ? '' : ' disabled') + '><span aria-hidden="true">‹</span> 이전 달</button><b tabindex="-1">' + dayMonth(M) + '</b><button type="button" data-mm="1"' + (lastMonth ? ' disabled' : '') + '>다음 달 <span aria-hidden="true">›</span></button></div>' +
        (!full && lastMonth ? '<p class="tkboundary">무료로 볼 수 있는 마지막 달이에요. <button type="button" data-daybuy>1년 상세 열기</button></p>' : '') +
        '<div class="tkbest tkmonthly"><h2>' + M.m + '월 ' + P.short + ' 추천일</h2>' + (M.best ? dayRecommendation(M.best, 1) : '<p>이 달에 남은 추천일이 없어요.</p>') + '</div>' +
        '<div class="tkcal"><div class="wk">' + WK.map(function(w){ return '<span>' + w + '</span>'; }).join('') + '</div><div class="grid">' + cells + '</div></div>' +
        '<p class="tklg"><span class="g"></span>좋은 날 ' + M.good + '일<span class="b"></span>피할 날 ' + M.bad + '일</p>' +
        (pick ? '<article class="tkd ' + pick.tier + '"><div class="tkdetail-head"><b>' + (pick.date.getMonth() + 1) + '월 ' + pick.date.getDate() + '일 (' + WK[pick.date.getDay()] + ') · ' + pick.pillar.name + '일</b><em>' + pick.score + '점</em></div>' +
          (pick.why.length ? '<ul class="ok">' + pick.why.slice(0, full ? 3 : 1).map(function(w){ return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>' : '') +
          (pick.warn.length && full ? '<ul class="ng">' + pick.warn.slice(0, 2).map(function(w){ return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>' : '') +
          (!full ? '<button type="button" class="hr lkd" data-daybuy>좋은 시간과 피할 이유 보기 <span aria-hidden="true">›</span></button>' : '') + (full && pick.tier !== 'bad' && pick.hours && pick.hours.length ? '<p class="hr">' + P.verb + ' 좋은 시간 · <b>' + pick.hours.slice(0, 2).map(function(h){ return h.name + (h.txt ? '(' + h.txt + ')' : ''); }).join(', ') + '</b></p>' : '') + '</article>' : '') +
      '</section>' +
      (full ? '<section class="sec tkbest">' + h2('1년 중 ' + P.short + ' 베스트 5일') + Y.best.map(function(o, i){ return dayRecommendation(o, i + 1); }).join('') + '</section>' :
        '<section class="sec"><button type="button" class="tklock" data-daybuy><span class="t"><b>1년 달력 · 모든 목적별 추천일 5개씩</b><small>좋은 시간대와 피할 날의 이유까지 확인해요.</small></span><span class="tkcta">1년 상세 열기 <strong>' + wonS(V2P.dayp) + '</strong><span aria-hidden="true">›</span></span></button></section>') +
      '<p class="tiny pad">날마다 그날의 기운이 내가 태어난 날 글자와 어떻게 만나는지로 매긴 점수예요. 같은 사람·같은 일이면 언제 봐도 같아요.</p><div style="height:30px"></div></div>';
  };
  function daySheet(){
    var el = document.createElement('div'), price = V2P.dayp;
    track('view_paywall', { item:'dayp' });
    el.className = 'shwrap'; el.style.setProperty('--acc', '#E5C694');
    el.innerHTML = '<div class="shbg" data-x></div><section class="sheet psheet" role="dialog" aria-modal="true" aria-labelledby="dyT"><span class="grab" aria-hidden="true"></span>' +
      '<h2 id="dyT">중요한 날 잡기 · 모두 보기</h2><p class="shlead">내 사주로 고른 앞으로 1년의 좋은 날, 목적 가리지 않고 전부</p>' +
      '<ol class="tjtoc">' + ['결혼·혼인신고를 포함한 모든 목적 열기', '앞으로 12개월 달력 전체', '목적마다 1년 베스트 5일', '날마다 좋은 시간대', '피해야 할 날과 이유'].map(function(t){ return '<li>' + t + '</li>'; }).join('') + '</ol>' +
      '<div class="pbwrap">' + payBreak('중요한 날 잡기 모두 보기', price, price, '한 번 결제 · 목적 제한 없이 · 보관 코드로 다시 보기') + '</div>' +
      '<ul class="trust" aria-label="결제 안내"><li><i aria-hidden="true">✓</i>로그인 없이</li><li><i aria-hidden="true">✓</i>결제 즉시 열림</li><li><i aria-hidden="true">✓</i>정기결제 없음</li></ul>' +
      '<button type="button" class="btn paygo" data-go>' + won(price) + ' 결제하고 모두 보기</button>' +
      '<p class="tiny" style="text-align:center;margin:10px 0 0">결제가 끝나면 보관 코드를 드려요. 디지털 콘텐츠라 열람 뒤에는 환불이 어려워요 · <a href="/refund">환불 규정</a></p>' +
      '<button type="button" class="shx" data-x aria-label="닫기">✕</button></section>';
    forWho(el, 'dayp'); var close = sheetUX(el), go1 = el.querySelector('[data-go]');
    go1.onclick = function(){ v2Pay('dayp', 'one', go1, close, { back:'#/day' }); };
    setTimeout(function(){ go1.focus(); }, 30);
  }
  V.day.bind = function(){
    function re(){ var y = window.scrollY; route(); window.scrollTo(0, y); }
    $app.querySelectorAll('[data-tp]').forEach(function(b){ b.onclick = function(){ DAYV.p = b.dataset.tp; DAYV.sel = null; re(); track('select_day_purpose', { p:DAYV.p }); }; });
    $app.querySelectorAll('[data-daybuy]').forEach(function(b){ b.onclick = function(){ track('day_buy_tap'); daySheet(); }; });
    $app.querySelectorAll('[data-mm]').forEach(function(b){ b.onclick = function(){
      var step = b.dataset.mm;
      DAYV.m += +step; DAYV.sel = null; re();
      var next = $app.querySelector('[data-mm="' + step + '"]:enabled') || $app.querySelector('.tkm b');
      next.focus({ preventScroll:true });
    }; });
    $app.querySelectorAll('[data-day]').forEach(function(b){ b.onclick = function(){ DAYV.sel = b.dataset.day; re(); var d = $app.querySelector('.tkd'); if (d) d.scrollIntoView({ block:'nearest', behavior:RM ? 'auto' : 'smooth' }); }; });
    $app.querySelectorAll('[data-jump]').forEach(function(b){ b.onclick = function(){
      DAYV.m = +b.dataset.month; DAYV.sel = b.dataset.jump; re();
      var d = $app.querySelector('.tkcal'); if (d) d.scrollIntoView({ block:'start', behavior:RM ? 'auto' : 'smooth' }); }; });
  };

  /* 2026-12-15 소율: 시간은 정확한 시각을 안 적었으면 '축시'처럼 시진 이름만 보인다(축시를 골랐는데 2시 30분으로 보이던 것) */
  function tmTxt(p){
    if (!p || p.unknown || p.hour == null) return '시간 모름';
    var i = p.sj != null && /^\d+$/.test(String(p.sj)) ? +p.sj : -1;
    if (i < 0 && p.sj == null){ for (var k = 0; k < SIJIN.length; k++) if (SIJIN[k][2] === p.hour && SIJIN[k][3] === p.minute) i = k; }
    return i > -1 && SIJIN[i] ? SIJIN[i][0] : ('0' + p.hour).slice(-2) + ':' + ('0' + (p.minute || 0)).slice(-2);
  }
  function pKey(p){ return [p.name || '', p.y, p.m, p.d, p.unknown ? 'u' : p.hour + ':' + p.minute, p.gender, p.cal].join('|'); }
  /* 오른쪽 위 마이페이지 아이콘(홈 · 사주 · 타로 · 별자리 공통) */
  /* 12-13 소율: 물어보기는 사주 메뉴와 다른 그림으로(같은 캐릭터라도 '대화하는 장면') — 사주 = 대표 그림, 물어보기 = 장면 그림 */
  var CHAT_IMG = { reader:'scene-reader-pillars', dory:'scene-dory-thread', neuru:'scene-neuru-coins', yahwa:'scene-yahwa-mirror', unijoa:'scene-unijoa-letter' };
  /* 2026-12-20 소율 7-2: 마이 아이콘 옆 공유 아이콘 → 친구 초대 화면 */
  var SHIC = '<a href="#/invite" class="myic shic" aria-label="공유 · 친구 초대"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="M7.5 7.5 12 3l4.5 4.5"/><path d="M5 12v6.5A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V12"/></svg></a>';
  var MYIC = '<a href="#/my" class="myic" aria-label="마이페이지 · 보관함"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20.5c1.4-3.6 4.2-5.5 7.5-5.5s6.1 1.9 7.5 5.5"/></svg></a>';
  function people(){ return (ls('v2_people') || []).filter(function(p){ return p && p.y; }); }
  function keepMe(){ var me = getMe(); if (!me) return; var L = people(), k = pKey(me); if (!L.some(function(p){ return pKey(p) === k; })){ L.unshift(me); ls('v2_people', L.slice(0, 20)); } }
  var PNAME = { life:'평생 사주', y2027:'2027 신년운세', money:'재물운', love:'연애운', tj:'토정 상세', salp:'살풀이', dayp:'좋은 날' };
  V.people = function(){
    keepMe(); var me = getMe(), mk = me ? pKey(me) : '', L = people();
    function line(p){ return (p.gender === 'M' ? '남' : '여') + ' · ' + p.y + '.' + p.m + '.' + p.d + (p.cal === 'lunar' ? ' 음력' : '') + ' · ' + tmTxt(p); }
    return '<div class="scr ppl">' + back('저장한 사주', '#/my') +
      '<section class="sec" style="padding-top:6px"><p class="pcint">고른 사람 기준으로 모든 풀이가 바뀌어요.</p>' +
        (L.length ? '' : '<p class="mfn">아직 저장한 사주가 없어요.</p>') + L.map(function(p, i){ return { p:p, i:i, cur:pKey(p) === mk }; }).sort(function(a, b){ return b.cur - a.cur || a.i - b.i; }).map(function(o, k, A){ var p = o.p, i = o.i, cur = o.cur, r = calc(p), nm = esc(p.name || '이름 없음'), op = ['life', 'y2027', 'money', 'love', 'tj', 'salp', 'dayp'].filter(function(x){ return owned(x, p); });
          return (k === 0 && cur ? '<h2 class="pcgh">지금 보는 사주</h2>' : k === 1 && A[0].cur || k === 0 ? '<h2 class="pcgh">다른 사람 사주</h2>' : '') +
            '<article class="pcard' + (cur ? ' cur' : '') + '" data-pc="' + i + '"><div class="pctop"><span class="pch" aria-hidden="true">' + (r ? r.pillars.day.sh || '' : '') + '</span><span class="t"><b>' + nm + '</b><small>' + line(p) + (r ? ' · ' + r.pillars.day.name + ' 일주' : '') + '</small></span>' +
              '<span class="pcic"><button type="button" data-edit="' + i + '" aria-label="' + nm + ' 사주 수정">' + ico('pen') + '</button>' + (cur ? '' : '<button type="button" data-del="' + i + '" aria-label="' + nm + ' 사주 지우기">' + ico('trash') + '</button>') + '</span></div>' +
            (op.length ? '<p class="pcown"><span>열린 풀이</span>' + op.map(function(x){ return esc(PNAME[x] || x); }).join(', ') + '</p>' : '') +
            '<div class="pcact">' + (cur ? '<a class="pcgo" href="#/cat">이 사주로 풀이 보기</a>' : '<button type="button" class="pcgo" data-pick="' + i + '">이 사주로 바꾸기</button><button type="button" class="pcduo" data-duo="' + i + '">' + ico('knot') + '나와 궁합</button>') + '</div>' +
            (cur ? '' : '<div class="pcdel" hidden><span><b>' + nm + '</b> 사주를 지울까요?</span><button type="button" data-delno>취소</button><button type="button" class="y" data-delok="' + i + '">지우기</button></div>') + '</article>'; }).join('') +
        '<button type="button" class="pcadd" data-act="addp"><i aria-hidden="true">+</i>새 사람 사주 넣기</button><p class="tiny pctip">결제한 풀이는 결제할 때 고른 사람에게만 열려요. 저장한 사주는 이 기기에만 있어요.</p></section><div style="height:30px"></div></div>';
  };
  V.people.bind = function(){
    $app.querySelectorAll('[data-pick]').forEach(function(b){ b.onclick = function(){ var p = people()[+b.dataset.pick]; if (!p) return; ls('v2_me', p); toast((p.name || '이 사람') + ' 사주로 바꿨어요'); route(); window.scrollTo(0, 0); }; });
    $app.querySelectorAll('[data-edit]').forEach(function(b){ b.onclick = function(){ go('#/birth?edit=' + b.dataset.edit + '&next=people'); }; });
    $app.querySelectorAll('[data-duo]').forEach(function(b){ b.onclick = function(){ var p = people()[+b.dataset.duo]; if (!p) return; ls('v2_duo', duoOf(p)); go('#/r/duo?s=1'); }; });
    /* 지우기는 휴지통 → 카드 아래에서 한 번 더 묻는다 */
    $app.querySelectorAll('.pcard').forEach(function(c){ var d = c.querySelector('.pcdel'), ac = c.querySelector('.pcact'), t = c.querySelector('[data-del]'); if (!d) return;
      function ask(on){ d.hidden = !on; ac.hidden = on; (on ? d.querySelector('[data-delno]') : t).focus(); }
      t.onclick = function(){ ask(d.hidden); }; d.querySelector('[data-delno]').onclick = function(){ ask(false); };
      d.querySelector('[data-delok]').onclick = function(){ var L = people(), x = L.splice(+this.dataset.delok, 1)[0]; ls('v2_people', L); toast((x && x.name || '이 사람') + ' 사주를 지웠어요'); route(); }; });
    var a = $app.querySelector('[data-act=addp]'); if (a) a.onclick = function(){ keepMe(); go('#/birth?next=people&fresh=1'); };
  };

  /* 2026-12-13 소율: 야화는 꿈 풀이만. 타로는 메뉴 끝에 따로(지금은 곧 열려요 안내 화면) */
  var TAROT_CHIP = '<a class="chip tarotchip" role="tab" aria-selected="false" href="#/tarot"><i aria-hidden="true">✦</i>타로</a>';
  /* 2026-12-13 소율: 일러스트 다시보기 — 캐릭터 그림 · 풀이 표지 · 부채를 크게 다시 보고, 본 스토리 연출은 다시 재생 */
  var GAL = [
    ['수호자', CAST.map(function(c){ return [c.img, c.name, c.epi]; })],
    ['캐릭터 장면', [['scene-reader-pillars', '천계신녀', '여덟 글자를 펼치다'], ['scene-reader-twist', '천계신녀', '그런데…'], ['scene-dory-thread', '적사도령', '실을 더듬다'], ['scene-dory-twist', '적사도령', '매듭이 당겨질 때'], ['scene-neuru-coins', '느루', '돈 길을 읽다'], ['scene-neuru-twist', '느루', '갈라지는 물길'],
      ['scene-yahwa-mirror', '야화', '꿈을 비추다'], ['scene-yahwa-twist', '야화', '거울이 일렁일 때'], ['scene-unijoa-letter', '우니 · 조아', '편지 배달'], ['scene-unijoa-pouch', '우니 · 조아', '복주머니 열기'], ['v2-mago', '마고할매', '살풀이 할매'], ['scene-mago-event', '마고할매', '출몰'], ['v2-mirinae', '미리내', '은하수 까치']]],
    ['읽는 중', [['load-reader', '천계신녀', '별가루를 비추는 중'], ['load-dory', '적사도령', '매듭을 짓는 중'], ['load-neuru', '느루', '엽전을 세는 중'], ['load-yahwa', '야화', '거울에 숨을 불어 넣는 중']]],
    ['천계신녀', [['v2-reader', '천계신녀', '금빛 별가루 그릇을 든 신녀'], ['v2-reader-scroll', '평생 사주', '별이 새겨진 두루마리'], ['v2-reader-letter', '고민 하나', '봉인한 편지를 건네는 손'], ['v2-reader-tarot', '타로', '달 문 아래 카드 한 장'], ['v2-reader-spread', '타로 카드 펼친 모습', '원으로 펼친 카드'], ['v2-star-ld', '별자리', '열두 별자리 바퀴'], ['v2-reader-coins', '복', '그릇에 쏟아지는 엽전'], ['v2-reader-kite', '2027 양띠 해', '붉은 양 연을 날리는 밤']]],
    ['풀이 표지', [['v2-life', '평생 사주', '펼친 서책과 금빛 성도'], ['v2-one', '고민 하나', '금실로 묶은 한지 편지'], ['v2-love', '연애운', '한 가닥 붉은 인연'], ['v2-duo', '두 사람 궁합', '두 실이 만나는 매듭'], ['v2-money', '재물운', '비취 거북 인장과 엽전 물길'], ['v2-2027', '2027 신년운세', '새벽 산등성이와 원형 달력'], ['v2-dream', '꿈해몽', '달빛 누각과 야화의 꼬리']]],
    ['부채', [['v2-fan-red', '홍매 부채', '분홍 한지에 핀 붉은 매화'], ['v2-fan-jade', '비취 부채', '비취 한지와 금빛 보름달'], ['v2-fan-nacre', '자개 부채', '연보랏빛 한지와 자개 초승달']]]
  ];
  V.gallery = function(){
    var seen = Object.keys(ls('v2_story') || {}).map(function(x){ return x.split('|')[0]; }), keys = Object.keys(STORY_KEY).filter(function(k){ return seen.indexOf(k) > -1 && (FL[k] || (k === 'duo' && duoCalc(duoGet()))); });
    return '<div class="scr gal">' + back('일러스트 다시보기', '#/my') +
      (keys.length ? '<section class="sec" style="padding-top:8px">' + h2('본 이야기 다시 보기') + '<div class="galst">' + keys.map(function(k){ var F = FL[k] || { cast:1, cover:'v2-duo', title:'우리 둘 궁합' }, c = CAST[F.cast]; return '<button type="button" class="galplay" data-story="' + k + '">' + img(F.cover, '') + '<span><small>' + esc(c.short) + '</small><b>' + esc(F.title) + '</b><em>▶ 다시 재생</em></span></button>'; }).join('') + '</div></section>' : '') +
      GAL.map(function(g){ return '<section class="sec">' + h2(g[0]) + '<div class="galgrid">' + g[1].map(function(x){ return '<button type="button" class="galit" data-big="' + x[0] + '" data-cap="' + esc(x[1]) + '">' + img(x[0], x[1]) + '<span><b>' + esc(x[1]) + '</b><small>' + esc(x[2]) + '</small></span></button>'; }).join('') + '</div></section>'; }).join('') +
      '<div style="height:30px"></div></div>';
  };
  V.gallery.bind = function(){
    $app.querySelectorAll('[data-story]').forEach(function(b){ b.onclick = function(){ var k = b.dataset.story, h = '#/r/' + k + (k === 'duo' ? '?s=2' : '?s=6'); if (location.hash !== h){ route.noStory = 1; go(h); } setTimeout(function(){ storyPlay(k, true); }, 60); }; });
    $app.querySelectorAll('[data-big]').forEach(function(b){ b.onclick = function(){
      var el = document.createElement('div'); el.className = 'galbig'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', b.dataset.cap);
      el.innerHTML = img(b.dataset.big, b.dataset.cap) + '<p>' + esc(b.dataset.cap) + '</p><button type="button" aria-label="닫기">✕</button>';
      document.body.appendChild(el); function shut(){ el.remove(); document.removeEventListener('keydown', esck); } function esck(e){ if (e.key === 'Escape') shut(); }
      el.onclick = shut; document.addEventListener('keydown', esck);
    }; });
  };
  /* 12-13 UI/UX 피드백 5번 '신뢰 장치': 결제 전에 결과물이 어떤 모습인지. 가짜 후기 · 이용 수는 쓰지 않고, 가상의 인물로 실제 엔진이 만든 풀이 화면을 그대로 보여 준다 */
  var SAMPLE_ME = { name:'샘플', gender:'F', cal:'solar', leap:false, y:1992, m:5, d:17, unknown:false, hour:12, minute:30 };
  V.sample = function(k){
    k = { y2027:1, money:1, love:1, life:1 }[k] ? k : 'money';
    var r = calc(SAMPLE_ME), F = FL[k], p = PROD[k], c = CAST[F.cast];
    var pk = peekHTML(k, r, '샘플 님').replace(' class="blur" aria-hidden="true"', '').replace(/<span class="pk">[^<]*<\/span>/, '').replace('1장 미리 읽기', '1장 · 실제 본문 일부');
    var m27 = months27(r), mx = Math.max.apply(null, m27);
    var bars = '<section class="smbars" aria-label="샘플의 2027년 열두 달 흐름"><h2>2027년 열두 달 흐름 (리포트 3장 그림)</h2><div class="smb">' + m27.map(function(v, i){ return '<span style="--h:' + Math.max(8, Math.round(v / mx * 100)) + '%"><i></i><small>' + (i + 1) + '</small></span>'; }).join('') + '</div></section>';
    return '<div class="scr sample">' + back('풀이 샘플 미리 보기', '#/') +
      '<div class="chips" style="margin:0;padding-top:4px">' + [['money', '재물운'], ['y2027', '프리미엄 신년운세'], ['love', '연애운'], ['life', '평생 사주']].map(function(x){ return '<a class="chip' + (x[0] === k ? ' on' : '') + '" href="#/sample?k=' + x[0] + '">' + x[1] + '</a>'; }).join('') + '</div>' +
      '<p class="note pad" style="margin-top:12px">가상의 인물 ‘샘플’(1992년 5월 17일 오시 · 여성)로 만든 실제 화면이에요. 내 생년월일로 열면 같은 형식으로 내 풀이가 써져요.</p>' +
      '<section class="sec"><article class="smcov" style="--acc:var(--c-' + c.id + ')">' + img(p.img, '') + '<span><small>' + esc(c.name) + '의 리포트 · ' + esc(p.meta || '') + '</small><b>' + esc(p.title) + '</b><em>' + p.price + '</em></span></article></section>' +
      '<section class="sec">' + h2('리포트 목차') + '<ol class="tjtoc">' + F.toc.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join('') + '</ol></section>' +
      '<section class="sec">' + pk + '</section>' +
      '<section class="sec">' + elBars(r) + '</section>' + (k === 'money' || k === 'y2027' ? '<section class="sec">' + bars + '</section>' : '') +
      '<section class="sec">' + monthTodo(r) + '</section>' +
      '<section class="sec"><p class="note">장마다 이런 식으로 결론 → 내 사주 근거 → 해 볼 일 하나 순서로 이어져요. 본문은 AI가 내 사주 값으로 써서 사람마다 달라요.</p>' +
      '<a class="btn" href="' + p.href + '" style="margin-top:12px">내 ' + esc(p.cat || '풀이') + ' 무료 풀이부터 보기</a></section><div style="height:30px"></div></div>';
  };
  /* ---------------- 타로 (2026-12-13 소율 승인: 게임처럼 손맛 나는 타로) ----------------
     #/tarot 메뉴 · #/tarot/one 우니·조아의 오늘의 카드 한 장(무료, 하루 1번) · #/tarot/three?t=love|money|work|now 천계신녀의 세 장 질문 타로
     #/tarot/rep?o=주문번호 깊은 풀이(2,900원, 서버 api/report.js key 'tarot'). 생년월일 없이 시작하고, 결과에서 물어보기·사주로 잇는다.
     게임 테이블·덱·흐름 문장은 src/v2/tarot.js(window.WJT). 기록 v2_tarot = { one:{d,c}, q:{<갈래>:{d,c,b}}, last:{t,q} } */
  var TT_TOC = ['세 장이 말하는 한 줄 답', '카드 한 장씩, 내 고민 속 깊은 뜻', '세 장이 밀어주는 곳과 부딪히는 곳', '그림자 카드와 조언 카드', '흐름이 바뀌는 때와 지금 할 일'];
  var TT_SND = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z"/><path class="w" d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  var TT_QCHIP = { love:['그 사람도 같은 마음일까요?', '언제쯤 마음이 전해질까요?', '지금 먼저 연락해도 될까요?'], money:['돈이 들어오는 때는 언제쯤일까요?', '지금 아끼는 게 맞을까요?', '새는 돈은 어디서 막을까요?'], work:['지금 옮겨도 될까요?', '언제쯤 인정받을까요?', '지금 무엇부터 해야 할까요?'], now:['언제쯤 풀릴까요?', '지금 기다리는 게 맞을까요?', '오늘 무엇부터 하면 좋을까요?'] };
  function tGet(){ var s = ls('v2_tarot') || {}; s.q = s.q || {}; return s; }
  function tToday(t){ var s = tGet(); if (t === 'one') return s.one && s.one.d === today() ? s.one : null; var x = s.q[t]; return x && x.d === today() ? x : null; }
  function tName(i){ return WJT.DECK[i].n; }
  function tMini(x, cls){ return '<span class="tmini' + (x.rv ? ' trv' : '') + (cls ? ' ' + cls : '') + '">' + WJT.face(x.i) + '</span>'; }
  function tOrders(){ return (ls('v2_orders') || []).filter(function(o){ return o.items && o.items.indexOf('tarot') > -1; }); }
  function tSndBtn(){ return '<button type="button" class="tsnd" data-act="tsnd" aria-pressed="' + WJT.sound() + '" aria-label="카드 소리 ' + (WJT.sound() ? '끄기' : '켜기') + '">' + TT_SND + '</button>'; }
  V.tarot = function(arg, params){
    if (!window.WJT) return '<div class="scr">' + tabTop('타로') + '<div class="soonbox">타로를 불러오지 못했어요. 새로고침해 주세요.</div></div>';
    if (arg === 'one') return tarotOne();
    if (arg === 'three') return tarotThree(WJT.TOPIC[params.t] ? params.t : 'now');
    if (arg === 'rep') return tarotRep(params);
    var s = tGet(), last = s.last || {}, one = tToday('one');
    return '<div class="scr tarot2">' + tabTop('타로') +
      '<section class="arch bigarch tarotarch">' + img('v2-reader-tarot', '타로 카드를 든 천계신녀', 'object-position:50% 40%') + '<span class="tmo" aria-hidden="true"><i class="moon"></i><i class="card"></i>' + dust(14, 5) + '</span>' + '<span class="cap"><small>생년월일 없이 바로</small><b>직접 섞고, 직접 뽑는 타로</b></span></section>' +
      '<section class="sec"><div class="tmode">' +
        '<a href="#/tarot/one"><span class="tfan" aria-hidden="true">' + img('tarot-back', '') + img('tarot-back', '') + img('tarot-back', '') + '</span><span><b>오늘의 카드 한 장</b><small>우니가 섞고 조아가 건네는 오늘의 카드. 한 줄 메시지와 오늘 해 볼 일 하나.</small>' + (one ? '<i class="tlim">오늘 뽑은 카드: ' + esc(tName(one.c.i)) + '</i>' : '<i class="tlim">하루 1번 무료</i>') + '</span><span class="tbtn">' + (one ? '결과 다시 보기' : '카드 뽑기') + ARR + '</span></a>' +
      '</div></section>' +
      '<section class="sec">' + h2('세 장 질문 타로') + '<p class="note" style="margin:-6px 0 12px">천계신녀가 고민 하나를 세 장으로 이어 읽어요. 뽑기와 흐름 풀이는 무료예요.</p>' +
        '<div class="ttopic" role="group" aria-label="고민 고르기">' + Object.keys(WJT.TOPIC).map(function(k){ var T = WJT.TOPIC[k], d = tToday(k);
          return '<button type="button" data-tt="' + k + '" aria-pressed="' + (k === (last.t || 'love')) + '"><b>' + T.n + '</b><small>' + (d ? '오늘 뽑았어요 · 결과 보기' : T.pos.join(' · ')) + '</small></button>'; }).join('') + '</div>' +
        '<div class="tqin"><label for="tq">고민을 한 줄로 적어도 좋아요 (선택)</label><input id="tq" maxlength="60" autocomplete="off" placeholder="예: 그 사람과 다시 이어질까요?" value="' + esc(last.q || '') + '"></div>' +
        '<button type="button" class="btn" data-act="tgo" style="margin-top:14px">카드 섞으러 가기</button>' +
        '<p class="tiny" style="text-align:center;margin-top:10px">같은 고민은 하루에 한 번만 뽑아요. 카드의 무게를 지키려고요.</p></section>' +
      '<section class="sec"><figure class="tarotfig">' + img('v2-reader-spread', '원형으로 펼친 타로 카드') + '<span class="tmo sp" aria-hidden="true"><i class="flame"></i><i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="c4"></i><i class="veil"></i>' + dust(12, 9) + '</span>' + '<figcaption>사주가 타고난 길을 본다면, 타로는 지금 이 순간의 마음을 비춰요</figcaption></figure></section>' +
      '<div style="height:20px"></div>' + foot() + '</div>';
  };
  V.tarot.bind = function(arg, params){
    var sb = $app.querySelector('[data-act=tsnd]');
    if (sb) sb.onclick = function(){ var on = !WJT.sound(); WJT.setSound(on); sb.setAttribute('aria-pressed', on); sb.setAttribute('aria-label', '카드 소리 ' + (on ? '끄기' : '켜기')); toast(on ? '카드 소리를 켰어요' : '카드 소리를 껐어요'); };
    if (!arg){
      $app.querySelectorAll('[data-tt]').forEach(function(b){ b.onclick = function(){ $app.querySelectorAll('[data-tt]').forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); WJT.hap(6); }; });
      var g = $app.querySelector('[data-act=tgo]'); if (g) g.onclick = function(){
        var on = $app.querySelector('[data-tt][aria-pressed=true]'), t = on ? on.dataset.tt : 'love', q = ($app.querySelector('#tq').value || '').replace(/[<>]/g, '').trim().slice(0, 60);
        if (q && window.TXT && TXT.junk(q)){ toast('알아볼 수 있는 문장으로 적어 주세요'); return; }
        var s = tGet(); s.last = { t:t, q:q }; ls('v2_tarot', s); go('#/tarot/three?t=' + t); };
      return;
    }
    if (arg === 'rep'){ tarotRepBind(params); return; }
    tBindResult();
    var box = $app.querySelector('#ttbox'); if (!box) return;
    var one = arg === 'one', t = one ? 'one' : (WJT.TOPIC[params.t] ? params.t : 'now');
    WJT.table(box, { n:one ? 1 : 3, back:one ? 'uni' : 'reader', pos:one ? ['오늘의 카드'] : WJT.TOPIC[t].pos,
      done:function(cards, b){
        var s = tGet();
        if (one) s.one = { d:today(), c:cards[0] }; else s.q[t] = { d:today(), c:cards, b:b };
        ls('v2_tarot', s); track('tarot_draw', { mode:one ? 'one' : 'three', t:t });
        var res = $app.querySelector('#tres'); if (!res) return;
        res.innerHTML = one ? tOneRes(cards[0], false) : tThreeRes(t, cards, (s.last && s.last.t === t ? s.last.q : '') || '', false);
        res.hidden = false; tBindResult(); MO.typeX(res);
      },
      /* 2026-12-22 소율: 저절로 내려가지 않고, 마지막 카드까지 본 뒤 판 안의 '풀이 보기' 버튼으로 내려간다 */
      go:function(){ var res = $app.querySelector('#tres'); if (!res) return; window.scrollTo({ top:res.getBoundingClientRect().top + window.scrollY - 70, behavior:RM ? 'auto' : 'smooth' }); } });
  };
  function tPlayHead(who, txt){ return '<div class="tplayhd"><p>' + who + ' · ' + txt + '</p>' + tSndBtn() + '</div>'; }
  function tarotOne(){
    var d = tToday('one');
    if (d) return '<div class="scr tarot2 tplay">' + back('오늘의 카드 한 장', '#/tarot') + '<section class="sec" style="padding-top:4px"><div class="tres" id="tres">' + tOneRes(d.c, true) + '</div></section>' + foot() + '</div>';
    return '<div class="scr tarot2 tplay">' + back('오늘의 카드 한 장', '#/tarot') + tPlayHead('우니·조아', '<b>오늘 하루</b>를 떠올려요') +
      '<section class="sec" style="padding-top:0"><div id="ttbox"></div><div class="tres" id="tres" hidden></div></section>' + foot() + '</div>';
  }
  /* 카드 긴 풀이(12-14 소율: 해설이 너무 짧다) — 그림 이야기 · 오늘의 풀이 · 분야별 · 조심할 점 */
  function tLong(D, x){
    var L = D.L; if (!L) return '';
    var U = x.rv ? D.r : D.u, F3 = ['연애 · 사람', '돈', '일 · 공부'];
    return '<div class="tlong">' +
      '<section><h3>그림 속 이야기</h3><p>' + esc(L.s) + '</p></section>' +
      '<section><h3>' + (x.rv ? '거꾸로 선 ' : '') + D.n + '의 풀이</h3><p>' + esc(x.rv ? L.mr : L.m) + '</p></section>' +
      '<section><h3>분야별로 보면</h3><dl>' + F3.map(function(f, k){ return '<dt>' + f + '</dt><dd>' + esc(U[k]) + '</dd>'; }).join('') + '<dt>지금 고민</dt><dd>' + esc(U[3]) + '</dd></dl></section>' +
      '<section><h3>오늘 조심할 점</h3><p>' + esc(L.c) + '. ' + (x.rv ? '바로 섰을 때의 뜻(' + D.k + ')이 아직 숨어 있어요. 서두르지 않으면 그 힘을 다시 꺼낼 수 있어요.' : '이 카드가 거꾸로 서면 ‘' + D.rk + '’이 돼요. 좋은 기운도 지나치면 그쪽으로 기울 수 있어요.') + '</p></section>' +
    '</div>';
  }
  function tOneRes(x, stat){
    var D = WJT.DECK[x.i], c = CAST[4];
    SHARE_LAST = { h:'tarot', t:'우니조아 오늘의 카드: ' + D.n + '. “' + D.d + '” 당신의 카드도 뽑아 봐요.' };
    return '<div class="tdaybig">' + tMini(x, 'big') + '<div><small class="tpos">오늘의 카드' + (x.rv ? ' · 거꾸로' : '') + '</small><h2 class="tnm">' + D.n + '</h2><span class="kw' + (x.rv ? ' trv' : '') + '">' + (x.rv ? D.rk : D.k) + '</span></div></div>' +
      '<div class="tsay">' + av(c) + '<p class="shsay">' + esc(x.rv ? D.d.replace(/날이에요\./, '날이에요. 카드가 거꾸로 섰으니 서두르지만 않으면 돼요.') : D.d) + '</p></div>' +
      tLong(D, x) +
      '<div class="tdo"><small>오늘 해 볼 일 하나</small>' + esc(D.a) + '</div>' +
      '<div class="tnext">' +
        '<a href="#/tarot"><span>고민이 있다면 세 장 질문 타로<small>천계신녀가 세 장을 이어 읽어요 · 무료</small></span><em>뽑기' + ARR + '</em></a>' +
        '<a href="#/draw"><span>오늘의 부채 뽑기<small>하루 한 번 · 오늘의 한마디</small></span><em>뽑기' + ARR + '</em></a>' +
        '<button type="button" data-act="tsave" data-tc="' + tcStr([x]) + '" data-tn="오늘의 카드"><span>카드 그림 저장하기<small>뽑은 카드를 이미지로 사진첩에</small></span><em>저장</em></button>' +
        '<button type="button" data-act="share"><span>오늘의 카드 공유하기<small>카드 이름과 한 줄만 보내요</small></span><em>공유</em></button></div>' +
      '<p class="tiny" style="text-align:center;margin-top:12px">' + (stat ? '오늘은 이미 뽑았어요. ' : '') + '내일 자정에 새 카드를 섞어 둘게요.</p>';
  }
  function tarotThree(t){
    var T = WJT.TOPIC[t], d = tToday(t), s = tGet(), q = s.last && s.last.t === t ? s.last.q : '';
    var hd = q ? '<b>“' + esc(q) + '”</b>' : '<b>' + T.n + '</b>';
    if (d) return '<div class="scr tarot2 tplay">' + back(T.s + ' 타로', '#/tarot') + '<section class="sec" style="padding-top:4px"><div class="tres" id="tres">' + tThreeRes(t, d.c, q, true) + '</div></section>' + foot() + '</div>';
    return '<div class="scr tarot2 tplay">' + back(T.s + ' 타로', '#/tarot') + tPlayHead('천계신녀', hd) +
      '<section class="sec" style="padding-top:0"><div id="ttbox"></div><div class="tres" id="tres" hidden></div></section>' + foot() + '</div>';
  }
  function tThreeRes(t, cards, q, stat){
    var T = WJT.TOPIC[t], F = WJT.flow(cards, t), p = PROD[T.rep], me = getMe(), names = cards.map(function(x){ return tName(x.i); });
    SHARE_LAST = { h:'tarot', t:'천계신녀의 세 장 타로에서 ' + names.join(' · ') + '이 나왔어요. 당신도 직접 뽑아 봐요.' };
    return (stat ? '<p class="tiny" style="margin:0 0 12px">오늘 뽑은 카드예요. 같은 고민은 내일 다시 뽑을 수 있어요.</p>' : '') +
      '<div class="tcards3">' + cards.map(function(x, k){ var D = WJT.DECK[x.i];
        return '<div class="tcard">' + (stat ? tMini(x) : '') + '<small>' + (k + 1) + ' · ' + T.pos[k] + '</small><b>' + D.n + '</b><span class="kw' + (x.rv ? ' trv' : '') + '">' + (x.rv ? '거꾸로 · ' + D.rk : D.k) + '</span><p>' + esc(WJT.line(x, t)) + '</p></div>'; }).join('') + '</div>' +
      '<div class="tthread"><svg class="knot" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path d="M50 10 Q100 -6 150 10 T250 10"/><circle cx="50" cy="10" r="3"/><circle cx="150" cy="10" r="3"/><circle cx="250" cy="10" r="3"/></svg>' +
        '<h3>세 장을 이어 읽으면</h3>' + F.map(function(x){ return '<p>' + esc(x) + '</p>'; }).join('') + '</div>' +
      '<div class="tlong t3"><h3 class="tlh">카드 한 장씩 자세히</h3>' + cards.map(function(x, k){ var D = WJT.DECK[x.i], L = D.L; if (!L) return '';
        return '<section><h3><small>' + (k + 1) + ' · ' + T.pos[k] + '</small>' + D.n + (x.rv ? ' · 거꾸로' : '') + '</h3><p>' + esc(L.s) + '</p><p>' + esc(x.rv ? L.mr : L.m) + '</p><p class="tc2"><b>조심할 점</b> ' + esc(L.c) + '</p></section>'; }).join('') + '</div>' +
      '<div class="tsay">' + av(CAST[0]) + '<p class="shsay">여기까지가 카드가 먼저 건넨 말이에요. 세 장이 서로 무엇을 주고받는지, 카드 더미 맨 아래 숨어 있던 그림자 카드까지 펼쳐 드릴까요?</p></div>' +
      '<section class="qlock tlock" style="--acc:var(--c-reader)" aria-label="세 장 깊은 풀이 열기"><div class="dlock"><p class="qk"><small>세 장 깊은 풀이 · 5장</small>“' + esc(q || T.n) + '”</p><ol>' + TT_TOC.map(function(x, k){ return '<li><span class="n">' + (k + 1) + '</span><b>' + x + '</b><span class="blurl" aria-hidden="true"><i></i><i></i></span></li>'; }).join('') + '</ol>' +
        '<button type="button" class="btn dpay" data-act="tpay" data-t="' + t + '">깊은 풀이 열기 · ' + wonS(V2P.tarot) + '</button><p class="tiny">한 번 결제하면 보관 코드로 언제든 다시 보기</p></div></section>' +
      '<div class="tnext">' +
        '<button type="button" data-act="tchat" data-t="' + t + '"><span>이 카드로 천계신녀에게 더 묻기<small>하루 1번 무료 · 세 장을 함께 들고 가요</small></span><em>물어보기' + ARR + '</em></button>' +
        '<a href="' + p.href + '"><span>카드는 지금의 마음을, 사주는 ‘언제’를 말해요<small>' + p.title + ' · ' + (me ? '내 사주로 무료 풀이부터' : '생년월일 넣고 무료 풀이부터') + '</small></span><em>사주로 보기' + ARR + '</em></a>' +
        '<button type="button" data-act="tsave" data-tc="' + tcStr(cards) + '" data-tn="' + esc(T.s) + ' 타로" data-tp="' + esc(T.pos.join('|')) + '"><span>카드 그림 저장하기<small>뽑은 세 장을 이미지 한 장으로</small></span><em>저장</em></button>' +
        '<button type="button" data-act="share"><span>뽑은 카드 공유하기<small>고민 글은 빼고 카드 이름만 보내요</small></span><em>공유</em></button></div>' +
      '<div class="tqchips" aria-label="천계신녀에게 이어서 물어보기">' + TT_QCHIP[t].map(function(c){ return '<button type="button" data-tq="' + esc(c) + '" data-t="' + t + '">' + esc(c) + '</button>'; }).join('') + '</div>';
  }
  function tChatGo(t, extra){
    var d = tToday(t); if (!d) return;
    var T = WJT.TOPIC[t], s = tGet(), q = s.last && s.last.t === t ? s.last.q : '';
    CHAT.pre = '타로(' + T.s + ')에서 ' + d.c.map(function(x, k){ return T.pos[k] + ' ' + tName(x.i) + (x.rv ? '(거꾸로)' : ''); }).join(', ') + ' 카드가 나왔어요. ' + (extra || q || '이 흐름이 저한테 어떤 뜻일까요?');
    track('select_report', { item:'tarot_chat' }); go('#/chat/0');
  }
  /* 2026-12-20 소율: 타로 결과 카드 그림 저장 — 뽑은 카드(거꾸로면 뒤집어서)를 이미지 한 장으로 그려 내려받기. 고민 글은 넣지 않는다 */
  function tcStr(cards){ return cards.map(function(x){ return x.i + (x.rv ? 'r' : ''); }).join(','); }
  function tSaveImg(tc, title, pos){
    var cs = tc.split(',').map(function(v){ return { i:parseInt(v, 10), rv:/r$/.test(v) }; }).filter(function(x){ return WJT.DECK[x.i]; }); if (!cs.length) return;
    var n = cs.length, cw = n > 1 ? 300 : 520, ch = Math.round(cw * 1.5), gap = 36, W = 1080, H = 240 + ch + (n > 1 ? 230 : 200) + 110, x = document.createElement('canvas').getContext('2d');
    x.canvas.width = W; x.canvas.height = H;
    Promise.all(cs.map(function(c){ return new Promise(function(ok){ var im = new Image(); im.onload = function(){ ok(im); }; im.onerror = function(){ ok(null); }; im.src = '/img/tarot-' + (c.i < 10 ? '0' : '') + c.i + '.webp' + IMGV; }); })).then(function(ims){
      var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1E1530'); g.addColorStop(1, '#0C0914'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      for (var k = 0; k < 90; k++){ x.fillStyle = 'rgba(255,230,168,' + (0.15 + (k * 37 % 50) / 100).toFixed(2) + ')'; x.beginPath(); x.arc((k * 233) % W, (k * 151) % H, (k % 3) * .8 + .6, 0, 7); x.fill(); }
      x.textAlign = 'center'; x.fillStyle = '#F3CB72'; x.font = '700 46px Pretendard, sans-serif'; x.fillText(title, W / 2, 130);
      x.fillStyle = 'rgba(255,255,255,.6)'; x.font = '400 28px Pretendard, sans-serif'; var d = new Date(); x.fillText(d.getFullYear() + '. ' + (d.getMonth() + 1) + '. ' + d.getDate() + ' 뽑은 카드', W / 2, 180);
      var x0 = (W - (n * cw + (n - 1) * gap)) / 2, y0 = 240;
      cs.forEach(function(c, k){ var cx = x0 + k * (cw + gap), D = WJT.DECK[c.i], im = ims[k];
        x.save(); x.shadowColor = 'rgba(243,203,114,.35)'; x.shadowBlur = 40; x.fillStyle = '#2B2140'; x.fillRect(cx, y0, cw, ch); x.restore();
        if (im){ x.save(); x.beginPath(); x.rect(cx, y0, cw, ch); x.clip(); var s0 = Math.max(cw / im.width, ch / im.height), iw = im.width * s0, ih = im.height * s0;
          if (c.rv){ x.translate(cx + cw / 2, y0 + ch / 2); x.rotate(Math.PI); x.drawImage(im, -iw / 2, -ih / 2, iw, ih); } else x.drawImage(im, cx + (cw - iw) / 2, y0 + (ch - ih) / 2, iw, ih); x.restore(); }
        x.strokeStyle = '#D4AF6A'; x.lineWidth = 4; x.strokeRect(cx + 2, y0 + 2, cw - 4, ch - 4);
        var ty = y0 + ch + 56; if (pos && pos[k]){ x.fillStyle = 'rgba(255,255,255,.55)'; x.font = '400 26px Pretendard, sans-serif'; x.fillText(pos[k], cx + cw / 2, ty); ty += 44; }
        x.fillStyle = '#FFF3D6'; x.font = '700 ' + (n > 1 ? 34 : 44) + 'px Pretendard, sans-serif'; x.fillText(D.n, cx + cw / 2, ty);
        if (c.rv){ x.fillStyle = '#C3B5E0'; x.font = '400 26px Pretendard, sans-serif'; x.fillText('거꾸로', cx + cw / 2, ty + 40); } });
      x.fillStyle = 'rgba(243,203,114,.85)'; x.font = '600 30px Pretendard, sans-serif'; x.fillText('우니조아 · woonijoa.com', W / 2, H - 70);
      var a = document.createElement('a'); a.download = 'woonijoa-tarot-' + tc.replace(/,/g, '-') + '.png'; a.href = x.canvas.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove();
      track('tarot_save', { n:n }); toast('카드 그림을 저장했어요');
    });
  }
  function tBindResult(){
    $app.querySelectorAll('[data-act=tsave]').forEach(function(b){ b.onclick = function(){ tSaveImg(b.dataset.tc, b.dataset.tn, b.dataset.tp ? b.dataset.tp.split('|') : null); }; });
    $app.querySelectorAll('[data-act=tpay]').forEach(function(b){ b.onclick = function(){
      var t = b.dataset.t, d = tToday(t), s = tGet(), q = (s.last && s.last.t === t ? s.last.q : '') || WJT.TOPIC[t].n; if (!d) return;
      track('view_paywall', { item:'tarot' });
      sheetOpen('tarot', { title:'세 장 타로 깊은 풀이', lead:esc(d.c.map(function(x){ return tName(x.i); }).join(' · ')) + '<br>', cast:0, q:q, tocN:TT_TOC.length, pname:'세 장 깊은 풀이', psub:'5장 · 그림자·조언 카드 · 흐름이 바뀌는 때',
        tc:{ t:t, c:d.c.map(function(x){ return [x.i, x.rv ? 1 : 0]; }), b:d.b } }); }; });
    $app.querySelectorAll('[data-act=tchat]').forEach(function(b){ b.onclick = function(){ tChatGo(b.dataset.t); }; });
    $app.querySelectorAll('[data-tq]').forEach(function(b){ b.onclick = function(){ tChatGo(b.dataset.t, b.dataset.tq); }; });
  }
  /* 깊은 풀이(결제 후) */
  var TREPC = {};
  function tarotRep(params){
    var os = tOrders(), o = params && params.o ? os.filter(function(x){ return x.o === params.o; })[0] : os[0], top = back('세 장 타로 깊은 풀이', '#/my');
    if (!o || !o.tc) return '<div class="scr tarot2">' + top + '<div class="soonbox">이 타로 풀이를 찾지 못했어요.<br>보관 코드로 다시 불러오거나, 새로 뽑아 보세요.<br><a class="btn" style="margin-top:16px" href="#/tarot">타로로</a></div></div>';
    var tc = o.tc, T = WJT.TOPIC[tc.t] || WJT.TOPIC.now, cards = tc.c.map(function(x){ return { i:x[0], rv:!!x[1] }; }), D = TREPC[o.o], code = ls('v2_vault');
    var head = '<section class="rephead' + (params.new ? ' opened' : '') + '"><small>천계신녀의 타로 · 5장</small><h1>세 장 타로 깊은 풀이</h1>' + (o.q ? '<p class="oneq">“' + esc(o.q) + '”</p>' : '') +
      (params.new ? '<p class="paidok"><span aria-hidden="true">✓</span>결제가 끝났어요. 풀이가 열렸어요.</p>' : '') +
      (code ? '<p class="vault">보관 코드 <b>' + code + '</b> <button type="button" class="cpy" data-act="tcopy">복사</button><br><span>다른 기기에서도 이 코드로 다시 열 수 있어요. 꼭 적어 두세요.</span></p>' : '') + '</section>' +
      '<section class="sec"><div class="tcards3">' + cards.map(function(x, k){ var C = WJT.DECK[x.i]; return '<div class="tcard">' + tMini(x) + '<small>' + (k + 1) + ' · ' + T.pos[k] + '</small><b>' + C.n + '</b><span class="kw' + (x.rv ? ' trv' : '') + '">' + (x.rv ? '거꾸로 · ' + C.rk : C.k) + '</span></div>'; }).join('') + '</div>' +
      '<div class="tshadow">' + tMini({ i:tc.b }, 'sm') + '<div><small class="tpos">그림자 카드 · 카드 더미 맨 아래</small><b class="tnm">' + tName(tc.b) + '</b></div></div>' +
      (tc.a != null ? '<div class="tshadow">' + tMini({ i:tc.a }, 'sm') + '<div><small class="tpos">조언 카드 · 지금 꺼내 쓸 힘</small><b class="tnm">' + tName(tc.a) + '</b></div></div>' : '') +
        '<button type="button" class="btn ghost" data-act="tsave" data-tc="' + tcStr(cards) + '" data-tn="' + esc(T.s) + ' 타로 깊은 풀이" data-tp="' + esc(T.pos.join('|')) + '" style="margin-top:12px">카드 그림 저장하기</button></section>';
    var body;
    if (!D || D.wait) body = '<section class="sec"><div class="mread repwait"><h1>천계신녀가 풀이를 쓰는 중이에요…</h1><div class="bar"><i></i></div><ul>' + TT_TOC.slice(0, 4).map(function(t, i){ return '<li style="animation-delay:' + (.6 + i * 4) + 's">' + (i + 1) + '장 · ' + esc(t) + '</li>'; }).join('') + '</ul><p class="tiny" style="margin-top:12px">처음 열 때 한 번만 20~40초쯤 걸려요. 다 쓰면 저장해 두니 다음부터는 바로 열려요.</p></div></section>';
    else if (D.err) body = '<section class="sec"><div class="soonbox">' + D.err + '<br><button type="button" class="btn" style="margin-top:16px" data-act="trepretry">다시 불러오기</button></div></section>';
    else body = TT_TOC.map(function(t, i){ return '<section class="chap"><span class="no">' + (i + 1) + '장</span><h2>' + t + '</h2>' + (D.ch[i] || []).map(function(p){ return '<p>' + esc(p) + '</p>'; }).join('') + '</section>'; }).join('') +
      '<section class="sec"><button type="button" class="btn" data-act="tchat" data-t="' + (tc.t || 'now') + '">천계신녀에게 더 물어보기</button><p class="tiny" style="margin-top:10px">타로는 지금의 마음을 비추는 참고 자료예요. 중요한 결정은 여러 사정을 함께 살펴 주세요.</p></section>';
    return '<div class="scr tarot2 repv">' + top + head + body + foot() + '</div>';
  }
  function tarotRepBind(params){
    $app.querySelectorAll("[data-act=tsave]").forEach(function(b){ b.onclick = function(){ tSaveImg(b.dataset.tc, b.dataset.tn, b.dataset.tp ? b.dataset.tp.split("|") : null); }; });
    var os = tOrders(), o = params && params.o ? os.filter(function(x){ return x.o === params.o; })[0] : os[0];
    var cc = $app.querySelector('[data-act=tcopy]'); if (cc) cc.onclick = function(){ var t = ls('v2_vault'); if (navigator.clipboard) navigator.clipboard.writeText(t).then(function(){ toast('보관 코드를 복사했어요'); }); };
    var rt = $app.querySelector('[data-act=trepretry]'); if (rt && o) rt.onclick = function(){ delete TREPC[o.o]; route(); };
    $app.querySelectorAll('[data-act=tchat]').forEach(function(b){ b.onclick = function(){ if (!o) return; var T = WJT.TOPIC[o.tc.t] || WJT.TOPIC.now;
      CHAT.pre = '타로에서 ' + o.tc.c.map(function(x, k){ return T.pos[k] + ' ' + tName(x[0]) + (x[1] ? '(거꾸로)' : ''); }).join(', ') + ' 카드가 나왔어요. ' + (o.q || '이 흐름이 저한테 어떤 뜻일까요?'); go('#/chat/0'); }; });
    if (!o || !o.tc || TREPC[o.o]) return;
    TREPC[o.o] = { wait:1 }; track('report_open', { item:'tarot' });
    function call(n){
      return fetch('/api/report', { method:'POST', credentials:'same-origin', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ code:ls('v2_vault'), key:'tarot', oid:o.o }) })
        .then(function(r){ return r.json().catch(function(){ return { ok:false, err:'server' }; }); }, function(){ return { ok:false, err:'net' }; })
        .then(function(j){ if (!(j && j.ok) && n < 1 && /^(ai|ai_format|server|net)$/.test(j && j.err)){ track('report_retry', { item:'tarot', err:j.err }); return call(n + 1); } return j; });
    }
    call(0).then(function(j){
      TREPC[o.o] = j && j.ok ? { ch:j.ch } : { err:{ ai_off:'풀이를 쓰는 기능을 점검하고 있어요. 잠시 뒤 다시 열어 주세요.', not_paid:'이 보관 코드로 결제한 기록을 찾지 못했어요.', net:'연결이 잠깐 끊겼어요. 다시 불러와 주세요.' }[j && j.err] || '풀이를 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.' };
      if (!(j && j.ok)) track('report_fail', { item:'tarot', err:j && j.err });
    }).then(function(){ if (location.hash.indexOf('#/tarot/rep') === 0) route(); });
  }

  V.soon = function(id){
    var p = PROD[id] || PROD.one;
    return '<div class="scr">' + back(p.title) + (p.img ? '<section class="arch bigarch">' + img(p.img, '') + '</section>' : '') +
      '<div class="soonbox">“' + p.title + '” 풀이를 만드는 중이에요.<br>질문 고르기 → 무료 풀이 → 가린 값 열기 순서로 곧 열려요.</div></div>';
  };

  /* ---------------- 끊기 · 질문형 목차 · 3단 결제 시트 (섹션 4) ----------------
     가격 = 기획안(소율 12-07 확정). 출시가는 1/31까지, 2/1부터 단품 24,900 · 평생 39,000.
     '따로 사면' 금액은 실제 단품가 합계만 쓴다. 가짜 정가 취소선 금지 */
  var PAY_ALL = ['y2027', 'money', 'love', 'duo'];
  /* 무료 결과 아래 결제 안내(PM 리뷰 8장) */
  var PITCH = {
    money:'돈을 버는 방식보다 중요한 것은 나에게 맞는 흐름이에요. 무료 풀이에서는 타고난 재물 성향을 확인했어요. 리포트에서는 2027년 달별 재물 흐름과 준비할 시기, 내 사주에 맞는 경제활동 방향을 살펴봐요.',
    love:'어떤 사람을 만나느냐만큼, 어떤 관계를 만들어 가느냐도 중요해요. 나의 연애 성향부터 잘 맞는 상대의 특징, 시기별 인연의 흐름까지 한 번에 확인해 보세요.',
    y2027:'무료 풀이에서는 2027년의 큰 흐름 하나를 봤어요. 리포트에서는 열두 달 흐름을 그래프로 보고, 움직일 달과 쉬어 갈 달을 근거와 함께 짚어 드려요.',
    life:'무료 풀이에서는 나를 뜻하는 글자 하나를 봤어요. 평생 사주에서는 여덟 글자를 하나씩 읽고, 10년 단위 큰 흐름 열 개로 인생이 크게 열리는 때와 조심할 때, 나한테 맞는 일과 사람까지 한 번에 짚어 드려요.',
    one:'무료 풀이에서는 이 고민이 어느 쪽으로 기우는지 봤어요. 상세 풀이에서는 움직이기 좋은 때와 피할 때를 해·달로 짚고, 지금 바로 해 볼 일 하나까지 알려 드려요.',
    duo:'좋아하는 마음만으로 충분할까요? 리포트에서는 두 사람이 자주 부딪히는 지점과 그 달, 가까워지는 해, 오래 가는 약속 하나까지 짚어 드려요.'
  };
  function won(n){ return wonS(n); }
  function plans(k){
    if (k === 'life' || k === 'one') return k === 'life' && owned(k) ? [] : [{ id:'one', name:k === 'one' ? '이 고민 풀이' : '평생 사주', items:[k], price:priceOf(k), sub:k === 'one' ? '4장 · 되는지 · 언제 · 할 일' : FL.life.toc.length + '장 · 대운 10개 · 평생 보관' }];
    var pair = k === 'y2027' ? 'money' : 'y2027', P = [
      { id:'one', name:'이 리포트만', items:[k], price:V2P.rep, sub:PROD[k].title },
      { id:'two', name:'두 개 같이', items:[k, pair], price:V2P.two, sub:PROD[k].title + ' + ' + PROD[pair].title, sep:V2P.rep * 2 }
    ];
    if (V2P.all) P.push({ id:'all', name:'전부 열기', items:PAY_ALL, price:V2P.all, sub:'리포트 전부', sep:V2P.rep * PAY_ALL.length });
    /* 묶음은 따로 사는 것보다 실제로 쌀 때만 보인다(출시가 9,900원 기간엔 19,900원 묶음이 이득이 아니라 숨김) */
    return P.filter(function(p){ return !p.items.every(owned) && (!p.sep || p.sep > p.price); });
  }
  /* 2026-12-10 PM 리뷰 STEP4 '유료 본문 맛보기': 1장 첫 두 문장을 내 사주 엔진 값으로 실제로 보여 주고, 셋째 문장부터 흐리게.
     AI 비용 없음. 흐린 문장도 지어낸 말이 아니라 같은 엔진 값으로 만든 진짜 문장이에요 */
  function ida(w){ return w + (bat(w) ? '이에요' : '예요'); }
  function peekHTML(k, r, n, x){
    if (!r) return '';
    var F = FL[k] || FL_DUO, I = ILGAN[r.pillars.day.stem], E = EL_TEXT[r.yong], Y = EL_K[r.yong], H2 = EL_K[r.hee], s1, s2, s3;
    var who = josa(n, '은', '는'), cd = r.curDaeun;
    s1 = who + ' ' + I.t + ', ‘' + I.img + '’로 태어났어요.';
    if (k === 'money'){ var j = (r.dEl + 2) % 5, jc = r.cnt[j];
      s2 = jc ? '돈을 뜻하는 ' + EL_K[j] + ' 기운이 여덟 글자에 ' + jc + '글자 있어서, 돈 그릇은 ' + (jc >= 2 ? '이미 모양을 갖추고 있어요.' : '작지만 분명히 놓여 있어요.') : '돈을 뜻하는 ' + EL_K[j] + ' 기운은 여덟 글자 겉에 드러나 있지 않아요. 그래서 돈은 사람과 때를 타고 들어오는 쪽이에요.';
      s3 = '그릇을 키우는 기운은 ' + ida(Y) + '. ' + E.color.split(',')[0] + ' 계열을 가까이 두고 ' + E.dir + '으로 움직일 때 흐름이 순해져요.'; }
    else if (k === 'y2027'){
      s2 = '2027년 정미년은 불과 흙이 강한 해인데, 지금 가장 필요한 기운은 ' + ida(Y) + '.';
      s3 = (r.yong === 1 || r.yong === 2 ? '해의 기운이 내게 필요한 쪽과 겹쳐서 움직일수록 길이 열리는 해예요.' : '해의 기운과 필요한 기운이 달라서, 달마다 힘을 줄 때와 쉴 때를 나눠 쓰는 게 중요해요.') + ' 그다음으로 힘이 되는 기운은 ' + ida(H2) + '.'; }
    else if (k === 'love'){ var db = r.pillars.day;
      s2 = '인연은 태어난 날의 아래 글자, 배우자 자리 ' + db.bh + '(' + EL_K[db.bEl] + ')부터 읽어요.';
      s3 = EL_K[db.bEl] + ' 기운이 자리한 사람은 ' + (db.bEl === r.yong ? '나를 살리는 기운과 같은 결이라, 편안한 사람에게 오래 마음이 가요.' : '나와 다른 결을 지녀서, 끌림과 부딪힘이 함께 오기 쉬워요.') + ' 인연을 당기는 기운은 ' + ida(Y) + '.'; }
    else if (k === 'life'){
      s2 = '타고난 힘은 ' + r.strength + (cd ? ', 지금은 ' + cd.name + ' 10년 운(' + cd.age + '세부터)을 지나고 있어요.' : '이고, 아직 첫 10년 운이 오기 전이에요.');
      s3 = '평생 나를 살리는 기운은 ' + Y + ', 그다음은 ' + ida(H2) + '. ' + E.act.split(', ').slice(0, 2).join(', ') + ' 같은 일이 그 기운을 채워 줘요.'; }
    else if (k === 'one'){
      s2 = '이 고민의 답은 ‘' + x + '’ 쪽이에요. 그렇게 본 까닭은 내게 가장 필요한 기운 ' + Y + '에 있어요.';
      s3 = '타고난 힘이 ' + r.strength + (bat(r.strength) ? '이라' : '라') + ', 혼자 밀어붙이기보다 ' + (/약/.test(r.strength) ? '도와줄 사람과 때를 먼저 고르는 편이 좋아요.' : '힘을 쓸 곳 하나를 정해 집중하는 편이 좋아요.'); }
    else if (k === 'duo' && x){ var I2 = ILGAN[x.pr.pillars.day.stem];
      s1 = who + ' ' + I.t + ', ' + josa(x.nb, '은', '는') + ' ' + I2.t + ' 기운을 타고났어요.';
      s2 = '두 사람의 ' + x.s + '점은 두 사람이 태어난 날 글자와 다섯 기운이 서로 맞물리는 정도로 매긴 점수예요.';
      s3 = '서로에게 모자란 기운을 채워 주는 쪽은 ' + josa(EL_K[weakEl(r)], '과', '와') + ' ' + EL_K[weakEl(x.pr)] + ' 기운이에요. 여기서부터 두 사람이 가까워지는 해를 읽어요.'; }
    else return '';
    return '<section class="peek"><small>1장 미리 읽기 · ' + esc(F.toc[0]) + '</small><p>' + s1 + ' ' + s2 + '</p><p class="blur" aria-hidden="true">' + s3 + '</p><span class="pk">이어지는 내용은 리포트에서 열려요</span></section>';
  }
  /* 2026-12-11 소율: 결과를 구체적으로 — 무엇인지(제목)는 보여 주고 내용은 흐리게, '자세히'는 결제 시트로. 값은 모두 엔진 계산 */
  /* 2026-12-13 소율: 직업 선택지 더 많이(마케팅 · IT · 서비스업 · 패션 · 배우 등). [보이는 이름, JOBS 결(0~4)] — 판정은 결 순위로 */
  var FIELD_O = [
    ['영업 · 1인 사업 · 코치 · 프리랜서', 0], ['서비스업 · 매장 · 호텔 · 항공 승무', 0], ['마케팅 · 광고 · 홍보 · SNS 운영', 1], ['콘텐츠 · 영상 · 디자인 · 강의', 1],
    ['패션 · 뷰티 · 요리 · 공예', 1], ['배우 · 가수 · 방송 · 모델', 1], ['IT · 개발 · 데이터 · 서비스 기획', 4], ['사업 · 유통 · 무역 · 부동산', 2],
    ['금융 · 회계 · 투자 · 세무', 2], ['공무원 · 군인 · 경찰 · 법 · 행정', 3], ['대기업 · 사무 · 인사 · 경영 기획', 3], ['교육 · 연구 · 상담', 4],
    ['의료 · 간호 · 약학 · 복지', 4], ['아직 정하지 못했어', -1]];
  var JOBS = [
    { t:'내 이름으로 서는 독립 · 영업 계열', d:'1인 사업 · 영업 · 코치·트레이너 · 프리랜서', w:'사업형' },
    { t:'말과 손재주로 표현하는 창작 계열', d:'콘텐츠 크리에이터 · 디자이너 · 강사 · 요리·뷰티', w:'프리랜서형' },
    { t:'돈과 숫자를 굴리는 사업 · 재무 계열', d:'사업 · 유통·무역 · 재무·회계 · 부동산', w:'사업형' },
    { t:'조직을 이끄는 관리 · 공직 계열', d:'공무원 · 관리자 · 법·행정 · 대기업 기획', w:'직장형' },
    { t:'배우고 가르치는 전문 · 연구 계열', d:'교육 · 연구 · 상담·의료 · 출판·번역', w:'직장형' }];
  function jobOrder(r){
    return [0, 1, 2, 3, 4].map(function(g){ var el = (r.dEl + g) % 5; return { g:g, s:r.cnt[el] + (el === r.yong ? 3 : 0) + (el === r.hee ? 1.5 : 0) - g * .01 }; })
      .sort(function(a, b){ return b.s - a.s; }).map(function(x){ return x.g; });
  }
  function jobRank(r){ return jobOrder(r).slice(0, 3).map(function(g){ var J = JOBS[g]; return [J.t, J.d + ' · ' + J.w]; }); }
  /* 2026-12-12 소율: "같은 내용이 어디선 무료, 어디선 유료면 신뢰가 안 간다" → 순위는 어느 화면에서나 같은 규칙:
     1순위는 통째로 무료, 2·3순위는 항목 이름만 보이고 내용은 결제 뒤. '자세히'는 늘 이 화면의 결제 시트를 연다(2026-12-22 소율: 다른 풀이로 보내지 않기) */
  function rkRow(i, t, v, open){
    return '<div class="rk r' + (i + 1) + (open ? ' open' : '') + '"><div class="rt"><span class="no">' + (i + 1) + '순위</span><b>' + t + '</b></div>' +
      '<div class="rd"><span class="v"' + (open ? '' : ' aria-hidden="true"') + '>' + esc(v) + '</span>' + (open ? '' : '<span class="sr">풀이에서 공개</span>' + '<button type="button" class="more" data-act="buy">자세히</button>') + '</div></div>';
  }
  var RK_NOTE = '<p class="rknote">1순위는 무료로 열어 둘게요. 2·3순위는 풀이에서 이유까지 같이 보여 드려요.</p>';
  var TTI = ['쥐띠','소띠','호랑이띠','토끼띠','용띠','뱀띠','말띠','양띠','원숭이띠','닭띠','개띠','돼지띠'];
  var BR_KO = ['자','축','인','묘','진','사','오','미','신','유','술','해'];
  function brIdx(ch){ var i = BR_HAN.indexOf(ch); return i > -1 ? i : BR_KO.indexOf(ch); }
  function loveRank(r){
    var b = brIdx(r.pillars.day.bh); if (b < 0) return [];
    var hap = [1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2][b], s1 = (b + 4) % 12, s2 = (b + 8) % 12, y0 = r.solar.y;
    function yrs(t){ var o = []; for (var y = y0 - 9; y <= y0 + 9 && o.length < 2; y++) if (((y - 4) % 12 + 12) % 12 === t) o.push(y + '년생'); return o.join('·'); }
    return [['마음이 편해지는 짝 · 서로 끌어안는 자리', TTI[hap] + ' · ' + yrs(hap) + ' · ' + EL_K[BR_EL[hap]] + ' 기운'],
            ['함께 일을 키우는 짝 · 같은 쪽을 보는 자리', TTI[s1] + ' · ' + yrs(s1) + ' · ' + EL_K[BR_EL[s1]] + ' 기운'],
            ['편하게 웃게 하는 짝 · 기운을 채워 주는 자리', TTI[s2] + ' · ' + yrs(s2) + ' · ' + EL_K[BR_EL[s2]] + ' 기운']];
  }
  function monthRank(r, lbl){
    var sc = months27(r);
    return sc.map(function(v, i){ return { m:i + 1, v:v }; }).sort(function(a, b){ return b.v - a.v; }).slice(0, 3)
      .map(function(x, i){ return [lbl[i], '2027년 ' + x.m + '월 · 흐름 ' + x.v + '점']; });
  }
  function rankHTML(k, r){
    if (!r || !(k in { money:1, life:1, love:1, y2027:1 })) return '';
    var op = owned(k), N = esc(callName(getMe())), sets = [];
    if (k === 'money' || k === 'life') sets.push([N + '에게 잘 맞는 일 · 순위', '사업이 맞을까, 직장이 맞을까', jobRank(r)]);
    if (k === 'money') sets.push(['2027년 돈이 들어오는 달 · 순위', '열두 달 흐름 점수로 골랐어요', monthRank(r, ['돈이 가장 크게 도는 달', '새 일을 벌이기 좋은 달', '모아 둔 걸 지키기 좋은 달'])]);
    if (k === 'y2027') sets.push(['2027년 움직이기 좋은 달 · 순위', '열두 달 흐름 점수로 골랐어요', monthRank(r, ['가장 크게 열리는 달', '시작하기 좋은 달', '사람 운이 붙는 달'])]);
    if (k === 'love') sets.push([josa(N, '과', '와') + ' 잘 맞는 사람 · 순위', '띠와 나이까지 짚어 드려요', loveRank(r)]);
    return sets.map(function(S){ if (!S[2].length) return '';
      return '<section class="rkset"><h3>' + S[0] + '</h3><p class="rsub">' + S[1] + '</p>' + S[2].map(function(x, i){ return rkRow(i, x[0], x[1], op || i === 0); }).join('') + (op ? '' : RK_NOTE) + '</section>'; }).join('');
  }
  /* 12-13 소율: 이름 '프리미엄 2027 신년운세' + 흔한 신년운세와 비교 · 어떤 운세인지 한눈에(우리가 실제로 주는 것만) */
  function y27Why(){
    var rows = [['올해 운세 한 줄', '내 여덟 글자와 2027년이 만나는 근거까지'], ['좋은 달, 나쁜 달', '열두 달 흐름 그래프 · 움직일 달과 쉬어 갈 달'], ['막연한 조언', '돈 · 일 · 사람마다 해 볼 일 하나씩'], ['누구에게나 같은 말', '내 생년월일로 새로 쓰는 7장'], ['보고 나면 끝', '보관 코드로 언제든 다시 보기']];
    var spec = [['맞춤 기준', '생년월일 · 태어난 시간 · 성별'], ['담긴 것', FL.y2027.toc.length + '장 · 열두 달 흐름 · 움직이기 좋은 달 순위'], ['열두 달', '2027년 2월(입춘)부터 2028년 1월까지 달마다'], ['받는 법', '로그인 없이, 결제하면 바로 열려요'], ['다시 보기', '보관 코드로 다른 기기에서도']];
    return '<section class="y27w"><h3>흔한 신년운세와<br><em>이렇게 달라요</em></h3><div class="y27t" role="table" aria-label="흔한 신년운세와 프리미엄 2027 신년운세 비교"><div class="y27r hd" role="row"><span role="columnheader">흔한 신년운세</span><b role="columnheader">프리미엄 2027 신년운세</b></div>' +
      rows.map(function(x){ return '<div class="y27r" role="row"><span role="cell">' + x[0] + '</span><b role="cell">' + x[1] + '</b></div>'; }).join('') + '</div>' +
      '<h3 class="y27h">어떤 운세인가요</h3><dl class="y27s">' + spec.map(function(x){ return '<dt>' + x[0] + '</dt><dd>' + x[1] + '</dd>'; }).join('') + '</dl>' +
      '<h3 class="y27h">2027년 정미년은 어떤 해예요?</h3><p class="note" style="margin:0">정(丁)은 촛불 같은 작은 불, 미(未)는 따뜻한 흙이고 띠로는 양이에요. 그래서 ‘붉은 양의 해’라고 불러요. 같은 해라도 내 여덟 글자와 정 · 미가 만나는 방식이 달라서, 사람마다 열리는 달이 달라요.</p></section>';
  }
  function cutHTML(k){
    var F = FL[k] || (k === 'duo' ? FL_DUO : null), t = (F && F.toc) || [];
    return (k === 'y2027' ? y27Why() : '') + '<section class="toc"><h2>풀이에 들어 있는 것 · ' + t.length + '장</h2><ol>' + t.map(function(q, i){ return '<li><span class="no">' + (i + 1) + '</span><b>' + q + '</b><i aria-hidden="true">🔒</i></li>'; }).join('') + '</ol>' +
      (k === 'y2027' || k === 'money' ? '<div class="sample"><small>풀이 안에서 이렇게 보여 드려요 · 예시 화면</small>' + monthChart(null) + '</div>' : '') +
      '<ul class="plus"><li class="glow">장마다 결론 · 내 사주 근거 · 해 볼 행동 하나</li>' + (k === 'y2027' || k === 'money' ? '<li class="glow" style="--gd:-.9s">2027년 열두 달 흐름 그래프</li>' : '') + '<li class="glow" style="--gd:-1.8s">' + CAST[F ? F.cast : 0].short + '에게 직접 묻기 3번</li><li class="glow" style="--gd:-2.7s">보관 코드로 언제든 다시 보기</li></ul></section>';   /* 2026-12-20 소율: 첫 칩만 돌던 테두리 빛을 네 칩 모두에(조금씩 어긋나게) */
  }
  /* 2027년 달별 흐름: 그 달의 천간·지지가 내게 필요한 기운(용신·희신)을 채우는지, 누르는지로 매긴 우니조아 자체 점수.
     r 이 없으면(결제 전 예시) 고정된 예시 값을 그린다 */
  var M27 = [[7,1],[8,2],[9,3],[0,4],[1,5],[2,6],[3,7],[4,8],[5,9],[6,10],[7,11],[8,0]];   /* 1월 辛丑 … 12월 壬子 */
  function months27(r){
    return M27.map(function(g){
      var se = STEM_EL[g[0]], be = BR_EL[g[1]], gi = (r.yong + 3) % 5, s = 55;
      s += se === r.yong ? 18 : se === r.hee ? 8 : se === gi ? -14 : 0;
      s += be === r.yong ? 14 : be === r.hee ? 6 : be === gi ? -10 : 0;
      return Math.max(28, Math.min(94, s));
    });
  }
  function monthChart(r){
    var v = r ? months27(r) : [48, 55, 62, 58, 72, 86, 79, 56, 68, 85, 72, 64];
    var mx = Math.max.apply(null, v), mn = Math.min.apply(null, v);
    return '<div class="m12' + (r ? '' : ' ex') + '" role="img" aria-label="2027년 달별 흐름 그래프">' + v.map(function(x, i){
      return '<span class="' + (x === mx ? 'hi' : x === mn ? 'lo' : '') + '"><i style="height:' + x + '%"></i><small>' + (i + 1) + '</small></span>'; }).join('') + '</div>' +
      (r ? '<p class="tiny">높을수록 내게 필요한 기운이 들어오는 달이에요. 우니조아 자체 명리 점수예요.</p>' : '');
  }
  /* 2026-12-13 소율(참고: 크레딧 결제창): 결제 요약 상자 — 상품 금액 · 할인(절약액) · 총 결제 금액. 모든 결제 시트 공통.
     할인은 실제로 파는 가격끼리만 비교한다(하루 이용권 × 7일, 따로 사면 합계). 가짜 정가 금지 */
  function payBreak(name, base, price, note){
    var off = base > price ? base - price : 0;
    return '<div class="pbrk" aria-live="polite"><p><span>' + esc(name) + '</span><b>' + won(base) + '</b></p>' +
      (off ? '<p class="off"><span>할인</span><b>' + Math.round(off / base * 100) + '% 절약 (' + won(off) + ')</b></p>' : '') +
      (note ? '<p class="nt"><span>' + note + '</span></p>' : '') +
      '<p class="tot"><span>총 결제 금액</span><b>' + won(price) + '</b></p></div>';
  }
  /* 캐릭터 대화 이용권 결제창(아래에서 위로) */
  function passSheet(i){
    var c = CAST[i], sel = 'd7', el = document.createElement('div');
    var P = [{ id:'d1', price:V2P.pass1, base:V2P.pass1 }, { id:'d7', price:V2P.pass7, base:V2P.pass1 * 7 }];
    function brk(){ var p = P.filter(function(x){ return x.id === sel; })[0]; return payBreak(p.base > p.price ? '하루 이용권 ' + PASS_PLAN[sel].days + '번이면' : josa(c.short, '과', '와') + ' 대화 · ' + PASS_PLAN[sel].name, p.base, p.price, passOn(c.id) ? '지금 이용권이 끝나는 때부터 이어서 늘어나요' : ''); }
    el.className = 'shwrap passwrap'; el.style.setProperty('--acc', 'var(--c-' + c.id + ')');
    el.innerHTML = '<div class="shbg" data-x></div><section class="sheet psheet" role="dialog" aria-modal="true" aria-labelledby="psT">' +
      '<span class="grab" aria-hidden="true"></span>' +
      '<div class="pshd">' + av(c) + '<p class="shsay">“' + esc(passPush(i, 'sheet')) + '”</p></div>' +
      '<h2 id="psT">' + esc(c.short) + '과 계속 대화하려면<br>대화 이용권을 고르세요</h2>'.replace(esc(c.short) + '과', josa(esc(c.short), '과', '와')) +
      '<p class="shlead">이용권은 ' + esc(c.short) + ' 한 명과의 대화에만 쓰여요. 정기결제 없음.</p>' +
      '<div class="pgrid" role="radiogroup" aria-label="이용권 기간">' + P.map(function(p){
        var off = p.base > p.price ? Math.round((1 - p.price / p.base) * 100) : 0;
        return '<button type="button" role="radio" class="pcell" aria-checked="' + (p.id === sel) + '" data-pp="' + p.id + '"><b>' + won(p.price) + '</b><span>' + PASS_PLAN[p.id].name + '</span>' + (off ? '<em>' + off + '% 할인</em>' : '<em class="z">24시간</em>') + (p.id === 'd7' ? '<i class="best">추천</i>' : '') + '</button>'; }).join('') + '</div>' +
      '<p class="pinfo"><span aria-hidden="true">ⓘ</span><span>결제한 때부터 <b class="pd">' + PASS_PLAN[sel].sub + '</b> 동안, 하루 ' + PASS_DAY + '번까지 물어볼 수 있어요.</span></p>' +
      '<div class="pbwrap">' + brk() + '</div>' +
      '<p class="pmeth"><span class="card" aria-hidden="true"></span><span class="mt">카드 · 간편결제</span><small>다음 화면에서 선택</small></p>' +
      '<button type="button" class="btn paygo" data-go>' + won(V2P.pass7) + ' 결제하고 계속 대화하기</button>' +
      '<p class="tiny" style="text-align:center;margin:10px 0 0">‘결제하기’를 누르면 위 금액이 한 번 결제돼요. 자동으로 다시 결제되지 않아요.<br>로그인 없이 보관 코드로 다른 기기에서도 이어 써요<br>하루 이용권은 쓰기 시작한 뒤 환불이 어려워요(7일 이용권은 남은 기간만큼 환불) · <a href="/refund">환불 규정</a></p>' +
      '<button type="button" class="shx" data-x aria-label="닫기">✕</button></section>';
    var close = sheetUX(el), go1 = el.querySelector('[data-go]');
    el.querySelectorAll('[data-pp]').forEach(function(b){ b.onclick = function(){
      sel = b.dataset.pp; el.querySelectorAll('[data-pp]').forEach(function(x){ x.setAttribute('aria-checked', x === b); });
      el.querySelector('.pbwrap').innerHTML = brk(); el.querySelector('.pd').textContent = PASS_PLAN[sel].sub;
      go1.textContent = won(P.filter(function(p){ return p.id === sel; })[0].price) + ' 결제하고 계속 대화하기';
      go1.classList.remove('bump'); void go1.offsetWidth; go1.classList.add('bump'); }; });
    go1.onclick = function(){ v2Pay('chat', sel, go1, close, { who:c.id, back:'#/chat/' + i }); };
    setTimeout(function(){ var b = el.querySelector('[aria-checked=true]'); if (b) b.focus(); }, 30);
  }
  function sheetOpen(k, o){
    var P = k === 'tarot' ? [] : plans(k); o = o || {}; if (!P.length && !o.q){ go('#/rep/' + k); return; }
    if (o.q) P = (P.length ? P : [{ id:'one', price:k === 'tarot' ? V2P.tarot : V2P.one }]).map(function(p){ return { id:p.id, price:p.price, name:o.pname || '이 꿈 풀이 하나', sub:o.psub || '4장 · 맞아떨어지는 때 · 대처법' }; });
    var sel = P[0].id, el = document.createElement('div'), CI = o.cast != null ? o.cast : (FL[k] || FL_DUO).cast;
    function sBrk(p){ return payBreak(p.name, p.sep || p.price, p.price, V2_LAUNCH && priceOf(k) === V2P.rep && p.id === 'one' ? '출시가 · 2월 1일부터 ' + won(V2P.after) : ''); }
    if (!o.q) track('view_paywall', { item:k });
    el.className = 'shwrap'; el.innerHTML = '<div class="shbg" data-x></div><section class="sheet" role="dialog" aria-modal="true" aria-labelledby="shT">' +
      '<span class="grab" aria-hidden="true"></span><p class="shwho">' + (o.mago ? mgAv() : av(CAST[CI])) + '<span>' + (o.mago ? '마고할매' : esc(CAST[CI].name)) + '의 리포트</span></p>' + (o.q ? '' : '<p class="shsay">“' + esc(o.say || pushLine(CI, 'sheet')) + '”</p>') + '<h2 id="shT">' + (o.title || PROD[k].title) + '</h2>' +
      '<p class="shlead">' + (o.lead || (k === 'one' ? '“' + esc(askOf(FL.one, fAns('one'))) + '”<br>' : '')) + (o.tocN || (FL[k] || FL_DUO).toc.length) + '장 풀이 · 한 번 결제, 정기결제 없음</p>' +
      '<div class="plans" role="radiogroup">' + P.map(function(p){
        return '<button type="button" role="radio" class="plan" aria-checked="' + (p.id === sel) + '" data-p="' + p.id + '">' +
          (p.sep ? '<span class="badge">' + won(p.sep - p.price) + ' 아껴요</span>' : '') +
          '<span class="pt"><b>' + p.name + '</b><small>' + p.sub + '</small></span><span class="pp"><b>' + won(p.price) + '</b>' + (p.sep ? '<small>따로 사면 ' + won(p.sep) + '</small>' : '') + '</span></button>';
      }).join('') + '</div>' +
      (V2_LAUNCH && priceOf(k) === V2P.rep ? '<p class="shnote">1월 31일까지 출시가예요. 2월 1일부터 풀이 하나에 ' + won(V2P.after) + '이에요.</p>' : '') +
      '<div class="pbwrap">' + sBrk(P[0]) + '</div>' +
      '<ul class="trust" aria-label="결제 안내"><li><i aria-hidden="true">✓</i>로그인 없이</li><li><i aria-hidden="true">✓</i>결제 즉시 열림</li><li><i aria-hidden="true">✓</i>정기결제 없음</li></ul>' +
      '<button type="button" class="btn paygo" data-go>' + won(P[0].price) + ' 결제하고 전체 보기</button>' +
      '<p class="shvault"><b>로그인 없이 결제해요.</b> 결제가 끝나면 보관 코드를 드려요. 이 코드로 1년 동안 어느 기기에서나 다시 열 수 있어요.</p>' +
      '<p class="tiny" style="text-align:center;margin:10px 0 0">한 번 결제하면 보관 코드로 언제든 다시 보기<br>디지털 콘텐츠라 열람 뒤에는 환불이 어려워요 · <a href="/refund">환불 규정</a></p>' +
      '<button type="button" class="shx" data-x aria-label="닫기">✕</button></section>';
    el.style.setProperty('--acc', 'var(--c-' + CAST[CI].id + ')');
    if (!o.q) forWho(el, k);
    var go1, close = sheetUX(el);
    go1 = el.querySelector('[data-go]');
    el.querySelectorAll('[data-p]').forEach(function(b){ b.onclick = function(){
      sel = b.dataset.p; el.querySelectorAll('[data-p]').forEach(function(x){ x.setAttribute('aria-checked', x === b); });
      go1.textContent = won(P.filter(function(p){ return p.id === sel; })[0].price) + ' 결제하고 전체 보기';
      el.querySelector('.pbwrap').innerHTML = sBrk(P.filter(function(p){ return p.id === sel; })[0]);
      go1.classList.remove('bump'); void go1.offsetWidth; go1.classList.add('bump');
    }; });
    go1.onclick = function(){ v2Pay(k, sel, go1, close, o.q ? { q:o.q, cat:o.cat || 0, tc:o.tc, pid:o.pid } : null); };
    setTimeout(function(){ el.querySelector('[aria-checked=true]').focus(); }, 30);
  }

  /* ---------------- 결제(비회원) · 보관 코드 · 리포트 열람 ----------------
     서버가 금액을 정하고(api/pay.js v2order), 결제가 끝나면 /?v2paid=주문번호 로 돌아온다. 보관 코드 = 이 기기의 열쇠(v2_vault) */
  var CFG = null;
  function cfgGet(){ return CFG ? Promise.resolve(CFG) : fetch('/api/me', { credentials:'same-origin' }).then(function(r){ return r.json(); }).then(function(j){ CFG = (j && j.cfg) || {}; return CFG; }); }
  /* 2026-12-20 소율 결정(카드): 유료 풀이는 사람마다 따로 열려요. 주문의 p = 그 사람 생년월일 지문(서버 api/_lib/saju-ai.js pidOf 와 같은 규칙).
     예전 주문(p 없음)은 처음 본 그때의 '지금 보는 사주'(v2_lpid)에 묶어요. 사람과 상관없는 것: 고민 하나 · 타로 · 대화 이용권 */
  var PER = { y2027:1, money:1, love:1, duo:1, life:1, tj:1, salp:1, dayp:1 };
  function pidOf(p){
    if (!p || !p.y) return '';
    var hr = parseInt(p.hour, 10), unk = !!p.unknown || !(hr >= 0 && hr <= 23), mi = parseInt(p.minute, 10); if (!(mi >= 0 && mi <= 59)) mi = 0;
    var t = [parseInt(p.y, 10), parseInt(p.m, 10), parseInt(p.d, 10), p.cal === 'lunar' ? 'lunar' : 'solar', p.leap ? 1 : 0, unk ? 'u' : hr + ':' + mi, p.gender === 'F' ? 'F' : 'M'].join('.'), h = 0x811c9dc5;
    for (var i = 0; i < t.length; i++){ h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return ('0000000' + h.toString(16)).slice(-8);
  }
  function pidFor(k, p){ var a = pidOf(p || getMe()); return k === 'duo' ? a + '~' + pidOf(duoGet()) : a; }
  function owned(k, p){
    var o = ls('v2_owned'); if (!(o && o.indexOf(k) > -1)) return false;
    if (!PER[k]) return true;
    var me = pidOf(p || getMe()), want = pidFor(k, p), lp = ls('v2_lpid');
    return (ls('v2_orders') || []).some(function(x){ return x.items && x.items.indexOf(k) > -1 && (x.p ? x.p === want || (k === 'duo' && x.p === me && x.items.length > 1) : (!lp || lp === me)); });
  }
  /* 결제 시트에 '누구 풀이인지': 지금 보는 사주로만 열린다는 걸 결제 전에 보여 주고, 바로 바꿀 수 있게 */
  function forWho(el, k){
    if (!PER[k]) return; var me = getMe(); if (!me) return;
    var P = k === 'duo' ? duoGet() : null, nm = esc(me.name || '지금 보는 사주') + (P ? ' · ' + esc(P.name || '그 사람') : '');
    var h = el.querySelector('.shlead') || el.querySelector('h2'); if (!h) return;
    var d = document.createElement('div'); d.className = 'shfor';
    d.innerHTML = '<span class="sfi" aria-hidden="true">' + ico('user') + '</span><span class="sft"><small>누구 풀이인가요</small><b>' + nm + (P ? ' 궁합' : ' 님 풀이') + '</b><small>' + (P ? '이 두 사람' : '이 사람') + ' 사주로만 열려요. 다른 사람은 따로 열어요.</small></span>' + (P ? '' : '<a class="sfc" href="#/people">바꾸기</a>');
    h.parentNode.insertBefore(d, h.nextSibling);
    var c = d.querySelector('.sfc'); if (c) c.onclick = function(e){ e.preventDefault(); var x = el.querySelector('[data-x]'); if (x) x.click(); setTimeout(function(){ go('#/people'); }, 320); };
  }
  function oneOrders(){ return (ls('v2_orders') || []).filter(function(o){ return o.items && o.items.indexOf('one') > -1; }); }
  function loadScript(src, test){ return test() ? Promise.resolve() : new Promise(function(ok, no){ var sc = document.createElement('script'); sc.src = src; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); }); }
  function v2Pay(k, plan, btn, close, ex){
    var label = btn.textContent; btn.disabled = true; btn.textContent = '결제창 여는 중…';
    function reset(){ btn.disabled = false; btn.textContent = label; }
    track('begin_checkout', { item:k, plan:plan });
    Promise.all([cfgGet(), acctLoad()]).then(function(ca){
      var c = ca[0], pc = c.pay || {}, own = isOwner();   /* 운영자 모드: 서버가 쿠키로 다시 확인하고 0원 주문을 바로 연다(결제창 없음) */
      if (!pc.on && !own){ reset(); toast('결제 연결을 마무리하고 있어요. 곧 열려요'); return; }
      var pp = pc.provider === 'portone';
      return Promise.all([
        fetch('/api/pay?a=v2order', { method:'POST', credentials:'same-origin', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify(k === 'tarot' ? { key:k, plan:plan, vault:ls('v2_vault') || '', q:ex && ex.q || '', tc:ex && ex.tc } : k === 'one' ? { key:k, plan:plan, vault:ls('v2_vault') || '', q:ex ? ex.q : askOf(FL.one, fAns('one')), cat:ex ? ex.cat : fAns('one').cat || 0, pid:ex && ex.pid || '' } : { key:k, plan:plan, vault:ls('v2_vault') || '', who:ex && ex.who || '', pid:PER[k] ? pidFor(k) : '' }) }).then(function(r){ return r.json(); }),
        own ? null : pp ? loadScript('https://cdn.portone.io/v2/browser-sdk.js', function(){ return !!window.PortOne; }) : loadScript('https://js.tosspayments.com/v2/standard', function(){ return !!window.TossPayments; })
      ]).then(function(a){
        var o = a[0];
        if (o && o.err === 'tc'){ reset(); close(); toast('카드를 다시 뽑아 주세요'); return; }
        if (o && o.err === 'q'){ reset(); close(); toast(ex ? '꿈 내용을 조금 더 또렷하게 적어 주세요' : '고민 글을 다시 적어 주세요'); if (!ex) go('#/r/one?s=3'); return; }
        if (o && o.err === 'owned'){ if (o.vault) ls('v2_vault', o.vault); return vaultSync().then(function(){ reset(); close(); go(k === 'tj' ? '#/tj?full=1' : k === 'salp' ? '#/sal' : k === 'dayp' ? '#/day' : '#/rep/' + k); }); }
        if (!o || !o.ok) throw o;
        ls('v2_vault', o.vault); ls('v2_pend', { oid:o.orderId, k:k, it:k === 'chat' && ex ? 'chat.' + ex.who : k, back:ex && ex.back || location.hash, t:Date.now(), own:o.owner ? 1 : 0 });
        if (o.owner){ location.href = '/?v2paid=' + encodeURIComponent(o.orderId); return; }   /* 결제가 끝난 것과 같은 길로 연다 */
        if (pp) return window.PortOne.requestPayment({ storeId:pc.storeId, channelKey:pc.channelKey, paymentId:o.orderId, orderName:o.orderName, totalAmount:o.amount, currency:'CURRENCY_KRW', payMethod:'CARD', redirectUrl:location.origin + '/pay/success' })
          .then(function(r){ if (r && r.code){ reset(); if (!/CANCEL/i.test(r.code + (r.message || ''))) toast('결제가 완료되지 않았어요. 다시 시도해 주세요'); return; } location.href = '/pay/success?paymentId=' + encodeURIComponent(o.orderId); });
        return window.TossPayments(pc.clientKey).payment({ customerKey:o.customerKey }).requestPayment({ method:'CARD', amount:{ currency:'KRW', value:o.amount }, orderId:o.orderId, orderName:o.orderName,
          successUrl:location.origin + '/pay/success', failUrl:location.origin + '/?v2pay=fail', card:{ flowMode:'DEFAULT' } }).then(reset, function(e){ reset(); if (!e || e.code !== 'USER_CANCEL') toast('결제창을 열지 못했어요. 잠시 뒤 다시 시도해 주세요'); });
      });
    }).catch(function(){ reset(); toast('결제창을 열지 못했어요. 잠시 뒤 다시 시도해 주세요'); });
  }
  /* ===== 2026-12-15 로그인(카카오·네이버·구글): 로그인 없이 결제·열람은 그대로 되고, 로그인하면 결제한 풀이가 계정에 묶여
     기기를 바꿔도 보관 코드 없이 이어진다(서버 api/pay.js a=link). 로그인 시작 주소 /auth/<provider>?r=v2 → 돌아올 땐 /?v2login=<provider> ===== */
  var ACCT = null;
  var PROV_KO = { kakao:'카카오', google:'구글', naver:'네이버', email:'이메일' };
  function acctLoad(force){
    if (ACCT && !force) return Promise.resolve(ACCT);
    return fetch('/api/me', { credentials:'same-origin' }).then(function(r){ return r.json(); }).then(function(j){ acctSet({ login:(j && j.cfg && j.cfg.login) || {}, user:(j && j.user) || null }); return ACCT; }).catch(function(){ acctSet({ login:{}, user:null }); return ACCT; });
  }
  /* 2026-12-22 소율: 로그인하면 오른쪽 위 아이콘이 그 계정(카카오 · 네이버 · 구글) 프로필 사진 + 초록 불빛으로. 사진이 없으면 계정 색 바탕에 이름 첫 글자 */
  var MYIC0 = '';
  function pfImg(u){ return u.pic ? '<img src="' + esc(u.pic) + '" alt="" referrerpolicy="no-referrer" onerror="this.remove()">' : ''; }
  function acctSet(A){
    ACCT = A; if (!MYIC0) MYIC0 = MYIC; var u = A && A.user;
    MYIC = u ? '<a href="#/my" class="myic in" aria-label="마이페이지 · ' + (PROV_KO[u.provider] || '') + ' 로그인 중"><span class="mypf p-' + esc(u.provider || '') + '" aria-hidden="true">' + esc((u.nick || '나').charAt(0)) + pfImg(u) + '</span><i class="lit" aria-hidden="true"></i></a>' : MYIC0;
    acctPaint();
  }
  function isOwner(){ return !!(ACCT && ACCT.user && ACCT.user.owner); }
  /* 로그인 단추(카카오 · 네이버 · 구글): 마이 맨 위와 로그인 시트가 같이 쓴다 */
  var LG_IC = { kakao:'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#191919" d="M12 4C6.900 4 2.800 7.200 2.800 11.200c0 2.600 1.700 4.800 4.300 6.100l-.9 3.400c-.1.300.2.500.5.400l4-2.700c.4 0 .9.100 1.300.100 5.100 0 9.200-3.300 9.200-7.300S17.100 4 12 4z"/></svg>',
    naver:'<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="#fff" d="M15.500 12.700 8.200 2H2v20h6.500V11.300L15.800 22H22V2h-6.500z"/></svg>',
    google:'<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path fill="#4285F4" d="M22.600 12.300c0-.8-.1-1.500-.2-2.300H12v4.300h5.900a5 5 0 0 1-2.200 3.300v2.800h3.600c2.100-1.900 3.300-4.800 3.300-8.100z"/><path fill="#34A853" d="M12 23c3 0 5.500-1 7.300-2.600l-3.600-2.800c-1 .7-2.200 1.100-3.700 1.100-2.900 0-5.300-1.900-6.200-4.500H2.200V17A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.800 14.200a6.600 6.600 0 0 1 0-4.300V7.100H2.200a11 11 0 0 0 0 9.900z"/><path fill="#EA4335" d="M12 5.400c1.600 0 3.100.600 4.200 1.600l3.200-3.200A11 11 0 0 0 2.200 7.100l3.700 2.800C6.700 7.300 9.100 5.400 12 5.400z"/></svg>' };
  function lgList(){ var L = (ACCT && ACCT.login) || {}; return [['kakao', '카카오로 시작하기'], ['naver', '네이버'], ['google', 'Google']].filter(function(x){ return x[0] === 'naver' ? L.naverOpen : L[x[0]]; }); }
  function lgBtns(){ var N = lgList(); return N.length ? '<div class="lgs' + (N[0][0] !== 'kakao' || N.length < 3 ? ' col' : '') + '">' + N.map(function(x){ return '<a class="lgbtn ' + x[0] + '" href="/auth/' + x[0] + '?r=v2" data-lg="' + x[0] + '">' + LG_IC[x[0]] + '<span>' + (x[0] !== 'kakao' && (N[0][0] !== 'kakao' || N.length < 3) ? x[1] + '로 시작하기' : x[1]) + '</span></a>'; }).join('') + '</div>' : ''; }
  document.addEventListener('click', function(e){
    var t = e.target.closest ? e.target : null; if (!t) return;
    var a = t.closest('[data-lg]'); if (a){ try { sessionStorage.setItem('v2_loginback', location.hash || '#/my'); } catch(x){} track('login_start', { p:a.dataset.lg }); return; }
    if (t.closest('[data-act=login]')) loginSheet();
    var j = t.closest('[data-jump]'); if (j){ var d = document.getElementById(j.dataset.jump); if (d) d.scrollIntoView({ behavior:RM ? 'auto' : 'smooth', block:'start' }); }
  });
  function loginSheet(){
    if (document.querySelector('.lgmod') || !lgList().length) return;
    var el = document.createElement('div'); el.className = 'shwrap flo lgmod';
    el.innerHTML = '<div class="shbg" data-x></div><section class="sheet" role="dialog" aria-modal="true" aria-labelledby="lgt"><span class="floart">' + img('v2-uni', '') + '</span><div class="flob"><h2 id="lgt">로그인하면 산 풀이가<br>어느 기기에서든 열려요</h2><p>로그인 없이도 무료 풀이와 결제는 그대로 돼요.</p>' + lgBtns() +
      '<button type="button" class="flono" data-x>로그인 없이 둘러보기</button></div><button type="button" class="shx" data-x aria-label="닫기">✕</button></section>';
    popSheet(el);
  }
  function acctHTML(A){
    var PIC = { kakao:'K', naver:'N', google:'G', email:'@' }, u = A.user;
    if (u){
      var nk = u.nick || '회원', n1 = (ls('v2_owned') || []).filter(function(k){ return PROD[k] && k !== 'one'; }).length + tOrders().length + oneOrders().length, n3 = CAST.filter(function(c){ return passOn(c.id); }).length;
      return '<div class="mypr"><span class="mhav p-' + esc(u.provider || '') + '" aria-hidden="true">' + esc(nk.charAt(0)) + pfImg(u) + '<i>' + (PIC[u.provider] || '') + '</i></span><span class="mht"><b>' + esc(nk) + ' 님</b><small class="mhst"><i class="dot" aria-hidden="true"></i>' + (PROV_KO[u.provider] || '') + ' 로그인 중</small></span></div>' +
        '<div class="myst"><button type="button" data-jump="myreps"><b>' + n1 + '</b><small>내 풀이</small></button><a href="#/people"><b>' + people().length + '</b><small>저장한 사주</small></a>' + (n3 ? '<button type="button" data-jump="mypass">' : '<a href="#/chat">') + '<b>' + n3 + '</b><small>대화 이용권</small>' + (n3 ? '</button>' : '</a>') + '</div>' +
        '<p class="mysafe">결제한 풀이가 계정에 저장돼 있어요. 다른 기기에서도 로그인만 하면 이어져요.</p>';
    }
    var L = lgBtns();
    return '<div class="mygst"><span class="mygi" aria-hidden="true">' + img('v2-uni', '') + '</span><div class="mygt"><small>비회원으로 보는 중</small><h2>' + (L ? '로그인하고<br>풀이를 지키세요' : '로그인 없이도<br>모두 볼 수 있어요') + '</h2></div></div>' +
      (L ? L + '<p class="mysafe">로그인하지 않아도 결제와 열람은 그대로 돼요. 그땐 보관 코드로 다시 열어요.</p>' : '<p class="mysafe">결제한 풀이는 보관 코드로 어느 기기에서든 열려요.</p>');
  }
  function acctEnd(A){ var u = A && A.user; return u ? (u.owner ? '<a class="mfold" href="#/owner"><i aria-hidden="true">' + ico('star') + '</i><b>운영자 모드</b>' + CHV + '</a>' : '') + '<button type="button" class="mfold" data-act="logout"><i aria-hidden="true">' + ico('out') + '</i><b>로그아웃</b></button>' : ''; }
  function acctInit(){
    acctLoad().then(function(A){
      var box = document.getElementById('acctbox'), end = document.getElementById('acctend'); if (!box) return;
      box.className = 'acct ' + (A.user ? 'in' : 'out'); box.innerHTML = acctHTML(A); if (end) end.innerHTML = acctEnd(A);
      var o = end && end.querySelector('[data-act=logout]');
      if (o) o.onclick = function(){ fetch('/api/auth?a=logout', { method:'POST', credentials:'same-origin' }).then(function(){ acctSet(null); toast('로그아웃했어요'); route(); }); };
    });
  }
  /* 로그인 직후(또는 로그인한 채 보관 코드가 없는 기기): 이 기기의 코드를 계정에 묶고 계정의 대표 코드로 맞춘 뒤 결제 내역을 다시 불러온다 */
  function acctLink(){
    return fetch('/api/pay?a=link', { method:'POST', credentials:'same-origin', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ vault:ls('v2_vault') || '' }) })
      .then(function(r){ return r.json(); }).then(function(j){
        if (j && j.ok && j.vault){ ls('v2_vault', j.vault); return vaultSync(j.vault); }
        return null; }).catch(function(){ return null; });
  }
  function vaultSync(code){
    code = code || ls('v2_vault'); if (!code) return Promise.resolve(null);
    return fetch('/api/pay?a=vault&code=' + encodeURIComponent(code), { credentials:'same-origin' }).then(function(r){ return r.json(); }).then(function(j){
      if (j && j.ok){ ls('v2_vault', j.vault); ls('v2_owned', j.items); ls('v2_orders', j.orders || []);
        if (!ls('v2_lpid') && getMe() && (j.orders || []).some(function(x){ return !x.p && (x.items || []).some(function(i){ return PER[i]; }); })) ls('v2_lpid', pidOf(getMe())); }
      return j;
    }).catch(function(){ return null; });
  }
  /* ===== 2026-12-20 운영자 모드 (#/owner, 메뉴에 없는 숨은 화면) =====
     로그인한 계정에서 OWNER_KEY 를 한 번 넣으면 그 계정+이 기기에 서명 쿠키(1년). 이후 결제 버튼이 0원 주문으로 바로 열린다(서버 api/pay.js v2order 가 쿠키를 다시 확인).
     열쇠는 주소에 넣지 않고 입력칸 → POST 본문으로만 보낸다(방문 기록·공유 링크에 남지 않게) */
  V.owner = function(){
    return '<div class="scr ownpg">' + back('운영자 모드', '#/my') + '<section class="sec"><div id="ownbox"><div class="soonbox">확인하는 중이에요…</div></div></section></div>';
  };
  V.owner.bind = function(){
    acctLoad(true).then(function(A){
      var box = document.getElementById('ownbox'); if (!box) return;
      if (!A.user){ box.innerHTML = '<div class="soonbox">운영자 모드는 로그인한 계정에서만 켤 수 있어요.<br>마이에서 카카오나 구글로 먼저 로그인해 주세요.<br><a class="btn" style="margin-top:16px" href="#/my">마이로 가기</a></div>'; return; }
      if (A.user.owner){
        box.innerHTML = '<div class="ownon"><b>운영자 모드가 켜져 있어요</b><p>' + esc(A.user.nick || '이 계정') + ' 계정 · 이 기기에서 모든 유료 풀이를 결제 없이 열 수 있어요. 결제 버튼을 누르면 결제창 없이 바로 열려요.</p></div>' +
          '<button type="button" class="btn ghost" data-act="ownoff" style="margin-top:14px">운영자 모드 끄기</button>';
        box.querySelector('[data-act=ownoff]').onclick = function(){ ownerPost('off').then(function(){ toast('운영자 모드를 껐어요'); V.owner.bind(); }); };
        return;
      }
      box.innerHTML = '<form class="ownform" autocomplete="off"><label for="ownkey">운영자 열쇠</label><input id="ownkey" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="200" required>' +
        '<p class="tiny">Cloudflare에 넣어 둔 OWNER_KEY 값을 그대로 넣어 주세요. 이 기기 · 이 계정에만 켜져요.</p><button type="submit" class="btn">운영자 모드 켜기</button></form>';
      var f = box.querySelector('form'), inp = f.querySelector('input'), sb = f.querySelector('button');
      f.onsubmit = function(e){
        e.preventDefault(); var v = inp.value.trim(); if (!v) return;
        sb.disabled = true;
        ownerPost(v).then(function(j){
          inp.value = ''; sb.disabled = false;
          if (j && j.ok){ toast('운영자 모드를 켰어요'); V.owner.bind(); return; }
          toast(j && j.err === 'slow' ? '너무 여러 번 시도했어요. 10분 뒤에 다시 해 주세요' : j && j.err === 'nokey' ? '서버에 OWNER_KEY가 아직 없어요' : j && j.err === 'login' ? '로그인이 풀렸어요. 다시 로그인해 주세요' : '열쇠가 맞지 않아요');
        });
      };
      setTimeout(function(){ inp.focus(); }, 60);
    });
  };
  function ownerPost(v){
    return fetch('/api/me', { method:'POST', credentials:'same-origin', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ owner:v }) })
      .then(function(r){ return r.json(); }).catch(function(){ return null; }).then(function(j){ ACCT = null; return j; });
  }
  /* 결제하자마자 맨 위에: 흐렸던 2·3순위를 바로(AI 본문을 기다리지 않음). 해는 결제한 그 해 기준으로 고정 */
  function xqOpened(xq, ord, r){
    var A = { goal:xq.goal }, d = new Date(ord.at || 0), h;
    XQFIX = d.getFullYear() > 2020 ? d : null; try { h = xqSets(xq.key, r, A, xqRead(xq.key, r, A), true); } finally { XQFIX = null; }
    return '<section class="mhalf xqopen">' + h + '</section>';
  }
  /* 결제한 리포트 읽기 (#/rep/<key>) */
  var REPC = {};
  V.rep = function(k, params){
    var F = FL[k] || (k === 'duo' ? FL_DUO : null), me = getMe(), r = calc(me);
    if (!F) return '';
    var top = back(PROD[k].title, '#/my'), ord = null;
    if (k === 'one'){ var os = oneOrders(); ord = params && params.o ? os.filter(function(o){ return o.o === params.o; })[0] : os[0]; if (!ord) return '<div class="scr">' + top + '<div class="soonbox">이 고민 풀이를 찾지 못했어요.<br>보관 코드로 다시 불러오거나, 새 고민을 물어보세요.<br><a class="btn" style="margin-top:16px" href="#/my">내 리포트로</a></div></div>'; }
    if (!owned(k)) return '<div class="scr">' + top + '<div class="soonbox">아직 열지 않은 리포트예요.<br><a class="btn" style="margin-top:16px" href="' + PROD[k].href + '">무료 풀이 먼저 보기</a></div></div>';
    if (!r) return '<div class="scr">' + top + '<div class="soonbox">생년월일을 먼저 넣어 주세요.<br><a class="btn" style="margin-top:16px" href="#/birth?next=' + encodeURIComponent('rep/' + k) + '">생년월일 넣기</a></div></div>';
    var xq = xqParse(ord);
    if (xq && ord.p !== pidOf(me)) return '<div class="scr">' + top + '<div class="soonbox">다른 사람 사주로 연 ' + xq.name + ' 풀이예요.<br>그 사람 사주로 바꾸면 다시 열려요.<br><a class="btn" style="margin-top:16px" href="#/people">사주 바꾸기</a></div></div>';
    var isDream = !!(ord && /^꿈 · /.test(ord.q || '')), c = CAST[isDream ? 3 : xq ? XQ[xq.key].cast : F.cast], RK = ord ? 'one:' + ord.o : k, D = REPC[RK], code = ls('v2_vault');
    var head = '<section class="rephead' + (params && params.new ? ' opened' : '') + '">' + (params && params.new ? '<span class="party" aria-hidden="true">' + img('v2-joa', '') + [0,1,2,3,4,5,6,7,8,9,10,11].map(function(i){ return '<i style="--i:' + i + '"></i>'; }).join('') + '</span>' : '') + '<span class="seal' + (params && params.new ? ' new' : '') + '" aria-hidden="true">福</span><small>' + esc(callName(me)) + '의 리포트 · ' + F.toc.length + '장</small><h1>' + (isDream ? '야화의 꿈 풀이' : xq ? xq.name + ' 상세 풀이' : PROD[k].title) + '</h1>' + (ord && ord.q ? '<p class="oneq">“' + esc(xq ? xq.ask : ord.q) + '”</p>' : '') +
      (params && params.new ? '<p class="paidok"><span aria-hidden="true">✓</span>결제가 끝났어요. 리포트가 열렸어요.</p>' : '') +
      (code ? (params && params.new
        ? '<div class="vaultcard"><small>내 보관 코드</small><b>' + code + '</b><p>다른 기기에서 ‘보관함’에 이 코드를 넣으면 1년 동안 다시 열려요. 지금 저장해 두세요.</p><div class="vbtn"><button type="button" class="cpy" data-act="copycode">코드 복사</button><button type="button" class="cpy" data-act="savecode">이미지로 저장</button></div></div>'
        : '<p class="vault">보관 코드 <b>' + code + '</b> <button type="button" class="cpy" data-act="copycode">복사</button><br><span>다른 기기에서도 이 코드로 다시 열 수 있어요. 꼭 적어 두세요.</span></p>') : '') + '</section>' + (xq ? xqOpened(xq, ord, r) : '') + elBars(r);
    var mc = k === 'y2027' || k === 'money' ? '<div class="sec" style="padding:8px 0 0">' + monthChart(r) + '</div>' : '';
    var body;
    if (!D || D.wait) body = '<section class="sec"><div class="mread repwait"><h1>' + josa(c.short, '이', '가') + ' 리포트를 쓰는 중이에요…</h1><div class="bar"><i></i></div><ul>' + F.toc.slice(0, 4).map(function(t, i){ return '<li style="animation-delay:' + (.6 + i * 4) + 's">' + (i + 1) + '장 · ' + esc(t) + '</li>'; }).join('') + '</ul><p class="tiny" style="margin-top:12px">처음 열 때 한 번만 20~40초쯤 걸려요. 다 쓰면 저장해 두니, 다음부터는 바로 열려요. 이 화면을 닫아도 결제는 그대로예요.</p></div></section>';
    else if (D.err) body = '<section class="sec"><div class="soonbox">' + D.err + '<br><button type="button" class="btn" style="margin-top:16px" data-act="repretry">다시 불러오기</button></div></section>';
    else body = '<p class="ainote">이 리포트 본문은 생성형 AI가 내 사주 계산값으로 쓴 글이에요</p>' + F.toc.map(function(t, i){ var ps = D.ch[i] || []; return '<section class="chap"><span class="no">' + (i + 1) + '장</span><h2>' + t + '</h2>' + ps.map(function(p){ return '<p>' + hl(esc(p)) + '</p>'; }).join('') + (i === (k === 'money' ? 2 : 1) && mc ? mc : '') + '</section>'; }).join('') +
      monthTodo(r) + nextRec(k) +
      '<section class="sec"><a class="btn" href="#/chat/' + F.cast + '">' + c.short + '에게 더 물어보기</a><p class="tiny" style="margin-top:10px">명리 해석은 흐름을 읽는 참고 자료예요. 중요한 결정은 여러 사정을 함께 살펴 주세요.</p></section>';
    return '<div class="scr repv">' + top + head + body + '</div>';
  };
  /* 2026-12-10 PM 리뷰 §13: 리포트 머리에 내 오행 다섯 칸, 끝에 '이번 달 해 볼 일 3가지'(엔진 용신 기준), 다음에 읽을 리포트 하나 */
  function elBars(r){
    return '<section class="elbars" aria-label="내 오행 분포"><h2>내 여덟 글자의 오행</h2>' + elRing(r) +
      '<p class="tiny">빛기둥이 높을수록 여덟 글자에 그 기운이 많아요. 리포트는 가장 필요한 기운 ' + josa(EL_K[r.yong], '을', '를') + ' 중심으로 읽어요.</p></section>';
  }
  function monthTodo(r){
    var E = EL_TEXT[r.yong], acts = E.act.split(', '), mo = new Date().getMonth() + 1;
    var L = ['몸에 ' + E.color.split(',')[0].trim() + ' 계열 하나 두기', E.dir + '으로 한 번 움직이기', '‘' + acts[0] + '’ 시간 만들기'];
    return '<section class="todo"><h2>' + mo + '월에 해 볼 일 3가지</h2><ol>' + L.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join('') + '</ol><p class="tiny">내게 가장 필요한 기운 ' + josa(EL_K[r.yong], '을', '를') + ' 채우는 쉬운 방법이에요.</p></section>';
  }
  function nextRec(k){
    var pick = ['y2027', 'money', 'love', 'life'].filter(function(x){ return x !== k && PROD[x] && !owned(x); })[0];
    if (!pick) return '';
    return '<section class="sec"><a class="row" href="' + PROD[pick].href + '"><span class="t"><b>다음에 읽어 볼 리포트 · ' + PROD[pick].title + '</b><small>무료 풀이부터 볼 수 있어요</small></span><em>보기</em></a></section>';
  }
  function saveCodeImg(code){
    var cv = document.createElement('canvas'), W = 1080, H = 640, x = cv.getContext('2d'); cv.width = W; cv.height = H;
    var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1B1438'); g.addColorStop(1, '#0D0B1E'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#D4AF6A'; x.lineWidth = 3; x.strokeRect(36, 36, W - 72, H - 72);
    x.textAlign = 'center'; x.fillStyle = '#E9D9B0'; x.font = '600 40px Pretendard, sans-serif'; x.fillText('우니조아 보관 코드', W / 2, 190);
    x.fillStyle = '#FFFFFF'; x.font = '800 96px Pretendard, monospace'; x.fillText(code, W / 2, 330);
    x.fillStyle = '#C3B5E0'; x.font = '400 32px Pretendard, sans-serif'; x.fillText('woonijoa.com › 보관함에 이 코드를 넣으면 다시 열려요', W / 2, 440); x.fillText('결제일부터 1년 동안', W / 2, 490);
    var a = document.createElement('a'); a.download = 'woonijoa-' + code + '.png'; a.href = cv.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove();
    toast('보관 코드 이미지를 저장했어요');
  }
  V.rep.bind = function(k, params){
    var me = getMe(), ord = k === 'one' ? (params && params.o ? oneOrders().filter(function(o){ return o.o === params.o; })[0] : oneOrders()[0]) : null, RK = ord ? 'one:' + ord.o : k, D = REPC[RK];
    var cc = $app.querySelector('[data-act=copycode]');
    if (cc) cc.onclick = function(){ var t = ls('v2_vault'); if (navigator.clipboard) navigator.clipboard.writeText(t).then(function(){ toast('보관 코드를 복사했어요'); }); };
    var sv = $app.querySelector('[data-act=savecode]'); if (sv) sv.onclick = function(){ var t = ls('v2_vault'); if (t) saveCodeImg(t); };
    var F0 = FL[k] || FL_DUO, sc0 = $app.querySelector('.scr'); if (sc0) sc0.style.setProperty('--acc', 'var(--c-' + CAST[F0.cast].id + ')');
    var rt = $app.querySelector('[data-act=repretry]'); if (rt) rt.onclick = function(){ delete REPC[RK]; route(); };
    if (!owned(k) || !calc(me) || D || (k === 'one' && !ord) || (xqParse(ord) && ord.p !== pidOf(me))) return;
    REPC[RK] = { wait:1 }; track('report_open', { item:k });
    var body = { code:ls('v2_vault'), key:k, birth:me, name:me.name || '' };
    if (ord) body.oid = ord.o;
    if (k === 'duo'){ var P = duoGet(); body.partner = P; body.pname = P && P.name; }
    /* 2026-12-12: 응답이 오래 걸리면(멈춘 것처럼 보임) 끊고, 서버 쪽 실패는 한 번 자동으로 다시 부른다 */
    function call(n){
      var ac = window.AbortController ? new AbortController() : null, tm = ac ? setTimeout(function(){ ac.abort(); }, 170e3) : 0;
      return fetch('/api/report', { method:'POST', credentials:'same-origin', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify(body), signal:ac ? ac.signal : undefined })
        .then(function(r){ return r.json().catch(function(){ return { ok:false, err:'server' }; }); }, function(e){ return { ok:false, err:e && e.name === 'AbortError' ? 'timeout' : 'net' }; })
        .then(function(j){ clearTimeout(tm); if (!(j && j.ok) && n < 1 && /^(ai|ai_format|server|net)$/.test(j && j.err)){ track('report_retry', { item:k, err:j.err }); return call(n + 1); } return j; });
    }
    call(0).then(function(j){
      REPC[RK] = j && j.ok ? { ch:j.ch } : { err:{ ai_off:'리포트를 쓰는 기능을 점검하고 있어요. 잠시 뒤 다시 열어 주세요.', not_paid:'이 보관 코드로 결제한 기록을 찾지 못했어요.', other:'이 풀이는 다른 사람 사주로 연 풀이예요. 지금 보는 사주로는 따로 열 수 있어요.', birth:'생년월일을 다시 확인해 주세요.', partner:'궁합 상대 생일을 다시 넣어 주세요.', timeout:'리포트를 쓰는 데 평소보다 오래 걸리고 있어요. 다시 불러오기를 눌러 주세요.', net:'연결이 잠깐 끊겼어요. 다시 불러와 주세요.' }[j && j.err] || '리포트를 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.' };
      if (!(j && j.ok)) track('report_fail', { item:k, err:j && j.err });
    }).catch(function(){ REPC[RK] = { err:'연결이 잠깐 끊겼어요. 다시 불러와 주세요.' }; }).then(function(){ if (location.hash.indexOf('#/rep/' + k) === 0) route(); });
  };

  /* ---------------- 판정 7막 공통 (#/r/<주제>?s=0..6) ----------------
     차별점: 판정마다 '내 여덟 글자 중 어느 글자 때문인지' 근거가 보이고, 지난 해를 먼저 맞혀 본 뒤 판정한다.
     가린 값은 화면에 보내지 않는다(결제 후 공개). 가짜 숫자·가짜 후기 없음 */
  var STEM_EL = [0,0,1,1,2,2,3,3,4,4], BR_EL = [4,2,0,0,2,1,1,2,3,3,2,4];
  var BR_HAN = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
  function yearGZ(y){ return { st:((y - 4) % 10 + 10) % 10, br:((y - 4) % 12 + 12) % 12 }; }
  var G27 = yearGZ(2027); /* 丁未 */
  function touches(g, el){ return STEM_EL[g.st] === el || BR_EL[g.br] === el; }
  function base(r, f){
    var d = r.dEl, b = { d:d, j:(d + 2) % 5, sk:(d + 1) % 5, gw:(d + 3) % 5, weak:/약/.test(r.strength), strong:/강/.test(r.strength) };
    b.jc = r.cnt[b.j]; b.sc = r.cnt[b.sk]; b.gc = r.cnt[b.gw]; b.bc = r.cnt[d];
    b.f = f == null ? b.j : f; b.fc = r.cnt[b.f];
    b.where = []; ['year', 'month', 'day', 'hour'].forEach(function(k){ var p = r.pillars[k]; if (!p) return; if (p.sEl === b.f) b.where.push(p.sh); if (p.bEl === b.f) b.where.push(p.bh); });
    b.past = []; var y0 = new Date().getFullYear();
    for (var y = y0 - 1; y >= y0 - 12 && b.past.length < 2; y--) if (y - r.solar.y >= 18 && touches(yearGZ(y), b.f)) b.past.push(y);
    b.hit27 = touches(G27, b.f); b.help27 = touches(G27, r.yong);
    return b;
  }
  function whereTxt(b){ return b.where.length ? b.where.join('·') + ', ' + b.fc + '글자' : '한 글자도 없어요'; }
  var DAYBR_27 = { 6:'합', 3:'합', 11:'합', 1:'충' }; /* 未와 午합·卯未·亥未 삼합, 丑未충 */

  var ONE_CAT = ['돈 · 일', '연애 · 인연', '사람 · 관계', '이사 · 집', '건강 · 마음', '시험 · 합격', '자녀 · 가족'];
  var ONE_Q = [
    ['이직해도 될까요', '부업이나 창업을 해도 될까요', '2027년에 돈이 들어올까요', '지금 일을 계속해도 될까요'],
    ['그 사람과 이어질까요', '헤어진 사람, 다시 올까요', '결혼을 서둘러도 될까요', '지금 고백해도 될까요'],
    ['그 사람과 계속 지내도 될까요', '먼저 연락해도 될까요', '이 사람을 믿어도 될까요', '관계를 정리해도 될까요'],
    ['2027년에 이사해도 될까요', '집을 사도 될까요', '멀리 떠나도 될까요', '지금 집에 더 있어도 될까요'],
    ['지금 힘든 게 언제 끝나요', '잠시 쉬어도 될까요', '새로 시작해도 될까요', '이 불안은 왜 생길까요'],
    ['이번 시험 붙을까요', '공부를 계속해도 될까요', '자격증을 따도 될까요', '언제 시험 보면 좋아요'],
    ['아이는 언제 생길까요', '둘째를 가져도 될까요', '아이 진로, 어느 쪽이 맞을까요', '가족과 언제 화해하면 좋을까요']];
  var FL = {
    money:{ cast:2, title:'내 돈은 어디서 나올까', kicker:'재물 풀이', cover:'v2-money',
      Q:[
        { q:'지금 어떤 일로 돈을 버세요?', k:'job', o:['회사에 다녀요', '내 가게·사업을 해요', '프리랜서·부업을 해요', '준비 중이거나 학생이에요', '잠시 쉬고 있어요'] },
        { q:'돈 때문에 가장 마음 쓰이는 건 뭐예요?', k:'worry', o:['벌어도 모이지 않아요', '버는 돈 자체가 적어요', '큰돈 쓸 일이 다가와요', '투자·부업을 고민 중이에요'] },
        { q:'느루에게 딱 하나만 묻는다면요?', k:'ask', o:['2027년에 돈이 들어올까요', '지금 투자해도 될까요', '일을 바꾸면 돈이 늘까요', '돈이 새는 이유가 뭘까요'] }],
      call:function(n, r){ return CALL.neuru(n, r); },
      focus:function(r){ return null; },
      read:function(r, b){ return ['돈 자리 찾기 · ' + EL_K[b.j] + ' 기운 ' + b.jc + '글자', '지금 지나는 10년 운 · ' + r.curDaeun.name + ' (' + r.curDaeun.age + '세부터)', '2027 정미년과 맞대 보기']; },
      past:function(y, b){ return [y + ' 무렵, 돈이 크게 들어오거나 나간 적 있으세요?', '이 해들은 내 돈 자리(' + EL_K[b.f] + ')가 움직인 해예요.'] },
      echo:['역시 그 해였네. 그 흐름, 한 번 더 와.', '그럼 그 해엔 돈 대신 일이 움직였을 거야. 돈 자리가 움직이면 둘 중 하나는 꼭 흔들려.'],
      verdict:function(r, m, ask){
        var J = EL_K[m.j], why = [], v, say;
        why.push('돈 자리(재성)는 나를 뜻하는 글자 ' + r.pillars.day.sh + '(' + EL_K[r.dEl] + ')이 이기는 ' + J + ' 기운이에요. 내 여덟 글자 중 ' + whereTxt(m) + '.');
        why.push('타고난 힘은 ' + r.strength + '이에요. ' + (m.weak ? '몸이 약하면 큰돈을 쥐어도 버거워해요.' : m.strong ? '몸이 튼튼해서 큰돈을 다룰 힘이 있어요.' : '힘이 고르게 잡혀 있어요.'));
        if (ask === 0){
          v = m.hit27 || m.help27 ? ['들어와요', 'ok'] : ['작게, 여러 번', 'mid'];
          why.push('2027년은 정미(丁未)년, 불과 흙의 해예요. ' + (m.hit27 ? '이 해가 바로 내 돈 자리(' + J + ')를 건드려요.' : m.help27 ? '내게 가장 필요한 ' + EL_K[r.yong] + ' 기운이 들어오는 해예요.' : '돈 자리를 직접 건드리진 않아요.'));
          say = m.hit27 ? '들어올 돈 담을 자리부터 비워 둬. 돈 기운 열리는 달은 미리 알아 둬야 해.' : '한 방에 큰돈 오는 해 아니야. 작은 돈이 자주 드나들어. 그거 놓치지 마.';
        } else if (ask === 1){
          v = m.weak && m.jc >= 2 ? ['아직은 아니에요', 'no'] : m.weak ? ['작게만 해요', 'mid'] : ['해도 돼요, 때를 봐서', 'ok'];
          why.push(m.weak && m.jc >= 2 ? '돈 기운(' + m.jc + ')이 내 힘보다 커요. 돈이 내 힘보다 큰 구조(재다신약)라서, 큰 판에서 오히려 잃기 쉬운 구조예요.' : m.weak ? '돈 자리가 ' + m.jc + '글자로 많지 않아요. 크게 넣는다고 크게 붙는 구조가 아니라서, 잃어도 생활이 흔들리지 않는 크기까지만 맞아요.' : '감당할 힘은 있어요. 남은 건 언제 들어가느냐예요.');
          say = m.weak ? '남들 따라 들어가면 잃어. 크기부터 줄여.' : '감당할 힘은 있어. 들어갈 달만 골라.';
        } else if (ask === 2){
          v = m.gc >= 1 && !m.weak ? ['바꾸면 늘어요', 'ok'] : m.sc >= 2 ? ['내 일을 따로 해요', 'mid'] : ['지금 자리에서 버텨요', 'no'];
          why.push('직장 자리(관성) ' + EL_K[m.gw] + ' ' + m.gc + '글자, 재주 자리(식상) ' + EL_K[m.sk] + ' ' + m.sc + '글자예요. ' + (m.sc >= 2 ? '재주로 돈을 만드는 사주라 월급만으로는 그릇이 안 차요.' : m.gc >= 1 ? '조직 안에서 이름을 얻을 때 돈이 따라와요.' : '지금은 옮기는 것보다 자리를 다지는 쪽이 남아요.'));
          say = v[1] === 'ok' ? '조직 안에서 자리를 옮길 때 값이 붙는 사주야. 지금 일한 만큼 못 받는다면 옮길 때를 골라.' : m.sc >= 2 ? '남의 일만 해선 손에 안 남아. 내 일 하나 따로 둬.' : '옮기는 게 답이 아니야. 옮길 때를 고르는 게 답이지.';
        } else {
          var leak = m.bc >= 3 ? '사람' : m.sc >= 2 ? '쓰는 데' : m.jc === 0 ? '없는 그릇' : '때';
          v = [{ '사람':'사람에게 새요', '쓰는 데':'기분에 새요', '없는 그릇':'그릇이 덜 열렸어요', '때':'때를 놓쳐 새요' }[leak], 'mid'];
          why.push({ '사람':'나와 같은 기운(비겁)이 ' + m.bc + '글자예요. 돈이 같이 있는 사람에게 흘러가는 구조예요.', '쓰는 데':'표현하는 기운(식상)이 ' + m.sc + '글자예요. 마음이 동하면 바로 쓰는 쪽으로 돈이 나가요.', '없는 그릇':'돈 자리가 비어 있어서 돈이 머물 곳이 아직 없어요. 그릇을 만드는 해가 따로 와요.', '때':'돈 기운은 있는데 들어오는 달과 쓰는 달이 엇갈려요.' }[leak]);
          say = { '사람':'빌려주고 사 주는 데 돈이 다 나갔지? 이제 네 몫부터 챙겨.', '쓰는 데':'기분 좋은 날 지갑부터 열잖아. 하루만 미뤄도 달라져.', '없는 그릇':'돈 담을 그릇부터 만들어. 그 해는 따로 와.', '때':'들어올 때 쓰고 나갈 때 아끼니까 늘 반대로 가는 거야. 달만 맞추면 바뀌어.' }[leak];
        }
        return { v:v, why:why, say:say };
      },
      half:function(r, m){ return [['돈 부를 때 지니면 좋은 색', EL_TEXT[r.yong].color, 1], ['2027년 돈이 들어오는 달', '○○월, ○○월'], ['지갑을 닫아야 할 달', '○○월'], ['돈이 오는 방향', '○쪽'], ['나한테 돈이 되는 일 1~3위', '○○○ · ○○ · ○○○']]; },
      toc:['내 돈 그릇, 얼마나 큰가요', '돈이 새는 진짜 구멍은 어디인가요', '2027년 열두 달, 언제 벌고 언제 아껴야 하나요', '나한테 돈이 되는 일 1~3위는요', '투자·부업, 움직이기 좋은 해와 조심할 해', '돈을 부르는 방향 · 색 · 사람', '앞으로 10년, 재물 기운이 가장 크게 열리는 때']
    },

    y2027:{ cast:2, title:'2027년, 나는 언제 움직여야 할까', kicker:'2027 풀이', cover:'v2-2027',
      Q:[
        { q:'2027년에 가장 바라는 건 뭐예요?', k:'wish', o:['돈이 붙었으면', '일이 풀렸으면', '좋은 사람이 생겼으면', '몸과 마음이 편했으면'] },
        { q:'올해 2026년은 어땠어요?', k:'now', o:['많이 버거웠어요', '그럭저럭 버텼어요', '생각보다 괜찮았어요', '큰 변화가 있었어요'] },
        { q:'느루에게 딱 하나만 묻는다면요?', k:'ask', o:['2027년, 움직여도 될까요', '2027년에 가장 조심할 건 뭐예요', '2027년엔 좋은 일이 생길까요', '2027년, 몇 월이 제일 좋아요'] }],
      call:function(n, r){ var g = touches(G27, r.yong);
        return [bare(n, '왔구나') + ', 내년 무늬 벌써 보여.', '2027년은 붉은 양의 해, 정미(丁未)년이야. ' + (g ? '모자란 <b>' + EL_K[r.yong] + '</b> 기운이 들어오는 해야.' : '네 사주랑 밀고 당기는 해야.'), '움직일 달은 ' + mask('○○월') + '이야. 거기까지 같이 보자.']; },
      focus:function(r){ return r.yong; },
      read:function(r, b){ return ['2027 정미년 펼치기 · 丁(불) 未(흙)', '내게 필요한 기운 · ' + EL_K[r.yong] + ', 그다음 ' + EL_K[r.hee], '지금 지나는 10년 운 · ' + r.curDaeun.name + ' (' + r.curDaeun.age + '세부터)']; },
      past:function(y, b){ return [y + ' 무렵, 막혔던 일이 한 번 풀린 적 있으세요?', '이 해들은 내게 필요한 ' + EL_K[b.f] + ' 기운이 들어왔던 해예요.']; },
      echo:['역시 그랬지. 2027년에 그 문이 한 번 더 열려.', '그럼 풀린 줄 모르고 지나간 거야. 이번엔 알고 맞이하면 돼.'],
      verdict:function(r, m, ask){
        var why = [], v, say, yg = touches(G27, r.yong), hg = touches(G27, r.hee), dc = DAYBR_27[r.pillars.day.br];
        var sc = (yg ? 2 : 0) + (hg ? 1 : 0) + (dc === '합' ? 1 : 0) - (dc === '충' ? 1 : 0);
        why.push('2027년 정미(丁未)는 불(丁)과 흙(未)의 해예요. 내게 가장 필요한 기운은 ' + EL_K[r.yong] + ', 그다음은 ' + EL_K[r.hee] + '이에요.');
        why.push(yg ? '이 해가 내게 가장 필요한 ' + EL_K[r.yong] + ' 기운을 직접 실어 와요.' : hg ? '가장 필요한 기운은 아니지만, 두 번째로 필요한 ' + EL_K[r.hee] + ' 기운이 들어와요.' : '내게 필요한 기운을 직접 싣고 오는 해는 아니에요.');
        if (dc) why.push('내 일지 ' + r.pillars.day.bh + '와 2027년의 未가 ' + (dc === '합' ? '합(合)을 이뤄요. 나를 끌어 주는 사람이나 자리가 생기기 쉬워요.' : '충(沖)으로 부딪혀요. 집·일·관계 중 하나가 크게 바뀌기 쉬워요.'));
        if (ask === 0){ v = sc >= 2 ? ['움직여요', 'ok'] : sc >= 1 ? ['하반기에 움직여요', 'mid'] : ['준비만 해요', 'no'];
          say = sc >= 2 ? '문 열리는 해야. 준비해 둔 거 꺼내.' : sc >= 1 ? '봄엔 힘 빼. 움직일 달은 뒤에 있어.' : '남들 움직여도 서두르지 마. 이 해는 준비하는 해야.'; }
        else if (ask === 1){ v = dc === '충' ? ['자리 바뀜을 조심해요', 'no'] : m.weak ? ['몸부터 챙겨요', 'mid'] : ['말을 조심해요', 'mid'];
          say = dc === '충' ? '흔들릴 때 급하게 붙잡지 마. 그게 제일 중요해.' : m.weak ? '버티지 말고 쉬어. 그래야 오래 가.' : '맞는 말도 세게 하면 적 생겨. 부드럽게 해.'; }
        else if (ask === 2){ v = sc >= 1 ? ['생겨요', 'ok'] : ['작게 생겨요', 'mid'];
          say = sc >= 1 ? '좋은 일 생겨. 알아보는 눈만 열어 둬.' : '큰 거 한 번보다 작은 좋은 일이 여러 번 와.'; }
        else { v = ['좋은 달이 따로 있어요', sc >= 1 ? 'ok' : 'mid'];
          why.push('열두 달 중 내게 필요한 ' + EL_K[r.yong] + ' 기운이 들어오는 달을 골랐어요. 리포트에서 달마다 점수로 보여 드려요.');
          say = '일 년 내내 애쓸 필요 없어. 힘 줄 달은 두어 달이면 충분해.'; }
        return { v:v, why:why, say:say };
      },
      half:function(r, m){ return [['2027년 나에게 맞는 색', EL_TEXT[r.yong].color, 1], ['가장 좋은 달', '○○월'], ['몸을 낮출 달', '○○월'], ['움직이면 좋은 방향', '○쪽'], ['2027년 나를 끌어 줄 사람의 띠', '○띠 · ○띠']]; },
      toc:['2027년, 나에게 어떤 해인가요', '열두 달 운세, 달마다 흐름으로', '움직일 달과 쉬어 갈 달', '돈 · 일 · 사람, 어디에 힘을 줄까요', '2027년 조심할 사람과 자리', '나를 끌어 줄 귀인의 띠와 방향', '2028년까지 이어지는 흐름']
    },

    love:{ cast:1, title:'내 인연은 언제, 어떤 사람일까', kicker:'인연 풀이', cover:'v2-love',
      Q:[
        { q:'지금 마음은 어디쯤에 있어요?', k:'st', o:['혼자인 지 꽤 됐어요', '마음 가는 사람이 있어요', '연애 중이에요', '헤어진 지 얼마 안 됐어요'] },
        { q:'인연에서 가장 바라는 건 뭐예요?', k:'want', o:['편안하게 기댈 사람', '설레는 연애', '결혼까지 갈 사람', '다시 그 사람'] },
        { q:'적사도령에게 딱 하나만 묻는다면요?', k:'ask', o:['내 인연은 언제 와요', '지금 그 사람, 내 인연이 맞아요', '헤어진 사람, 다시 이어질까요', '왜 연애가 늘 비슷하게 끝나요',
            '결혼은 언제 하게 될까요', '지금 그 사람과 결혼까지 갈까요', '결혼하면 어떤 사람과 살게 될까요', '결혼 전에 조심할 건 뭐예요'],
          /* 2026-12-12 소율: 앞에서 '결혼'을 고르면 마지막 질문도 결혼 쪽으로 */
          pick:function(A){ return A.want === 2 ? [4, 5, 6, 7] : A.want === 3 ? [2, 1, 0, 3] : A.st === 3 ? [2, 0, 3, 1] : A.st === 2 ? [5, 1, 4, 3] : [0, 1, 4, 3]; } }],
      call:function(n, r){ return CALL.dory(n, r); },
      focus:function(r){ var d = r.dEl; return r.input.gender === 'M' ? (d + 2) % 5 : (d + 3) % 5; },
      read:function(r, b){ var d = salCheck('dohwa', r); return ['인연 자리 찾기 · ' + EL_K[b.f] + ' 기운 ' + b.fc + '글자', '배우자 자리(일지) 보기 · ' + r.pillars.day.bh, '도화살 확인 · ' + (d.has.length ? '있음' : '없음')]; },
      past:function(y, b){ return [y + ' 무렵, 마음이 크게 흔들린 사람이 있었나요?', '이 해들은 내 인연 자리(' + EL_K[b.f] + ')가 움직인 해예요.']; },
      echo:['역시 그랬구려. 그 실이 다시 당겨지는 때가 오오.', '그렇다면 그 해엔 마음 대신 자리가 움직였을 것이오. 실은 끊긴 게 아니라 감겨 있었던 거요.'],
      verdict:function(r, m, ask){
        var why = [], v, say, dc = DAYBR_27[r.pillars.day.br], dh = salCheck('dohwa', r).has.length > 0, who = r.input.gender === 'M' ? '아내 자리(재성)' : '남편 자리(관성)';
        why.push('인연을 보는 ' + who + '는 ' + EL_K[m.f] + ' 기운이에요. 내 여덟 글자 중 ' + whereTxt(m) + '.');
        why.push('배우자 자리(일지)는 ' + r.pillars.day.bh + '예요. ' + (dc === '합' ? '2027년의 未와 합(合)을 이뤄, 누군가 들어오기 쉬운 해예요.' : dc === '충' ? '2027년의 未와 충(沖)으로 부딪혀, 관계가 크게 바뀌기 쉬운 해예요.' : '2027년과 크게 부딪히지도 끌어당기지도 않아요.'));
        if (ask === 0){ v = m.hit27 || dc === '합' ? ['2027년에 와요', 'ok'] : ['조금 더 뒤에 와요', 'mid'];
          why.push(m.hit27 ? '2027년이 바로 내 인연 자리(' + EL_K[m.f] + ')를 건드리는 해예요.' : dc === '합' ? '인연 자리를 직접 건드리진 않지만, 배우자 자리가 합으로 열려 사람이 들어오는 해예요.' : '2027년은 인연 자리를 직접 건드리지 않아요. 실이 당겨지는 해는 따로 있어요.');
          say = v[1] === 'ok' ? '이번엔 고개를 들고 다니시오. 실이 당겨지는 해요.' : '서두를 것 없소. 실이 당겨지는 해를 알아 두면 마음이 한결 편할 것이오.'; }
        else if (ask === 1){ /* 그 사람 생일을 모르니 '그 사람이 맞다'고 하지 않는다. 내 쪽(마음을 믿어도 되는지)만 말하고 궁합으로 잇는다 */
          v = m.fc === 0 ? ['조건부터 살펴봐요', 'mid'] : m.fc >= 3 ? ['헷갈릴 만해요', 'mid'] : ['내 마음은 믿어도 돼요', 'ok'];
          why.push(m.fc === 0 ? '인연 자리가 비어 있으면, 마음보다 조건으로 사람을 고르기 쉬워요.' : m.fc >= 3 ? '인연 기운이 ' + m.fc + '글자로 많아요. 다가오는 사람이 많아 오히려 고르기 어려워요.' : '인연 기운이 알맞게 있어요. 끌리는 마음을 믿어도 되는 사주예요.');
          say = v[1] === 'ok' ? '그대 마음은 쉽게 흔들리지 않는 사주요. 그 사람이 맞는지는 그 사람 생일로 궁합을 봐야 또렷해지오.' : m.fc === 0 ? '마음보다 조건이 먼저 움직인 건 아닌지 살펴보시오. 그 사람 생일을 알면 더 또렷해지오.' : '실이 여러 갈래라 헷갈리는 것이오. 그 사람 생일을 알면 더 또렷해지오.'; }
        else if (ask === 2){ v = dc === '합' ? ['다시 이어질 틈이 와요', 'ok'] : dc === '충' ? ['이번엔 놓아야 해요', 'no'] : ['먼저 연락은 아니에요', 'mid'];
          say = dc === '합' ? '끊긴 줄 알았던 실이 2027년에 한 번 당겨지오. 그때를 놓치지 마시오.' : dc === '충' ? '놓아야 새 실이 들어오오. 붙잡을수록 엉키는 해요.' : '먼저 당기면 실이 끊어질 수 있소. 기다리는 쪽이 이기는 인연이오.'; }
        else if (ask >= 4){
          var y0 = xqY0(), b = brIdx(r.pillars.day.bh), wy = [];
          for (var y = y0; y <= y0 + 8 && wy.length < 2; y++){ var g = yearGZ(y), rl = yrRel(b, g.br); if (rl !== '충' && (rl === '합' || rl === '삼합' || touches(g, m.f))) wy.push(y); }
          var near = wy.length && wy[0] <= y0 + 2;
          if (ask === 4){ v = near ? ['3년 안에 열리오', 'ok'] : wy.length ? ['조금 더 뒤에 열리오', 'mid'] : ['서두르지 마시오', 'mid'];
            why.push('결혼 기운은 인연 자리(' + EL_K[m.f] + ')가 들어오거나 배우자 자리(' + r.pillars.day.bh + ')와 합이 드는 해에 열려요. 앞으로 9년 중 그런 해가 ' + wy.length + '번 있어요.');
            say = near ? '문이 가까이 와 있소. 그 해에 만나는 사람을 가볍게 넘기지 마시오.' : '아직 문 앞은 아니오. 그 사이 나를 먼저 단단히 하시오.'; }
          else if (ask === 5){ v = m.fc >= 1 && dc !== '충' ? ['오래 갈 힘은 있소', 'ok'] : dc === '충' ? ['서두르면 엉키오', 'no'] : ['더 지켜보시오', 'mid'];
            why.push(dc === '충' ? '2027년이 배우자 자리와 부딪혀, 결혼 같은 큰 약속은 흔들리기 쉬운 해예요.' : m.fc >= 1 ? '인연 자리가 ' + m.fc + '글자 있어, 한 사람과 오래 가는 힘이 있어요.' : '인연 자리가 비어 있어, 마음보다 조건으로 결정하기 쉬워요.');
            say = v[1] === 'ok' ? '그대 쪽엔 한 사람과 오래 가는 힘이 있소. 그 사람과의 실은 그 사람 생일로 궁합을 봐야 알 수 있소.' : v[1] === 'no' ? '날을 잡더라도 한 해 미루는 쪽이 낫소.' : '그 사람 생일을 알면 더 또렷이 보이오. 궁합부터 보시오.'; }
          else if (ask === 6){ var T = ['곧고 앞장서는 사람', '밝고 표현이 많은 사람', '듬직하고 믿음직한 사람', '분명하고 원칙 있는 사람', '깊고 생각이 많은 사람'][m.f];
            v = [T, 'ok']; why.push('배우자를 보는 인연 자리가 ' + EL_K[m.f] + ' 기운이에요. ' + EL_K[m.f] + ' 기운이 강한 사람과 살게 되기 쉬워요.');
            say = '처음엔 끌리지 않아도, 곁에 오래 두면 편한 사람이 그대 짝이오.'; }
          else { var q7 = m.bc >= 3 ? 0 : m.sc >= 2 ? 1 : dh ? 2 : 3;
            v = [['내 고집을 조심하시오', '말을 조심하시오', '곁눈질을 조심하시오', '혼자 결정하지 마시오'][q7], 'mid'];
            why.push(['나와 같은 기운(비겁)이 ' + m.bc + '글자예요. 내 뜻대로 하려다 부딪히기 쉬워요.', '표현하는 기운(식상)이 ' + m.sc + '글자예요. 서운한 말이 큰 다툼이 되기 쉬워요.', '도화가 있어 사람이 끊이지 않아요. 결혼 앞에서는 선을 분명히 해야 해요.', '인연 자리가 조용해 속마음을 잘 안 꺼내요. 혼자 정하면 오해가 쌓여요.'][q7]);
            say = ['져 주는 것이 이기는 것이오.', '하루 묵혔다 말하시오. 그것이면 충분하오.', '마음이 정해졌다면 문을 닫으시오.', '작은 일도 함께 정하시오. 그것이 혼인의 시작이오.'][q7]; }
        }
        else { var p = m.bc >= 3 ? 0 : m.sc >= 2 ? 1 : dh ? 2 : 3;
          v = [['내가 먼저 지쳐요', '말이 앞서요', '사람이 너무 많아요', '고르는 눈이 높아요'][p], 'mid'];
          why.push(['나와 같은 기운(비겁)이 ' + m.bc + '글자예요. 내 고집이 세서 맞춰 주다 먼저 지쳐요.', '표현하는 기운(식상)이 ' + m.sc + '글자예요. 서운한 말이 관계를 먼저 끝내요.', '도화가 있어 사람이 끊이지 않아요. 그래서 한 사람에게 오래 머물기 어려워요.', '인연 자리가 ' + m.fc + '글자로 조용해요. 쉽게 마음을 안 여는 만큼 오래 비어 있기 쉬워요.'][p]);
          say = ['맞춰 주는 다정함이 길어지면 먼저 지치오. 나를 챙기는 것도 연애요.', '서운한 말 한마디가 실을 끊기 쉽소. 하루 묵혔다 말해 보시오.', '실이 많으면 엉키기 쉽소. 한 사람에게 머무는 연습이 필요하오.', '문을 조금만 더 열어 두시오. 들어올 사람이 있소.'][p]; }
        return { v:v, why:why, say:say };
      },
      half:function(r, m){ return [['나와 맞는 사람의 기운', EL_K[m.f] + ' 기운이 강한 사람', 1], ['인연이 오는 해', '0000년'], ['처음 만나는 곳', '○○ · ○○'], ['그 사람의 띠', '○띠 · ○띠'], ['고백하기 좋은 달', '○○월']]; },
      toc:['내 인연 기운이 열리는 해와 달', '나와 잘 맞는 사람의 성격', '어디서 만나기 쉬운가요', '나와 맞는 띠, 조심할 띠', '내 연애가 늘 비슷하게 끝나는 이유', '결혼 운이 열리는 때', '인연을 당기는 색과 방향']
    },

    /* 평생 사주 (2026-12-10 열림, 19,900원). '정통 사주 풀이(여덟 글자 하나하나)'는 1장으로 합침 */
    life:{ cast:0, title:'타고난 내 운, 전부 펼치기', kicker:'평생 사주', cover:'v2-life',
      Q:[
        { q:'요즘 나에 대해 가장 궁금한 건 뭐예요?', k:'cur', o:['나는 어떤 사람인지', '나한테 맞는 일', '앞으로 10년의 흐름', '왜 늘 비슷한 일이 반복되는지'] },
        { q:'사람들 속에서 나는 어떤 편이에요?', k:'me', o:['앞에 나서는 편', '조용히 지켜보는 편', '분위기를 맞추는 편', '혼자가 편한 편'] },
        { q:'천계신녀에게 딱 하나만 묻는다면요?', k:'ask', o:['나는 어떤 사람이에요', '나한테 맞는 길은 뭐예요', '내 인생의 큰 전환점은 언제예요', '왜 늘 비슷한 선택을 할까요'] }],
      call:function(n, r){ var I = ILGAN[r.pillars.day.stem];
        return [n + ', 태어난 날의 별자리를 펼쳐 두었어요.', '나를 뜻하는 글자는 <b>' + I.t + '</b>, ' + I.img + '예요.', '인생이 가장 크게 열리는 10년은 ' + mask('○○세') + '부터예요. 거기까지 같이 볼게요.']; },
      focus:function(r){ return r.yong; },
      read:function(r, b){ var I = ILGAN[r.pillars.day.stem]; return ['나를 뜻하는 글자 읽기 · ' + I.t, '타고난 힘 · ' + r.strength, '대운 열 개 펼치기 · ' + r.daeun[0].age + '세부터 10년씩']; },
      past:function(y, b){ return [y + ' 무렵, 삶의 방향이 한 번 크게 바뀐 적 있으세요?', '이 해들은 내게 가장 필요한 ' + EL_K[b.f] + ' 기운이 들어왔던 해예요.']; },
      echo:['', ''],
      verdict:function(r, m, ask){
        var I = ILGAN[r.pillars.day.stem], d = r.dEl, why = [], v, say;
        why.push('나를 뜻하는 글자(일간)는 ' + I.t + ', ' + I.img + '예요. 키워드는 ' + I.kw.join(' · ') + '예요.');
        why.push('타고난 힘은 ' + r.strength + '이에요. 내게 가장 필요한 기운은 ' + EL_K[r.yong] + ', 그다음은 ' + EL_K[r.hee] + '이에요.');
        if (ask === 0){
          v = [I.kw[0] + ' · ' + I.kw[1] + '의 사람', 'ok'];
          say = ['먼저 길을 내고 사람을 모으는 사람이에요. 굽혀야 할 때 잠깐 굽히면 더 멀리 가요.', '사람 마음을 밝히고 데우는 사람이에요. 시작한 불씨를 끝까지 지키는 게 숙제예요.', '흔들리지 않는 중심이 있는 사람이에요. 결정할 때만 조금 더 빨라지면 돼요.', '기준이 분명하고 정확한 사람이에요. 나에게도 조금만 너그러워지면 훨씬 편해져요.', '흐름을 읽고 깊이 생각하는 사람이에요. 생각을 글로 꺼내 두면 마음이 가벼워져요.'][d];
        } else if (ask === 1){
          v = [['세우고 키우는 일', '드러내고 알리는 일', '믿음으로 잇는 일', '정확하게 다듬는 일', '흐름을 읽는 일'][d], 'ok'];
          why.push('재주 자리(식상) ' + EL_K[m.sk] + ' ' + m.sc + '글자, 일 자리(관성) ' + EL_K[m.gw] + ' ' + m.gc + '글자예요. ' + (m.sc >= 2 ? '내 손으로 만들어 보여 주는 일에서 힘이 나요.' : m.gc >= 2 ? '조직 안에서 책임을 맡을 때 이름이 나요.' : '한 가지를 오래 깊게 할 때 길이 보여요.'));
          say = m.sc >= 2 ? '남이 정한 틀보다 내 방식으로 하는 일이 오래 가요.' : m.gc >= 2 ? '맡은 자리가 커질수록 오히려 편해지는 사주예요.' : '빨리 바꾸는 것보다 한 우물을 깊게 파는 쪽이 남아요.';
        } else if (ask === 2){
          var nd = null; r.daeun.forEach(function(x){ if (!nd && x.age > r.ageK) nd = x; });
          v = [nd ? nd.age + '세 무렵 문이 바뀌어요' : '지금 대운 안에 있어요', 'ok'];
          why.push('대운은 10년마다 바뀌는 큰 흐름이에요. 지금은 ' + (r.curDaeun ? r.curDaeun.name + ' 대운(' + r.curDaeun.age + '세부터)' : '첫 대운 전') + '이에요.' + (nd ? ' 다음은 ' + nd.name + ' 대운, ' + nd.age + '세부터예요.' : ''));
          say = '대운이 바뀌기 1~2년 전부터 마음이 먼저 흔들려요. 그때 서두르지 않는 게 가장 중요해요.';
        } else {
          var ic = r.cnt[(d + 4) % 5], p = m.bc >= 3 ? 0 : m.sc >= 2 ? 1 : ic >= 3 ? 2 : 3;
          v = [['내 고집이 길을 정해요', '마음이 먼저 움직여요', '생각이 오래 머물러요', '익숙한 쪽을 골라요'][p], 'mid'];
          why.push(['나와 같은 기운(비겁)이 ' + m.bc + '글자예요. 남의 말보다 내 판단을 따르는 힘이 커요.', '표현하는 기운(식상)이 ' + m.sc + '글자예요. 마음이 동하면 계산보다 먼저 움직여요.', '생각하는 기운(인성)이 ' + ic + '글자예요. 고민이 길어지는 동안 기회가 지나가기 쉬워요.', '한쪽으로 크게 치우친 기운이 없어요. 그래서 새 길보다 아는 길을 고르기 쉬워요.'][p]);
          say = ['고집은 힘이에요. 다만 한 번은 다른 사람 말대로 해 보세요. 길이 하나 더 생겨요.', '마음이 먼저 가는 건 장점이에요. 큰 결정만 하루 묵혀 보세요.', '생각이 깊은 건 장점이에요. 고민 기한을 정해 두면 같은 자리를 덜 맴돌아요.', '익숙한 길이 나쁜 건 아니에요. 일 년에 한 번은 낯선 선택을 해 보세요.'][p];
        }
        return { v:v, why:why, say:say };
      },
      half:function(r, m){ return [['나를 살리는 색', EL_TEXT[r.yong].color, 1], ['인생이 가장 크게 열리는 대운', '○○세부터'], ['나한테 맞는 일 1~3위', '○○ · ○○ · ○○'], ['평생 조심할 해', '○○○○년'], ['나를 돕는 사람의 띠', '○띠 · ○띠']]; },
      toc:['내 여덟 글자, 한 글자씩 읽기', '타고난 성격과 마음의 결', '나를 살리는 기운, 나를 지치게 하는 기운', '일과 재능, 나한테 맞는 길', '돈을 대하는 방식과 재물 그릇', '사람과 인연, 나와 맞는 관계', '10년마다 바뀌는 인생 흐름과 큰 전환점', '지금 지나는 10년과 앞으로 10년', '평생 곁에 두면 좋은 색 · 방향 · 습관']
    },

    /* 고민 하나 (2026-12-10 열림, 2,900원). 질문마다 따로 결제·보관. 직접 쓴 질문은 서버가 다시 검사(textcheck) */
    one:{ cast:0, title:'고민 하나, 시기까지 풀이', kicker:'고민 하나', cover:'v2-one',
      Q:[
        { q:'어떤 고민이에요?', k:'cat', o:ONE_CAT },
        { q:'언제쯤 답이 필요해요?', k:'when', o:['이번 달 안에', '2027년 안에', '1~2년 안에', '길게 보고 있어요'] },
        { q:'천계신녀에게 딱 하나만 묻는다면요?', k:'ask', free:1, get o(){ return ONE_Q[fAns('one').cat || 0]; } }],
      call:function(n, r){ return CALL.reader(n, r); },
      focus:function(r){ var A = fAns('one'), d = r.dEl; return [(d + 2) % 5, r.input.gender === 'M' ? (d + 2) % 5 : (d + 3) % 5, d, r.yong, r.yong, (d + 4) % 5, r.input.gender === 'M' ? (d + 3) % 5 : (d + 1) % 5][A.cat || 0]; },
      read:function(r, b){ return ['고민과 닿은 기운 찾기 · ' + EL_K[b.f] + ' ' + b.fc + '글자', '지금 지나는 10년 운 · ' + (r.curDaeun ? r.curDaeun.name + ' (' + r.curDaeun.age + '세부터)' : '첫 대운 전'), '2027 정미년과 맞대 보기']; },
      past:function(y, b){ return [y + ' 무렵, 비슷한 고민이 한 번 풀린 적 있으세요?', '이 해들은 이 고민과 닿은 ' + EL_K[b.f] + ' 기운이 움직인 해예요.']; },
      echo:['', ''],
      verdict:function(r, m, ask){
        var A = fAns('one'), q = askOf(FL.one, A), dc = DAYBR_27[r.pillars.day.br], why = [], v, say;
        var sc = (m.hit27 ? 1 : 0) + (m.help27 ? 2 : 0) + (dc === '합' ? 1 : 0) - (dc === '충' ? 1 : 0);
        why.push('이 고민과 닿은 기운은 ' + EL_K[m.f] + '이에요. 내 여덟 글자 중 ' + whereTxt(m) + '.');
        why.push('2027년 정미(丁未)는 불과 흙의 해예요. ' + (m.help27 ? '내게 가장 필요한 ' + EL_K[r.yong] + ' 기운이 들어와요.' : m.hit27 ? '이 고민과 닿은 기운을 직접 건드려요.' : '이 고민을 직접 건드리진 않아요.') + (dc ? ' 내 일지와 ' + (dc === '합' ? '합(合)을 이뤄 도와주는 사람이 생기기 쉬워요.' : '충(沖)으로 부딪혀 자리가 크게 바뀌기 쉬워요.') : ''));
        why.push('타고난 힘은 ' + r.strength + '이에요. ' + (m.weak ? '혼자 밀어붙이기보다 도움을 받을 때 잘 풀려요.' : '스스로 밀고 나갈 힘이 있어요.'));
        if (/언제|끝나/.test(q)){ v = sc >= 1 ? ['2027년에 풀리기 시작해요', 'ok'] : ['조금 더 걸려요', 'mid'];
          say = sc >= 1 ? '끝이 보이는 때가 와요. 그때까지는 버티는 힘을 아껴 두세요.' : '서두르지 않아도 돼요. 풀리는 해가 따로 있어요.'; }
        else if (/왜/.test(q)){ v = ['뿌리가 보여요', 'mid'];
          say = '이 마음은 갑자기 생긴 게 아니에요. 어디서 왔는지 알면 훨씬 가벼워져요.'; }
        else if (/어느 쪽/.test(q)){ v = ['결이 보여요', 'mid'];
          say = '아이가 타고난 결은 아이 생일로 봐야 또렷해요. 여기서는 부모인 내가 어느 쪽으로 힘을 실어 줄 수 있는지 짚어 드려요.'; }
        else if (/그 사람|이 사람/.test(q)){ /* 상대 생일을 모르니 상대를 판정하지 않는다: 내 쪽 흐름만 */
          v = sc >= 2 ? ['내 쪽 흐름은 열려 있어요', 'ok'] : sc >= 1 ? ['때를 골라 다가가요', 'mid'] : ['조금 기다려요', 'no'];
          say = (sc >= 1 ? '내 흐름은 움직여도 되는 쪽이에요. ' : '지금은 내 힘을 모아 둘 때예요. ') + '그 사람 마음은 그 사람 생일로 궁합을 봐야 또렷해져요.'; }
        else { v = sc >= 2 ? ['해도 되는 쪽이에요', 'ok'] : sc >= 1 ? ['때를 골라서 해요', 'mid'] : ['조금 기다려요', 'no'];
          say = sc >= 2 ? '흐름이 등을 밀어 주는 때예요. 준비해 둔 걸 꺼내도 좋아요.' : sc >= 1 ? '하는 쪽이에요. 다만 언제 하느냐가 결과를 바꿔요.' : '지금은 힘을 모아 두는 때예요. 움직일 때는 따로 와요.'; }
        return { v:v, why:why, say:say };
      },
      half:function(r, m){ var R = FL.one.verdict(r, m); return [['답의 방향', R.v[0], 1], ['움직이기 좋은 때', '0000년 ○월'], ['피해야 할 때', '○○월'], ['지금 해 볼 일 하나', '○○○○○']]; },
      toc:['한 줄 답과 그렇게 본 이유', '내 사주로 보는 이 고민의 뿌리', '움직이기 좋은 때와 피할 때', '지금 해 볼 일 하나']
    }
  };
  function askOf(F, A){ return A.ask === -1 ? (A.txt || '') : F.Q[2].o[A.ask]; }
  /* 궁합은 흐름이 따로(V.duo). 목차·결제 시트용 정보만 */
  var FL_DUO = { cast:1, title:'우리 둘 궁합', toc:['우리 둘, 어떤 궁합인가요', '서로에게 끌린 이유', '자주 부딪히는 지점과 그 달', '두 사람이 가까워지는 해', '결혼까지 간다면 언제가 좋을까요', '다툼이 생길 때 먼저 할 말', '오래 가는 두 사람의 약속 하나'] };
  function fAns(k){ return ls('v2_f_' + k) || (k === 'money' ? ls('v2_money') : null) || {}; }
  function chart(r, lit){
    var ks = ['hour', 'day', 'month', 'year'], n = 0;
    return '<div class="mchart" aria-label="내 여덟 글자">' + ks.map(function(k){
      var p = r.pillars[k];
      var cell = function(ch, el){ var on = n++ < lit; return '<span class="g' + (on && ch ? ' on e' + el : '') + '">' + (on && ch ? ch : '·') + '</span>'; };
      return '<span class="col"><small>' + { hour:'시', day:'일', month:'월', year:'년' }[k] + '</small>' + cell(p && p.sh, p && p.sEl) + cell(p && p.bh, p && p.bEl) + '</span>';
    }).join('') + '</div>';
  }
  /* ---------------- 2026-12-12 소율: 캐릭터마다 결제 앞 한마디 (무료 끝 cut · 결제 버튼 위 cta · 결제 시트 sheet) ----------------
     말투는 캐릭터 그대로(천계신녀 해요체 · 적사도령 하오체 · 느루 반말 · 야화 구미호 · 우니조아 다정).
     지키는 선: 거짓 기한('이 창이 사라지면'), 결제로 운명이 바뀐다는 말, 겁주기는 쓰지 않는다. 기한은 진짜(출시가 1/31)만 */
  /* 2026-12-13 소율: 결제 앞 멘트를 세게 — "니 ○○하고 싶으면, 결제해라" 꼴을 캐릭터마다 자기 말투로.
     (12-09 '다정한 해요체' 지시보다 이번 요청이 우선. 단 결제로 운명이 '확정'된다는 약속·가짜 기한은 넣지 않는다)
     cut = 무료 끝 · cta = 결제 버튼 위 · sheet = 결제 시트 · bar = 대화 무료 끝 띠 · pass = 대화 이용권 시트 */
  /* 2026-12-20 소율: "결제해." 같은 대놓고 미는 말투를 전부 덜 직접적인 말로 — 돈 얘기 대신 '펼쳐 볼래요 · 끝까지 들려줄게요' 꼴.
     캐릭터 말투(해요체 · 하오체 · 반말 · 구미호 · 다정)는 그대로, '결제 · 값을 치러 · 돈 내' 같은 낱말은 대사에 쓰지 않는다(버튼 · 안내문은 예외) */
  var PUSH = [
    { cut:['여기까지가 별가루가 비춘 첫 장이에요. 다음 장은… 함께 넘겨 볼까요?', '당신 인생의 문이 열리는 해, 저는 이미 봤어요. 말해 줄까요, 말까요?', '같은 자리를 또 맴돌고 있죠. 이유는 다음 장에 적혀 있어요.'],
      cta:['당신 사주의 흐름, 끝까지 같이 따라가 봐요.', '기회를 잡으려면 어느 해인지부터 알아야 해요. 그 해를 펼쳐 볼게요.', '당신 천 년 운세가 궁금하다면, 끝까지 따라와요.', '더는 같은 선택으로 후회하지 않도록, 남은 장을 마저 읽어 드릴게요.'],
      sheet:['여덟 글자 전부, 하나도 빼지 않고 읽어 줄게요.', '펼치는 순간부터 끝까지 제가 곁에서 읽어요. 결정은 당신 몫이에요.'],
      bar:['더 묻고 싶다면, 별가루를 조금 더 뿌려 볼까요?', '오늘 거울은 여기까지예요. 이야기를 이어 가고 싶다면 불러 주세요.'],
      pass:['물을 게 아직 많죠? 이용권이 있으면 별가루가 마를 때까지 읽어 줄게요.', '하나 물을 때마다 망설이지 않아도 돼요. 마음껏 물어요.'] },
    { cut:['여기까지만 보여 주겠소. 매듭이 어디서 풀리는지는 다음 장에 있소.', '그 사람과의 실, 당길 때와 놓을 때가 따로 있소. 그건 다음 장에서 말해 주겠소.', '인연이 오는 해를 모르면, 와도 스쳐 지나가오.'],
      cta:['그 인연을 붙잡고 싶다면, 남은 매듭까지 함께 보시오.', '더는 엇갈리지 않도록, 끝까지 펼쳐 보겠소.', '붉은 실 끝에 누가 있는지, 마저 따라가 보겠소?', '또 혼자 울지 않도록, 매듭 짓는 법까지 들려주겠소.'],
      sheet:['매듭은 내가 지어 두겠소. 그대는 끝까지 읽기만 하시오.', '실 끝까지, 한 올도 빼지 않고 풀어 주겠소.'],
      bar:['오늘 매듭은 여기까지요. 더 풀고 싶으면 다시 불러 주시오.', '아직 물을 게 남았다면, 실을 조금 더 이어 보겠소.'],
      pass:['그대 물음이 끝날 때까지 실을 붙잡고 있겠소.', '한 번 묻고 돌아설 거요? 이레(7일) 동안이면 끝까지 같이 가 주겠소.'] },
    { cut:['여기까지가 맛보기야. 돈 들어오는 달은 다음 장에 있어.', '돈 새는 구멍, 계속 그대로 둘 거야?', '네 그릇 크기는 봤지? 언제 채워지는지는 다음 장이야.'],
      cta:['돈 붙는 때, 같이 짚어 보자.', '통장 보고 한숨 쉬는 거, 이제 그만하자. 끝까지 봐.', '기회 오는 달 모르고 지나가면 아깝잖아. 마저 보자.', '네 돈 그릇 키우는 법, 끝까지 알려 줄게.'],
      sheet:['달마다 할 일까지 다 적어 놨어.', '읽고 나면 뭘 해야 할지 딱 보여. 같이 보자.'],
      bar:['더 물어볼 거면 이용권으로 이어 가자.', '오늘은 여기까지. 더 얘기하고 싶으면 불러.'],
      pass:['물어볼 거 많잖아. 7일이면 넉넉하게 다 물어봐.', '하나씩 끊어 묻지 말고, 이어서 다 물어봐.'] },
    { cut:['후후… 꿈은 여기까지만 비춰 줄게요.', '이 꿈이 맞아떨어지는 날이 있어요… 그날은 다음 장에 적혀 있죠.', '당신, 이 꿈이 왜 찾아왔는지 궁금하지 않아요…?'],
      cta:['거울 속 끝을 보고 싶으면… 펼쳐 봐요.', '후후… 궁금하죠? 지금 같이 들여다봐요.', '같은 꿈에 또 휘둘리지 않도록… 끝까지 비춰 줄게요.', '그 꿈이 현실이 되기 전에… 알아 두는 게 좋아요.'],
      sheet:['거울 속 이야기, 하나도 빼지 않고 들려줄게요…', '끝까지 비춰 줄게요… 후후.'],
      bar:['오늘 거울은 여기까지예요… 더 보고 싶으면 다시 불러요.', '꿈 이야기가 더 남았죠…? 조금 더 이어 볼까요.'],
      pass:['밤새 물어도 괜찮아요… 이용권만 있다면. 후후.', '꿈은 하룻밤에 하나만 오지 않아요… 이레 동안 들어 줄게요.'] },
    { cut:['여기까지가 무료예요! 진짜 중요한 건 다음 장에 있어요.', '우니가 숨겨 둔 페이지가 아직 남았어요.', '조아가 접어 둔 장, 펼쳐 볼래요?'],
      cta:['오늘의 행운을 진짜로 붙잡고 싶으면, 같이 열어 봐요!', '궁금한 거 참지 말아요. 같이 펼쳐요!', '운 탓만 하지 않게, 끝까지 같이 봐요!'],
      sheet:['끝까지 같이 봐요!', '보관 코드로 언제든 다시 볼 수 있어요.'],
      bar:['오늘 무료 대화는 끝! 더 얘기하고 싶으면 이용권으로 이어 가요.', '조아가 더 듣고 싶대요. 조금 더 얘기할래요?'],
      pass:['이용권 있으면 하루 종일 우니·조아랑 수다 떨어요!', '7일이면 조아가 매일 복주머니 들고 와요!'] }];
  function passPush(ci, sit){ return pushLine(ci, sit); }
  function pushLine(ci, sit){ var L = (PUSH[ci] || PUSH[4])[sit]; return L[SHARE.seedHash(today() + '|' + ci + sit + location.hash) % L.length]; }
  function pushHTML(ci, sit){ var c = CAST[ci] || CAST[4]; return '<div class="push p-' + sit + '" style="--acc:var(--c-' + c.id + ')">' + av(c) + '<p><small>' + esc(c.short) + '</small>' + esc(pushLine(ci, sit)) + '</p></div>'; }

  /* ---------------- 이벤트 캐릭터 '마고할매' (이름은 제안) — 토정비결 · 평생 사주 ----------------
     인트로: 촛불 · 향 연기 속에서 할매가 나와 대사를 친다(탭하면 다음 줄). 하루 한 번(v2_mago {key:날짜}), 언제든 건너뛰기.
     말투는 거칠고 세게, 그래도 거짓 기한·협박은 없다. 그림이 오기 전엔 麻姑 엠블럼 → 그림이 오면 MG_IMG = true */
  var MG_IMG = true;   /* 12-13 Sunburst 그림 도착 */
  /* 2026-12-13 소율: '할매가 있다는 걸 홈에도' — 마고할매 = 이벤트 할머니. 토정비결과 평생 사주에 하루 한 번 나와
     숨은 달 · 숨은 해를 짚어 주고, 가끔(닫으면 2~6일 뒤) 이벤트로 출몰한다. 홈엔 소개 카드로 */
  function magoHome(){
    /* 2026-12-13 소율: 할매는 유료 담당. 세고 직설적으로. '가볍게 즐기기'의 살 · 귀인은 여기로 옮겨 '마고할매의 방'(유료 둘)으로 만든다.
       말투는 세게 하되 거짓 기한은 안 쓴다 — '해 바뀌기 전에 막아라'처럼 실제로 2027년에 걸린 말만 */
    var me = getMe(), r = calc(me), sm = r ? samjae(r) : null, A = r ? salAll(r).filter(function(o){ return o.w > 0; }) : [];
    var say = !r ? '“생일도 안 넣고 할매를 찾냐. 넣고 와라. 네 살부터 짚어 주마.”'
      : sm && sm.on ? '“' + esc(bare(callName(me), '야')) + ', 너 2027년이 ' + sm.kind + '이다. 해 바뀌기 전에 막아라. 놓치면 그 해는 그냥 맞는 거다.”'
      : A.length ? '“' + esc(bare(callName(me), '야')) + ', 네 사주에 살이 ' + A.length + '개 끼었다. 제일 센 놈은 공짜로 짚어 주마. 나머지도 들어 볼 테냐.”'
      : '“살 없다고 좋아하지 마라. 해마다 들어오는 형은 피해 못 간다.”';
    var items = [['#/sal', '살풀이 · 삼재 · 2027 위험한 달', '공망 · 이별살 · 형살 · 삼재, 조심할 달, 할매 처방, 살막이 부적', V2P.salp, owned('salp'), '제일 센 살은 무료', 'ic-charm', '50% 60%'],
      ['#/tj', '2027 토정비결 상세', '달별 상세 · 좋은 달 순위 · 할매 처방', V2P.tj, owned('tj'), '괘와 총평은 무료', 'v2-2027', '50% 62%']];
    /* 2026-12-23 소율: 할매 말과 풀이로 가는 카드가 똑같은 상자로 보였음 → 말 = 할매 그림에서 나온 밝은 말풍선, 풀이 = 그림이 붙은 어두운 목록 한 장 */
    return '<section class="sec mgx"><div class="mgxs">' + img('v2-mago', '마고할매', 'object-position:50% 12%') +
      '<h2 class="h2">마고할매가<br>기다린다</h2></div>' +
      '<p class="mgxq">' + say.replace(/^“|”$/g, '') + '</p>' +
      '<div class="mgxl">' + items.map(function(x){ return '<a href="' + (r ? x[0] : '#/birth?next=' + x[0].slice(2)) + '">' + img(x[6], '', 'object-position:' + x[7]) +
        '<span class="tx"><b>' + x[1] + '</b><small>' + x[2] + '</small><span class="pr">' + (x[4] ? '열려 있음' : x[5] + ', 상세 <em>' + wonS(x[3]) + '</em>') + '</span></span>' + ARR + '</a>'; }).join('') + '</div></section>';
  }
  /* 삼재: 연지 삼합으로 정한다. 신자진 → 인묘진 해, 해묘미 → 사오미 해, 인오술 → 신유술 해, 사유축 → 해자축 해. 세 해를 들 · 눌 · 날삼재라 한다 */
  function samjae(r){
    var yb = r.pillars.year && r.pillars.year.bh ? brIdx(r.pillars.year.bh) : -1; if (yb < 0) return null;
    var g = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]], start = [2, 5, 8, 11], gi = 0, b27 = 7, on27 = 0;
    for (var i = 0; i < 4; i++){ if (g[i].indexOf(yb) > -1) gi = i; if ((b27 - start[i] + 12) % 12 < 3) on27 = i; }
    var st = start[gi], off = (b27 - st + 12) % 12, kinds = ['들삼재', '눌삼재', '날삼재'];
    var yrs = [0, 1, 2].map(function(k){ var b = (st + k) % 12, y = 2024 + ((b - 4 + 12) % 12); if (y < 2025) y += 12; return { y:y, k:kinds[k] }; });
    return { on:off < 3, kind:off < 3 ? kinds[off] : '', yrs:yrs, ttis:g[on27].map(function(b){ return TTI[b]; }) };   /* ttis = 2027년 삼재 띠(누가 보든 같음). 2026-12-25: 보는 사람 본인의 띠 묶음이 나오던 오류 수정 */
  }
  /* 2027 위험한 달: 2027 월지(인월 2월 ~ 축월 다음 해 1월)가 내 일지 · 연지와 충(沖)이거나 형(刑)이면 조심할 달 */
  function danger27(r){
    var db = brIdx(r.pillars.day.bh), yb = r.pillars.year && r.pillars.year.bh ? brIdx(r.pillars.year.bh) : -1, out = [];
    var HY = { 2:[5], 5:[8], 8:[2], 1:[10], 10:[7], 7:[1], 0:[3], 3:[0], 4:[4], 6:[6], 9:[9], 11:[11] };
    for (var k = 0; k < 12; k++){ var mb = (2 + k) % 12, why = '';
      if (db > -1 && (mb + 6) % 12 === db) why = '내 자리(일지)와 부딪히는 달'; else if (yb > -1 && (mb + 6) % 12 === yb) why = '집안 · 뿌리 자리(연지)와 부딪히는 달';
      else if (db > -1 && HY[mb] && HY[mb].indexOf(db) > -1) why = '내 자리와 형(刑)이 걸리는 달';
      if (why) out.push({ m:k === 11 ? '2028년 1월' : (k + 2) + '월', why:why }); }
    return out;
  }
  function mgAv(big){ return '<span class="av mgav' + (big ? ' big' : '') + '">' + (MG_IMG ? img('v2-face-mago', '') : '<b aria-hidden="true">麻姑</b>') + '</span>'; }
  function magoLines(key, me, r){
    var nb = bare(callName(me), '야'), I = ILGAN[r.pillars.day.stem], P = ['year', 'month', 'day', 'hour'].map(function(k){ return r.pillars[k] ? r.pillars[k].hanja : ''; }).filter(Boolean);
    if (key === 'tj'){ var T = tjCalc(r), S = TJ_SANG[T.sang], ord = T.months.slice().sort(function(a, b){ return b.sc - a.sc; });
      return [{ t:'그래, 들어왔냐. 잘 왔다.' }, { t:nb + ', 2027년 괘를 뽑아 왔다.', big:T.no + '괘', fx:1 }, { t:'“' + S.head + '”… 이게 네 2027년이다.' },
        { t:'좋은 달이 셋, 조심할 달이 둘이다. 하나는 ' + ord[0].m + '월이고.', big:'<i class="mgq">?월</i><i class="mgq">?월</i>', fx:1 }, { t:'나머지는 지금 펼쳐 주마. 눈 크게 뜨고 끝까지 봐라.', end:'펼쳐 봐요' }]; }
    return [{ t:'그래, 들어왔냐. 잘 왔다.' }, { t:nb + ', 여덟 글자를 들고 왔구먼. 어디 보자.', big:P.join(' '), fx:1 }, { t:I.t + '… ' + I.img + '로구나. ' + I.kw[0] + ', ' + I.kw[1] + '. 맞지?' },
      { t:'네 인생에 문이 크게 한 번 열리는 해가 있다.', big:'<i class="mgq">??세</i>', fx:1 }, { t:'그걸 모르고 지나가면 또 같은 자리를 맴돈다. 끝까지 따라와라.', end:'따라가기' }];
  }
  function showMago(key, cb){
    var me = getMe(), r = calc(me); if (!r) return false;
    var S = ls('v2_mago') || {}; if (S[key] === today() || document.querySelector('.mgov')) return false;
    S[key] = today(); ls('v2_mago', S);
    var L = magoLines(key, me, r), i = -1, el = document.createElement('div'), done = false;
    el.className = 'mgov'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', '마고할매');
    var smoke = ''; for (var k = 0; k < 6; k++) smoke += '<i style="left:' + (18 + k * 13) + '%;--d:' + (k * .9).toFixed(1) + 's"></i>';
    el.innerHTML = '<div class="mgbg" aria-hidden="true"><span class="smk">' + smoke + '</span><span class="cdl l"><i></i></span><span class="cdl r"><i></i></span></div>' +
      '<button type="button" class="mgskip">건너뛰기</button>' +
      '<div class="mgfig">' + (MG_IMG ? img('v2-mago', '마고할매') : mgAv(1)) + '</div><div class="mgbig" aria-live="polite"></div>' +
      '<div class="mgbox"><small>마고할매</small><p class="mgt" aria-live="polite"></p><span class="mgnext" aria-hidden="true">▼</span><button type="button" class="btn mgend" hidden></button></div>';
    document.body.appendChild(el); alive(el); document.body.classList.add('noscroll'); track('mago_intro', { item:key });
    var tp = el.querySelector('.mgt'), bg = el.querySelector('.mgbig'), endb = el.querySelector('.mgend'), typing = null;
    var ob = ovPush(function(){ if (done) return; if (i > 0){ clearInterval(typing); typing = null; i -= 2; next(); ob = ovPush(ob.fn); return; } close(true); setTimeout(function(){ history.back(); }, 0); });
    function close(byBack){ if (done) return; done = true; clearInterval(typing); el.classList.add('out'); document.body.classList.remove('noscroll'); setTimeout(function(){ el.remove(); }, 450);
      if (byBack === true){ if (cb) cb(); } else ovDone(ob, cb); }
    function next(){
      if (typing){ clearInterval(typing); typing = null; tp.textContent = L[i].t; if (L[i].end) showEnd(); return; }
      if (i >= L.length - 1) return; i++; var o = L[i], n = 0;
      bg.innerHTML = o.big ? '<b>' + o.big + '</b>' : ''; bg.classList.toggle('on', !!o.big);
      if (o.fx && !RM){ el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); buzz([30, 40, 30]); }
      endb.hidden = true; el.classList.toggle('last', !!o.end);
      if (RM){ tp.textContent = o.t; if (o.end) showEnd(); return; }
      tp.textContent = ''; typing = setInterval(function(){ n++; tp.textContent = o.t.slice(0, n); if (n >= o.t.length){ clearInterval(typing); typing = null; if (o.end) showEnd(); } }, 42);
    }
    function showEnd(){ endb.textContent = L[i].end; endb.hidden = false; endb.focus(); }
    el.addEventListener('click', function(e){ if (e.target.closest('.mgskip') || e.target.closest('.mgend')) return; next(); });
    el.querySelector('.mgskip').onclick = function(){ close(); }; endb.onclick = function(){ close(); };
    el.addEventListener('keydown', function(e){ if (e.key === 'Escape') close(); else if (e.key === 'Enter' || e.key === ' '){ if (!e.target.closest('button')){ e.preventDefault(); next(); } } });
    setTimeout(next, RM ? 0 : 700); return true;
  }
  /* 할매 결제 상자: 토정비결 끝(→ 2027 신년 사주) · 평생 사주 무료 끝 */
  function magoBox(key){
    var tj = key === 'tj';
    var L = tj ? ['괘는 뽑았다. 그런데 열두 달 중 어느 달에 돈이 붙고, 어느 달에 사람을 조심해야 하는지는 아직 안 말했다.', '더 보고 싶어? 할매가 너의 열두 달, 달마다 길일까지 짚어 놨다.']
      : ['여기서 멈추면 네가 왜 늘 같은 선택을 하는지 끝내 모른다.', '대운 열 개, 문이 열리는 해, 맞는 일, 맞는 사람. 내가 하나도 빼놓지 않고 짚어 놨다.'];
    var dl = '';
    return '<section class="mgcard"><div class="mghd">' + mgAv() + '<span><small>오늘의 이벤트</small><b>마고할매가 왔다</b></span></div>' +
      L.map(function(t){ return '<p class="mgl">' + esc(t) + '</p>'; }).join('') + '<p class="mgl hot">' + (tj ? '볼 테냐, 말 테냐.' : '볼 테냐?') + '</p>' + dl +
      (tj ? '<button type="button" class="btn mgbuy" data-tjbuy>토정비결 상세 열기 · ' + won(V2P.tj) + '</button>' : '') + '</section>';
  }
  V.flow = function(key, s){
    var F = FL[key], me = getMe(), r = calc(me), c = CAST[F.cast], A = fAns(key), n = esc(callName(me)), H = '#/r/' + key + '?s=';
    s = Math.max(0, Math.min(6, +s || 0));
    if (s >= 4 && A.ask == null) s = 0;
    var m = base(r, F.focus(r)), top = back(F.title, '#/cat/' + F.cast, s === 6 && STORY_KEY[key] ? replayBtn(key) : ''), who = '<p class="mwho"><span>' + av(c) + '</span>' + c.name + '</p>';
    if (s === 0){
      var L = F.call(n, r);
      return '<div class="scr mflow">' + top + '<section class="arch bigarch mcover">' + img(F.cover, c.name, 'object-position:' + (F.cover === c.img ? c.pos : '50% 35%')) + fx(c.id) + '<span class="cap"><small>' + F.kicker + ' · 무료로 먼저</small><b>' + F.title + '</b></span></section>' +
        '<section class="callbox">' + av(c) + '<div class="lines">' + L.map(function(t, k){ return '<p class="cl" style="animation-delay:' + (.2 + k * .7) + 's">' + t + '</p>'; }).join('') + '</div>' +
        '<a class="btn" href="' + H + '1">따라가기</a><p class="tiny" style="text-align:center;margin-top:8px">질문 3개 · 1분 · 풀이까지 무료</p></section>' +
        (A.ask != null ? '<a class="row dash" style="margin:16px 20px 0" href="' + H + '6"><span class="t"><b>지난번 풀이 다시 보기</b><small>' + esc(askOf(F, A)) + '</small></span><em>보기</em></a>' : '') + '</div>';
    }
    if (s <= 3){
      var Q = F.Q[s - 1], cur = A[Q.k];
      return '<div class="scr mflow">' + top + chart(r, s * 2 - 2) +
        '<div class="mstep" aria-hidden="true">' + [1, 2, 3].map(function(i){ return '<i class="' + (i <= s ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
        '<section class="mq">' + who + '<h1>' + Q.q + '</h1>' +
        '<div class="opts">' + (Q.pick ? Q.pick(A) : Q.o.map(function(o, i){ return i; })).map(function(i){ return '<button type="button" class="opt" data-k="' + Q.k + '" data-i="' + i + '">' + Q.o[i] + '</button>'; }).join('') + '</div>' +
        (Q.free ? '<form class="mine" data-act="mine"><label for="mineq">고르기 어렵다면 직접 적어 주세요</label><div class="mrow"><input id="mineq" maxlength="80" placeholder="예: 다음 달에 가게를 내도 될까요" value="' + (A.ask === -1 ? esc(A.txt || '') : '') + '"><button type="submit" class="btn">확인</button></div><p class="err" id="minerr" role="alert"></p></form>' : '') +
        '<p class="tiny" style="margin-top:14px">고를 때마다 내 여덟 글자가 하나씩 켜져요.</p></section></div>';
    }
    if (s === 4){
      var steps = ['여덟 글자 펼치기 · ' + ['year', 'month', 'day', 'hour'].map(function(k){ return r.pillars[k] ? r.pillars[k].name : ''; }).filter(Boolean).join(' ')].concat(F.read(r, m), ['“' + esc(askOf(F, A)) + '” 풀이 정리하기']);
      return '<div class="scr mflow">' + top + chart(r, 8) + '<section class="mread"><h1>' + n + '의 여덟 글자를 읽는 중…</h1><div class="bar"><i></i></div><ul>' +
        steps.map(function(t, i){ return '<li style="animation-delay:' + (.3 + i * .65) + 's">' + t + '</li>'; }).join('') + '</ul></section></div>';
    }
    if (s === 5){
      var P = F.past(m.past.length ? m.past.join('년이나 ') + '년' : '스무 살 이후 어느 해', m);
      return '<div class="scr mflow">' + top + chart(r, 8) + '<section class="mq">' + who +
        '<h1>풀이 전에 하나만 여쭤 볼게요.</h1><p class="big">' + P[0] + '</p>' +
        '<p class="tiny" style="margin:10px 0 18px">' + P[1] + ' 엔진이 계산했어요.</p>' +
        '<div class="opts two"><button type="button" class="opt" data-hit="0">잘 모르겠어요</button><button type="button" class="opt" data-hit="1">기억나요</button></div></section></div>';
    }
    var R = F.verdict(r, m, A.ask);
    SHARE_LAST = { h:'r/' + key, t:'내 ' + F.title + ' 풀이를 봤어요. “' + askOf(F, A) + '” → ' + R.v[0] + '. 당신 것도 무료로 봐요.' };
    return '<div class="scr mflow">' + top + chart(r, 8) +
      '<section class="mres"><p class="q">“' + esc(askOf(F, A)) + '”</p>' +
        '<div class="stamp ' + R.v[1] + '" aria-label="풀이 결과"><small>' + c.short + '의 풀이</small><b>' + R.v[0] + '</b></div>' +
        (A.hit != null ? '<p class="echo">' + (A.hit ? '기억하시는 그 해가 계산과 겹쳐요. 같은 기운이 다시 드는 때를 리포트에서 짚어 드려요.' : '꼭 맞지 않아도 괜찮아요. 사주는 그 해에 어떤 기운이 들었는지를 보여 줄 뿐, 일이 반드시 일어난다는 뜻은 아니에요.') + '</p>' : '') +
        '<div class="tsk"><span>' + av(c) + '</span><p><u class="hl">' + R.say + '</u></p></div>' +
        '<details class="why"><summary>왜 이렇게 풀었는지 · 근거 ' + R.why.length + '가지</summary><ol>' + R.why.map(function(w){ return '<li>' + hl(w) + '</li>'; }).join('') + '</ol><p class="tiny">근거는 모두 내 생년월일로 계산한 여덟 글자에서 나왔어요. 명리 해석은 흐름을 읽는 참고 자료이고, 결과를 약속하지는 않아요.</p></details>' +
        '<button type="button" class="btn ghost shr" data-act="share">내 풀이 공유하기</button>' +
      '</section>' +
      '<section class="mhalf"><h2>절반만 열어 둘게요</h2>' + rankHTML(key, r) +
        F.half(r, m).filter(function(h){ return !(r && /돈이 들어오는 달|돈이 되는 일|맞는 일 1|가장 좋은 달|그 사람의 띠/.test(h[0])); }).map(function(h){ var op = h[2] || (key !== 'one' && owned(key)); return '<div class="hrow' + (op ? ' open' : '') + '"><small>' + h[0] + '</small><b>' + (op ? h[1] : mask(h[1])) + '</b><em>' + (h[2] ? '무료' : op ? '열림' : '🔒') + '</em></div>'; }).join('') +
        (key !== 'one' && owned(key) ? '<a class="btn" href="#/rep/' + key + '">풀이 전체 읽기' + ARR + '</a>' :
        '<div class="freecut"><span>여기까지 무료</span></div>' + (key === 'life' ? magoBox('life') : pushHTML(F.cast, 'cut')) + '<p class="pitch">' + (PITCH[key] || '') + '</p>' + peekHTML(key, r, n, R.v[0]) + cutHTML(key) + dealHTML(key) +
        pushHTML(F.cast, 'cta') + '<a class="btn" href="#" data-act="buy">' + (PROD[key].cta2 || '나머지 전부 읽기') + ' · ' + won(priceOf(key)) + '</a>' +
        '') +
        (key === 'one' && oneOrders().length ? '<a class="row" style="margin-top:18px" href="#/my"><span class="t"><b>지난 고민 풀이 ' + oneOrders().length + '개</b><small>보관함에서 다시 읽기</small></span><em>보기</em></a>' : '') +
        '<a class="row dash" style="margin-top:18px" href="' + H + '1"><span class="t"><b>다른 질문으로 다시 보기</b><small>질문 3개부터 다시</small></span><em>다시</em></a>' +
      '</section></div>';
  };
  V.flow.bind = function(key, s){
    s = +s || 0;
    var sc0 = $app.querySelector('.scr'); if (sc0) sc0.style.setProperty('--acc', 'var(--c-' + CAST[FL[key].cast].id + ')');
    var H = '#/r/' + key + '?s=';
    $app.querySelectorAll('.opt[data-k]').forEach(function(b){ b.onclick = function(){
      var A = fAns(key); A[b.dataset.k] = +b.dataset.i; if (b.dataset.k === 'ask') delete A.hit; ls('v2_f_' + key, A);
      b.classList.add('on'); b.blur(); setTimeout(function(){ go(H + (s + 1)); }, 260);
    }; });
    var mine = $app.querySelector('[data-act=mine]');
    if (mine) mine.onsubmit = function(e){ e.preventDefault();
      var t = $app.querySelector('#mineq').value.replace(/\s+/g, ' ').trim(), er = $app.querySelector('#minerr');
      if (t.length < 4){ er.textContent = '고민을 조금만 더 자세히 적어 주세요.'; return; }
      if (window.TXT && TXT.junk(t)){ er.textContent = '알아볼 수 있는 문장으로 적어 주세요.'; return; }
      var A = fAns(key); A.ask = -1; A.txt = t.slice(0, 80); delete A.hit; ls('v2_f_' + key, A); go(H + (s + 1)); };
    $app.querySelectorAll('.opt[data-hit]').forEach(function(b){ b.onclick = function(){ var A = fAns(key); A.hit = b.dataset.hit === '1'; ls('v2_f_' + key, A); go(H + '6'); }; });
    if (s === 4){ clearTimeout(V.flow.t); V.flow.t = setTimeout(function(){ if (location.hash.indexOf(key + '?s=4') > -1) location.replace(H + '5'); }, 4200); }
    $app.querySelectorAll('[data-act=buy]').forEach(function(buy){ buy.onclick = function(e){ e.preventDefault(); sheetOpen(key); }; });
  };

  /* ---------------- 우리 둘 궁합 (#/r/duo?s=0..2) — 2026-12-09 '만드는 중' 화면 대신 실제 흐름 ----------------
     점수는 두 사람 일주(일간·일지)와 오행 보완만으로 계산한다. 근거를 모두 보여 주고, 가린 값은 결제 후 공개 */
  var STEM_HAN = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
  function duoGet(){ return ls('v2_duo'); }
  function duoOf(p){ return { name:p.name || '', gender:p.gender, cal:p.cal, leap:!!p.leap, y:p.y, m:p.m, d:p.d, unknown:!!p.unknown, hour:p.unknown ? null : p.hour, minute:p.unknown ? null : p.minute }; }
  function duoCalc(p){ if (!p) return null; var r = MS.calc({ y:p.y, m:p.m, d:p.d, cal:p.cal, leap:!!p.leap, hour:p.unknown ? null : p.hour, minute:0, unknownTime:p.unknown, gender:p.gender, lonCorr:true, lon:127 }); return r.error ? null : r; }
  function duoScore(a, b, na, nb){
    var A = a.pillars.day, B = b.pillars.day, s = 60, why = [], ea = a.dEl, eb = b.dEl;
    if (A.stem !== B.stem && A.stem % 5 === B.stem % 5){ s += 12; why.push('두 사람 대표 글자 ' + STEM_HAN[A.stem] + '·' + STEM_HAN[B.stem] + '이 서로 끌리는 짝(合)이에요. 처음부터 끌리는 힘이 있어요.'); }
    if (ea === eb){ s += 4; why.push('두 사람 모두 ' + EL_K[ea] + ' 기운의 사람이에요. 말이 잘 통하는 대신, 고집이 같은 방향으로 부딪혀요.'); }
    else if ((ea + 1) % 5 === eb || (eb + 1) % 5 === ea){ s += 8; var g = (ea + 1) % 5 === eb; why.push((g ? na : nb) + '의 ' + EL_K[g ? ea : eb] + ' 기운이 ' + (g ? nb : na) + '의 ' + EL_K[g ? eb : ea] + ' 기운을 키워 줘요. 한쪽이 북돋아 주는 관계예요.'); }
    else { s -= 4; var c = (ea + 2) % 5 === eb; why.push((c ? na : nb) + '의 ' + EL_K[c ? ea : eb] + ' 기운이 ' + (c ? nb : na) + '의 ' + EL_K[c ? eb : ea] + ' 기운을 눌러요. 한쪽이 끌고 가는 관계라, 끌려가는 쪽 마음을 자주 물어봐야 해요.'); }
    var HAP = { 0:1, 1:0, 2:11, 11:2, 3:10, 10:3, 4:9, 9:4, 5:8, 8:5, 6:7, 7:6 };
    if (HAP[A.br] === B.br){ s += 10; why.push('배우자 자리(일지) ' + BR_HAN[A.br] + '·' + BR_HAN[B.br] + '가 서로 짝(合)이에요. 같이 살수록 편해지는 자리예요.'); }
    else if (Math.abs(A.br - B.br) === 6){ s -= 10; why.push('배우자 자리(일지) ' + BR_HAN[A.br] + '·' + BR_HAN[B.br] + '가 충(沖)이에요. 생활 리듬이 달라 자주 부딪힐 수 있어요.'); }
    else if (A.br !== B.br && A.br % 4 === B.br % 4){ s += 6; why.push('배우자 자리(일지) ' + BR_HAN[A.br] + '·' + BR_HAN[B.br] + '가 세 글자 한 팀(三合)으로 같은 편이에요. 목표가 같을 때 힘이 커져요.'); }
    var wa = weakEl(a), wb = weakEl(b);
    if (b.cnt[wa] >= 2){ s += 6; why.push(na + '에게 모자란 ' + EL_K[wa] + ' 기운을 ' + nb + '이 ' + b.cnt[wa] + '글자 갖고 있어요. 곁에 있으면 채워지는 사이예요.'); }
    if (a.cnt[wb] >= 2){ s += 6; why.push(nb + '에게 모자란 ' + EL_K[wb] + ' 기운을 ' + na + '이 ' + a.cnt[wb] + '글자 갖고 있어요.'); }
    s = Math.max(35, Math.min(96, s));
    return { s:s, why:why, v:s >= 80 ? ['잘 맞아요', 'ok'] : s >= 62 ? ['맞춰 가면 좋아요', 'mid'] : ['부딪힘이 커요', 'no'] };
  }
  /* ---------------- 재회 궁합 (#/r/reunion) · 사주로 보는 커리어 (#/r/career) — 2026-12-12 소율 "안 열린 것 채우기"
     무료 풀이 한 화면: 질문 고르기 → 판정 + 근거 + 앞으로 5년 중 실제 계산한 해. 자세한 건 기존 리포트로 이어짐(새 가격 없음) */
  var HAP6 = [1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2];
  function yrRel(b, yb){ return HAP6[b] === yb ? '합' : (b + 4) % 12 === yb || (b + 8) % 12 === yb ? '삼합' : (b + 6) % 12 === yb ? '충' : ''; }
  /* 11~12월에는 올해가 거의 끝났으니 내년부터 본다 */
  var XQFIX = null;   /* 결제한 풀이는 결제한 날 기준으로 고정(해가 바뀌어도 순위가 그대로) */
  function xqY0(){ var d = XQFIX || new Date(); return d.getFullYear() + (d.getMonth() >= 10 ? 1 : 0); }
  function gzName(g){ return STEM_K[g.st] + BR_K[g.br]; }
  var XQ = {
    reunion:{ cast:1, title:'다시 이어질 수 있을까', kicker:'재회 궁합', img:'v2-dory', back:'#/cat/1',
      Q:[{ k:'when', q:'헤어진 지 얼마나 됐소?', o:['1년이 안 됐어요', '1~3년 됐어요', '3년이 넘었어요'] },
         { k:'who', q:'누가 먼저 끝을 냈소?', o:['제가 먼저요', '그 사람이 먼저요', '서로 지쳐서요'] },
         { k:'now', q:'지금 연락은 닿고 있소?', o:['가끔 닿아요', '완전히 끊겼어요'] }],
      call:function(n){ return [bare(n, '그대') + ', 끊긴 줄 알았던 실을 다시 따라가 보겠소.', '실이 끊긴 건지, 잠시 감겨 있는 건지는 그대 여덟 글자에 적혀 있소.', '세 가지만 골라 주시오. 다시 당겨지는 해를 실제로 짚어 드리리다.']; } },
    career:{ cast:2, title:'사주로 보는 커리어', kicker:'이직 · 합격 · 창업 시기', img:'v2-neuru', back:'#/cat/2',
      Q:[{ k:'st', q:'지금 뭐 하고 있어?', o:['회사에 다녀요', '내 가게·사업을 해요', '프리랜서·부업을 해요', '취업·시험 준비 중이에요'] },
         { k:'goal', q:'제일 궁금한 거 하나만 골라.', o:['이직은 언제가 좋을까', '합격·승진 운은 언제 와', '창업·독립해도 될까', '지금 일이 나랑 맞을까'] },
         /* 2026-12-12 소율: "내 일이 뭔지도 모르는데 '내 일이 맞아'는 이상" → 지금 하는 일의 결을 묻고 그걸 사주 순위와 맞댄다 */
         { k:'fd', q:'지금 하는 일(준비하는 일)은 어느 쪽에 가까워?', o:FIELD_O.map(function(x){ return x[0]; }) }],
      quote:'goal',
      call:function(n){ return [bare(n, '왔구나') + ', 일 얘기는 돌려 말 안 할게.', '네 사주에서 직장 자리, 재주 자리, 돈 자리가 어디 있는지 다 봤어.', '세 개만 골라. 지금 일이 네 결이랑 맞는지, 움직일 해는 언제인지 짚어 줄게.']; } }
  };
  /* 2026-12-12 소율: 자녀운 · 아이는 언제 생길까 (무료 한 화면, 천계신녀). 자녀 자리 = 여자는 식상, 남자는 관성 · 시주(時柱)는 자녀궁 */
  XQ.child = { cast:0, title:'아이는 언제 찾아올까', kicker:'자녀운', img:'v2-reader', back:'#/cat/0', quote:'goal',
    Q:[{ k:'st', q:'지금 마음은 어느 쪽에 가까워요?', o:['언젠가는 갖고 싶어요', '곧 갖고 싶어요', '기다린 지 꽤 됐어요', '이미 아이가 있어요'] },
       { k:'goal', q:'가장 궁금한 건 무엇인가요?', o:['아이는 언제쯤 찾아올까요', '나는 어떤 부모가 될까요', '우리 아이와 나는 잘 맞을까요'] }],
    call:function(n){ return [n + ', 아이 이야기는 조심스레 비춰 볼게요.', '여덟 글자 안에는 자녀 자리와, 태어난 시간의 기둥(자녀궁)이 있어요.', '두 가지만 골라 주세요. 그 자리가 밝아지는 해를 짚어 드릴게요.']; } };
  /* 2026-12-22 소율: 자녀운 · 커리어 · 재회의 2·3순위 '자세히'는 다른 풀이로 보내지 않고 이 화면에서 바로 연다(고민 하나와 같은 V2P.one).
     주문은 기존 '고민 하나'(key one)를 그대로 쓰고 q = '자녀운 · 질문 · 해 2028, 2031' + pid(사람). 서버 api/report.js XQ_RE 와 같은 꼴 — 한쪽 바꾸면 둘 다 */
  var XQT = { child:'자녀운', career:'커리어', reunion:'재회' };
  function xqParse(o){
    var m = o && o.p && /^(자녀운|커리어|재회) · (.+?)(?: · 해 [\d, ]+)?$/.exec(o.q || ''); if (!m) return null;
    var key = Object.keys(XQT).filter(function(k){ return XQT[k] === m[1]; })[0];
    return { key:key, name:m[1], ask:m[2], goal:key === 'career' ? Math.max(0, XQ.career.Q[1].o.indexOf(m[2])) : 0 };
  }
  function xqOrd(key){ var me = pidOf(getMe()); return oneOrders().filter(function(o){ var x = xqParse(o); return x && x.key === key && o.p === me; })[0] || null; }
  function xqAsk(key, A){ return key === 'reunion' ? XQ.reunion.title : XQ[key].Q.filter(function(q){ return q.k === 'goal'; })[0].o[A.goal]; }
  function xqRead(key, r, A){ return key === 'reunion' ? reunionRead(r, A) : key === 'child' ? childRead(r, A) : careerRead(r, A); }
  /* 순위 묶음. all = 이 사람 것으로 열었음(2·3순위까지 전부 보임) */
  function xqSets(key, r, A, R, all){
    var YL = ['가장 크게 열리는 해', '두 번째로 좋은 해', '세 번째로 좋은 해'];
    var note = '<p class="rknote">1순위는 무료로 열어 둘게요. ‘자세히’를 누르면 이 화면의 나머지 순위와 상세 풀이 ' + FL.one.toc.length + '장이 한 번에 열려요(' + won(V2P.one) + ').</p>';
    function rk(t, sub, rows, free){ var op = all || free; return rows.length ? '<section class="rkset"><h3>' + t + '</h3><p class="rsub">' + sub + '</p>' + rows.map(function(x, i){ return rkRow(i, x[0], x[1], op || i === 0); }).join('') + (op || rows.length < 2 ? '' : note) + '</section>' : ''; }
    function yr(x, i){ return [YL[i], x.y + '년(' + gzName(x.g) + ') · ' + (Array.isArray(x.t) ? x.t.join(' · ') : x.t)]; }
    if (key === 'reunion') return rk('실이 다시 당겨지는 해', '앞으로 5년, 엔진이 실제로 계산했어요', R.pull.map(yr)) +
      (R.cut.length ? rk('붙잡지 말아야 할 해', '배우자 자리와 부딪히는 해예요. 조심할 해는 어디서나 무료로 알려 드려요', R.cut.map(function(x){ return [x.y + '년 · ' + gzName(x.g) + '년', '먼저 연락하면 엉키기 쉬운 해']; }), true) : '');
    if (key === 'child') return A.goal === 0 ? rk('자녀 자리가 밝아지는 해', '앞으로 5년, 엔진이 실제로 계산했어요', R.best.map(yr)) : '';
    return rk('앞으로 5년, 움직일 해', '고른 고민 기준으로 점수를 매겼어요', R.best.map(yr)) + rk('나한테 맞는 일 · 순위', '사업이 맞을까, 직장이 맞을까', R.jobs);
  }
  function xqSheet(key){
    var A = ls('v2_x_' + key) || {}, r = calc(getMe()), R = xqRead(key, r, A), ys = (R.pull || R.best).map(function(x){ return x.y; });
    sheetOpen('one', { title:XQT[key] + ', 나머지 순위까지 전부 보기', cast:XQ[key].cast, pid:pidOf(getMe()),
      lead:'더 고를 것 없이 바로 열려요. 이 화면의 2·3순위와 그 이유,<br>',
      q:XQT[key] + ' · ' + xqAsk(key, A) + (ys.length ? ' · 해 ' + ys.join(', ') : ''), cat:key === 'child' ? 6 : key === 'reunion' ? 1 : A.goal === 1 ? 5 : 0,
      pname:'나머지 순위 + 상세 풀이 ' + FL.one.toc.length + '장', psub:'언제 · 왜 · 지금 해 볼 일까지' });
  }
  function childRead(r, A){
    var d = r.dEl, ce = r.input.gender === 'M' ? (d + 3) % 5 : (d + 1) % 5, H = r.pillars.hour, hb = H && H.br != null ? H.br : -1, y0 = xqY0(), why = [], yrs = [];
    for (var y = y0; y <= y0 + 5; y++){ var g = yearGZ(y), sc = 0, t = [], rel = hb > -1 ? yrRel(hb, g.br) : '';
      if (touches(g, ce)){ sc += 2; t.push('자녀 자리(' + EL_K[ce] + ') 기운이 드는 해'); }
      if (rel === '합' || rel === '삼합'){ sc += 1; t.push('자녀궁과 ' + rel); } if (rel === '충') sc -= 1.5;
      if (touches(g, r.yong)) sc += .5; yrs.push({ y:y, g:g, s:sc, t:t }); }
    var best = yrs.slice().sort(function(a, c){ return c.s - a.s || a.y - c.y; }).filter(function(x){ return x.s > 0 && x.t.length; }).slice(0, 3), near = best.length && best[0].y <= y0 + 2, cc = r.cnt[ce], v, say;
    if (A.goal === 0){ v = A.st === 3 ? (near ? ['둘째 문도 열려 있어요', 'ok'] : ['지금 아이에게 집중할 때예요', 'mid']) : near ? ['문이 가까이 열려요', 'ok'] : best.length ? ['조금 더 뒤에 열려요', 'mid'] : ['서두르지 않아도 돼요', 'mid'];
      say = near ? best[0].y + '년 무렵 자녀 자리가 밝아져요. 몸과 마음을 먼저 편히 해 두세요.' : '때는 따로 와요. 그 사이 나를 먼저 돌보는 게 가장 좋은 준비예요.'; }
    else if (A.goal === 1){ v = [['앞장서 길을 내주는 부모', '따뜻하게 표현하는 부모', '든든히 받쳐 주는 부모', '원칙을 알려 주는 부모', '마음을 읽어 주는 부모'][d], 'ok'];
      say = ['아이가 망설일 때 먼저 한 걸음 내디뎌 주는 사람이에요.', '좋아하는 마음을 아끼지 않고 말로 꺼내 주는 사람이에요.', '흔들릴 때 돌아올 자리가 되어 주는 사람이에요.', '해도 되는 것과 안 되는 것을 분명히 알려 주는 사람이에요.', '말하지 않아도 아이 마음을 먼저 알아채는 사람이에요.'][d]; }
    else { /* 아이 생일을 모르니 '잘 맞는다'고 단정하지 않는다 */
      v = ['아이 생일로 봐야 또렷해요', 'mid']; say = '제 쪽에서 보이는 건 내 자녀 자리의 결이에요. 아이와 맞는지는 아이 생일을 넣어 둘을 같이 봐야 알 수 있어요.'; }
    why.push('자녀를 보는 자리는 ' + EL_K[ce] + ' 기운이고, 내 여덟 글자에 ' + cc + '글자 있어요. ' + (cc >= 2 ? '자녀 기운이 넉넉한 편이에요.' : cc === 1 ? '한 아이에게 마음을 깊이 쏟는 결이에요.' : '자리가 비어 있어, 해가 채워 줄 때 움직여요.'));
    why.push(hb > -1 ? '태어난 시간의 기둥(자녀궁)은 ' + BR_K[hb] + '예요. 이 글자와 합이 드는 해에 자녀 소식이 가까워지기 쉬워요.' : '태어난 시간을 몰라 자녀궁(시주)은 빼고 계산했어요. 시간을 넣으면 더 또렷해져요.');
    why.push('사주는 흐름을 읽는 참고일 뿐이에요. 임신과 건강은 꼭 전문의와 먼저 상의하세요.');
    return { v:v, why:why, say:say, best:best };
  }
  function reunionRead(r, A){
    var me = getMe(), b = brIdx(r.pillars.day.bh), f = r.input.gender === 'M' ? (r.dEl + 2) % 5 : (r.dEl + 3) % 5, y0 = xqY0(), rows = [], why = [], pull = [], cut = [];
    for (var y = y0; y <= y0 + 5; y++){ var g = yearGZ(y), rel = yrRel(b, g.br), hit = touches(g, f);
      if (rel === '합' || rel === '삼합' || (hit && rel !== '충')) pull.push({ y:y, g:g, t:(rel ? (rel === '합' ? '배우자 자리와 합(合)' : '배우자 자리와 한 팀(三合)') : '') + (rel && hit ? ' · ' : '') + (hit ? '인연 자리(' + EL_K[f] + ') 기운이 드는 해' : '') });
      else if (rel === '충') cut.push({ y:y, g:g }); }
    var sc = (pull.length && pull[0].y <= y0 + 2 ? 2 : pull.length ? 1 : 0) + (A.now === 0 ? 1 : 0) - (A.when === 2 ? 1 : 0) + (A.who === 0 ? 1 : 0);
    var v = sc >= 3 ? ['다시 이어질 틈이 오오', 'ok'] : sc >= 1 ? ['때를 기다리면 오오', 'mid'] : ['놓아야 새 실이 오오', 'no'];
    why.push('배우자 자리(일지)에 앉은 글자는 ' + BR_K[b] + '(' + BR_HAN[b] + ')이오. 이 글자와 합이 드는 해에 끊겼던 인연이 다시 당겨지기 쉽소.');
    why.push('인연 자리는 ' + EL_K[f] + ' 기운이고, 내 여덟 글자에 ' + r.cnt[f] + '글자 있소. ' + (r.cnt[f] >= 2 ? '인연 기운이 넉넉해 한 번 맺은 실이 쉽게 사라지지 않소.' : r.cnt[f] === 1 ? '한 사람에게 깊이 묶이는 편이오.' : '인연 자리가 비어 있어, 해가 채워 줄 때 비로소 움직이오.'));
    if (cut.length) why.push(cut.map(function(x){ return x.y + '년(' + gzName(x.g) + ')'; }).join('·') + '은 배우자 자리와 부딪히는(沖) 해라, 붙잡을수록 엉키기 쉽소.');
    why.push(['헤어진 지 오래되지 않아 실이 아직 팽팽하오.', '1~3년이면 실이 느슨해졌어도 끊긴 건 아니오.', '3년이 넘으면 실보다 마음이 먼저 변했을 수 있소.'][A.when] + ' ' + (A.now === 0 ? '연락이 닿는다면 당길 실이 남아 있는 것이오.' : '연락이 끊겼다면, 실이 당겨지는 해까지 먼저 움직이지 않는 편이 낫소.'));
    var say = v[1] === 'ok' ? '당겨지는 해에 먼저 안부 한 줄이면 충분하오. 길게 쓰지 마시오.' : v[1] === 'mid' ? '서두르면 매듭이 꼬이오. 실이 당겨지는 해까지는 나를 먼저 돌보시오.' : '이 실은 놓아 주는 것이 그대를 위한 길이오. 놓아야 새 실이 들어오오.';
    return { v:v, why:why, say:say, pull:pull.slice(0, 3), cut:cut.slice(0, 2) };
  }
  function careerRead(r, A){
    var d = r.dEl, el = { gw:(d + 3) % 5, j:(d + 2) % 5, sk:(d + 1) % 5, in:(d + 4) % 5 }, b = brIdx(r.pillars.day.bh), y0 = xqY0(), why = [];
    var W = [{ gw:1, j:0, sk:0, in:0, chung:3 }, { gw:3, j:1, sk:0, in:2, chung:0 }, { gw:0, j:2, sk:3, in:0, chung:1 }, { gw:1, j:0, sk:2, in:1, chung:0 }][A.goal];
    var yrs = []; for (var y = y0; y <= y0 + 5; y++){ var g = yearGZ(y), s = 0, t = [];
      if (touches(g, el.gw)){ s += W.gw; t.push('직장 자리(' + EL_K[el.gw] + ')'); } if (touches(g, el.j)){ s += W.j; t.push('돈 자리(' + EL_K[el.j] + ')'); }
      if (touches(g, el.sk)){ s += W.sk; t.push('재주 자리(' + EL_K[el.sk] + ')'); } if (touches(g, el.in)){ s += W.in; t.push('공부 자리(' + EL_K[el.in] + ')'); }
      if ((b + 6) % 12 === g.br){ s += W.chung; t.push('일지 충 · 자리 이동'); } if (touches(g, r.yong)) s += .5;
      yrs.push({ y:y, g:g, s:s, t:t }); }
    var best = yrs.slice().sort(function(a, c){ return c.s - a.s || a.y - c.y; }).filter(function(x){ return x.s > 0; }).slice(0, 3);
    var near = best.length && best[0].y <= y0 + 2, cnt = { gw:r.cnt[el.gw], sk:r.cnt[el.sk], j:r.cnt[el.j] }, weak = /약/.test(r.strength);
    var v, say;
    if (A.goal === 0){ v = near ? ['움직여도 돼', 'ok'] : ['아직은 버텨', 'mid']; say = near ? best[0].y + '년이 움직일 해야. 그 전에 이력서부터 다듬어 둬.' : '지금 옮기면 같은 고민 또 해. ' + (best[0] ? best[0].y + '년까지 실력부터 쌓아.' : '자리부터 다져.'); }
    else if (A.goal === 1){ v = near ? ['붙는 해가 와', 'ok'] : ['조금 더 걸려', 'mid']; say = near ? best[0].y + '년에 이름 올라갈 운이 들어와. 그 해에 승부 걸어.' : '운 탓하지 말고 준비 기간이라고 생각해. ' + (best[0] ? best[0].y + '년이 승부 볼 해야.' : ''); }
    else if (A.goal === 2){ var ok2 = cnt.sk + cnt.j >= 3 && !weak; v = ok2 && near ? ['독립해도 돼', 'ok'] : ok2 ? ['때를 골라서 해', 'mid'] : ['작게 먼저 해 봐', 'no']; say = ok2 ? '내 일 할 그릇은 있어. ' + (best[0] ? best[0].y + '년에 시작하는 게 제일 덜 다쳐.' : '') : '회사 그만두고 올인하지 마. 부업으로 작게 먼저 돌려 봐.'; }
    else { var ord = jobOrder(r), top = JOBS[ord[0]].t, fg = A.fd != null && FIELD_O[A.fd] ? FIELD_O[A.fd][1] : -1, pos = fg > -1 ? ord.indexOf(fg) : -1;
      if (pos < 0){ v = ['이 결이 맞아', 'ok']; say = '아직 안 정했으면 ' + top + '부터 봐. 네 사주에서 값이 제일 잘 붙는 쪽이야.'; }
      else if (pos === 0){ v = ['지금 일이 결에 맞아', 'ok']; say = '고른 일이 네 사주 1순위 결이야. 옮길 고민보다 그 안에서 자리를 키워.'; }
      else if (pos <= 2){ v = ['결은 맞아, 자리를 골라', 'mid']; say = '지금 일도 네 결 안에 있어(' + (pos + 1) + '순위). 다만 1순위 ' + top + '에 가까운 자리로 옮겨 갈수록 값이 붙어.'; }
      else { v = ['방향을 조금 틀어 봐', 'no']; say = '지금 일은 네 사주에서 힘이 덜 붙는 쪽이야. 당장 그만두진 말고, ' + top + ' 쪽을 하나씩 붙여 봐.'; }
      why.push('고른 일의 결을 내 여덟 글자로 매긴 일 순위와 맞대 봤어요. ' + (pos < 0 ? '아직 정하지 않았다고 해서 1순위 결을 짚었어요.' : '고른 일은 ' + (pos + 1) + '순위 결이에요.')); }
    why.push('직장 자리(관성) ' + EL_K[el.gw] + ' ' + cnt.gw + '글자 · 재주 자리(식상) ' + EL_K[el.sk] + ' ' + cnt.sk + '글자 · 돈 자리(재성) ' + EL_K[el.j] + ' ' + cnt.j + '글자예요.');
    why.push('타고난 힘은 ' + r.strength + '이에요. ' + (weak ? '혼자 다 짊어지는 일보다 받쳐 주는 자리가 있을 때 오래 가요.' : '스스로 판을 짜도 버틸 힘이 있어요.'));
    why.push('지금 대운은 ' + r.curDaeun.name + '(' + r.curDaeun.age + '세부터)이에요. 해마다 들어오는 글자가 위 자리들을 건드리는 해를 골랐어요.');
    return { v:v, why:why, say:say, best:best, jobs:jobRank(r) };
  }
  /* ---------------- 2026-12-12 소율: 가볍게 즐기기 — 오늘의 뽑기(#/draw) · 별자리(#/star) ----------------
     무료. 리포트가 파는 '가장 크게 열리는 때'는 쓰지 않고, 오늘·올해·지금 대운처럼 '지금' 정보만 가볍게 */
  var ZOD = [
    { n:'염소자리', g:'♑\uFE0E', el:'earth', s:[12,22], e:[1,19] }, { n:'물병자리', g:'♒\uFE0E', el:'air', s:[1,20], e:[2,18] }, { n:'물고기자리', g:'♓\uFE0E', el:'water', s:[2,19], e:[3,20] },
    { n:'양자리', g:'♈\uFE0E', el:'fire', s:[3,21], e:[4,19] }, { n:'황소자리', g:'♉\uFE0E', el:'earth', s:[4,20], e:[5,20] }, { n:'쌍둥이자리', g:'♊\uFE0E', el:'air', s:[5,21], e:[6,21] },
    { n:'게자리', g:'♋\uFE0E', el:'water', s:[6,22], e:[7,22] }, { n:'사자자리', g:'♌\uFE0E', el:'fire', s:[7,23], e:[8,22] }, { n:'처녀자리', g:'♍\uFE0E', el:'earth', s:[8,23], e:[9,22] },
    { n:'천칭자리', g:'♎\uFE0E', el:'air', s:[9,23], e:[10,23] }, { n:'전갈자리', g:'♏\uFE0E', el:'water', s:[10,24], e:[11,22] }, { n:'사수자리', g:'♐\uFE0E', el:'fire', s:[11,23], e:[12,21] }];
  var ZEL5 = { fire:1, earth:2, air:0, water:4 }, ZELK = { fire:'불', earth:'흙', air:'바람', water:'물' };
  var ZMATE = { fire:'air', air:'fire', earth:'water', water:'earth' };
  var ZLINE = ['오늘은 평소보다 감이 좋은 날이에요.', '사소한 선택 하나가 하루 흐름을 바꿔요.', '무심코 지나친 것에 힌트가 숨어 있어요.', '계획보다 마음이 먼저 아는 날이에요.', '작은 우연이 반가운 소식으로 이어져요.', '말 한마디가 오늘의 행운을 불러요.', '천천히 가도 늦지 않은 날이에요.', '오래 미룬 일에 손대기 좋은 날이에요.'];
  var ZACT = [['창문 열고 환기하기', '10분 걷기', '새 계획 한 줄 적기', '먼저 인사 건네기'], ['햇볕 10분 쬐기', '고마운 사람에게 한 줄 보내기', '좋아하는 옷 입기', '사진 한 장 남기기'],
    ['책상 한 칸 정리하기', '오늘 쓴 돈 적어 보기', '따뜻한 차 마시기', '미뤄 둔 일 하나 끝내기'], ['할 일 세 줄로 줄이기', '필요 없는 것 하나 버리기', '5분 조용히 앉아 있기', '신발 정리하기'],
    ['물 한 잔 천천히 마시기', '생각을 종이에 적기', '30분 일찍 잠들기', '좋아하는 노래 듣기']];
  function zOf(m, d){ for (var i = 0; i < ZOD.length; i++){ var z = ZOD[i]; if ((m === z.s[0] && d >= z.s[1]) || (m === z.e[0] && d <= z.e[1])) return z; } return ZOD[0]; }
  function zToday(z){
    var rnd = SHARE.mulberry32(SHARE.seedHash(z.n + '|' + today() + '|zod')), sc = 55 + Math.floor(rnd() * 41), el5 = ZEL5[z.el];
    var mates = ZOD.filter(function(x){ return x.el === ZMATE[z.el] || (x.el === z.el && x !== z); }), mate = mates[Math.floor(rnd() * mates.length)];
    return { sc:sc, line:ZLINE[Math.floor(rnd() * ZLINE.length)], act:ZACT[el5][Math.floor(rnd() * 4)], mate:mate, color:EL_TEXT[el5].color, star:'★★★★★'.slice(0, 2 + Math.round((sc - 55) / 14)) };
  }
  /* 별자리 선: 12개 별자리를 100×100 칸에 단순하게 옮긴 별 위치(s)와 잇는 선(l). ZOD 순서와 같다 */
  var ZCON = [
    { s:[[16,34],[36,40],[62,30],[86,42],[68,72],[40,66]], l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]] },
    { s:[[14,30],[30,24],[46,36],[58,28],[70,46],[60,62],[48,74],[70,84]], l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7]] },
    { s:[[14,22],[26,34],[38,50],[50,72],[60,54],[72,42],[86,36],[80,24]], l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,5]] },
    { s:[[16,44],[46,34],[68,42],[80,60]], l:[[0,1],[1,2],[2,3]] },
    { s:[[22,22],[42,46],[54,54],[64,46],[84,24],[50,64],[36,80]], l:[[0,1],[1,2],[2,3],[3,4],[2,5],[5,6]] },
    { s:[[26,16],[30,44],[30,78],[58,14],[60,44],[64,80],[44,30]], l:[[0,1],[1,2],[3,4],[4,5],[0,6],[6,3],[1,4]] },
    { s:[[50,50],[50,18],[28,78],[74,80],[50,34]], l:[[1,4],[4,0],[0,2],[0,3]] },
    { s:[[30,36],[22,24],[30,12],[46,16],[38,42],[44,58],[76,50],[84,68],[48,68]], l:[[0,1],[1,2],[2,3],[0,4],[4,5],[5,8],[8,7],[7,6],[6,4]] },
    { s:[[14,28],[30,38],[48,44],[62,38],[78,26],[50,64],[38,86],[70,80]], l:[[0,1],[1,2],[2,3],[3,4],[2,5],[5,6],[5,7]] },
    { s:[[50,16],[26,44],[74,44],[32,78],[70,74]], l:[[0,1],[0,2],[1,2],[1,3],[2,4]] },
    { s:[[16,20],[22,34],[30,40],[38,46],[46,56],[50,68],[58,78],[70,82],[80,74],[84,62],[10,40]], l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[1,10]] },
    { s:[[28,42],[44,34],[56,46],[46,62],[28,60],[64,26],[70,56],[84,44]], l:[[0,1],[1,2],[2,3],[3,4],[4,0],[1,5],[2,6],[6,7],[7,5]] }];
  /* 별을 하나씩 켜고 선을 긋는 그림. CSS가 --i 순서대로 별을 켜고, 선은 pathLength=1로 그려 나간다 */
  function conSVG(z, cls){
    var C = ZCON[ZOD.indexOf(z)] || ZCON[3];
    return '<svg class="con ' + (cls || '') + '" viewBox="0 0 100 100" aria-hidden="true">' +
      '<g class="cl">' + C.l.map(function(l, i){ var a = C.s[l[0]], b = C.s[l[1]]; return '<path d="M' + a[0] + ' ' + a[1] + 'L' + b[0] + ' ' + b[1] + '" pathLength="1" style="--i:' + i + '"/>'; }).join('') + '</g>' +
      '<g class="cs">' + C.s.map(function(p, i){ return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i % 3 ? 1.9 : 2.6) + '" style="--i:' + i + '"/>'; }).join('') + '</g></svg>';
  }
  function conDur(z){ var C = ZCON[ZOD.indexOf(z)] || ZCON[3]; return Math.max(.35 + C.s.length * .12, .5 + C.l.length * .16) + .5; }
  /* 별자리 안내 캐릭터 '미리내'(은하수 까치, 이름은 제안). GPT 그림이 오기 전까지는 금빛 엠블럼으로 둔다 → 그림이 오면 MR_IMG = true */
  var MR_IMG = true;
  function mrAv(big){ return '<span class="av mrav' + (big ? ' big' : '') + '">' + (MR_IMG ? img('v2-face-mirinae', '') : '<b aria-hidden="true">鵲</b>') + '</span>'; }
  V.star = function(zi, wait){
    var me = getMe(), r = calc(me), mine = r ? zOf(r.solar.m, r.solar.d) : null, z = zi != null && ZOD[+zi] ? ZOD[+zi] : mine || ZOD[3], T = zToday(z), dl = conDur(z);
    if (!mine && zi == null) return '<div class="scr starv pick">' + backMy('오늘의 별자리', '#/') +   /* 12-13 피드백 3번: 생일 없이 내 별자리만 고르면 바로 */
      '<section class="sec"><h1 class="zpickh">내 별자리를 골라 주세요</h1><p class="note" style="margin:0 0 14px">생일을 넣지 않아도 바로 볼 수 있어요.</p><div class="zgrid">' +
      ZOD.map(function(x, i){ return '<a href="#/star?z=' + i + '"><span aria-hidden="true">' + x.g + '</span><b>' + x.n + '</b><small>' + x.s[0] + '.' + x.s[1] + '~' + x.e[0] + '.' + x.e[1] + '</small></a>'; }).join('') + '</div></section><div style="height:30px"></div></div>';
    SHARE_LAST = { h:'star', go:'star-' + ZOD.indexOf(z), t:'오늘의 ' + z.n + ' 운세 ' + T.sc + '점. “' + T.line + '” 당신 별자리도 봐요.' };
    return '<div class="scr starv' + (wait ? ' wait' : '') + '" style="--acc:#B9C8FF;--dl:' + (wait ? Math.min(dl * .3, .6) : .15).toFixed(2) + 's">' + backMy('오늘의 별자리', '#/') +
      '<section class="zsky2"><div class="zcv">' + conSVG(z, 'big') + '</div><span class="zg" aria-hidden="true">' + z.g + '</span>' +
        '<small>' + (z === mine ? '내 별자리 · ' : '') + ZELK[z.el] + '의 별자리 · ' + z.s[0] + '.' + z.s[1] + '~' + z.e[0] + '.' + z.e[1] + '</small><h1>' + z.n + '</h1>' +
        (window.ZODIAC_TRAITS && ZODIAC_TRAITS[z.n] ? '<p class="ztags">' + ZODIAC_TRAITS[z.n].map(function(t){ return '<i>#' + t + '</i>'; }).join('') + '</p>' : '') + '</section>' +
      '<section class="sec zres"><div class="zcard"><div class="zsc"><b>' + T.sc + '</b><small>오늘 점수</small><em aria-label="별 5개 중 ' + T.star.length + '개">' + [0, 1, 2, 3, 4].map(function(i){ return '<i class="' + (i < T.star.length ? 'on' : '') + '" style="--i:' + i + '" aria-hidden="true">★</i>'; }).join('') + '</em></div>' +
        '<div class="tsk">' + mrAv() + '<p>' + T.line + '</p></div>' +
        '<dl class="zdl"><div><dt>오늘의 작은 행동</dt><dd>' + T.act + '</dd></div><div><dt>잘 맞는 별자리</dt><dd>' + T.mate.g + ' ' + T.mate.n + '</dd></div><div><dt>행운의 색</dt><dd>' + T.color + '</dd></div></dl>' +
        (window.ZODIAC_BLURB && ZODIAC_BLURB[z.n] ? '<p class="zbl">' + ZODIAC_BLURB[z.n] + '</p>' : '') +
        '<button type="button" class="btn ghost shr" data-act="share">오늘 별자리 공유하기</button></div></section>' +
      '<section class="sec zres">' + h2('다른 별자리도 보기') + '<div class="zgrid">' + ZOD.map(function(x, i){ return '<a href="#/star?z=' + i + '"' + (x === z ? ' aria-current="true"' : '') + '><span aria-hidden="true">' + x.g + '</span><b>' + x.n + '</b>' + (x === mine ? '<small>내 별자리</small>' : '') + '</a>'; }).join('') + '</div>' +
        '<p class="tiny" style="margin-top:12px">재미로 즐기는 오늘의 별자리 이야기예요. 매일 자정에 바뀌어요.</p></section>' +
      '<section class="sec"><a class="row" href="#/draw"><span class="t"><b>오늘의 부채 뽑기도 해 볼래요?</b><small>부채 하나 · 오늘의 한마디</small></span><em>뽑기</em></a></section><div style="height:30px"></div></div>';
  };
  V.star.bind = function(wait, zi){
    var v = $app.querySelector('.starv'); if (!v || v.classList.contains('pick')) return;
    var z = zi != null && ZOD[+zi] ? ZOD[+zi] : (function(){ var r = calc(getMe()); return r ? zOf(r.solar.m, r.solar.d) : ZOD[3]; })();
    /* 2026-12-23 소율: 점수의 별은 카드가 눈에 보일 때 하나씩 켜진다 */
    function starsOn(){ var e = v.querySelector('.zsc em'); if (!e) return; if (RM || !window.IntersectionObserver){ e.classList.add('go'); return; }
      var io = new IntersectionObserver(function(es){ if (es[0].isIntersecting){ io.disconnect(); e.classList.add('go'); } }, { threshold:1, rootMargin:'0px 0px -90px 0px' }); io.observe(e); }
    var go = function(){ v.classList.remove('wait'); starsOn(); if (!RM && wait) setTimeout(function(){ if (document.body.contains(v)) starRain(46); }, conDur(z) * 1000); };
    if (wait) showStarLD(z, go); else go();
  };
  /* 별자리 로딩 (2026-12-13 소율): GPT 그림(별자리 원반을 올려다보는 여인) 화면 가득 + 어둡게 깔기.
     원반 자리에 금빛 고리가 천천히 돌고(그림 원반 중심 = viewBox 900×1600 의 489,448), 머리카락·옷자락만 바람에 흩날린다(SVG 물결 필터, 그 부분만 마스크).
     문장은 한 줄씩 아래로 나온다. 느린 기기(data-perf=lite)는 흩날림 필터를 끈다 */
  function showStarLD(z, cb){
    if (RM || document.querySelector('.ld')){ cb(); return; }
    var lite = document.documentElement.getAttribute('data-perf') === 'lite', CX = 489, CY = 448;
    function ring(r, dash, w, op){ return '<circle cx="' + CX + '" cy="' + CY + '" r="' + r + '" fill="none" stroke="rgba(255,226,160,' + op + ')" stroke-width="' + w + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>'; }
    var ticks = ''; for (var k = 0; k < 24; k++){ var a = k * 15 * Math.PI / 180, r1 = k % 2 ? 396 : 388, r2 = 410;
      ticks += '<line x1="' + (CX + r1 * Math.sin(a)).toFixed(1) + '" y1="' + (CY - r1 * Math.cos(a)).toFixed(1) + '" x2="' + (CX + r2 * Math.sin(a)).toFixed(1) + '" y2="' + (CY - r2 * Math.cos(a)).toFixed(1) + '"/>'; }
    var arc = 'M' + (CX + 414 * Math.sin(-0.5)).toFixed(1) + ' ' + (CY - 414 * Math.cos(-0.5)).toFixed(1) + ' A414 414 0 0 1 ' + (CX + 414 * Math.sin(0.5)).toFixed(1) + ' ' + (CY - 414 * Math.cos(0.5)).toFixed(1);
    var el = document.createElement('div'); el.className = 'ld zld2'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
    el.innerHTML = '<div class="zstage" aria-hidden="true"><img src="/img/v2-star-ld.webp' + IMGV + '" alt="" decoding="async">' +
      '<svg class="zov" viewBox="0 0 900 1600"><defs>' +
        '<linearGradient id="zarc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFE6A8" stop-opacity="0"/><stop offset=".5" stop-color="#FFF3CF"/><stop offset="1" stop-color="#FFE6A8" stop-opacity="0"/></linearGradient>' +
        '<radialGradient id="zglow"><stop offset="0" stop-color="#FFF6D8" stop-opacity=".9"/><stop offset=".4" stop-color="#F3CB72" stop-opacity=".35"/><stop offset="1" stop-color="#F3CB72" stop-opacity="0"/></radialGradient>' +
        (lite ? '' : '<filter id="zflow" filterUnits="userSpaceOnUse" x="0" y="430" width="470" height="900"><feTurbulence type="fractalNoise" baseFrequency="0.010 0.028" numOctaves="2" seed="7"><animate attributeName="baseFrequency" dur="5s" values="0.010 0.028;0.013 0.034;0.010 0.028" repeatCount="indefinite"/></feTurbulence>' +
          '<feDisplacementMap in="SourceGraphic" scale="10" xChannelSelector="R" yChannelSelector="G"><animate attributeName="scale" dur="2.6s" values="6;16;6" repeatCount="indefinite"/></feDisplacementMap></filter>' +
          '<filter id="zfe" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="26"/></filter>' +
          '<mask id="zmk" maskUnits="userSpaceOnUse" x="0" y="0" width="900" height="1600"><g fill="#fff" filter="url(#zfe)"><ellipse cx="190" cy="660" rx="118" ry="190"/><ellipse cx="200" cy="1080" rx="220" ry="200"/></g></mask>') +
      '</defs>' +
        (lite ? '' : '<g mask="url(#zmk)"><image href="/img/v2-star-ld.webp' + IMGV + '" width="900" height="1600" filter="url(#zflow)"/></g>') +
        '<circle class="zpulse" cx="' + CX + '" cy="' + CY + '" r="110" fill="url(#zglow)"/>' +
        '<g class="zring r1">' + ring(414, '2 9', 1.6, .7) + ring(380, '46 12 6 12', 1.2, .45) + '<g stroke="rgba(255,226,160,.6)" stroke-width="1.4">' + ticks + '</g>' +
          '<path d="' + arc + '" fill="none" stroke="url(#zarc)" stroke-width="5" stroke-linecap="round"/></g>' +
        '<g class="zring r2">' + ring(262, '3 14', 1.4, .55) + ring(232, '', .8, .3) + '</g>' +
      '</svg></div>' +
      '<div class="ldtx"><small>천계신녀 · 별을 읽는 중</small>' + ['은하수에서 ' + z.n + '를 찾는 중이에요', '흩어진 별을 하나씩 짚고 있어요', '오늘의 별빛을 이어 드릴게요'].map(function(t, i){ return '<p style="--i:' + i + '">' + esc(t) + '</p>'; }).join('') + '<span class="ldbar"><i></i></span></div>';
    document.body.appendChild(el);
    setTimeout(function(){ cb(); el.classList.add('out'); setTimeout(function(){ el.remove(); }, 500); }, 2200);   /* 12-15 소율: 결과가 너무 늦음 → 3.4초 → 2.2초 */
  }
  /* 결과가 열릴 때 별이 위에서 쏟아진다 */
  function starRain(n){
    if (RM || document.documentElement.getAttribute('data-perf') === 'lite') return;
    var C = ['#FFE6A8', '#F3CB72', '#FFF6D8', '#C9D6FF', '#D9CBF8'];
    for (var i = 0; i < n; i++){ var e = document.createElement('i'), sz = 6 + Math.random() * 12;
      e.className = 'zfall'; e.style.left = (Math.random() * 100).toFixed(1) + 'vw'; e.style.width = e.style.height = sz.toFixed(1) + 'px';
      e.style.setProperty('--x', ((Math.random() - .5) * 80).toFixed(0) + 'px'); e.style.setProperty('--r', ((Math.random() - .5) * 540).toFixed(0) + 'deg');
      e.style.setProperty('--c', C[i % C.length]); e.style.animationDuration = (1.6 + Math.random() * 1.4).toFixed(2) + 's'; e.style.animationDelay = (Math.random() * .9).toFixed(2) + 's';
      document.body.appendChild(e); setTimeout(function(el){ return function(){ el.remove(); }; }(e), 4000); }
  }
  /* ---------------- 오늘의 부채 뽑기 (12-12 07:38 소율) ----------------
     부채 셋 중 하나를 고르면 펼쳐지고, 포춘쿠키처럼 오늘의 한마디가 나온다. 하루 한 번(v2_draw {d, f}).
     부채 대에는 福, 고리에는 한복 노리개(매듭·술·댕기). GPT 그림이 오면 같은 자리에 그림으로 바꾼다 */
  /* 2026-12-13 소율: GPT 부채 그림(illustration-kit). 펼치는 동안은 벡터 부채가 살을 펴고, 다 펴지면 그림으로 바뀐다 */
  var FAN_IMG = ['v2-fan-red', 'v2-fan-jade', 'v2-fan-nacre'];
  var FANS = [{ n:'홍매', a:'#FBE0E5', b:'#E59AAA', c:'#B5465F', t:'#C8324F', t2:'#F08AA0' }, { n:'비취', a:'#DDF3EE', b:'#8FD0C4', c:'#3E8D82', t:'#2C8577', t2:'#7FD6C6' }, { n:'자개', a:'#EFE6FD', b:'#B7A3EA', c:'#6E58B8', t:'#7A4FC8', t2:'#C1A4F5' }];
  var FG = (function(){ var P = [100, 170], R = 148, r0 = 58, w = 5.6 * Math.PI / 180;
    function pt(rr, a){ return (P[0] + rr * Math.sin(a)).toFixed(1) + ' ' + (P[1] - rr * Math.cos(a)).toFixed(1); }
    function ring(a1, a2){ return 'M' + pt(a1, -w) + 'L' + pt(a2, -w) + 'A' + a2 + ' ' + a2 + ' 0 0 1 ' + pt(a2, w) + 'L' + pt(a1, w) + 'A' + a1 + ' ' + a1 + ' 0 0 0 ' + pt(a1, -w) + 'Z'; }
    return { paper:ring(r0, R), band:ring(R - 8, R), band2:ring(r0, r0 + 5), rib:'M' + pt(8, -w) + 'L' + pt(R - 1, -w), rib2:'M' + pt(8, 0) + 'L' + pt(r0 + 2, 0) }; })();
  function fanSVG(i, pre){
    var F = FANS[i], id = pre + i, pn = '';
    for (var k = 0; k <= 12; k++){
      pn += '<g class="pn" style="--k:' + k + '">' +
        (k === 0 ? '<path class="gd" d="M96.5 174 L93 24 Q100 17 107 24 L103.5 174 Z"/>' : '') +
        '<path d="' + FG.paper + '" fill="url(#fp' + id + ')"/>' + (k % 2 ? '<path d="' + FG.paper + '" fill="#000" opacity=".1"/>' : '<path d="' + FG.paper + '" fill="#fff" opacity=".12"/>') +
        '<path d="' + FG.band + '" fill="url(#fg' + id + ')"/><path d="' + FG.band2 + '" fill="url(#fg' + id + ')" opacity=".8"/>' +
        '<path class="rb" d="' + FG.rib + '"/><path class="rb" d="' + FG.rib2 + '"/>' +
        (k === 12 ? '<path class="gd" d="M96.5 174 L93 24 Q100 17 107 24 L103.5 174 Z"/><path d="M100 30 L100 160" stroke="url(#fg' + id + ')" stroke-width=".8" opacity=".7"/>' +
          '<circle cx="100" cy="112" r="9" fill="#2A1710" stroke="url(#fg' + id + ')" stroke-width="1.2"/><text x="100" y="116.5" text-anchor="middle" class="bok" fill="url(#fg' + id + ')">福</text>' : '') + '</g>';
    }
    return '<svg class="fan" viewBox="' + (pre === 'r' ? '-46 12 292 250' : '62 12 76 250') + '" aria-hidden="true"><defs>' +
      '<linearGradient id="fp' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + F.a + '"/><stop offset=".65" stop-color="' + F.b + '"/><stop offset="1" stop-color="' + F.c + '"/></linearGradient>' +
      '<linearGradient id="fg' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF1C7"/><stop offset=".5" stop-color="#F3CB72"/><stop offset="1" stop-color="#B8893A"/></linearGradient></defs>' +
      '<g class="sw"><g class="tas"><path d="M100 172 C99 180 101 186 100 192" fill="none" stroke="' + F.t + '" stroke-width="1.8"/>' +
        '<path d="M99 205 Q88 224 80 248 L87 250 Q94 228 100 208Z" fill="' + F.t2 + '" opacity=".95"/><path d="M101 205 Q112 224 120 248 L113 250 Q106 228 100 208Z" fill="' + F.t + '"/>' +
        '<path d="M100 190 L108 198 L100 206 L92 198Z" fill="' + F.t + '" stroke="url(#fg' + id + ')" stroke-width="1"/><path d="M100 194 L104 198 L100 202 L96 198Z" fill="url(#fg' + id + ')"/>' +
        '<rect x="95.5" y="206" width="9" height="5" rx="1.5" fill="url(#fg' + id + ')"/>' +
        '<path d="M96.5 211 L94 246 M98.5 211 L97.5 249 M100 211 L100 250 M101.5 211 L102.5 249 M103.5 211 L106 246" stroke="' + F.t + '" stroke-width="1.7" stroke-linecap="round"/></g>' +
      '<g class="fb">' + pn + '</g>' +
      '<g class="art"><circle cx="100" cy="64" r="15" fill="url(#fg' + id + ')" opacity=".92"/><path d="M58 92 q10 -8 20 0 q10 -8 20 0 M110 84 q9 -7 18 0 q9 -7 18 0" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".75"/>' +
        '<g fill="#FFF6D8"><circle cx="54" cy="66" r="1.4"/><circle cx="142" cy="60" r="1.6"/><circle cx="128" cy="42" r="1.1"/><circle cx="70" cy="44" r="1.2"/><circle cx="160" cy="96" r="1.1"/><circle cx="40" cy="100" r="1.2"/></g></g>' +
      '<circle cx="100" cy="170" r="4.2" fill="url(#fg' + id + ')" stroke="#5a3a1a" stroke-width=".8"/></g></svg>';
  }
  var GRP_T = ['친구 운', '표현 운', '재물 운', '책임 운', '도움 운'];
  var ILJIN = ['내 편이 늘어나는 날이에요. 혼자 끙끙대지 말고 같이 해요.', '말과 손재주가 빛나는 날이에요. 생각난 걸 꺼내 보세요.', '작은 돈이 들고 나는 날이에요. 지갑 속 영수증부터 챙겨요.', '맡은 일이 무거워지는 날이에요. 약속 시간만 지켜도 반은 성공.', '누군가 도와주는 날이에요. 부탁 하나 해 봐도 좋아요.'];
  var DAEUN_T = ['나와 닮은 사람들과 어깨를 나란히 하는 10년', '재주를 꺼내 보여 주는 10년', '돈과 결과를 손에 쥐어 보는 10년', '자리와 책임이 커지는 10년', '배우고 채워 넣는 10년'];
  /* 오늘의 한마디: 오늘 일진이 내게 어떤 기운인지(5갈래)에 따라 6줄 중에서, 고른 부채마다 다르게 */
  var FORTUNE = [
    ['혼자 들던 짐, 오늘은 반으로 나눠도 돼요.', '먼저 건넨 안부가 좋은 소식으로 돌아와요.', '오늘 만나는 사람 중에 오래 갈 인연이 있어요.', '비교 대신 응원을 고르면 운이 따라와요.', '같이 먹는 밥 한 끼가 오늘의 행운이에요.', '내 편은 생각보다 가까이 있어요.'],
    ['망설이던 말, 오늘은 꺼내도 좋아요.', '손으로 만드는 일에 복이 붙는 날이에요.', '떠오른 생각은 바로 적어 두세요. 보물이 돼요.', '웃음 한 번이 닫힌 문을 열어 줘요.', '솔직한 한마디가 오해를 풀어 줘요.', '오늘의 작은 시도가 내일의 자랑이 돼요.'],
    ['작은 돈을 아끼면 큰 복이 들어와요.', '지갑을 정리하면 새는 돈이 보여요.', '오늘 들은 정보 하나가 쓸모 있어요.', '미뤄 둔 정산을 끝내면 마음도 가벼워져요.', '필요한 것만 사면 남는 게 복이에요.', '뜻밖의 작은 이득이 찾아오는 날이에요.'],
    ['약속 시간 하나만 지켜도 오늘은 성공이에요.', '맡은 일을 끝까지 하면 누군가 꼭 알아봐요.', '오늘은 서두르지 않는 쪽이 이겨요.', '정리된 책상이 정리된 하루를 불러요.', '무거운 일은 오전에, 가벼운 일은 오후에 해요.', '참은 한마디가 내일의 평화를 지켜요.'],
    ['부탁 하나 해 보세요. 생각보다 쉽게 풀려요.', '배운 것을 써먹을 기회가 와요.', '오늘 읽은 한 줄이 마음을 붙잡아 줘요.', '어른의 조언에 귀 기울이면 길이 보여요.', '쉬어 가는 것도 오늘의 할 일이에요.', '누군가 당신을 위해 문을 열어 두었어요.']];
  function grpOf(r, stem){ return ((STEM_EL[stem] - r.dEl) % 5 + 5) % 5; }
  function drawData(me, r, f){
    var d = new Date(), t = MS.calc({ y:d.getFullYear(), m:d.getMonth() + 1, d:d.getDate(), cal:'solar', hour:12, minute:0, gender:'F' }), tp = t.pillars.day;
    var g1 = grpOf(r, tp.stem), D = r.curDaeun, gD = D ? grpOf(r, D.stem) : null, gS = grpOf(r, r.seun.stem);
    var seed = SHARE.seedHash(r.pillars.day.hanja + r.pillars.month.hanja + '|' + today() + '|fan'), msg = FORTUNE[g1][(seed + (f || 0) * 2) % 6];
    return { msg:msg, g1:g1, rows:[
      { t:'오늘 날의 기운', big:tp.hanja, sub:tp.name + '일 · ' + GRP_T[g1], txt:ILJIN[g1] },
      { t:'지금 10년 운 · 올해', big:D ? D.hanja : r.seun.hanja, sub:D ? D.age + '세부터 ' + D.name + ' 10년 운' : '10년 운 전 · 올해 ' + r.seun.name + '년', txt:(D ? '지금은 ' + DAEUN_T[gD] + '이에요. ' : '') + '올해 ' + r.seun.year + '년은 ' + GRP_T[gS] + '이 드는 해예요.' },
      { t:'오늘의 행운 색', big:'色', sub:EL_TEXT[r.yong].color, txt:'옷이나 소품 하나만 이 색으로 골라 보세요.' }] };
  }
  /* 생일 없이 뽑을 때: 오늘 날짜 + 고른 부채로 한마디만(일진·대운은 생일을 넣으면) */
  function drawFree(f){ var seed = SHARE.seedHash(today() + '|fanfree'), g = seed % 5; return { msg:FORTUNE[g][(seed + (f || 0) * 2) % 6], g1:g, rows:[] }; }
  /* ===== 12-13 소율: 띠별 운세 — 로그인 · 생일 없이. 오늘 날의 글자(일진)와 열두 띠가 만나는 관계로 매일 바뀐다 ===== */
  var TTI_ICO = ['🐭','🐮','🐯','🐰','🐲','🐍','🐴','🐑','🐵','🐔','🐶','🐷'];
  var TTI_REL = {
    hap:['오늘과 짝', 90, '오늘 날의 글자와 짝을 이루는 띠예요. 부탁 · 만남 · 계약이 술술 풀리기 쉬워요.'],
    sam:['오늘과 한 팀', 84, '오늘 날의 글자와 한 팀인 띠예요. 같이 하는 일에 힘이 붙어요.'],
    same:['오늘의 띠', 76, '오늘이 바로 내 띠 날이에요. 내 색깔을 드러내기 좋은 날이에요.'],
    calm:['잔잔한 날', 70, '크게 부딪히지도 끌리지도 않는 날이에요. 하던 일을 꾸준히 하면 돼요.'],
    hae:['살짝 서운한 날', 62, '작은 말에 마음이 상하기 쉬운 날이에요. 말끝을 부드럽게 맺어 주세요.'],
    wj:['밀고 당기는 날', 61, '끌리면서도 괜히 미운 날이에요. 애매한 건 바로 물어보세요.'],
    chung:['부딪히는 날', 56, '오늘 날의 글자와 정면으로 부딪히는 띠예요. 큰 결정은 하루 미루고, 이동은 여유 있게.']
  };
  var WJ_P = [[0,7],[1,6],[2,9],[3,8],[4,11],[5,10]];
  function ttiRel(b, tb){
    if (b === tb) return 'same'; if ((b + tb) % 12 === 1) return 'hap'; if (b % 4 === tb % 4) return 'sam'; if ((b - tb + 12) % 12 === 6) return 'chung';
    if (WJ_P.some(function(p){ return (p[0] === b && p[1] === tb) || (p[1] === b && p[0] === tb); })) return (b + tb) % 12 === 7 ? 'hae' : 'wj';
    if ((b + tb) % 12 === 7) return 'hae'; return 'calm';
  }
  var TTI_YR = [['같은 편이 힘이 되는 날', '말 한마디가 기회가 되는 날', '작은 돈이 들어오는 날', '맡은 일에 이름이 남는 날', '도와주는 손이 오는 날'],
    ['혼자보다 둘이 나아요.', '떠오른 생각을 바로 말해 보세요.', '지갑을 한 번 정리해 보세요.', '약속 시간 하나만 지켜도 성공이에요.', '어른 말에 길이 있어요.']];
  function ttiDay(){ var d = new Date(); return MS.calc({ y:d.getFullYear(), m:d.getMonth() + 1, d:d.getDate(), cal:'solar', hour:12, minute:0, gender:'F' }).pillars.day; }
  function ttiOne(b, tp){
    var rel = ttiRel(b, tp.br), R = TTI_REL[rel], g = ((STEM_EL[tp.stem] - BR_EL[b]) % 5 + 5) % 5, mom = (BR_EL[b] + 4) % 5, E = EL_TEXT[mom];
    var seed = SHARE.seedHash(today() + '|tti|' + b), sc = R[1] + (seed % 7) - 3, n1 = E.num[seed % 2], n2 = ((seed >>> 3) % 40) + 1;
    var yrs = []; for (var y = 1948; y <= 2019; y++) if (((y - 4) % 12 + 12) % 12 === b) yrs.push(y);
    return { b:b, rel:rel, R:R, g:g, sc:sc, E:E, nums:[n1, n2 === n1 ? n2 + 11 : n2].sort(function(a, c){ return a - c; }), yrs:yrs.slice(-6) };
  }
  V.tti = function(z){
    var tp = ttiDay(), me = getMe(), r = calc(me), mine = r && r.pillars.year ? r.pillars.year.br : null, b = z != null && z !== '' && !isNaN(+z) ? ((+z % 12) + 12) % 12 : (mine != null ? mine : null);
    var all = TTI.map(function(t, i){ return ttiOne(i, tp); }), up = all.filter(function(o){ return o.rel === 'hap' || o.rel === 'sam'; }), dn = all.filter(function(o){ return o.rel === 'chung'; });
    var grid = '<div class="ttig">' + all.map(function(o){ return '<a href="#/tti?z=' + o.b + '"' + (o.b === b ? ' aria-current="true"' : '') + ' class="tg r-' + o.rel + '"><span class="tgi" aria-hidden="true">' + TTI_ICO[o.b] + '</span><b>' + TTI[o.b].replace('띠', '') + '</b><small>' + o.R[0].replace('오늘과 ', '').replace(' 날', '') + '</small></a>'; }).join('') + '</div>';
    var head = '<section class="sec ttihd"><small>' + today().replace(/-/g, '.') + ' · 오늘은 ' + tp.name + '(' + tp.hanja + ')일</small><h1>오늘의 띠별 운세</h1><p>생일 없이 띠만 골라요. 매일 자정에 바뀌어요.</p>' +
      '<p class="ttisum"><span>힘 받는 띠</span>' + up.map(function(o){ return TTI[o.b]; }).join(' · ') + '</p><p class="ttisum dn"><span>부딪히는 띠</span>' + dn.map(function(o){ return TTI[o.b]; }).join(' · ') + '</p></section>';
    var det = '';
    if (b != null){ var o = all[b];
      SHARE_LAST = { h:'tti', t:'오늘 ' + TTI[b] + ' 운세 ' + o.sc + '점 · ' + o.R[0] + '. 당신 띠도 봐요.' };
      det = '<section class="sec ttid"><div class="ttdh"><span class="ttbig" aria-hidden="true">' + TTI_ICO[b] + '</span><div><small>' + (b === mine ? '내 띠 · ' : '') + o.R[0] + '</small><h2>' + TTI[b] + '</h2><p>' + o.yrs.join(' · ') + '년생</p></div><em>' + o.sc + '<small>점</small></em></div>' +
        '<p class="ttxt">' + o.R[2] + '</p>' +
        '<p class="slw"><span>오늘 강한 쪽</span>' + GRP_T[o.g] + ' — ' + ILJIN[o.g] + '</p>' +
        '<div class="ttyr"><b>태어난 해별 한 줄</b>' + o.yrs.map(function(y){ var gy = ((STEM_EL[((y - 4) % 10 + 10) % 10] - STEM_EL[tp.stem]) % 5 + 5) % 5; return '<p><span>' + y + '년생</span>' + TTI_YR[0][gy] + '. ' + TTI_YR[1][gy] + '</p>'; }).join('') + '</div>' +
        '<div class="rxg"><span><small>행운 색</small><b>' + o.E.color.split(',')[0] + '</b></span><span><small>행운 방향</small><b>' + o.E.dir + '</b></span><span><small>행운 숫자</small><b>' + o.nums.join(' · ') + '</b></span></div>' +
        '<details class="smmore"><summary>왜 이렇게 나왔나요</summary><p class="note" style="margin:6px 0 0">오늘 날의 글자 ' + tp.hanja + '의 아래 글자(' + BR_HAN[tp.br] + ')와 ' + TTI[b] + '(' + BR_HAN[b] + ')가 ' + { hap:'짝(육합)', sam:'한 팀(삼합)', same:'같은 글자', calm:'특별한 관계 없음', hae:'서로 상처(해)', wj:'미움과 끌림(원진)', chung:'정면 부딪힘(충)' }[o.rel] + '이에요. 오늘 강한 쪽은 오늘 위 글자(' + tp.hanja.charAt(0) + ')가 띠의 기운과 어떻게 만나는지로 골랐어요. 행운 색 · 방향은 띠 기운을 살려 주는 쪽이에요.</p></details>' +
        '<button type="button" class="btn ghost shr" data-act="share" style="margin-top:14px">오늘 띠 운세 공유하기</button></section>';
    }
    return '<div class="scr ttiv">' + back('띠별 운세', '#/') + head + '<section class="sec">' + h2(b == null ? '내 띠를 골라요' : '다른 띠도 보기') + grid + '</section>' + det +
      '<section class="sec"><a class="row" href="' + (r ? '#/r/y2027' : '#/birth?next=r/y2027') + '"><span class="t"><b>띠보다 정확한 건 내 여덟 글자</b><small>같은 띠라도 생일 · 시간에 따라 달라요 · 프리미엄 2027 신년운세 무료 풀이부터</small></span><em>보기</em></a></section>' +
      '<p class="note pad">띠별 운세는 태어난 해의 띠만으로 보는 가벼운 운세예요. 띠는 입춘(2월 4일 무렵)을 기준으로 바뀌어요.</p><div style="height:30px"></div></div>';
  };
  V.draw = function(){
    var me = getMe(), r = calc(me);
    var S = ls('v2_draw') || {}, f = S.d === today() && S.f != null ? +S.f : null;
    var more = '<section class="sec">' + h2('이어서 가볍게') + '<a class="row" href="#/star"><span class="t"><b>오늘의 별자리</b><small>별을 이어서 보는 오늘의 운</small></span><em>보기</em></a><a class="row" href="#/charm"><span class="t"><b>오늘 부적 뽑기</b><small>색 · 방향 · 숫자</small></span><em>뽑기</em></a></section><div style="height:30px"></div>';
    if (f == null) return '<div class="scr drawv">' + back('오늘의 부채 뽑기', '#/') +
      '<section class="fanhd"><small>하루 한 번 · 무료</small><h1>마음 가는 부채를 골라요</h1><p>펼치면 오늘의 한마디가 나와요.<br>매일 자정에 새 부채로 바뀌어요.</p></section>' +
      '<section class="fanstage" id="fanstage">' + FANS.map(function(F, i){ return '<button type="button" class="fanb" data-fan="' + i + '" aria-label="' + F.n + ' 부채 고르기" style="--t:' + [-12, 0, 12][i] + 'deg;--dl:' + (i * .8) + 's"><span class="fwr"><span class="fimg">' + img(FAN_IMG[i], '') + '</span></span><span class="fl">' + F.n + '</span></button>'; }).join('') + '</section>' + more + '</div>';
    var C = r ? drawData(me, r, f) : drawFree(f), F = FANS[f];
    SHARE_LAST = { h:'draw', t:'오늘의 부채 뽑기: “' + C.msg + '” 당신도 부채 하나 골라 봐요.' };
    return '<div class="scr drawv">' + back('오늘의 부채 뽑기', '#/') +
      '<section class="fanres"><div class="fanone" aria-hidden="true"><span class="fimg">' + img(FAN_IMG[f], '') + '</span></div>' +
        '<div class="slip" id="slip"><small>' + F.n + ' 부채 · 오늘의 한마디</small><p>' + esc(C.msg) + '</p><i class="fseal" aria-hidden="true">福</i></div></section>' +
      '<section class="sec">' + (r ? '' : '<a class="row" href="#/birth?next=draw"><span class="t"><b>생일을 넣으면 더 정확해져요</b><small>오늘 날의 기운 · 지금 10년 운 · 행운 색까지 내 사주로</small></span><em>넣기</em></a>') + '<dl class="fdl">' + C.rows.map(function(x){ return '<div><dt>' + x.t + '</dt><dd><b>' + x.big + '</b><span><em>' + esc(x.sub) + '</em>' + esc(x.txt) + '</span></dd></div>'; }).join('') + '</dl>' +
        '<button type="button" class="btn ghost shr" data-act="share" style="margin-top:16px">오늘의 한마디 공유하기</button><p class="tiny" style="text-align:center;margin-top:10px">내일 자정에 새 부채가 와요.</p></section>' + more + '</div>';
  };
  V.draw.bind = function(){
    var st = $app.querySelector('#fanstage');
    if (st) { st.querySelectorAll('[data-fan]').forEach(function(b){ b.onclick = function(){
      if (st.classList.contains('picked')) return; var i = +b.dataset.fan;
      st.classList.add('picked'); b.classList.add('me'); buzz(20); track('draw_fan', { i:i });
      ls('v2_draw', { d:today(), f:i });
      setTimeout(function(){ var y = window.scrollY; route(); window.scrollTo(0, y); }, RM ? 0 : 750); }; }); return; }
    /* 2026-12-13 소율: 예전 벡터 부채 대신 GPT 부채 그림. 접힌 부채꼴에서 그림 그대로 활짝 펴진다 */
    var fan = $app.querySelector('.fanone'), slip = $app.querySelector('#slip'); if (!fan) return;
    if (RM){ fan.classList.add('open'); slip.classList.add('on'); return; }
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ fan.classList.add('open'); }); });
    setTimeout(function(){ slip.classList.add('on'); var b = slip.getBoundingClientRect(); starBurst(b.left + b.width / 2, b.top + 20, 18, 110); buzz(25); }, 1050);
  };
  /* 2026-12-12 소율: 결과가 나올 땐 반드시 '열심히 읽는' 로딩. 테마마다 캐릭터 그림을 화면 가득, 멘트도 다르게 */
  var LDT = {
    career:[2, ['네 여덟 글자에서 직장 자리부터 찾는 중이야', '재주 자리, 돈 자리… 하나씩 짚고 있어', '앞으로 5년, 움직일 해를 고르는 중']],
    reunion:[1, ['끊긴 실의 끝을 더듬는 중이오', '배우자 자리와 해마다 드는 글자를 맞대 보고 있소', '다시 당겨지는 해를 고르는 중이오']],
    child:[0, ['태어난 시간의 기둥을 밝히는 중이에요', '자녀 자리에 별가루를 비추고 있어요', '앞으로 5년, 밝아지는 해를 고르는 중이에요']],
    tj:[2, ['생년월일로 2027년 괘를 뽑는 중이야', '상괘 · 중괘 · 하괘를 맞추고 있어', '열두 달 괘풀이를 펼치는 중']],
    /* 2026-12-20 소율: 홈 아래 메뉴(고민 하나 · 궁합 · 좋은 날 · 운 순위 · 행운 숫자)와 주제 풀이도 결과 전에 '풀이 중' — 인트로가 안 나오는 날에만, 주제마다 하루 한 번(ldOnce) */
    one:[0, ['고민을 당신 여덟 글자에 하나씩 대 보는 중이에요', '되는 쪽인지, 기다릴 쪽인지 저울질하고 있어요', '움직이기 좋은 때를 고르는 중이에요']],
    duo:[1, ['두 사람 손목의 붉은 실을 맞대 보는 중이오', '끌리는 글자와 부딪히는 글자를 가르고 있소', '가까워지는 해를 고르는 중이오']],
    love:[1, ['그대 인연 자리를 더듬는 중이오', '실이 당겨지는 해와 달을 맞춰 보고 있소', '처음 만나는 때를 고르는 중이오']],
    money:[2, ['네 돈 자리부터 찾는 중이야', '들어오는 길, 새는 길을 가르고 있어', '돈이 크게 도는 해를 고르는 중']],
    y2027:[2, ['2027년 정미년을 네 사주에 겹쳐 보는 중이야', '열두 달 흐름을 하나씩 매기고 있어', '움직일 달을 고르는 중']],
    life:[0, ['여덟 글자를 처음부터 끝까지 펼치는 중이에요', '대운 열 개를 한 줄로 잇고 있어요', '평생 꼭 알아야 할 해를 고르는 중이에요']],
    day:[2, ['이번 달 날짜마다 일진을 매기는 중이야', '네 사주와 부딪히는 날을 걸러내고 있어', '목적마다 가장 좋은 날을 고르는 중']],
    rank:[4, ['우니가 2027년 운을 하나씩 세는 중이에요', '조아가 분야마다 점수를 매기고 있어요', '순위를 정리하는 중이에요'], 'v2-uni'],
    lucky:[4, ['오늘 일진을 사주에 비추는 중이에요', '필요한 기운의 숫자를 고르고 있어요', '오늘의 행운 숫자를 꺼내는 중이에요'], 'v2-joa']
  };
  function ldOnce(key){ var me = getMe(), d = new Date(), t = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(), k = key + '|' + (me ? pidOf(me) : ''), o = ls('v2_ldday') || {};
    if (o._ !== t) o = { _:t }; if (o[k]) return false; o[k] = 1; ls('v2_ldday', o); return true; }
  function showLD(key, cb){
    var L = LDT[key]; if (!L || RM || document.querySelector('.ld')){ if (cb) cb(); return; }
    var c = CAST[L[0]], el = document.createElement('div');
    el.className = 'ld'; var LIMG = { reader:'load-reader', dory:'load-dory', neuru:'load-neuru', yahwa:'load-yahwa' }; c = { id:c.id, short:c.short, img:L[2] || LIMG[c.id] || c.img, pos:'50% 30%' };   /* 12-13 Sunburst 로딩 그림 */ el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); el.style.setProperty('--acc', 'var(--c-' + c.id + ')');
    el.innerHTML = '<div class="ldimg">' + pic(c.img, '', 'object-position:' + c.pos) + '</div><div class="ldtx"><small>' + c.short + '</small>' +
      L[1].map(function(t, i){ return '<p style="--i:' + i + '">' + esc(t) + '</p>'; }).join('') + '<span class="ldbar"><i></i></span>' +
      '<button type="button" class="ldseal" hidden><span class="sg" aria-hidden="true"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="36" class="g0"/><circle cx="40" cy="40" r="36" class="g1"/></svg><b>啓</b></span><small>꾹 눌러 풀이 펼치기</small></button></div>';
    document.body.appendChild(el); alive(el);
    el.querySelectorAll('video.mv').forEach(function(v){ v.muted = true; var pr = v.play(); if (pr && pr.catch) pr.catch(function(){}); });
    /* 2026-12-20 소율 6-2: 풀이가 나오는 순간을 게임처럼 — 읽기가 끝나면 도장이 뜨고, 꾹 누르면 테두리가 차오르며(진동) 떼는 순간 별가루와 함께 열린다.
       톡 눌러도 열리고(0.35초 만에 차오름), 8초 동안 안 누르면 저절로 열린다 */
    var seal = el.querySelector('.ldseal'), g1 = seal.querySelector('.g1'), opened = false, fastOn = false, hold = null, v = 0, auto = null;
    function open(){ if (opened) return; opened = true; clearInterval(hold); clearTimeout(auto); var b = seal.getBoundingClientRect(); starBurst(b.left + b.width / 2, b.top + 30, 22, 130); buzz([20, 40, 60]); el.classList.add('pop');
      setTimeout(function(){ if (cb) cb(); el.classList.add('out'); setTimeout(function(){ el.remove(); }, 500); }, 380); }
    function charge(fast){ if (opened || hold) return; fastOn = !!fast; seal.classList.add('chg'); hold = setInterval(function(){ v = Math.min(1, v + (fast ? .2 : .07)); g1.style.strokeDashoffset = (226 * (1 - v)).toFixed(1); if (Math.round(v * 10) % 3 === 0) buzz(6 + Math.round(v * 14)); if (v >= 1) open(); }, 50); }
    function stop(e){ if (opened || !hold || fastOn) return; clearInterval(hold); hold = null; seal.classList.remove('chg'); if (v > .3 || e.type === 'pointerup') charge(true); }   /* 톡 눌러도 열린다(noHold 때문에 click 이 안 옴) */
    noHold(el);
    seal.addEventListener('pointerdown', function(e){ e.preventDefault(); charge(false); });
    seal.addEventListener('pointerup', stop); seal.addEventListener('pointerleave', stop); seal.addEventListener('pointercancel', stop);
    seal.addEventListener('click', function(){ if (!hold && !opened) charge(true); });
    seal.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); charge(true); } });
    setTimeout(function(){ seal.hidden = false; el.classList.add('ready'); try { seal.focus({ preventScroll:true }); } catch(e){} auto = setTimeout(open, 8000); }, 2900);
  }
  /* ================= 2026-12-13 소율 19번: 스토리형 결제 연출 '운명 극장' =================
     무료 결과(#/r/<key>?s=6)에 처음 들어올 때(주제마다 하루 한 번) 화면 가득 짧은 이야기가 흐른다. 언제든 건너뛰기.
     ① 캐릭터 그림이 천천히 다가오며 첫마디(인트로) → ② 내 여덟 글자가 하나씩 켜짐 → ③ 인생/2027 그래프가 그려지고 꼭대기가 뛴다(점수 올라감)
     → ④ "그런데…" 번쩍 + 판정 도장 → ⑤ 꼭 알아야 할 값은 가려진 채 결제 한마디 + [전부 보기] / [무료 결과 먼저].
     값은 모두 엔진(내 사주)에서 나온다. 가짜 숫자·가짜 기한 없음. 동작 줄이기 설정이면 띄우지 않는다 */
  var STORY_OPEN = [
    ['그래, 들어왔구나. 잘 왔어요.', '별가루를 뿌려 둘게요. 당신 여덟 글자가 떠오를 거예요.'],
    ['왔소? 잘 왔소.', '그대 손목에 묶인 붉은 실부터 풀어 보겠소.'],
    ['들어왔네. 잘 왔어. 앉아.', '돌려 말 안 한다. 네 돈 얘기부터 간다.'],
    ['후후… 들어왔군요. 잘 왔어요.', '거울을 닦을게요… 당신이 못 본 장면이 비칠 거예요.'],
    ['왔다! 잘 왔어요!', '우니랑 조아가 사주 펼칠게요!']];
  /* 2026-12-17 소율: "그래프에 몇 월인지 다 보여 주고 ?만 해 놓고는 안 알려 준다니 웃김" → 잠금 카드엔 그래프로 짐작할 수 없는 것,
     그리고 결과 화면에서도 진짜 잠겨 있는 것만 둔다(돈 1순위 달 · 2027 1순위 달은 결과 화면에서 무료라 잠금 카드에서 뺐다) */
  var STORY_KEY = { life:['평생 조심할 해', '0000년'], money:['돈이 오는 방향', '○○쪽'], y2027:['2027년 나를 끌어 줄 사람의 띠', '○띠 · ○띠'], love:['처음 만나는 곳', '○○ · ○○'], one:['움직이기 좋은 때', '0000년 ○월'], duo:['다툼이 생기는 말버릇', '○○○○○'] };
  function lifeCurve(r){
    var gi = (r.yong + 3) % 5;
    return r.daeun.slice(0, 8).map(function(d){ var se = STEM_EL[d.stem], be = BR_EL[d.br], s = 55;
      s += se === r.yong ? 18 : se === r.hee ? 8 : se === gi ? -14 : 0; s += be === r.yong ? 14 : be === r.hee ? 6 : be === gi ? -10 : 0;
      return { l:d.age + '세', v:Math.max(28, Math.min(94, s)) }; });
  }
  function storyGraph(pts, lockPeak){
    var W = 320, H = 150, n = pts.length, mx = 0; pts.forEach(function(p, i){ if (p.v > pts[mx].v) mx = i; });
    var xy = pts.map(function(p, i){ return [16 + i * (W - 32) / (n - 1), H - 18 - (p.v - 20) / 80 * (H - 40)]; });
    var d = xy.map(function(q, i){ if (!i) return 'M' + q[0].toFixed(1) + ' ' + q[1].toFixed(1); var a = xy[i - 1], cx = (a[0] + q[0]) / 2; return 'C' + cx.toFixed(1) + ' ' + a[1].toFixed(1) + ' ' + cx.toFixed(1) + ' ' + q[1].toFixed(1) + ' ' + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' ');
    var pk = xy[mx];
    return '<svg class="stgr" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="흐름 그래프"><defs><linearGradient id="stg" x1="0" x2="1"><stop offset="0" stop-color="#E8738A"/><stop offset=".45" stop-color="#F3CB72"/><stop offset="1" stop-color="#FFE6A8"/></linearGradient><linearGradient id="stf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(243,203,114,.35)"/><stop offset="1" stop-color="rgba(243,203,114,0)"/></linearGradient></defs>' +
      '<path class="fill" d="' + d + ' L' + xy[n - 1][0] + ' ' + H + ' L' + xy[0][0] + ' ' + H + 'Z" fill="url(#stf)"/><path class="ln" d="' + d + '" fill="none" stroke="url(#stg)" stroke-width="3.2" stroke-linecap="round" pathLength="1"/>' +
      /* 2026-12-17: 잠긴 그래프는 월 · 나이 눈금과 작은 점을 그리지 않는다(세어 보면 몇 월인지 알 수 있어서). 흐름 모양과 최고점만 */
      xy.map(function(q, i){ return lockPeak && i !== mx ? '' : '<circle class="dt" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="' + (i === mx ? 6 : 3.4) + '" style="--i:' + i + '"' + (i === mx ? ' data-pk="1"' : '') + '/>'; }).join('') +
      (lockPeak ? '' : pts.map(function(p, i){ return '<text x="' + xy[i][0].toFixed(1) + '" y="' + (H - 2) + '" text-anchor="middle">' + p.l + '</text>'; }).join('')) +
      '<g class="pkb" transform="translate(' + pk[0].toFixed(1) + ' ' + (pk[1] - 16).toFixed(1) + ')"><rect x="-44" y="-22" width="88" height="22" rx="11"/><text y="-6.5" text-anchor="middle">최고점 <tspan class="cnt" data-to="' + pts[mx].v + '">' + pts[mx].v + '</tspan>점</text></g></svg>';
  }
  /* 2026-12-17 소율: 본 기록은 사람마다(내 사주를 다른 사람으로 바꾸면 그 사람 인트로가 다시 나온다). 궁합은 두 사람 짝마다 */
  function storyId(key){ var me = getMe(); if (!me) return key; var id = key + '|' + pKey(me); if (key === 'duo'){ var P = duoGet(); if (P) id += '|' + pKey(P); } return id; }
  function storyOK(key){ var S = ls('v2_story') || {}; return S[storyId(key)] !== today(); }
  function storySeen(key){ var S = ls('v2_story') || {}, id = storyId(key), d = today(), o = {};
    Object.keys(S).forEach(function(k){ if (S[k] === d || k.indexOf('|') < 0) o[k] = S[k]; }); o[id] = d; ls('v2_story', o); }   /* 지난 날 기록은 지워 쌓이지 않게 */
  /* 궁합 2027~2034 여덟 해: 그 해 천간 · 지지가 두 사람 각자에게 필요한 기운(용신 · 희신)을 채우는지로 매긴 점수의 평균 */
  function duoYears(a, b){
    function f(r, g){ var gi = (r.yong + 3) % 5, se = STEM_EL[g.st], be = BR_EL[g.br], s = 0;
      s += se === r.yong ? 18 : se === r.hee ? 8 : se === gi ? -14 : 0; s += be === r.yong ? 14 : be === r.hee ? 6 : be === gi ? -10 : 0; return s; }
    var o = []; for (var y = 2027; y < 2035; y++){ var g = yearGZ(y); o.push({ l:y + '년', v:Math.max(28, Math.min(94, Math.round(55 + (f(a, g) + f(b, g)) / 2))) }); }
    return o;
  }
  var STORY_IMG = { one:'v2-reader-letter' }; /* 상품별로 꼭 맞는 그림이 있으면 우선 */
  /* 12-13 Sunburst 장면(소율): 캐릭터마다 첫 장면 · '그런데…' 반전 장면. 반전(tw · stamp · lock)에서 그림이 바뀐다 */
  var STORY_SCENE = { reader:['scene-reader-pillars', 'scene-reader-twist'], dory:['scene-dory-thread', 'scene-dory-twist'], neuru:['scene-neuru-coins', 'scene-neuru-twist'], yahwa:['scene-yahwa-mirror', 'scene-yahwa-twist'], unijoa:['scene-unijoa-letter', 'scene-unijoa-pouch'] };
  /* 2026-12-20 소율 1번: 인트로 7장면(위 진행 막대 7칸)마다 그림이 바뀌고, 부드럽게 겹쳐 넘어간다.
     ① 인사 ② 다가옴 ③ 여덟 글자 ④ 흐름 그래프 ⑤ "그런데…" ⑥ 판정 도장 ⑦ 가려진 답 — 장면 내용과 이어지는 그림.
     새 GPT 그림(파일 이름 st-<캐릭터>-1 ~ st-<캐릭터>-7.webp)이 오면 ST7_IMG 의 그 캐릭터를 true 로 → 그 7장을 쓴다.
     오기 전에는 지금 있는 그림 중 장면에 가장 가까운 것으로 7칸을 채운다(같은 그림이 이어지면 바꾸지 않는다) */
  var ST7_IMG = { reader:true, dory:true, neuru:true, yahwa:true, unijoa:true };   /* 2026-12-20 소율 GPT 인트로 35장 적용(720×960) */
  var ST7_NOW = {
    reader:['v2-reader', 'scene-reader-pillars', 'v2-reader-scroll', 'v2-reader-coins', 'scene-reader-twist', 'v2-reader-letter', 'v2-life'],
    dory:['v2-dory', 'scene-dory-thread', 'load-dory', 'v2-love', 'scene-dory-twist', 'v2-duo', 'scene-dory-thread'],
    neuru:['v2-neuru', 'scene-neuru-coins', 'load-neuru', 'v2-money', 'scene-neuru-twist', 'v2-2027', 'scene-neuru-coins'],
    yahwa:['v2-yahwa', 'scene-yahwa-mirror', 'load-yahwa', 'v2-dream', 'scene-yahwa-twist', 'v2-past-bg', 'scene-yahwa-mirror'],
    unijoa:['v2-uni', 'scene-unijoa-letter', 'v2-face-unijoa', 'v2-joa', 'scene-unijoa-pouch', 'v2-face-joa', 'inv-unijoa'] };   /* 2026-12-20 소율: 토끼는 전부 수채화풍(우니 편지·조아 복주머니)으로 — 3D 스티커풍 uj-* 빼기 */
  function storyImgs(cid, key){
    var L = ST7_IMG[cid] ? [1, 2, 3, 4, 5, 6, 7].map(function(n){ return 'st-' + cid + '-' + n; }) : (ST7_NOW[cid] || ST7_NOW.reader).slice();
    if (STORY_IMG[key] && !ST7_IMG[cid]) L[0] = STORY_IMG[key];
    return L;
  }
  function storyPlay(key, force){
    var me = getMe(), r = calc(me), duo = key === 'duo', P = duo ? duoGet() : null, pr = duo ? duoCalc(P) : null;
    var F = duo ? (pr ? { cast:1 } : null) : FL[key];
    if (!F || !r || (RM && !force) || !STORY_KEY[key] || document.querySelector('.stov,.mgov')) return false;
    storySeen(key);
    var c = CAST[F.cast], N = esc(callName(me)), K = STORY_KEY[key], R, pts;
    if (duo){ var D = duoScore(r, pr, N, esc(P.name ? P.name + ' 님' : '그 사람'));
      R = { v:D.v, say:'두 사람 사이 붉은 실, ' + D.s + '점이오. 그런데 그 실이 자주 엉키는 자리가 하나 있소.' }; pts = duoYears(r, pr); }
    else { var A = fAns(key), m = base(r, F.focus(r)); R = F.verdict(r, m, A.ask);
      pts = key === 'money' || key === 'y2027' ? months27(r).map(function(v, i){ return { l:(i + 1) + '월', v:v }; }) : lifeCurve(r); }
    var pil = ['hour', 'day', 'month', 'year'].map(function(k){ var p = r.pillars[k]; return p ? '<span class="sp"><i>' + (p.hanja || p.name || '').charAt(0) + '</i><i>' + (p.hanja || p.name || '').charAt(1) + '</i></span>' : ''; }).join('');
    var O = STORY_OPEN[F.cast] || STORY_OPEN[4];
    var SC = [
      { k:'open', t:O[0] }, { k:'open', t:O[1] },
      { k:'pil', t:N + [', 당신 여덟 글자를 다 펼쳤어요.', ', 그대 여덟 글자를 다 펼쳤소.', ', 네 여덟 글자 다 펼쳤어.', '… 당신 여덟 글자가 거울에 떴어요.', ', 여덟 글자 다 펼쳤어요!'][F.cast] },
      { k:'gr', t:duo ? (P.name ? P.name + ' 님' : '그 사람') + '과 그대, 앞으로 여덟 해 동안 두 사람 흐름은 이렇게 굽이치오.' : (key === 'money' || key === 'y2027' ? ['2027년 열두 달, 당신 흐름은 이렇게 흘러요.', '2027년 열두 달, 그대 흐름은 이렇소.', '2027년 열두 달, 네 돈 흐름 이렇게 간다.', '2027년 열두 달… 이렇게 일렁여요.', '2027년 열두 달 흐름이에요!'] : ['당신 인생 그래프예요. 10년마다 바뀌는 큰 흐름 여덟 개를 이었어요.', '그대 인생의 굽이요. 10년마다 바뀌는 큰 흐름 여덟 개를 이었소.', '네 인생 그래프야. 10년마다 바뀌는 큰 흐름 여덟 개 이었어.', '당신 인생의 물결이에요… 대운 여덟 개.', '인생 그래프예요! 10년마다 바뀌는 큰 흐름 여덟 개를 이었어요.'])[F.cast] },
      { k:'tw', t:'그런데…' }, { k:'stamp', t:R.say },
      { k:'lock', t:pushLine(F.cast, 'cta') }];
    var el = document.createElement('div'); el.className = 'stov'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', c.name + '의 이야기');
    el.style.setProperty('--acc', 'var(--c-' + c.id + ')');
    var dots = ''; for (var i = 0; i < 26; i++) dots += '<i style="left:' + ((i * 37) % 100) + '%;top:' + ((i * 53) % 100) + '%;--d:' + ((i % 9) * .4).toFixed(1) + 's"></i>';
    var BG = storyImgs(c.id, key);
    el.innerHTML = '<div class="stbg" aria-hidden="true"><span class="sl on" data-n="' + BG[0] + '">' + img(BG[0], '', 'object-position:50% 30%') + '</span><span class="stvig"></span><span class="stdots">' + dots + '</span></div>' +
      '<button type="button" class="stskip">건너뛰기</button><div class="stprog" aria-hidden="true">' + SC.map(function(){ return '<i></i>'; }).join('') + '</div>' +
      '<div class="ststage"><div class="stpil" aria-hidden="true">' + pil + '</div><div class="stgw">' + storyGraph(pts, true) + '</div>' +
        '<div class="ststamp ' + R.v[1] + '"><small>' + c.short + '의 풀이</small><b>' + esc(R.v[0]) + '</b></div>' +
        '<div class="stlock"><small>' + K[0] + '</small><b>' + mask(K[1]) + '</b></div></div>' +
      '<div class="stbox"><span class="who">' + av(c) + '<b>' + c.short + '</b></span><p class="stt" aria-live="polite"></p><span class="stnext" aria-hidden="true">▼</span>' +
        '<div class="stcta" hidden><button type="button" class="btn stpay">전부 보기 · ' + won(priceOf(key)) + '</button><button type="button" class="stfree">무료 결과 먼저 볼게요</button></div></div>';
    document.body.appendChild(el); document.body.classList.add('noscroll'); track('story_play', { item:key }); alive(el);
    var i0 = -1, typing = null, done = false, tp = el.querySelector('.stt'), auto = null;
    var ob = ovPush(function(){   /* 2026-12-17 소율: 뒤로 = 바로 전 장면. 첫 장면에서 뒤로면 인트로를 닫고 그 전 화면으로 */
      if (done) return;
      if (i0 > 0){ prev(); ob = ovPush(ob.fn); return; }
      close(false, true); setTimeout(function(){ history.back(); }, 0);
    });
    function close(pay, byBack){ if (done) return; done = true; clearInterval(typing); clearTimeout(auto); el.classList.add('out'); document.body.classList.remove('noscroll'); setTimeout(function(){ el.remove(); }, 500);
      track(pay ? 'story_pay' : 'story_close', { item:key, at:i0 });
      function then(){ if (pay) setTimeout(function(){ sheetOpen(key); }, 260); }
      if (byBack) then(); else ovDone(ob, then); }
    function prev(){ clearInterval(typing); typing = null; clearTimeout(auto); i0 = Math.max(-1, i0 - 2); el.querySelector('.stcta').hidden = true; el.classList.remove('end', 'hit'); next(); }
    function count(){ var t = el.querySelector('.cnt'); if (!t) return; var to = +t.dataset.to, n = 0; t.textContent = 0; var st = setInterval(function(){ n += Math.max(1, Math.round(to / 24)); if (n >= to){ n = to; clearInterval(st); } t.textContent = n; }, 40); }
    /* 장면 그림 바꾸기: 새 겹을 위에 깔고 투명도만 1.1초에 걸쳐 올린 뒤, 밑의 겹은 지운다. 다음 장면 그림은 미리 받아 둔다 */
    var bgw = el.querySelector('.stbg'), vig = el.querySelector('.stvig');
    function bgTo(n){
      var name = BG[Math.max(0, Math.min(BG.length - 1, n))], cur = bgw.querySelector('.sl.on:last-of-type');
      var nx = BG[n + 1]; if (nx){ var pre = new Image(); pre.src = IMG + nx + '.webp' + IMGV; }
      if (cur && cur.getAttribute('data-n') === name) return;
      var L = document.createElement('span'); L.className = 'sl'; L.setAttribute('data-n', name); L.innerHTML = img(name, '', 'object-position:50% 30%');
      bgw.insertBefore(L, vig); void L.offsetWidth; L.classList.add('on'); alive(bgw);
      var olds = Array.prototype.filter.call(bgw.querySelectorAll('.sl'), function(x){ return x !== L; });
      setTimeout(function(){ olds.forEach(function(x){ if (x.parentNode && bgw.querySelectorAll('.sl').length > 1) x.remove(); }); }, 1300);
    }
    function next(){
      if (typing){ clearInterval(typing); typing = null; tp.textContent = SC[i0].t; after(); return; }
      if (i0 >= SC.length - 1) return; i0++; var o = SC[i0], n = 0;
      el.setAttribute('data-k', o.k); bgTo(i0); el.querySelectorAll('.stprog i').forEach(function(x, j){ x.classList.toggle('on', j <= i0); });
      if (o.k === 'gr') setTimeout(count, 900);
      if (o.k === 'tw' || o.k === 'stamp'){ el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); buzz(o.k === 'stamp' ? [40, 30, 60] : [20]); }
      if (o.k === 'lock'){ var rc = el.querySelector('.stlock').getBoundingClientRect(); sparks(rc.left + rc.width / 2, rc.top + rc.height / 2, 16, 90); }
      tp.textContent = ''; clearTimeout(auto);
      typing = setInterval(function(){ n++; tp.textContent = o.t.slice(0, n); if (n >= o.t.length){ clearInterval(typing); typing = null; after(); } }, 38);
    }
    function after(){ var o = SC[i0]; if (o.k === 'lock'){ var b = el.querySelector('.stcta'); b.hidden = false; el.classList.add('end'); setTimeout(function(){ el.querySelector('.stpay').focus(); }, 60); return; }
      auto = setTimeout(next, o.k === 'gr' ? 2600 : o.k === 'pil' ? 2000 : o.k === 'tw' ? 900 : 1700); }
    el.addEventListener('click', function(e){ if (e.target.closest('.stskip,.stcta')) return; next(); });
    el.querySelector('.stskip').onclick = function(){ close(false); };
    el.querySelector('.stpay').onclick = function(){ close(true); };
    el.querySelector('.stfree').onclick = function(){ close(false); };
    el.addEventListener('keydown', function(e){ if (e.key === 'Escape') close(false); else if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('button')){ e.preventDefault(); next(); } });
    setTimeout(next, 650); return true;
  }

  /* ---------------- 마고할매 이벤트 창 (토정비결 · 평생 사주) ----------------
     "이 창이 사라지면 언제 다시 나를 만날지 모른다" — 말이 거짓이 되지 않게, 닫으면 2~6일 중 무작위 날까지 다시 안 나온다(v2_mgev.next) */
  function magoEventOK(){ var E = ls('v2_mgev') || {}; return !E.next || Date.now() >= E.next; }
  function magoEvent(key){
    var me = getMe(), r = calc(me); if (!r || !magoEventOK() || document.querySelector('.stov,.mgov,.mgev,.shwrap')) return;
    var tj = key === 'tj', what = tj ? '2027년 열두 달' : '인생이 열리는 해', nb = bare(callName(me), '야');
    var price = tj ? V2P.tj : V2P.life;
    var el = document.createElement('div'); el.className = 'mgev'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', '마고할매 이벤트');
    el.innerHTML = '<div class="mgevbg" data-mx>' + img('scene-mago-event', '') + '</div><section class="mgevc"><span class="mgevrays" aria-hidden="true"></span>' + mgAv(1) +
      '<small class="mgevtag">오늘의 이벤트 · 마고할매 출몰</small>' +
      '<p class="l1">' + esc(nb) + ', 더 보고 싶어?</p><p class="l2">할매가 너의 <b>' + what + '</b>' + (tj ? '을' : '를') + ' 다 짚어 놨다.</p>' +
      '<p class="l3">이 창이 사라지면, 언제 다시 나를 만날지 모른다.</p><p class="l4">지금 펼쳐 볼 테냐?</p>' +
      '<button type="button" class="btn mgevpay">' + (tj ? '토정비결 상세' : '평생 사주') + ' 열기 · ' + won(price) + '</button>' +
      '<button type="button" class="mgevno" data-mx>다음에 볼게요</button></section>';
    document.body.appendChild(el); alive(el); document.body.classList.add('noscroll'); track('mago_event', { item:key });
    var ob = ovPush(function(){ shut(false, true); }), gone = false;
    function shut(pay, byBack){ if (gone) return; gone = true; var E = { next:Date.now() + (2 + Math.floor(Math.random() * 5)) * 864e5 }; ls('v2_mgev', E); el.classList.add('out'); document.body.classList.remove('noscroll'); setTimeout(function(){ el.remove(); }, 450);
      if (!byBack) return ovDone(ob, function(){ after(pay); }); after(pay); }
    function after(pay){
      if (pay){ track('mago_event_pay', { item:key }); if (tj) tjSheet(); else sheetOpen('life', { mago:1, say:'할매가 짚어 둔 거, 하나도 빼지 말고 봐라.' }); } }
    el.querySelectorAll('[data-mx]').forEach(function(b){ b.onclick = function(){ shut(false); }; });
    el.querySelector('.mgevpay').onclick = function(){ shut(true); };
    el.addEventListener('keydown', function(e){ if (e.key === 'Escape') shut(false); });
    setTimeout(function(){ el.querySelector('.mgevpay').focus(); }, 50);
  }
  function magoEventArm(key){
    /* 무료 부분을 다 읽었을 때(결제 줄이 화면에 들어왔을 때) 한 번 */
    if (!magoEventOK() || !window.IntersectionObserver) return;
    var t = $app.querySelector(key === 'tj' ? '.tjlock' : '.freecut'); if (!t) return;
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ io.disconnect(); setTimeout(function(){ if (location.hash.indexOf(key === 'tj' ? '#/tj' : '#/r/life') === 0) magoEvent(key); }, 1800); } }); }, { threshold:.6 });
    io.observe(t);
  }

  function xqDone(key){
 var X = XQ[key], A = ls('v2_x_' + key) || {}; return !A.edit && X.Q.every(function(q){ return A[q.k] != null; }); }
  V.xq = function(key){
    var X = XQ[key], me = getMe(), r = calc(me), c = CAST[X.cast], N = callName(me), A = ls('v2_x_' + key) || {}, done = X.Q.every(function(q){ return A[q.k] != null; });
    var top = back(X.title, X.back);
    var head = '<section class="arch bigarch mcover">' + img(X.img, c.name, 'object-position:' + c.pos) + fx(c.id) + '<span class="cap"><small>' + X.kicker + ' · 무료</small><b>' + X.title + '</b></span></section>';
    if (!done || A.edit){
      return '<div class="scr mflow" style="--acc:var(--c-' + c.id + ')">' + top + head +
        '<section class="callbox">' + av(c) + '<div class="lines">' + X.call(N).map(function(t){ return '<p class="cl">' + esc(t) + '</p>'; }).join('') + '</div></section>' +
        X.Q.map(function(q){ return '<section class="mq xq"><h2 class="xh">' + q.q + '</h2><div class="opts">' + q.o.map(function(o, i){ return '<button type="button" class="opt" aria-pressed="false" data-xk="' + q.k + '" data-i="' + i + '">' + o + '</button>'; }).join('') + '</div></section>'; }).join('') +
        '<div class="pad" style="margin-top:20px"><button type="button" class="btn" data-xgo disabled>무료 풀이 보기' + ARR + '</button><p class="tiny" style="text-align:center;margin-top:8px">내 생년월일로만 계산해요 · 고른 답은 이 기기에만 저장돼요</p></div><div style="height:30px"></div></div>';
    }
    var R = xqRead(key, r, A), od = xqOrd(key), list = xqSets(key, r, A, R, !!od);
    SHARE_LAST = { h:'r/' + key, t:(key === 'reunion' ? '재회 궁합을 봤어요. “' : key === 'child' ? '내 자녀운을 봤어요. “' : '사주로 내 커리어를 봤어요. “') + R.v[0] + '”래요. 당신 것도 무료로 봐요.' };
    if (od) list = (list || '') + '<a class="btn xqmore" href="#/rep/one?o=' + od.o + '">상세 풀이 ' + FL.one.toc.length + '장 읽기' + ARR + '</a>';
    if (key === 'reunion'){
      var P = duoGet(), pr = P && duoCalc(P);
      if (pr){ var D = duoScore(r, pr, N, P.name || '그 사람'); list += '<a class="row" style="margin-top:16px" href="#/r/duo?s=1"><span class="t"><b>저장한 ' + esc(P.name || '그 사람') + '과의 궁합 ' + D.s + '점</b><small>' + esc(D.v[0]) + ' · 근거까지 보기</small></span><em>보기</em></a>'; }
    }
    return '<div class="scr mflow" style="--acc:var(--c-' + c.id + ')">' + top + chart(r, 8) +
      '<section class="mres"><p class="q">“' + esc(X.quote ? X.Q.filter(function(q){ return q.k === X.quote; })[0].o[A[X.quote]] : X.title) + '”</p>' +
        '<div class="stamp ' + R.v[1] + '" aria-label="풀이 결과"><small>' + c.short + '의 풀이</small><b>' + R.v[0] + '</b></div>' +
        '<div class="tsk"><span>' + av(c) + '</span><p><u class="hl">' + esc(R.say) + '</u></p></div>' +
        '<details class="why" open><summary>왜 이렇게 풀었는지 · 근거 ' + R.why.length + '가지</summary><ol>' + R.why.map(function(w){ return '<li>' + hl(w) + '</li>'; }).join('') + '</ol><p class="tiny">근거는 모두 내 생년월일로 계산한 여덟 글자에서 나왔어요. 흐름을 읽는 참고 자료이고, 결과를 약속하지는 않아요.</p></details>' +
        '<button type="button" class="btn ghost shr" data-act="share">내 풀이 공유하기</button></section>' +
      '<section class="mhalf">' + list + '</section>' +
      '<section class="sec">' + h2('더 깊이 보고 싶다면') +
        (key === 'reunion' ? '<a class="row" href="#/r/duo"><span class="t"><b>그 사람 생일로 우리 둘 궁합</b><small>점수와 근거까지 무료</small></span><em>보기</em></a><a class="row" href="#/r/love"><span class="t"><b>내 인연은 언제, 어떤 사람일까</b><small>인연이 오는 해 무료</small></span><em>보기</em></a>'
          : key === 'child' ? '<a class="row" href="#/r/life"><span class="t"><b>타고난 내 운, 전부 펼치기</b><small>가족·인연까지 평생 흐름 · 무료로 먼저</small></span><em>보기</em></a><a class="row" href="#/r/one"><span class="t"><b>고민 하나, 시기까지 풀이</b><small>아이 문제도 물어볼 수 있어요</small></span><em>보기</em></a>'
          : '<a class="row" href="#/r/money"><span class="t"><b>내 돈은 어디서 나올까</b><small>돈이 되는 일 순위 · 무료로 먼저</small></span><em>보기</em></a><a class="row" href="#/r/y2027"><span class="t"><b>2027년, 나는 언제 움직여야 할까</b><small>움직일 달 · 무료로 먼저</small></span><em>보기</em></a>') +
        '<a class="row dash" style="margin-top:12px" href="#" data-xre><span class="t"><b>다시 고르기</b><small>답을 바꿔서 다시 보기</small></span><em>다시</em></a></section><div style="height:30px"></div></div>';
  };
  V.xq.bind = function(key){
    $app.querySelectorAll('.rk [data-act=buy]').forEach(function(b){ b.onclick = function(){ track('xq_more', { item:key }); xqSheet(key); }; });
    var X = XQ[key], A = ls('v2_x_' + key) || {}, go = $app.querySelector('[data-xgo]');
    function chk(){ if (go) go.disabled = !X.Q.every(function(q){ return A[q.k] != null && A['_' + q.k]; }); }
    $app.querySelectorAll('[data-xk]').forEach(function(b){ b.onclick = function(){ var k = b.dataset.xk; A[k] = +b.dataset.i; A['_' + k] = 1;
      $app.querySelectorAll('[data-xk="' + k + '"]').forEach(function(o){ o.classList.toggle('on', o === b); o.setAttribute('aria-pressed', o === b); }); chk(); }; });
    if (go) go.onclick = function(){ var o = {}; X.Q.forEach(function(q){ o[q.k] = A[q.k]; }); ls('v2_x_' + key, o); track('select_report', { item:key }); showLD(key, function(){ window.scrollTo(0, 0); route(); }); };
    var re = $app.querySelector('[data-xre]'); if (re) re.onclick = function(e){ e.preventDefault(); var o = ls('v2_x_' + key) || {}; o.edit = 1; ls('v2_x_' + key, o); window.scrollTo(0, 0); route(); };
    chk();
  };
  V.duo = function(s){
    var me = getMe(), r = calc(me), c = CAST[1], P = duoGet(), pr = duoCalc(P), N = callName(me), H = '#/r/duo?s=';
    s = +s || 0; if (s > 0 && !pr) s = 0;
    var top = back('우리 둘 궁합', '#/cat/1', s === 2 ? replayBtn('duo') : '');
    if (s === 0){
      var p = P || { gender:me.gender === 'M' ? 'F' : 'M', cal:'solar', unknown:true, y:1990, m:1, d:1 }, y = new Date().getFullYear();
      function opts(a, b, sel, u){ var o = ''; for (var i = a; i <= b; i++) o += '<option value="' + i + '"' + (i === sel ? ' selected' : '') + '>' + (u === '년' || i >= 10 ? i : '0' + i) + (u || '') + '</option>'; return o; }
      return '<div class="scr mflow">' + top + '<section class="arch bigarch mcover">' + img('v2-dory', c.name, 'object-position:' + c.pos) + fx('dory') + '<span class="cap"><small>궁합 풀이 · 무료로 먼저</small><b>우리 둘 궁합</b></span></section>' +
        '<section class="callbox">' + av(c) + '<div class="lines"><p class="cl" style="animation-delay:.2s">' + esc(bare(N, '그대')) + ', 두 사람 사이에 걸린 붉은 실을 보겠소.</p><p class="cl" style="animation-delay:.9s">그 사람 생일만 알려 주시오. 점수와 근거까지 바로 보여 드리리다.</p></div></section>' +
        (function(){
          var mk = pKey(me), L = people(), h = '';
          L.forEach(function(q, i){ if (pKey(q) === mk) return; h += '<button type="button" data-dpk="' + i + '"><b>' + esc(q.name || '이름 없음') + '</b><small>' + q.y + '.' + q.m + '.' + q.d + ' · ' + tmTxt(q) + '</small></button>'; });
          return h ? '<section class="duopick"><h2>저장한 사람에서 고르기</h2><div class="dpk">' + h + '</div><p class="tiny">누르면 바로 궁합을 봐요. 새 사람이면 아래에 적어 주세요.</p></section>' : '';
        })() +
        '<form class="form duoform" id="df" novalidate><h2>그 사람 생일</h2>' +
        '<div><label for="dn">이름 또는 별명 (선택)</label><input id="dn" maxlength="12" value="' + esc(p.name || '') + '" placeholder="예: 그 사람"></div>' +
        '<div class="seg" role="group" aria-label="그 사람 성별"><button type="button" data-g="F" aria-pressed="' + (p.gender === 'F') + '">여성</button><button type="button" data-g="M" aria-pressed="' + (p.gender === 'M') + '">남성</button></div>' +
        '<div class="seg" role="group" aria-label="양력 음력"><button type="button" data-c="solar" aria-pressed="' + (p.cal !== 'lunar') + '">양력</button><button type="button" data-c="lunar" aria-pressed="' + (p.cal === 'lunar') + '">음력</button></div>' +
        '<div class="fgrp"><span class="flab">태어난 날</span><div class="two dates"><select id="dy" aria-label="년">' + opts(1930, y, p.y, '년') + '</select><select id="dm" aria-label="월">' + opts(1, 12, p.m, '월') + '</select><select id="dd" aria-label="일">' + opts(1, 31, p.d, '일') + '</select></div></div>' +
        '<div class="fgrp' + (p.unknown ? ' off' : '') + '" id="dtw"><span class="flab">태어난 시간</span><div class="two"><select id="dh" aria-label="시"' + (p.unknown ? ' disabled' : '') + '>' + opts(0, 23, p.hour == null ? 9 : p.hour, '시') + '</select><select id="di" aria-label="분"' + (p.unknown ? ' disabled' : '') + '>' + opts(0, 59, p.minute || 0, '분') + '</select></div>' +
        '<label class="check"><input type="checkbox" id="du"' + (p.unknown ? ' checked' : '') + '><span class="box" aria-hidden="true"></span><span>태어난 시간은 몰라요</span></label></div>' +
        '<p class="err" id="der" role="alert"></p><button class="btn" type="submit">궁합 풀이 보기' + ARR + '</button>' +
        '<p class="tiny">그 사람 생일은 이 기기에만 저장돼요. 궁합 점수와 근거까지 무료예요.</p></form></div>';
    }
    var nb = esc(P.name ? P.name + ' 님' : '그 사람'), na = esc(N);
    if (s === 1){
      var st = [N + ' 여덟 글자 펼치기', (P.name || '그 사람') + ' 여덟 글자 펼치기 · ' + pr.pillars.day.name + ' 일주', '두 사람 대표 글자 맞대 보기 · ' + r.pillars.day.sh + ' × ' + pr.pillars.day.sh, '배우자 자리 맞대 보기 · ' + r.pillars.day.bh + ' × ' + pr.pillars.day.bh, '서로 채워 주는 기운 찾기'];
      return '<div class="scr mflow">' + top + '<section class="mread"><h1>두 사람의 실을 읽는 중…</h1><div class="bar"><i></i></div><ul>' +
        st.map(function(t, i){ return '<li style="animation-delay:' + (.3 + i * .65) + 's">' + esc(t) + '</li>'; }).join('') + '</ul></section></div>';
    }
    var R = duoScore(r, pr, na, nb), D = r.pillars.day, E = pr.pillars.day;
    SHARE_LAST = { h:'r/duo', t:'우리 둘 궁합 ' + R.s + '점, “' + R.v[0] + '”래요. 당신 둘은 몇 점일까요?' };
    return '<div class="scr mflow">' + top +
      '<section class="duohead"><div class="pp"><b class="g on e' + D.sEl + '">' + D.sh + '</b><b class="g on e' + D.bEl + '">' + D.bh + '</b><small>' + na + '</small></div>' +
        '<div class="dring" style="--p:' + R.s + '"><b>' + R.s + '</b><small>점</small></div>' +
        '<div class="pp"><b class="g on e' + E.sEl + '">' + E.sh + '</b><b class="g on e' + E.bEl + '">' + E.bh + '</b><small>' + nb + '</small></div></section>' +
      '<section class="mres"><div class="stamp ' + R.v[1] + '" aria-label="풀이 결과"><small>적사도령의 풀이</small><b>' + R.v[0] + '</b></div>' +
        '<details class="why" open><summary>왜 이 점수인지 · 근거 ' + R.why.length + '가지</summary><ol>' + R.why.map(function(w){ return '<li>' + hl(w) + '</li>'; }).join('') + '</ol><p class="tiny">60점에서 시작해 두 사람이 태어난 날 글자와 다섯 기운이 맞물리는 만큼 더하고 빼요.</p></details><button type="button" class="btn ghost shr" data-act="share">우리 궁합 공유하기</button></section>' +
      '<section class="mhalf"><h2>절반만 열어 둘게요</h2>' +
        [['서로를 채워 주는 기운', EL_K[weakEl(r)] + ' · ' + EL_K[weakEl(pr)], 1], ['두 사람이 가까워지는 해', '0000년'], ['자주 부딪히는 달', '○○월'], ['다툼이 생기는 말버릇', '○○○○○'], ['오래 가려면 지킬 것 하나', '○○○○ ○○']].map(function(h){ return '<div class="hrow' + (h[2] ? ' open' : '') + '"><small>' + h[0] + '</small><b>' + (h[2] ? h[1] : mask(h[1])) + '</b><em>' + (h[2] ? '무료' : '🔒') + '</em></div>'; }).join('') +
        (owned('duo') ? '<a class="btn" href="#/rep/duo">리포트 전체 읽기' + ARR + '</a>' :
        '<div class="freecut"><span>여기까지 무료</span></div>' + pushHTML(1, 'cut') + '<p class="pitch">' + PITCH.duo + '</p>' + peekHTML('duo', r, na, { pr:pr, nb:nb, s:R.s }) + cutHTML('duo') + dealHTML('duo') +
        pushHTML(1, 'cta') + '<a class="btn" href="#" data-act="buy">우리 둘의 궁합 전체 보기 · ' + won(V2P.rep) + '</a>') +
        '<a class="row dash" style="margin-top:18px" href="' + H + '0"><span class="t"><b>다른 사람과 다시 보기</b><small>생일만 바꾸면 돼요</small></span><em>다시</em></a></section></div>';
  };
  V.duo.bind = function(s){
    s = +s || 0;
    var sc0 = $app.querySelector('.scr'); if (sc0) sc0.style.setProperty('--acc', 'var(--c-dory)');
    $app.querySelectorAll('[data-dpk]').forEach(function(b){ b.onclick = function(){ var q = people()[+b.dataset.dpk]; if (!q) return; ls('v2_duo', duoOf(q)); go('#/r/duo?s=1'); }; });
    var f = document.getElementById('df');
    if (f){
      f.querySelectorAll('[data-g]').forEach(function(b){ b.onclick = function(){ f.querySelectorAll('[data-g]').forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); }; });
      f.querySelectorAll('[data-c]').forEach(function(b){ b.onclick = function(){ f.querySelectorAll('[data-c]').forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); }; });
      var u = document.getElementById('du'); u.onchange = function(){ document.getElementById('dh').disabled = document.getElementById('di').disabled = u.checked; document.getElementById('dtw').classList.toggle('off', u.checked); };
      f.onsubmit = function(e){
        e.preventDefault();
        var p = { name:document.getElementById('dn').value.trim().slice(0, 12), gender:f.querySelector('[data-g][aria-pressed=true]').dataset.g, cal:f.querySelector('[data-c][aria-pressed=true]').dataset.c,
          y:+document.getElementById('dy').value, m:+document.getElementById('dm').value, d:+document.getElementById('dd').value, unknown:u.checked, hour:u.checked ? null : +document.getElementById('dh').value, minute:u.checked ? null : +document.getElementById('di').value };
        if (!duoCalc(p)){ document.getElementById('der').textContent = '날짜를 다시 확인해 주세요.'; return; }
        p.sj = p.unknown ? 'unk' : 'exact'; var PL = people(), pk = pKey(p); if (!PL.some(function(x){ return pKey(x) === pk; })){ PL.unshift(p); ls('v2_people', PL.slice(0, 20)); }
        ls('v2_duo', p); go('#/r/duo?s=1');
      };
    }
    if (s === 1){ clearTimeout(V.flow.t); V.flow.t = setTimeout(function(){ if (location.hash.indexOf('duo?s=1') > -1) location.replace('#/r/duo?s=2'); }, 3800); }
    var buy = $app.querySelector('[data-act=buy]');
    if (buy) buy.onclick = function(e){ e.preventDefault(); sheetOpen('duo'); };
  };

  /* ---------------- 2026-12-11 23시: 모션 층 (MO) ----------------
     스크롤 등장(.rv) · 기울기+자개 반사(.tilt) · 탭 금가루 · 탭 표시 알약 · 스크롤 시차(--sy) · 숫자 굴리기.
     transform/opacity만 쓰고, 동작 줄이기면 아무것도 안 건다 */
  function buzz(p){ try { if (!RM && navigator.vibrate) navigator.vibrate(p); } catch(e){} }
  function sparks(x, y, n, dist){
    if (RM || document.documentElement.getAttribute('data-perf') === 'lite') return;
    var C = ['#F7C6DA', '#C4E9F2', '#D9CBF8', '#FBE5BF'];
    for (var i = 0; i < n; i++){ var e = document.createElement('i'), a = Math.random() * 6.283, d = (dist || 40) * (.5 + Math.random() * .7);
      e.className = 'spk' + (i % 3 === 2 ? ' n' : ''); e.style.left = x + 'px'; e.style.top = y + 'px';
      e.style.setProperty('--dx', (Math.cos(a) * d).toFixed(1) + 'px'); e.style.setProperty('--dy', (Math.sin(a) * d - 10).toFixed(1) + 'px'); e.style.setProperty('--c', C[i % 4]);
      document.body.appendChild(e); setTimeout(function(el){ return function(){ el.remove(); }; }(e), 800); }
  }
  /* 행운 숫자 폭죽: 숫자가 하나씩 켜질 때마다 그 자리에서 별이 팡 터진다 (2026-12-12 소율) */
  function starBurst(x, y, n, dist){
    if (RM || document.documentElement.getAttribute('data-perf') === 'lite') return;
    var C = ['#FFE6A8', '#F3CB72', '#FFF6D8', '#F7C6DA', '#C4E9F2', '#D9CBF8'];
    for (var i = 0; i < n; i++){ var e = document.createElement('i'), a = (i / n) * 6.283 + Math.random() * .5, d = (dist || 90) * (.55 + Math.random() * .6), sz = 7 + Math.random() * 9;
      e.className = 'fw'; e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.width = e.style.height = sz.toFixed(1) + 'px';
      e.style.setProperty('--dx', (Math.cos(a) * d).toFixed(1) + 'px'); e.style.setProperty('--dy', (Math.sin(a) * d).toFixed(1) + 'px');
      e.style.setProperty('--r', ((Math.random() - .5) * 280).toFixed(0) + 'deg'); e.style.setProperty('--c', C[i % C.length]); e.style.setProperty('--t', (.75 + Math.random() * .45).toFixed(2) + 's');
      document.body.appendChild(e); setTimeout(function(el){ return function(){ el.remove(); }; }(e), 1300); }
  }
  function fireNums(box, sel){
    if (!box) return; var ns = box.querySelectorAll(sel || '.num'); if (!ns.length) return;
    ns.forEach(function(el, i){
      el.classList.add('fwnum');
      setTimeout(function(){ el.classList.add('lit'); var rc = el.getBoundingClientRect(); if (rc.bottom < 0 || rc.top > innerHeight) return;
        starBurst(rc.left + rc.width / 2, rc.top + rc.height / 2, 16, 96); if (i === ns.length - 1) buzz([10, 30, 14]); }, RM ? 0 : 280 + i * 360);
    });
  }
  var MO = { io:null };
  MO.init = function(){
    var ticking = false;
    function onScroll(){ if (ticking) return; ticking = true; requestAnimationFrame(function(){ ticking = false; var y = window.scrollY || 0;
      var sc = y > 24; if (sc !== document.body.classList.contains('scrolled')) document.body.classList.toggle('scrolled', sc); }); }
    window.addEventListener('scroll', onScroll, { passive:true });
    document.addEventListener('pointerdown', function(e){
      var t = e.target.closest && e.target.closest('.btn,.dbtn,.pastin,.ftabs button,#tab a,.opt,.plan,.care a,.quick a');
      if (!t) return; sparks(e.clientX, e.clientY, t.matches('.btn,.pastin') ? 10 : 6, t.matches('.btn,.pastin') ? 46 : 30); if (t.matches('.btn')) buzz(6);
    }, { passive:true });
    var tab = document.getElementById('tab'); if (tab && !tab.querySelector('.tind')){ var ind = document.createElement('span'); ind.className = 'tind'; ind.setAttribute('aria-hidden', 'true'); tab.insertBefore(ind, tab.firstChild); }
    window.addEventListener('resize', MO.tab);
  };
  MO.tab = function(){
    var tab = document.getElementById('tab'), ind = tab && tab.querySelector('.tind'); if (!ind) return;
    var a = tab.querySelector('a[aria-current=page]');
    if (!a || a.classList.contains('orb')){ ind.classList.remove('on'); return; }
    var w = Math.min(64, a.offsetWidth - 8); ind.style.width = w + 'px'; ind.style.setProperty('--tx', (a.offsetLeft + (a.offsetWidth - w) / 2) + 'px'); ind.classList.add('on');
  };
  MO.write = function(){
    if (RM) return;
    $app.querySelectorAll('.past h1,.pcard .who,.fhead h1,.rephead h1,.cdraw h1,.mq h1,.duohead h1').forEach(function(h){
      if (h.dataset.wr) return; h.dataset.wr = 1;
      for (var c = h.firstChild; c; c = c.nextSibling) if (c.nodeType === 1 && c.nodeName !== 'BR') return;
      var lines = h.innerHTML.split(/<br\s*\/?>/i); h.innerHTML = lines.map(function(l, i){ return '<span class="wl" style="--i:' + i + '">' + l + '</span>'; }).join('');
      setTimeout(function(){ h.querySelectorAll('.wl').forEach(function(w){ w.classList.add('done'); }); }, 1400 + lines.length * 320);
    });
  };
  /* 2026-12-12 '사이트가 멈추고 버벅인다' 피드백: 화면 밖 효과는 멈추고, 느린 폰은 가벼운 모드로 */
  var PERF = { io:null };
  function perfInit(){
    var de = document.documentElement, saved = null; try { saved = localStorage.getItem('v2_perf'); } catch(e){}
    var weak = (navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 3) || (navigator.connection && navigator.connection.saveData);
    if (saved === 'lite' || weak) de.setAttribute('data-perf', 'lite');
    if (saved || RM) return;
    /* 처음 3초 동안 실제 프레임을 재서 30fps 밑이면 가벼운 모드로 바꾸고 기억한다 */
    var n = 0, t0 = 0;
    function f(t){ if (!t0) t0 = t; n++; if (t - t0 < 3000) return requestAnimationFrame(f);
      var fps = n / ((t - t0) / 1000); try { localStorage.setItem('v2_perf', fps < 30 ? 'lite' : 'full'); } catch(e){}
      if (fps < 30){ de.setAttribute('data-perf', 'lite'); track('perf_lite', { fps:Math.round(fps) }); } }
    setTimeout(function(){ if (!document.hidden) requestAnimationFrame(f); }, 1200);
    /* 12-13: 스크롤마다 html에 클래스를 붙였다 떼면 화면 전체 스타일을 다시 계산해서 폰에서 덜컥거림 → 뺌(화면 밖 효과는 .zz로 멈춤) */
  }
  function perfWatch(){
    if (!window.IntersectionObserver) return;
    if (PERF.io) PERF.io.disconnect();
    PERF.io = new IntersectionObserver(function(es){ es.forEach(function(e){ e.target.classList.toggle('zz', !e.isIntersecting); }); }, { rootMargin:'120px 0px' });
    $app.querySelectorAll('.scr>section,.scr>div,.sec>*,.cast>a,.follow>*').forEach(function(el){ PERF.io.observe(el); });
  }
  MO.after = function(){
    MO.tab(); MO.write(); MO.type(); MO.typeX(); perfWatch();
    if (RM || !window.IntersectionObserver) return;
    if (MO.io) MO.io.disconnect();
    MO.io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); MO.io.unobserve(e.target); MO.count(e.target); } }); }, { threshold:.01, rootMargin:'0px 0px -6% 0px' });
    /* 2026-12-15 소율: 스크롤하면 부드럽게 나타나게. 12-12(움직임 어지러움)·12-13(빈 화면처럼 보임) 피드백을 지키려고
       투명도만 바꾸고(위아래 이동·흐림 없음), 처음 화면에 보이는 블록은 건드리지 않고, 화면 아래 블록만 들어올 때 켠다 */
    (function(){
      var vh = window.innerHeight || 800, t = 0;
      if (MO.fio) MO.fio.disconnect();
      MO.fio = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting || e.boundingClientRect.top < 0){ e.target.classList.add('fdin'); MO.fio.unobserve(e.target); } }); }, { threshold:.04, rootMargin:'0px 0px -4% 0px' });
      $app.querySelectorAll('.scr>section,.scr>.sec,.sec>.row,.sec>.pastin,.chap,.peek,.h4free>a,.shelf>.book,.gq>*,.daily>*,.quick>*,.pgrid>*,.plans>*,.prow,.mgitems>*').forEach(function(el){
        if (el.closest('.fd') || el.closest('.lines') || el.getBoundingClientRect().top < vh * .92) return;
        el.classList.add('fd'); el.style.setProperty('--fdd', (el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) % 4 : 0) * .06 + 's'); t++; MO.fio.observe(el); });
      setTimeout(function(){ $app.querySelectorAll('.fd:not(.fdin)').forEach(function(el){ if (el.getBoundingClientRect().top < (window.innerHeight || 800)) el.classList.add('fdin'); }); }, 1500);   /* 안전장치: 관찰이 놓친 블록 */
    })();
    /* 2026-12-13 소율 '원활하지 못하다' 피드백: 기존 이동·흐림 등장 효과(.rv)는 계속 끈다 */
    return;
    var groups = '.daily,.care,.quick,.cast,.pgrid,.plans,.toc ol,.rank,.elbars';
    $app.querySelectorAll(groups).forEach(function(g){ Array.prototype.forEach.call(g.children, function(c, i){ c.classList.add('rv'); c.style.setProperty('--rd', (i % 6) * .07 + 's'); MO.io.observe(c); }); });
    $app.querySelectorAll('.scr>section:not(.followsec),.sec>.h2row,.sec>p,.sec>.lockline,.sec>.row,.sec>.pastin,.chap,.peek,.mhalf>*').forEach(function(c){
      if (c.classList.contains('rv') || c.closest('.rv') || c.querySelector(groups)) return; c.classList.add('rv'); MO.io.observe(c); });
    /* 2026-12-13 소율: 기울기(틸트) 효과는 전부 뺌 */
    $app.querySelectorAll('.score em').forEach(function(e){ MO.count(e); });
  };
  /* 캐릭터 말 글씨 쓰기: 한 글자씩 차례로 써진다(줄이 이어서). 흐린 자물쇠 칸은 한 덩어리 (2026-12-12 소율) */
  /* 2026-12-13 소율: 캐릭터 말과 질문 글이 나올 때 만화 대사처럼 한 글자씩 써지게(위아래 움직임 없이 글자만 차례로 켜짐).
     따라가기 질문 · 맞히기 · 결과의 캐릭터 한마디 · 결제 멘트 · 시트 대사 공통 */
  var TWX = '.h4hero h1,.mq h1,.mq .big,.mres .echo,.tsk>p,.push>p,.shsay,.tjsay p,.stamp b';
  /* 12-13 소율(폰): 글씨 써지는 효과 중 스크롤이 덜컥거림 → 글자마다 만든 span을 다 써진 뒤 글자로 되돌린다 */
  function chDone(el){
    var spans = el.querySelectorAll('span.ch:not(.mask):not(.blur)'), last = spans[spans.length - 1]; if (!last) return;
    function un(){ el.querySelectorAll('span.ch:not(.mask):not(.blur)').forEach(function(s){ s.replaceWith(document.createTextNode(s.textContent)); }); el.normalize(); }
    last.addEventListener('animationend', un, { once:true });
    setTimeout(function(){ if (last.isConnected && getComputedStyle(last).opacity === '1') un(); }, 20000);
  }
  document.addEventListener('click', function(e){ var a = e.target.closest && e.target.closest('a[href="#/invite"]'); if (a){ e.preventDefault(); invModal(); } });
  document.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('[data-scroll]'); if (!b) return; var t = document.getElementById(b.getAttribute('data-scroll')); if (t){ e.preventDefault(); t.scrollIntoView({ behavior:RM ? 'auto' : 'smooth', block:'start' }); } });
  /* 2026-12-22 소율: 사이트 안 모든 그림에서 이미지 저장 메뉴 막기. CSS가 그림의 pointer-events 를 꺼 두어 e.target 은 부모라서, 누른 자리에 그림이 있는지 좌표로 본다. 입력칸 · 글자 복사는 그대로 */
  document.addEventListener('contextmenu', function(e){
    var t = e.target; if (!t.closest || t.closest('input,textarea,[contenteditable]')) return;
    if (t.closest('.tarot2,.mirror,.past,.ld')){ e.preventDefault(); return; }
    var x = e.clientX, y = e.clientY;
    if (Array.prototype.some.call(document.querySelectorAll('img,video,canvas'), function(g){ var b = g.getBoundingClientRect(); return b.width > 0 && x >= b.left && x <= b.right && y >= b.top && y <= b.bottom; })) e.preventDefault();
  });
  document.addEventListener('dragstart', function(e){ if (e.target && e.target.tagName === 'IMG') e.preventDefault(); });
  /* 포커스 테두리는 키보드로 움직일 때만(html[data-kb]). 코드가 focus() 를 부를 때 네모 금테가 보이던 것 */
  document.addEventListener('keydown', function(e){ if (/^(Tab|Arrow)/.test(e.key)) document.documentElement.setAttribute('data-kb', ''); }, true);
  document.addEventListener('pointerdown', function(){ document.documentElement.removeAttribute('data-kb'); }, true);
  MO.typeX = function(root){
    if (RM) return;
    (root || $app).querySelectorAll(TWX).forEach(function(el){
      if (el.classList.contains('twx') || el.closest('.lines')) return; var k = 0;
      (function walk(node){
        Array.prototype.slice.call(node.childNodes).forEach(function(n){
          if (n.nodeType === 3){ var f = document.createDocumentFragment();
            Array.from(n.nodeValue).forEach(function(ch){ if (/\s/.test(ch)){ f.appendChild(document.createTextNode(ch)); k += .5; return; }
              var sp = document.createElement('span'); sp.className = 'ch'; sp.style.setProperty('--k', (k++).toFixed(1)); sp.textContent = ch; f.appendChild(sp); });
            n.replaceWith(f); }
          else if (n.nodeType === 1 && !/^(SVG|IMG|BUTTON)$/i.test(n.tagName)){ if (n.classList.contains('mask') || n.classList.contains('blur')){ n.classList.add('ch'); n.style.setProperty('--k', (k += 2).toFixed(1)); k += 3; } else walk(n); }
        });
      })(el);
      el.classList.add('twx'); chDone(el);
    });
  };
  MO.type = function(){
    if (RM) return;
    $app.querySelectorAll('.callbox .lines,.fslide .lines').forEach(function(box){
      if (box.classList.contains('tw')) return; var k = 0;
      function walk(node){
        Array.prototype.slice.call(node.childNodes).forEach(function(n){
          if (n.nodeType === 3){ var f = document.createDocumentFragment();
            Array.from(n.nodeValue).forEach(function(ch){ if (/\s/.test(ch)){ f.appendChild(document.createTextNode(ch)); k += .4; return; }
              var sp = document.createElement('span'); sp.className = 'ch'; sp.style.setProperty('--k', (k++).toFixed(1)); sp.textContent = ch; f.appendChild(sp); });
            n.replaceWith(f); }
          else if (n.nodeType === 1){ if (n.classList.contains('mask')){ n.classList.add('ch'); n.style.setProperty('--k', (k += 2).toFixed(1)); k += 4; } else walk(n); }
        });
      }
      box.querySelectorAll('.cl').forEach(function(p){ walk(p); k += 6; });
      box.classList.add('tw'); box.style.setProperty('--tl', k.toFixed(0)); chDone(box);
    });
  };
  MO.tilt = function(el){
    el.classList.add('tilt'); if (!el.querySelector(':scope>.shine')){ var s = document.createElement('span'); s.className = 'shine'; s.setAttribute('aria-hidden', 'true'); el.appendChild(s); }
    el.addEventListener('pointermove', function(e){ var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.classList.add('hot'); el.style.setProperty('--rx', ((.5 - y) * 7).toFixed(2) + 'deg'); el.style.setProperty('--ry', ((x - .5) * 9).toFixed(2) + 'deg');
      el.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--my', (y * 100).toFixed(1) + '%'); });
    el.addEventListener('pointerleave', function(){ el.classList.remove('hot'); el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  };
  MO.count = function(root){
    var list = root.matches && root.matches('.score em') ? [root] : root.querySelectorAll ? root.querySelectorAll('.score em') : [];
    Array.prototype.forEach.call(list, function(e){ if (e.dataset.cn) return; var v = parseInt(e.textContent, 10); if (isNaN(v)) return; e.dataset.cn = 1;
      var t0 = 0; function f(ts){ if (!t0) t0 = ts; var k = Math.min(1, (ts - t0) / 900); e.textContent = Math.round(v * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); } requestAnimationFrame(f); });
  };
  /* 2026-12-15 소율: 탭 바뀔 때 · 이미지가 늦게 뜰 때도 레이지 로딩처럼 서서히 나타나게 —
     ① 아직 안 불러온 이미지는 투명으로 시작해 불러오면 페이드인(4초 안전장치)  ② 화면 전환(route) 밖에서 화면 본문이 통째로 바뀌는 탭·칩 전환은 부드럽게 페이드 */
  (function(){
    if (RM || !window.MutationObserver) return;
    function lz(im){
      if (im.complete || im.classList.contains('lz') || im.classList.contains('lzin')) return;
      im.classList.add('lz');
      function done(){ if (!im.classList.contains('lz')) return; im.classList.remove('lz'); im.classList.add('lzin'); try { im.animate([{ opacity:0 }, { opacity:1 }], { duration:500, easing:'ease-out' }); } catch(e){} }
      im.addEventListener('load', done, { once:true }); im.addEventListener('error', done, { once:true }); setTimeout(done, 4000);
    }
    new MutationObserver(function(ms){
      ms.forEach(function(m){
        Array.prototype.forEach.call(m.addedNodes, function(n){
          if (n.nodeType !== 1) return;
          if (n.tagName === 'IMG') lz(n); else if (n.querySelectorAll) Array.prototype.forEach.call(n.querySelectorAll('img'), lz);
        });
      });
    }).observe(document.body, { childList:true, subtree:true });
  })();
  /* ---------------- 2026-12-17 소율: 뒤로가기 = 바로 전 단계 ----------------
     화면 가득 덮는 인트로(운명 극장 · 마고할매)는 열릴 때 같은 주소로 한 칸을 더 쌓아 둔다(ovPush).
     브라우저 · 폰 뒤로를 누르면 주소는 그대로이고 popstate 만 오니, 그때 인트로가 전 장면으로 돌아가거나 닫힌다.
     버튼으로 닫으면 쌓아 둔 한 칸을 history.back() 으로 걷어 낸 뒤(ovDone) 다음 동작(결제 시트 등)을 한다 */
  var OVB = [], ovSkip = 0, ovThen = null;
  function ovPush(fn){ var o = { fn:fn }; OVB.push(o); try { history.pushState({ wjov:OVB.length }, '', location.href); } catch(e){} return o; }
  function ovDone(o, then){
    var i = OVB.indexOf(o); if (i < 0){ if (then) then(); return; }
    OVB.splice(i, 1); ovSkip++; ovThen = then || null;
    history.back();
    setTimeout(function(){ if (ovSkip){ ovSkip = 0; var t = ovThen; ovThen = null; if (t) t(); } }, 700);   /* popstate 가 안 오는 브라우저 대비 */
  }
  window.addEventListener('popstate', function(){
    if (ovSkip){ ovSkip--; var t = ovThen; ovThen = null; if (t) t(); return; }
    var o = OVB.pop(); if (o) o.fn();
  });
  /* 화면 왼쪽 위 화살표: 앱 안에서 이어 온 길이 있으면 브라우저 뒤로와 똑같이 한 단계 뒤로 */
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[data-hback]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    var stk = route.stk || []; e.preventDefault();
    if (stk.length > 1 && stk[stk.length - 1] === location.hash) history.back(); else swap(a.getAttribute('href'));
  });
  /* ================= 2026-12-20 소율 6-6: 일러스트가 조금씩 살아 움직이게(머리카락 · 옷자락 · 구미호 꼬리) =================
     그림은 한 장짜리라 부위를 따로 움직일 수 없어서: 같은 그림을 한 겹 더 얹고, 그 겹에만 아주 약한 '바람' 물결(SVG 난류 + 변위)을 건다.
     얼굴이 있는 가운데 위쪽은 가림막(mask)으로 빼서 또렷하게 두고, 가장자리(머리카락 끝 · 옷자락 · 꼬리)만 하늘하늘 흔들린다.
     밑그림은 아주 천천히 숨 쉬듯(1~2%) 커졌다 작아진다. 화면 밖 · 느린 기기(lite) · 동작 줄이기 설정에선 멈춘다 */
  /* 2026-12-23 밤: SVG 바람 필터 대신 부위별로 움직이는 src/v2/motion.js 를 쓴다(그림마다 움직일 곳을 적어 둔 표가 있다) */
  function alive(root){ ALIVE.scan(root || $app); }
  /* 2026-12-23 소율 '공유 받은 친구 화면에 생년월일 적는 칸이 없다': 예전에 정보를 넣은 기기는 그 사주로 바로 열린다 → 누구 사주로 보는 중인지와 바꾸는 버튼을 같이 보여 준다.
     구미호 거울은 늘, 다른 화면은 공유 링크(?ref=)로 들어왔을 때만 */
  function whoBar(name, params){
    var me = getMe(), b = $app.querySelector('.back'); if (!me || !b) return;
    if (name !== 'past' && !(/[?&]ref=/.test(location.search) && / (rank|sal|tj|charm|lucky|rit|r|star) /.test(' ' + name + ' ') && params.z == null)) return;
    var d = document.createElement('div'); d.className = 'whob';
    d.innerHTML = '<span><b>' + esc(me.name || '이름 없음') + '</b> ' + me.y + '.' + me.m + '.' + me.d + ', ' + tmTxt(me) + '</span><button type="button">다른 생일로 보기</button>';
    b.insertAdjacentElement('afterend', d);
    d.querySelector('button').onclick = function(){ track('who_change', { page:name }); keepMe(); go('#/birth?fresh=2&next=' + encodeURIComponent(name === 'past' ? 'past' : location.hash.replace(/^#\/?/, ''))); };
  }
  /* ---------------- 라우터 ---------------- */
  var TABMAP = { '':0, cat:1, chat:2, tarot:3, star:4 };   /* 2026-12-13 밤 소율: 하단 = 홈·사주·물어보기·타로·별자리. 마이페이지(보관함·구매 내역·데이터 초기화)는 오른쪽 위 MYIC */
  /* 2026-12-23 소율 '목록에서 뒤로가기하면 목록으로': 뒤로 왔을 때는 맨 위가 아니라 보던 자리로 돌려놓는다. 칸마다 번호(state.n)를 달아 뒤로인지 가늠하고, 자리는 화면별로 적어 둔다 */
  var SY = (function(){ try { return JSON.parse(sessionStorage.getItem('v2_sy')) || {}; } catch(e){ return {}; } })(), navN = 0;
  try { history.scrollRestoration = 'manual'; } catch(e){}
  window.addEventListener('scroll', function(){ if (route.last != null && !route.mv) SY[route.last] = Math.round(window.scrollY); }, { passive:true });
  window.addEventListener('pagehide', function(){ try { sessionStorage.setItem('v2_sy', JSON.stringify(SY)); } catch(e){} });
  function navBack(){
    var st = history.state || {}, n = st.n, bk = !!n && (!navN || n < navN);
    if (!n){ n = Math.max(Date.now(), navN + 1); try { history.replaceState(Object.assign({}, st, { n:n }), ''); } catch(e){} }
    navN = n; return bk;
  }
  function route(){
    var h = location.hash.replace(/^#\/?/, ''), q = h.split('?'), parts = q[0].split('/'), name = parts[0] || '', arg = parts[1];
    var params = {}; (q[1] || '').split('&').forEach(function(kv){ var a = kv.split('='); if (a[0]) params[a[0]] = decodeURIComponent(a[1] || ''); });
    var html = '', bind = null;
    if (name === '') { html = V.home(); bind = V.home.bind; }
    else if (name === 'cat') html = V.cat(arg);
    else if (name === 'birth') { html = V.birth(params.next, params.fresh, params.edit); bind = function(){ V.birth.bind(params.next, params.edit, params.fresh); }; }
    else if (name === 'lucky') { if (needMe('lucky')) return; html = V.lucky(); bind = function(){ fireNums($app.querySelector('.luckbox .nums')); }; }
    else if (name === 'rank') { if (needMe('rank')) return; html = V.rank(); }
    else if (name === 'sal') { if (needMe(arg ? 'sal/' + arg : 'sal')) return; html = V.sal(arg); bind = V.sal.bind; }
    else if (name === 'chat') { html = V.chat(arg); bind = function(){ V.chat.bind(CHAT.who); }; }
    else if (name === 'my') html = V.my();
    else if (name === 'charm') { if (needMe('charm')) return; html = V.charm(); bind = V.charm.bind; }
    else if (name === 'rit') { if (needMe('rit')) return; html = V.rit(); bind = V.rit.bind; }
    else if (name === 'day') { if (needMe('day')) return; html = V.day(); bind = V.day.bind; }
    else if (name === 'tj') { if (needMe('tj')) return; html = V.tj(); }
    else if (name === 'star') { var zw = (params.z != null || !!getMe()) && !RM && !/^#\/star/.test(route.last || '') && !(route.zSeen === today()); if (zw) route.zSeen = today(); html = V.star(params.z, zw); bind = function(){ V.star.bind(zw, params.z); }; }
    else if (name === 'draw') { html = V.draw(); bind = V.draw.bind; }
    else if (name === 'tti') html = V.tti(params.z);   /* 12-13 소율: 띠별 운세는 로그인 · 생일 없이 */   /* 2026-12-13 소율: 부채 뽑기는 생일 없이도 */
    else if (name === 'people') { html = V.people(); bind = V.people.bind; }
    else if (name === 'invite') { history.replaceState(null, '', '#/'); html = V.home(); bind = function(){ if (V.home.bind) V.home.bind(); setTimeout(invModal, 60); }; }
    else if (name === 'past') { if (needMe('past')) return; html = V.past(params.s); bind = function(){ V.past.bind(params.s, params.again); }; }
    else if (name === 'rep' && PROD[arg]) { html = V.rep(arg, params); bind = function(){ V.rep.bind(arg, params); }; }
    else if (name === 'r' && XQ[arg]) { if (needMe('r/' + arg)) return; html = V.xq(arg); bind = function(){ V.xq.bind(arg); }; }
    else if (name === 'r' && arg === 'duo') { if (needMe('r/duo')) return; html = V.duo(params.s); bind = function(){ V.duo.bind(params.s); }; }
    else if (name === 'r' && FL[arg]) { if (needMe('r/' + arg)) return; html = V.flow(arg, params.s); bind = function(){ V.flow.bind(arg, params.s); }; }
    else if (name === 'tarot') { html = V.tarot(arg, params); bind = function(){ V.tarot.bind(arg, params); }; }
    else if (name === 'sample') html = V.sample(params.k);
    else if (name === 'gallery') { html = V.gallery(); bind = V.gallery.bind; }
    else if (name === 'owner') { html = V.owner(); bind = V.owner.bind; }
    else if (name === 'r') html = V.soon(arg);
    else { html = V.home(); bind = V.home.bind; }
    $app.classList.remove('hcon');
    var prev = route.last, bk = navBack(), keepY = bk ? SY[location.hash] || 0 : 0; route.last = location.hash; route.mv = 1;
    /* 화면 전환: 앞으로 가면 오른쪽에서, 뒤로 가면 왼쪽에서 (View Transitions, 없으면 .enter 애니메이션) */
    var stk = route.stk || (route.stk = []), hi = stk.lastIndexOf(location.hash), dir = hi > -1 && hi < stk.length - 1 ? 'back' : 'fwd';
    if (dir === 'back') stk.length = hi + 1; else if (stk[stk.length - 1] !== location.hash) stk.push(location.hash);
    if (stk.length > 30) stk.shift();
    document.documentElement.setAttribute('data-dir', dir);
    var moving = prev && prev !== location.hash && !RM, noVT = route.noVT; route.noVT = false;
    if (moving && !noVT && document.startViewTransition && !document.hidden){ try { document.startViewTransition(function(){ apply(); }); return; } catch(e){} }
    apply();
    function apply(){
    $app.innerHTML = html;
    if (!moving && prev){ var sc0 = $app.querySelector('.scr'); if (sc0) sc0.classList.add('swapin'); }   /* 같은 주소 안에서 탭·칩이 바뀌어 화면이 다시 그려질 때도 부드럽게 */
    if (moving && (noVT || !document.startViewTransition)){ $app.classList.remove('enter'); void $app.offsetWidth; $app.classList.add('enter'); }
    $app.classList.toggle('notab', name === 'birth' || name === 'chat'); $app.classList.toggle('chatmode', name === 'chat');
    Array.prototype.forEach.call($tab.querySelectorAll('a'), function(a, i){ if (i === TABMAP[name]) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (bind) bind();
    if (prev !== location.hash && name === 'tj'){ if (!showMago('tj')) showLD('tj'); }
    else if (prev !== location.hash && name === 'r' && XQ[arg] && xqDone(arg)) showLD(arg);
    var noSt = route.noStory; route.noStory = 0;
    if (!noSt && prev !== location.hash && name === 'r' && FL[arg] && +params.s === 6 && storyOK(arg)) storyPlay(arg);
    if (!noSt && prev !== location.hash && name === 'r' && arg === 'duo' && +params.s === 2 && storyOK('duo')) storyPlay('duo');
    else if (prev !== location.hash && getMe() && (name === 'r' && ((FL[arg] && +params.s === 6) || (arg === 'duo' && +params.s === 2)) && !document.querySelector('.stov') || name === 'day' || name === 'rank' || name === 'lucky') && !document.querySelector('.ld') && !RM && ldOnce(name === 'r' ? arg : name)) showLD(name === 'r' ? arg : name);   /* 2026-12-17 소율: 궁합도 적사도령 인트로 */   /* 2026-12-13 소율: 결과가 먼저 비치지 않게 — 그리기 전에 바로 덮는다 */
    if (name === 'tj' && !owned('tj')) magoEventArm('tj');
    if (name === 'r' && arg === 'life' && +params.s === 6 && !owned('life')) magoEventArm('life');
    if (prev !== location.hash && name === 'r' && arg === 'life' && !+params.s) showMago('life');
    $app.querySelectorAll('[data-tjbuy]').forEach(function(b){ b.onclick = function(){ track('mago_buy', { item:'tj' }); tjSheet(); }; });
    var mgb = $app.querySelector('[data-mgbuy]'); if (mgb) mgb.onclick = function(){ track('mago_buy', { item:mgb.dataset.mgbuy }); sheetOpen(mgb.dataset.mgbuy, { cast:2, say:'할매가 짚어 둔 2027년, 느루가 달마다 풀어 줄게.' }); };
    document.querySelectorAll('.shwrap').forEach(function(x){ x.remove(); }); document.body.classList.remove('noscroll');
    whoBar(name, params); bindCommon(); bindVideos(); bindCast(); payBar(); alive();
    $app.querySelectorAll('[data-replay]').forEach(function(b){ b.onclick = function(){ track('story_replay', { item:b.dataset.replay }); storyPlay(b.dataset.replay, true); }; });
    var tv = name === '' ? 'view_home' : name === 'lucky' ? 'click_lucky' : name === 'birth' ? 'birth_start' : name === 'cat' ? 'select_report' : (name === 'r' && (+params.s === 6 || (arg === 'duo' && +params.s === 2))) ? 'view_free_result' : name === 'r' && !+params.s ? 'select_report' : null;
    if (tv) track(tv, arg ? { item:arg } : {});
    dealTick();
    if (prev !== location.hash && !(name === '' && V.home.keep)) window.scrollTo(0, keepY);
    route.mv = 0;
    var TT = ({ '':'고민 하나, 시기까지 풀어 드려요', cat:'누구에게 물어볼까요', lucky:'오늘의 행운 숫자', charm:'오늘의 부적', rank:'2027 내 운 순위', sal:'마고할매의 살풀이', chat:'물어보기', my:'마이페이지', birth:'내 정보', past:'구미호 거울', tarot:'타로', star:'오늘의 별자리', draw:'오늘의 부채 뽑기', tti:'오늘의 띠별 운세', tj:'2027 토정비결', day:'중요한 날 잡기', rit:'오늘의 개운법', people:'저장한 사주', invite:'친구 초대 이벤트', gallery:'일러스트 다시 보기', owner:'운영자 모드', sample:'풀이 샘플 미리 보기', r:'무료 풀이', rep:'내 리포트' }[name] || '사주 · 운세'); if ((name === 'r' || name === 'rep') && PROD[arg]) TT = PROD[arg].title;
    document.title = name === '' ? '무료 사주 · 2027 신년운세 · 토정비결 · 꿈해몽 | 우니조아' : TT + ' | 우니조아';   /* 7번: 화면마다 제목 · 설명을 바꿔 공유 미리보기 · JS 실행 크롤러에 맞춘다 */
    var md = document.querySelector('meta[name=description]'); if (md) md.setAttribute('content', name === '' ? '생년월일만 넣으면 무료로 보는 사주풀이와 만세력. 2027 신년운세, 토정비결, 궁합, 꿈해몽, 띠별 운세, 별자리, 타로, 행운 숫자까지 회원가입 없이 바로 볼 수 있어요.' : TT + ' — 우니조아에서 생년월일로 무료 풀이부터 봐요.');
    MO.after();
    }
  }
  /* 2026-12-11 결제 쉽게: 무료 풀이 결과 화면에서 결제 버튼이 화면 밖에 있으면, 탭 위에 가격과 '전체 열기'가 붙은 줄을 띄운다.
     누르면 같은 버튼을 누른 것과 같다(결제 시트 → 토스). 버튼이 보이면 줄은 숨는다 */
  var payIO = null;
  function payBar(){
    var old = document.getElementById('paybar'); if (old) old.remove();
    document.body.classList.remove('has-paybar'); if (payIO){ payIO.disconnect(); payIO = null; }
    var b = $app.querySelector('a[data-act=buy]') || $app.querySelector('.mgbuy[data-act=buy]') || $app.querySelector('[data-act=buy]'); if (!b || !window.IntersectionObserver) return;
    var m = /([\d,]+원)/.exec(b.textContent), bar = document.createElement('div');
    bar.id = 'paybar'; bar.className = 'paybar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', '리포트 열기');
    bar.innerHTML = '<span class="t"><small>여기까지 무료 · 나머지 전부</small><b>' + (m ? m[1] : '') + '</b></span><button type="button" class="btn">전체 열기' + ARR + '</button>';
    bar.querySelector('button').onclick = function(){ b.click(); };
    document.body.appendChild(bar); document.body.classList.add('has-paybar');
    payIO = new IntersectionObserver(function(es){ es.forEach(function(e){ bar.classList.toggle('on', !e.isIntersecting); }); }, { threshold:0 });
    payIO.observe(b);
  }
  /* 2026-12-12 소율: 공유가 안 됨(카톡 인앱 브라우저는 navigator.share가 없거나 거절함) → 결과 한 줄 + 링크를 만들고,
     공유창 → 클립보드 → 복사 칸 순서로 반드시 한 가지는 되게 한다. 링크는 받는 사람이 자기 생일로 해 보는 입구(#/past 등) */
  var SHARE_LAST = null;
  function shareText(){
    var h = location.hash.replace(/^#\/?/, '').split('?')[0], me = getMe(), r = calc(me), t = '내 사주로 본 결과예요. 당신 것도 봐요.';
    try {
      if (SHARE_LAST && (SHARE_LAST.h === h || h.indexOf(SHARE_LAST.h + '/') === 0)) return SHARE_LAST.t;
      if (h === 'past' && r){ var P = pastOf(r); t = '나는 전생에 ' + P.era + '의 ' + P.role + '이었대요. 당신은 누구였을까요?'; }
      else if (h === 'lucky' && r){ var LL = luck(me, r); t = '오늘 내 사주의 행운 ' + (NUMS_ON ? '숫자는 ' + LL.nums.map(function(o){ return o.n; }).join(' · ') + ', ' : '') + '행운 색은 ' + LL.el.color.split(',')[0] + '이래요. 당신 것도 받아 봐요.'; }
      else if (h === 'charm' && r) t = '오늘 내 부적은 “' + CHARM_NM[r.yong] + '”이래요. 당신 부적도 뽑아 봐요.';
      else if (h === 'rank') t = '2027년 내 운 순위를 봤어요. 당신은 몇 위일까요?';
    } catch(e){}
    return t;
  }
  function copyText(t){
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t).then(function(){ return true; }, function(){ return legacyCopy(t); });
    return Promise.resolve(legacyCopy(t));
  }
  function legacyCopy(t){
    try { var a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px'; document.body.appendChild(a); a.focus(); a.select(); a.setSelectionRange(0, t.length);
      var ok = document.execCommand('copy'); a.remove(); return !!ok; } catch(e){ return false; }
  }
  /* 2026-12-12 소율: 아래에서 위로 부드럽게 열리고, 바깥 누르기·✕·Esc·아래로 끌어내리기로 쉽게 닫히는 공통 시트 */
  function sheetUX(el, onClose){ try { MO.typeX(el); } catch (e) {}
    document.body.appendChild(el); document.body.classList.add('noscroll');
    var sh = el.querySelector('.sheet'), done = false, y0 = null, dy = 0, last = document.activeElement;
    function close(){
      if (done) return; done = true; document.removeEventListener('keydown', k1);
      el.classList.add('closing'); if (sh) sh.style.transform = '';
      setTimeout(function(){ el.remove(); if (!document.querySelector('.shwrap')) document.body.classList.remove('noscroll'); if (last && last.focus) try { last.focus({ preventScroll:true }); } catch(e){} if (onClose) onClose(); }, RM ? 0 : 300);
    }
    function k1(e){ if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', k1);
    el.querySelectorAll('[data-x]').forEach(function(b){ b.onclick = close; });
    if (sh){
      sh.addEventListener('touchstart', function(e){ if (sh.scrollTop > 0 && !e.target.closest('.grab')) { y0 = null; return; } y0 = e.touches[0].clientY; dy = 0; sh.style.transition = 'none'; }, { passive:true });
      sh.addEventListener('touchmove', function(e){ if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); if (dy > 0){ sh.style.transform = 'translateY(' + dy + 'px)'; el.style.setProperty('--fade', Math.max(0, 1 - dy / 400)); } }, { passive:true });
      sh.addEventListener('touchend', function(){ if (y0 == null) return; y0 = null; sh.style.transition = ''; el.style.removeProperty('--fade'); if (dy > 90) close(); else sh.style.transform = ''; });
    }
    return close;
  }
  /* 2026-12-23: 떠 있는 작은 시트(친구 초대 · 로그인 · 링크 복사). 폰 뒤로가기로도 닫히고, 안의 링크는 닫은 뒤에 옮겨 간다(data-nav) */
  function popSheet(el){
    var by = false, nav = null, ob, close = sheetUX(el, function(){ if (by) return; ovDone(ob, nav && function(){ go(nav); }); });
    ob = ovPush(function(){ by = true; close(); });
    el.addEventListener('click', function(e){ var a = e.target.closest('a[data-nav]'); if (a){ e.preventDefault(); nav = a.getAttribute('href'); close(); } });
    return close;
  }
  /* 2026-12-23 소율 '메일 보내기 안 눌러짐': PC에 메일 앱이 없으면 mailto 는 아무 일도 안 일어난다 → 주소를 보여 주고 복사 · Gmail · 메일 앱 중에 고르게 */
  var CS_MAIL = 'woonijoa-support@googlegroups.com';
  function mailSheet(){
    if (document.querySelector('.csmod')) return;
    var sj = encodeURIComponent('[우니조아 문의] '), el = document.createElement('div'); el.className = 'shwrap flo cpmod csmod';
    el.innerHTML = '<div class="shbg" data-x></div><section class="sheet" role="dialog" aria-modal="true" aria-labelledby="cst"><span class="grab" aria-hidden="true"></span><div class="flob"><h2 id="cst">무엇이든 물어보세요</h2><p>결제 문의는 결제한 날짜와 보관 코드를 함께 적어 주시면 빨리 찾을 수 있어요.</p>' +
      '<div class="csad"><b>' + CS_MAIL.replace('@', '<wbr>@') + '</b><button type="button" data-cscopy>주소 복사</button></div>' +
      '<a class="btn" target="_blank" rel="noopener" href="https://mail.google.com/mail/?view=cm&fs=1&to=' + CS_MAIL + '&su=' + sj + '">Gmail로 쓰기</a><a class="btn ghost" href="mailto:' + CS_MAIL + '?subject=' + sj + '">메일 앱 열기</a></div><button type="button" class="shx" data-x aria-label="닫기">✕</button></section>';
    popSheet(el);
    var c = el.querySelector('[data-cscopy]'); c.onclick = function(){ copyText(CS_MAIL).then(function(ok){ c.textContent = ok ? '복사했어요' : '길게 눌러 복사'; }); };
  }
  function shareBox(text, url){
    var el = document.createElement('div'); el.className = 'shwrap flo cpmod';
    el.innerHTML = '<div class="shbg" data-x></div><section class="sheet" role="dialog" aria-modal="true" aria-labelledby="cpt"><span class="grab" aria-hidden="true"></span><div class="flob"><h2 id="cpt">링크를 복사해서 보내 주세요</h2><p>아래 글을 길게 누르면 복사할 수 있어요.</p><textarea readonly rows="4" aria-label="보낼 글">' + esc(text + '\n' + url) + '</textarea></div><button type="button" class="shx" data-x aria-label="닫기">✕</button></section>';
    if (document.querySelector('.invmod')) sheetUX(el); else popSheet(el);
    var ta = el.querySelector('textarea'); setTimeout(function(){ ta.focus(); ta.select(); }, 60);
  }
  /* ================= 2026-12-20 소율 7-3: 친구 초대 이벤트 =================
     규칙(설계): 내 링크로 들어온 친구가 생년월일을 넣으면 1명. 이미 생년월일이 있는 친구는 링크를 열기만 해도 1명(12-23). 친구 2명이 되면 '2027 토정비결 상세'(4,900원 상품)가 무료로 열린다.
     토정 상세는 서버 AI를 쓰지 않는 계산 풀이라 열어 줘도 비용이 들지 않고, 결제 상품 판매(리포트 · 평생 사주)에는 손대지 않는다 = 타격 없는 선물.
     셈은 서버(api/invite)가 한다: 같은 기기는 한 번, 같은 곳(IP)은 하루 3명까지. 내 링크를 내가 열면 세지 않는다.
     저장 키: v2_iref(내 초대 코드) · v2_dev(이 기기 표시) · v2_from(나를 부른 코드) · v2_inv({n, d} 친구 수 캐시) */
  var INV_GOAL = 2;
  function rid(n, abc){ var o = ''; for (var i = 0; i < n; i++) o += abc.charAt(Math.floor(Math.random() * abc.length)); return o; }
  function invRef(){ var r = ls('v2_iref'); if (!r || !/^[A-Z0-9]{8}$/.test(r)){ r = rid(8, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'); ls('v2_iref', r); } return r; }
  function invDev(){ var d = ls('v2_dev'); if (!d || !/^[a-z0-9]{12,32}$/.test(d)){ d = rid(16, 'abcdefghijklmnopqrstuvwxyz0123456789'); ls('v2_dev', d); } return d; }
  function invN(){ var I = ls('v2_inv') || {}; return +I.n || 0; }
  function invOK(){ return invN() >= INV_GOAL; }
  function invLink(){ return location.origin + '/go/invite/?ref=' + invRef(); }
  /* 나를 부른 코드 기억. 2026-12-23 소율 '초대했는데 왜 안 돼?': 전에는 생년월일이 이미 있는 기기(써 본 친구)는 코드를 버려서 한 명도 안 세졌다
     → 써 본 친구도 링크를 열면 바로 1명. v2_from = 아직 못 보낸 코드, v2_sent = 이미 센 코드 목록. 전송 실패 · 하루 한도에 걸리면 v2_from 을 남겨 다음 방문에 다시 보낸다 */
  (function(){ try { var m = /[?&]ref=([A-Z0-9]{8})/.exec(location.search); if (m && m[1] !== ls('v2_iref') && (ls('v2_sent') || []).indexOf(m[1]) < 0) ls('v2_from', m[1]); if (getMe()) invJoin(); } catch(e){} })();
  function invJoin(){
    var f = ls('v2_from'); if (!f || f === 'sent' || f === ls('v2_iref')) return;
    fetch('/api/invite', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ a:'join', ref:f, dev:invDev() }) })
      .then(function(r){ return r.json(); }).then(function(j){ if (!j || !j.ok || j.counted === false) return;
        ls('v2_sent', (ls('v2_sent') || []).concat(f).slice(-30)); if (ls('v2_from') === f) ls('v2_from', 'sent');
        track('invite_join'); setTimeout(function(){ toast('초대한 친구에게 1명으로 더해졌어요'); }, 700); }).catch(function(){});
  }
  function invStat(cb){
    var I = ls('v2_inv') || {}; if (I.d && Date.now() - I.d < 6e4){ if (cb) cb(+I.n || 0); return; }
    fetch('/api/invite?a=stat&ref=' + invRef()).then(function(r){ return r.json(); }).then(function(j){
      if (j && j.ok){ var was = invOK(); ls('v2_inv', { n:j.n, d:Date.now() }); if (!was && invOK()) toast('친구 ' + INV_GOAL + '명이 모였어요! 토정비결 상세가 열렸어요'); }
      if (cb) cb(invN()); }).catch(function(){ if (cb) cb(invN()); });
  }
  function invBanner(){
    var n = Math.min(INV_GOAL, invN()), ok = invOK();
    return '<a class="invban" href="#/invite" data-tv="invite_banner"><span class="ivart" aria-hidden="true">' + img('inv-unijoa', '') + '</span><span class="ivt"><small>친구 초대 이벤트</small><b>' + (ok ? '토정비결 상세가 열렸어요' : '친구 ' + INV_GOAL + '명 부르면 토정비결 상세 무료') + '</b>' +
      '<span class="ivdots" aria-label="' + n + '명 / ' + INV_GOAL + '명">' + [0, 1].map(function(i){ return '<i class="' + (i < n ? 'on' : '') + '"></i>'; }).join('') + '<em>' + n + ' / ' + INV_GOAL + '명</em></span></span><span class="ivgo">' + (ok ? '보기' : '초대하기') + ARR + '</span></a>';
  }
  /* 2026-12-20 소율: 친구 초대는 페이지 말고 모달 — 뒤로가기가 아니라 ✕로 닫는다(invModal). #/invite 로 바로 들어와도 홈 위에 모달로 */
  /* 2026-12-23 소율 '모달인데 화면을 꽉 채운다': 화면 절반 높이로. 그림은 위쪽 띠, 진행은 한 줄, 큰 버튼 하나 + 복사 아이콘, 셈 규칙은 접어 둔다 */
  function invBody(){
    var n = Math.min(INV_GOAL, invN()), ok = invOK();
    return '<h2 id="ivt">' + (ok ? '토정비결 상세가 열렸어요' : '친구 ' + INV_GOAL + '명을 부르면<br>2027 토정비결 상세가 무료') + '</h2><p>' + (ok ? '열두 달 풀이를 지금 바로 볼 수 있어요.' : '4,900원 풀이를 선물로 드려요.') + '</p>' +
      '<div class="ivp" role="img" aria-label="' + INV_GOAL + '명 중 ' + n + '명"><span class="ivb"><i style="width:' + (n / INV_GOAL * 100) + '%"></i>' + [1, 2].map(function(i){ return '<em class="' + (i <= n ? 'on' : '') + (i === INV_GOAL ? ' gf' : '') + '">' + (i === INV_GOAL ? '<s aria-hidden="true"><i></i><i></i><i></i><i></i></s>' + ico('gift') : i <= n ? '✓' : i) + '</em>'; }).join('') + '</span><b>' + (ok ? '선물 도착' : INV_GOAL - n + '명 남음') + '</b></div>' +
      '<div class="ivact">' + (ok ? '<a class="btn" href="#/tj" data-nav>토정비결 상세 보기</a>' : '<button type="button" class="btn" data-act="invshare">초대 링크 보내기</button>') +
        '<button type="button" class="ivcp" data-act="invcopy" aria-label="링크 복사">' + ico('link') + '</button></div>' +
      '<details class="ivhow"><summary>어떻게 세나요?' + CHV + '</summary><p>친구가 내 링크를 열고 생년월일을 넣으면 1명이에요. 우니조아를 이미 써 본 친구는 링크만 열어도 돼요. 링크를 보내기만 하면 아직 세지 않아요. ' + INV_GOAL + '명이 모이면 이 기기에서 열려요. 같은 기기는 한 번만 세고, 1분쯤 늦게 보일 수 있어요. 이 이벤트는 예고 후 바뀌거나 끝날 수 있어요.</p></details>';
  }
  function invModal(){
    if (document.querySelector('.invmod')) return;
    var el = document.createElement('div'); el.className = 'shwrap flo invmod';
    el.innerHTML = '<div class="shbg" data-x></div><section class="sheet invsheet" role="dialog" aria-modal="true" aria-labelledby="ivt"><span class="floart">' + img('inv-unijoa', '') + '</span><div class="flob ivbody">' + invBody() + '</div><button type="button" class="shx" data-x aria-label="닫기">✕</button></section>';
    popSheet(el); track('invite_open');
    var b = el.querySelector('.ivbody'), n0 = invN(); invBind(b);
    invStat(function(n){ if (n === n0 || !document.body.contains(el)) return; b.innerHTML = invBody(); invBind(b); });
  }
  function invBind(root){
    var t = '우니조아에서 내 사주로 무료 풀이를 봤어요. 생년월일만 넣으면 돼요. 같이 봐요!';
    var sb = root.querySelector('[data-act=invshare]'); if (sb) sb.onclick = function(){ track('invite_share');
      if (navigator.share) navigator.share({ title:'우니조아', text:t, url:invLink() }).catch(function(err){ if (!err || err.name !== 'AbortError') copyText(t + '\n' + invLink()).then(function(ok){ if (ok) toast('초대 링크를 복사했어요'); else shareBox(t, invLink()); }); });
      else copyText(t + '\n' + invLink()).then(function(ok){ if (ok) toast('초대 링크를 복사했어요. 붙여넣어 보내 주세요'); else shareBox(t, invLink()); }); };
    var cb = root.querySelector('[data-act=invcopy]'); if (cb) cb.onclick = function(){ copyText(invLink()).then(function(ok){ if (ok) toast('링크를 복사했어요'); else shareBox(t, invLink()); }); };
  };
  /* 2026-12-23 소율: 공유 이미지가 늘 홈 그림이던 이유 = 카톡은 주소의 # 뒤를 읽지 않음 → 화면마다 미리보기 페이지(/go/<slug>/, scripts/share-pages.js)를 보낸다. 거기서 바로 그 화면으로 넘어온다 */
  var GO_PAGE = ' past tarot-one tarot-three r-duo r-love r-reunion r-child r-money r-career r-y2027 r-life r-one rank sal tj star tti draw charm lucky invite ';
  function shareUrl(){
    var h = location.hash.replace(/^#\/?/, '').split('?')[0], g = h.replace(/\//g, '-').replace(/^tarot$/, 'tarot-one');
    if (SHARE_LAST && SHARE_LAST.go && SHARE_LAST.h === h) g = SHARE_LAST.go;   /* 별자리는 열두 자리마다 그림이 따로 있다(star-0 … star-11 = ZOD 순서) */
    return /^star-\d+$/.test(g) || GO_PAGE.indexOf(' ' + g + ' ') > -1 ? location.origin + '/go/' + g + '/?ref=' + invRef() : location.origin + '/?ref=' + invRef() + '#/' + h;
  }
  function shareNow(){
    var url = shareUrl(), text = shareText();   /* 2026-12-20: 모든 공유 링크에 내 초대 코드 → 친구가 들어오면 초대 이벤트에 셈 */
    track('share_result', { page:location.hash });
    function fallback(){ copyText(text + '\n' + url).then(function(ok){ if (ok) toast('결과와 링크를 복사했어요. 붙여넣어 보내 주세요'); else shareBox(text, url); }); }
    if (navigator.share){ navigator.share({ title:'우니조아', text:text, url:url }).catch(function(err){ if (!err || err.name !== 'AbortError') fallback(); }); }
    else fallback();
  }
  function bindCommon(){
    $app.querySelectorAll('[data-act=share]').forEach(function(b){ b.onclick = function(e){ e.preventDefault(); shareNow(); }; });
    $app.querySelectorAll('[data-act=reset]').forEach(function(b){ var armed = 0; b.onclick = function(){
      if (!armed){ armed = 1; b.textContent = '한 번 더 누르면 지워져요'; b.classList.add('arm'); setTimeout(function(){ armed = 0; b.textContent = '이 기기 데이터 초기화'; b.classList.remove('arm'); }, 4000); return; }
      var vc = ls('v2_vault'); Object.keys(localStorage).filter(function(k){ return /^v2_/.test(k); }).forEach(function(k){ localStorage.removeItem(k); });
      toast(vc ? '지웠어요. 보관 코드 ' + vc + '로 다시 불러올 수 있어요' : '이 기기 데이터를 지웠어요'); go('#/');
    }; });
    $app.querySelectorAll('[data-act=kakao]').forEach(function(b){ b.onclick = function(){ track('kakao_channel'); }; });
    if (document.getElementById('acctbox')) acctInit();
    $app.querySelectorAll('[data-act=mail]').forEach(function(a){ a.onclick = function(e){ e.preventDefault(); mailSheet(); }; });
    $app.querySelectorAll('[data-act=code]').forEach(function(b){ b.onclick = function(){
      var v = (document.getElementById('code').value || '').toUpperCase().replace(/\s/g, ''), er = document.getElementById('cerr');
      if (/^WJ[A-Z2-9]{8}$/.test(v)) v = 'WJ-' + v.slice(2, 6) + '-' + v.slice(6);
      if (!/^WJ-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(v)){ er.textContent = '보관 코드는 WJ-로 시작하는 12자리예요.'; return; }
      b.disabled = true; vaultSync(v).then(function(j){ b.disabled = false;
        if (!j || !j.ok){ er.textContent = j && j.err === 'slow' ? '잠시 뒤 다시 시도해 주세요.' : '코드를 확인하지 못했어요. 다시 확인해 주세요.'; return; }
        if (!j.items.length){ er.textContent = '이 코드로 결제한 리포트가 없어요.'; return; }
        toast('리포트 ' + j.items.length + '개를 찾았어요'); route(); });
    }; });
    $app.querySelectorAll('.vault [data-act=copycode]').forEach(function(b){ b.onclick = function(){ var t = ls('v2_vault'); if (navigator.clipboard) navigator.clipboard.writeText(t).then(function(){ toast('보관 코드를 복사했어요'); }); }; });
  }
  perfInit();
  window.addEventListener('hashchange', route);
  /* 구매 흐름 측정(GA4): index.html 에 GA4 측정 ID(meta name=wj-ga4)가 있으면 gtag 로, 없으면 dataLayer 에만 쌓는다 */
  function track(ev, p){
    try {
      window.dataLayer = window.dataLayer || [];
      if (window.gtag) window.gtag('event', ev, p || {}); else window.dataLayer.push(Object.assign({ event:ev }, p || {}));
    } catch(e){}
  }
  /* 결제창에서 돌아왔을 때: /?v2paid=주문번호 · /?v2pay=fail */
  (function(){
    var q = location.search, m = /[?&]v2paid=([a-z0-9]+)/.exec(q), f = /[?&]v2pay=fail/.test(q), P = ls('v2_pend');
    if (!m && !f) return;
    history.replaceState(null, '', location.pathname + (P && P.back ? P.back : location.hash));
    route.last = location.hash;   /* 결제 뒤 첫 화면에 '풀이 중' 로딩 · 인트로가 다시 떠서 방금 연 풀이를 가리지 않게 */
    if (f){ setTimeout(function(){ toast('결제가 취소됐거나 완료되지 않았어요'); }, 400); return; }
    vaultSync().then(function(j){
      try { localStorage.removeItem('v2_pend'); } catch(e){}
      if (P && P.own) setTimeout(function(){ toast('운영자 모드 · 결제 없이 열었어요'); }, 1400);
      if (j && j.ok && P && P.k === 'chat' && j.items.indexOf(P.it) > -1){ track('purchase', { item:P.it, order:m[1] }); go(P.back || '#/chat/0'); setTimeout(function(){ toast('이용권이 시작됐어요. 지금부터 마음껏 물어보세요'); }, 500); }
      else if (j && j.ok && P && P.k === 'tj' && j.items.indexOf('tj') > -1){ track('purchase', { item:'tj', order:m[1] }); go('#/tj?full=1'); }
      else if (j && j.ok && P && P.k === 'tarot' && j.items.indexOf('tarot') > -1){ track('purchase', { item:'tarot', order:m[1] }); go('#/tarot/rep?o=' + m[1] + '&new=1'); }
      else if (j && j.ok && P && P.k === 'salp' && j.items.indexOf('salp') > -1){ track('purchase', { item:'salp', order:m[1] }); go('#/sal'); }
      else if (j && j.ok && P && P.k === 'dayp' && j.items.indexOf('dayp') > -1){ track('purchase', { item:'dayp', order:m[1] }); go('#/day'); setTimeout(function(){ toast('모든 목적의 1년 좋은 날이 열렸어요'); }, 400); }
      else if (j && j.ok && P && j.items.indexOf(P.k) > -1){ track('purchase', { item:P.k, order:m[1] }); go('#/rep/' + P.k + (P.k === 'one' ? '?o=' + m[1] + '&new=1' : '?new=1')); }
      else { go('#/my'); setTimeout(function(){ toast('결제를 확인하는 중이에요. 잠시 뒤 보관함에서 열어 주세요'); }, 400); }
    });
  })();
  /* 로그인 창에서 돌아왔을 때: /?v2login=kakao|google|naver (취소 cancel · 실패 error · 꺼짐 off) */
  (function(){
    var m = /[?&]v2login=(\w+)/.exec(location.search); if (!m) return;
    var back = '#/my'; try { back = sessionStorage.getItem('v2_loginback') || '#/my'; sessionStorage.removeItem('v2_loginback'); } catch(e){}
    history.replaceState(null, '', location.pathname + back);
    var pv = m[1];
    if (pv === 'cancel'){ setTimeout(function(){ toast('로그인을 취소했어요'); }, 400); return; }
    if (pv === 'error' || pv === 'off'){ setTimeout(function(){ toast('로그인하지 못했어요. 잠시 뒤 다시 해 보세요'); }, 400); return; }
    ACCT = null;
    acctLink().then(function(j){
      track('login_done', { p:pv }); route();
      setTimeout(function(){ toast((PROV_KO[pv] || '') + ' 로그인했어요' + (j && j.items && j.items.length ? ' · 결제한 풀이 ' + j.items.length + '개를 불러왔어요' : '')); }, 400);
    });
  })();
  if (ls('v2_vault') && !/v2paid|v2login/.test(location.search)) (function(){
    /* 다른 기기에서 결제했거나 환불된 뒤 들어오면 열림 상태가 바뀐다 → 결제한 화면이 잠긴 채 남지 않게 그 화면을 한 번 다시 그린다 */
    var o0 = JSON.stringify(ls('v2_owned') || []), h0 = location.hash;
    vaultSync().then(function(j){ if (j && j.ok && JSON.stringify(j.items || []) !== o0 && location.hash === h0 && !document.querySelector('.shwrap,.ld,.stov,.mgov')) route(); });
  })();
  /* 재방문 측정(PM 리뷰 §15): 마지막 방문 날과 오늘이 다르면 return_visit(며칠 만인지). 날짜만 이 기기에 저장 */
  (function(){
    var t = new Date(), d = t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate(), L = ls('v2_last');
    if (L && L !== d){ var p = L.split('-'), gap = Math.round((new Date(t.getFullYear(), t.getMonth(), t.getDate()) - new Date(+p[0], +p[1] - 1, +p[2])) / 864e5); if (gap > 0) track('return_visit', { days:gap }); }
    ls('v2_last', d);
  })();

  /* 서버 설정: 행운 숫자 켜짐 여부(LUCKY_NUMS) */
  fetch('/api/me', { credentials:'same-origin' }).then(function(r){ return r.json(); }).then(function(j){
    if (j && j.cfg) acctSet({ login:j.cfg.login || {}, user:j.user || null });
    if (j && j.cfg && j.cfg.nums === false){ NUMS_ON = false; route(); }
    if (j && j.user && !ls('v2_vault') && !/v2login/.test(location.search)) acctLink().then(function(x){ if (x && x.items && x.items.length) route(); });
  }).catch(function(){});
  /* 가로 줄(캐릭터·칩·물어보기 상대): PC에서도 마우스로 끌어 넘기기. 터치는 브라우저 기본 스크롤 */
  (function(){
    /* 2026-12-13 소율: PC에서 끌어 넘기기가 안 되는 줄이 있었다(별자리 칩·리포트 서가·따라가기·뽑기 등) → 선택자 목록 대신,
       누른 곳에서 위로 올라가며 '가로로 넘치는 줄'을 찾아 어떤 가로 줄이든 끌리게 한다. 입력칸·글자 선택 영역은 제외 */
    var ROWS = '.cast,.chips,.who', st = null, moved = false;
    function hrow(t){
      for (var n = t; n && n !== document.body && n.nodeType === 1; n = n.parentElement){
        if (n.scrollWidth > n.clientWidth + 2){ var ox = getComputedStyle(n).overflowX; if (ox === 'auto' || ox === 'scroll') return n; }
      }
      return null;
    }
    document.addEventListener('mousedown', function(e){
      if (e.button !== 0 || !e.target.closest || e.target.closest('input,textarea,select,[contenteditable]')) return;
      var row = hrow(e.target);
      if (!row) return;
      st = { row:row, x:e.clientX, left:row.scrollLeft }; moved = false;
      e.preventDefault();   /* 글자 선택·그림 끌기 막기 */
    });
    document.addEventListener('mousemove', function(e){
      if (!st) return;
      var dx = e.clientX - st.x;
      if (!moved){ if (Math.abs(dx) < 6) return; moved = true; st.row.classList.add('hs-drag'); }
      st.row.scrollLeft = st.left - dx;
    });
    function up(){ if (!st) return; var row = st.row; st = null; if (moved){ row.classList.remove('hs-drag'); setTimeout(function(){ moved = false; }, 0); } }
    document.addEventListener('mouseup', up); window.addEventListener('blur', up);
    document.addEventListener('click', function(e){ if (moved){ e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    document.addEventListener('dragstart', function(e){ if (e.target.closest && (e.target.closest(ROWS) || hrow(e.target))) e.preventDefault(); });
  })();
  MO.init();
  route();
})();
