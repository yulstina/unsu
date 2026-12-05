/* ================= 결과 공유: 링크 해석 + 미리보기 카드 내용 =================
   브라우저(app.js)와 서버(api/share.js · api/og.js)가 같은 코드를 쓴다 → 링크 미리보기 이미지와 실제 화면의 숫자가 항상 같다.
   링크 형식: r1|타입|YYYYMMDD|추가값|사람1(7칸)|사람2(7칸)
   타입 s 사주 · d 오늘 운세 · n 행운 부적 · g 궁합 · z 별자리 · c 분야별 운세 */
var SHARE = (function(){
  var EF = 7;
  var CAT = { money:{ name:'금전운', sk:'w' }, love:{ name:'연애·결혼운', sk:'l' }, career:{ name:'취업·직장운', sk:'j' }, job:{ name:'나에게 맞는 직업', sk:'' } };
  function pad2(n){ return (n < 10 ? '0' : '') + n; }
  function seedHash(str){ var h = 0; for (var i = 0; i < str.length; i++) h = Math.imul(31, h) + str.charCodeAt(i) | 0; return h >>> 0; }
  function mulberry32(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  /* 행운 숫자: 오늘 나에게 필요한 오행의 끝자리(목 3·8 / 화 2·7 / 토 5·0 / 금 4·9 / 수 1·6)로 끝나는 1~50 사이 숫자 n개(꿈·부적 모두 3개 — 2026-12-02 소율).
     번호 조합을 만드는 기능이 아니라 '오늘의 행운 세트'에 곁들이는 작은 힌트다 */
  function drawYong(seedStr, el, n){
    var rand = mulberry32(seedHash(seedStr));
    var digits = EL_TEXT[el].num.map(function(n){ return n % 10; });
    var pool = [];
    for (var i = 1; i <= 50; i++) if (digits.indexOf(i % 10) > -1) pool.push(i);
    var out = [];
    for (var a = 0, cnt = n || 3; a < cnt && pool.length; a++){ var ix = Math.floor(rand() * pool.length); out.push({ n:pool[ix], y:true }); pool.splice(ix, 1); }
    return out.sort(function(p, q){ return p.n - q.n; });
  }
  function unb64u(s){
    s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
    if (typeof Buffer !== 'undefined' && typeof window === 'undefined') return Buffer.from(s, 'base64').toString('utf8');
    return decodeURIComponent(escape(atob(s)));
  }
  function compute(e, now){
    return MS.calc({ y:e.y, m:e.m, d:e.d, cal:e.cal, leap:e.leap, hour:e.hour, minute:e.minute, unknownTime:e.unknown, gender:e.gender, lonCorr:e.corr !== false, lon:127, now:now || undefined });
  }
  function decEntry(p){
    if (!p || p.length < EF || !/^\d{8}$/.test(p[4])) return null;
    var t = /^\d{4}$/.test(p[5]) ? p[5] : '';
    var e = { name:(p[0] || '친구').slice(0, 12), gender:p[1] === 'M' ? 'M' : 'F', cal:p[2] === 'l' ? 'lunar' : 'solar', leap:p[3] === '1',
      y:+p[4].slice(0, 4), m:+p[4].slice(4, 6), d:+p[4].slice(6, 8), unknown:!t, hour:t ? +t.slice(0, 2) : null, minute:t ? +t.slice(2, 4) : null, corr:p[6] !== '0' };
    if (t && (e.hour > 23 || e.minute > 59)) return null;
    return compute(e).error ? null : e;
  }
  function decode(code){
    var p = unb64u(code).split('|');
    if (p[0] !== 'r1' || 'sdngzc'.indexOf(p[1]) < 0 || p[1].length !== 1 || !/^\d{8}$/.test(p[2])) return null;
    var y = +p[2].slice(0, 4), m = +p[2].slice(4, 6), d = +p[2].slice(6, 8), dt = new Date(y, m - 1, d, 12, 0, 0);
    if (dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
    var need = p[1] === 'g' ? 2 : p[1] === 'z' ? 0 : 1, ents = [];
    for (var i = 0; i < need; i++){ var e = decEntry(p.slice(4 + i * EF, 4 + (i + 1) * EF)); if (!e) return null; ents.push(e); }
    if (p[1] === 'c' && !CAT[p[3]]) return null;
    return { type:p[1], date:dt, dateStr:y + '-' + pad2(m) + '-' + pad2(d), extra:p[3] || '', entries:ents };
  }
  function entryISO(r){ return r.solar.y + '-' + pad2(r.solar.m) + '-' + pad2(r.solar.d); }
  function entryTKey(r){ return r.time ? pad2(r.time.h) + pad2(r.time.mi) : 'unknown'; }
  function luckNums(r, dateStr, el){ return drawYong(entryISO(r) + '|' + entryTKey(r) + '|' + dateStr + '|luck', el); }

  /* ---- 사주 공유 카드 (2026-12-04 소율: "내용이 비어 있어 → 받는 사람이 궁금해서 해 보고 싶게")
     구성: 일간 이름 · 키워드 해시태그 3개 · 한 줄 성격 · 오행 다섯 칸 · 가려진 궁금증(내 2027 베스트 달) · 버튼
     생년월일·시간 같은 숫자는 카드에 그리지 않는다(링크에 이미 담긴 것 이상은 보여 주지 않음) */
  var IG_LINE = [
    '한번 정하면 끝까지 곧게 가는 개척자',
    '어디서든 꽃 피우는 부드러운 생존왕',
    '있기만 해도 분위기가 밝아지는 사람',
    '조용히 오래 타오르는 따뜻한 장인',
    '말없이 기대게 되는 든든한 산',
    '사람도 일도 차곡차곡 키워 내는 살림꾼',
    '아니다 싶으면 바로 자르는 시원한 결단러',
    '겉은 반짝, 속은 예리한 완벽주의자',
    '넓고 깊어서 속을 다 알 수 없는 바다',
    '촉촉하게 스며드는 눈치 백 단 감성파'
  ];
  var EL_KO = ['나무', '불', '흙', '쇠', '물'];
  /* 나에게 맞는 직업: 원국 십성 무리 중 가장 많은 것 (app.js catHTML 과 서버 미리보기가 같은 표를 쓴다) */
  var CAT_JOB = {
    '비겁':{ t:'스스로 판을 짜는 일', jobs:['창업가', '프리랜서', '트레이너·코치', '영업 리더'] },
    '식상':{ t:'만들고 표현하는 일', jobs:['디자이너', '콘텐츠 크리에이터', '마케터', '요리사', '강사'] },
    '재성':{ t:'돈과 사람을 움직이는 일', jobs:['사업가', '재무·회계', '커머스 MD', '부동산'] },
    '관성':{ t:'체계 안에서 책임지는 일', jobs:['공무원', '관리직', '법·행정', '군·경찰'] },
    '인성':{ t:'배우고 전하는 일', jobs:['연구원', '교사·교수', '상담사', '의료·약학', '작가'] }
  };
  function natalGroups(r){
    var P = r.pillars, dS = P.day.stem, c = { '비겁':0, '식상':0, '재성':0, '관성':0, '인성':0 };
    ['year', 'month', 'day', 'hour'].forEach(function(k){
      var p = P[k]; if (!p) return;
      if (k !== 'day') c[TEN_TO_GROUP[MS.tenGod(dS, p.stem)]]++;
      c[TEN_TO_GROUP[MS.tenGod(dS, MS.BR_MAIN[p.br])]]++;
    });
    return c;
  }
  function sajuCard(A, ra){
    var P = ra.pillars, st = P.day.stem, ig = (typeof ILGAN !== 'undefined' && ILGAN[st]) || {}, igT = String(ig.t || '').replace(/\(.*?\)/g, '');   /* 미리보기 이미지 글꼴에 한자가 없어 한글만 */
    var kws = (ig.kw || []).slice(0, 3), line = IG_LINE[st] || '', cnt = (ra.cnt || [0, 0, 0, 0, 0]).slice(0, 5);
    var mx = Math.max.apply(null, cnt), top = [];
    cnt.forEach(function(n, i){ if (n === mx) top.push(i); });
    return { kind:'s', style:'saju',
      title:A.name + '님은 ' + (igT || P.day.name + '일주') + ' 타입 · ' + line,
      desc:kws.map(function(k){ return '#' + k; }).join(' ') + ' · ' + (ig.img || '') + ' · 나는 어떤 타입일까?',
      kicker:A.name + '님의 사주 · ' + P.day.name + '일주', head:ig.t ? igT + ', ' + ig.img : P.day.name + '일주',
      kws:kws, line:line, els:cnt, elTop:top, elLine:top.map(function(i){ return EL_KO[i]; }).join('·') + ' 기운이 가장 센 사람',
      tease:['2027년, 나는 몇 월에', '가장 빛날까?'], cta:'내 사주도 무료로 보기' };
  }
  /* ---- 궁합 신청(초대) 링크 /i/코드 (2026-12-05 소율: "공유 카드가 비어 보이고 카톡 미리보기도 그냥 우니조아") ----
     형식: 1|이름|성별|양음|윤달|YYYYMMDD|HHMM(없으면 빈칸). 앱(초대 받기)과 서버(카톡 미리보기)가 같이 쓴다 */
  function decodeInvite(code){
    var p = unb64u(code).split('|'); if (p[0] !== '1' || p.length < 7 || !/^\d{8}$/.test(p[5])) return null;
    var t = /^\d{4}$/.test(p[6]) ? p[6] : '';
    var e = { name:(p[1] || '친구').slice(0, 12), gender:p[2] === 'M' ? 'M' : 'F', cal:p[3] === 'l' ? 'lunar' : 'solar', leap:p[4] === '1',
      y:+p[5].slice(0, 4), m:+p[5].slice(4, 6), d:+p[5].slice(6, 8), unknown:!t, hour:t ? +t.slice(0, 2) : null, minute:t ? +t.slice(2, 4) : null, corr:true };
    if (t && (e.hour > 23 || e.minute > 59)) return null;
    return compute(e).error ? null : e;
  }
  /* 궁합 신청 카드: 보낸 사람 띠 · 한 줄 성격 · 해시태그 · 가려진 궁합 점수(?점).
     생년월일·태어난 시간은 카드와 미리보기에 절대 그리지 않는다(띠와 성격 타입만) */
  function inviteCard(A, ra){
    var st = ra.pillars.day.stem, ig = (typeof ILGAN !== 'undefined' && ILGAN[st]) || {}, igT = String(ig.t || '').replace(/\(.*?\)/g, '');
    var kws = (ig.kw || []).slice(0, 3), line = IG_LINE[st] || '', an = ra.animal || '';
    return { kind:'i', style:'invite', pose:'joa-letter',
      title:A.name + '님이 궁합 신청을 보냈어요',
      desc:(an ? an + '띠 · ' : '') + (line ? '“' + line + '” · ' : '') + '우리 둘 궁합은 몇 점일까? 생년월일만 넣으면 바로 나와요',
      kicker:A.name + '님의 궁합 신청', head:'나랑 궁합 볼래?',
      tag:(an ? an + '띠 · ' : '') + (igT ? igT + ' 타입' : ra.pillars.day.name + '일주'),
      kws:kws, line:line, lineLab:A.name + '님을 한 줄로 말하면',
      tease:['우리 둘 궁합 점수는', '생년월일만 넣으면 바로!'], teaseTag:'?점', cta:'내 생년월일 넣고 궁합 보기' };
  }
  /* 미리보기 카드 한 장에 들어갈 내용. title·desc 는 og:title · og:description 에도 쓴다
     { kind, title, desc, kicker, head, rows:[[이름, 점수]], nums:[..], tag } */
  function card(S){
    var A = S.entries[0], B = S.entries[1], dt = S.date, md = (dt.getMonth() + 1) + '월 ' + dt.getDate() + '일';
    if (S.type === 'z'){
      var zn = String(S.extra).split('~')[0].slice(0, 8);
      var zt = (typeof ZODIAC_TRAITS !== 'undefined' && ZODIAC_TRAITS[zn]) || [];
      return { kind:'z', title:md + ' ' + zn + ' 운세', desc:(zt.length ? zt.map(function(k){ return '#' + k; }).join(' ') + ' · ' : '') + '내 별자리는 오늘 어떨까?', kicker:md + ' 별자리 운세', head:zn + ' 오늘의 운세',
        kws:zt.slice(0, 3), line:zt.length ? zn + '는 ' + zt[0] + '이 빛나는 별자리' : '', tease:['내 별자리는', '오늘 어떤 기운일까?'], teaseTag:'?', cta:'내 별자리는 오늘 어떨까? 보러 가기' };
    }
    var ra = compute(A, dt);
    if (S.type === 'g'){
      var rb = compute(B, dt), m = DAILY.match(A, ra, B, rb);
      return { kind:'g', title:A.name + ' × ' + B.name + ' 궁합 ' + m.score + '점', desc:m.grade + ' · ' + m.summary,
        kicker:A.name + ' × ' + B.name + ' 궁합', head:m.summary, rows:[['궁합 점수', m.score]], tag:m.grade, cta:'우리 둘은 몇 점일까? 궁합 보기' };
    }
    if (S.type === 's') return sajuCard(A, ra);
    var f = DAILY.today(A, ra, dt);
    if (S.type === 'd')
      return { kind:'d', title:A.name + '님의 ' + md + ' 운세', desc:f.head + ' · 재물 ' + f.scores.w + ' · 연애 ' + f.scores.l + ' · 직업 ' + f.scores.j,
        kicker:A.name + '님의 ' + md + ' 운세', head:f.head, rows:[['재물운', f.scores.w], ['연애운', f.scores.l], ['직업운', f.scores.j]], cta:'나는 오늘 몇 점일까? 내 운세 보기' };
    if (S.type === 'n'){
      /* 2026-11-21: 숫자 추천을 없앴다 — 부적 카드는 색과 방향만 */
      /* 2026-12-04: 색·방향만 있어 비어 보임 → 오늘 한 줄 + 색·방향·아이템 칸 + 운세 점수 3줄 */
      var dir = EL_TEXT[f.luckyEl].dir;
      return { kind:'n', title:A.name + '님의 ' + md + ' 행운 부적 · ' + f.head, desc:'행운의 색 ' + f.tip.color + ' · 방향 ' + dir + ' · 아이템 ' + f.tip.item + ' · 내 부적은 무슨 색일까?',
        kicker:A.name + '님의 ' + md + ' 행운 부적', head:f.head,
        chips:[['행운의 색', f.tip.color], ['행운의 방향', dir], ['행운 아이템', f.tip.item]],
        rows:[['재물운', f.scores.w], ['연애운', f.scores.l], ['직업운', f.scores.j]], cta:'내 부적은 무슨 색일까? 열어 보기' };
    }
    var C = CAT[S.extra];
    var chipsC = [['행운의 색', f.tip.color], ['행운의 방향', EL_TEXT[f.luckyEl].dir], ['행운 아이템', f.tip.item]];
    if (C.sk) return { kind:'c', title:A.name + '님의 ' + C.name + ' ' + f.scores[C.sk] + '점', desc:f.lines[C.sk] + ' · 내 ' + C.name + '은 몇 점일까?', kicker:A.name + '님의 ' + md + ' ' + C.name, head:f.lines[C.sk], rows:[[C.name, f.scores[C.sk]]], chips:chipsC, tease:['내 ' + C.name + '은', '오늘 몇 점일까?'], teaseTag:'?점', cta:'내 ' + C.name + '은 몇 점일까? 보기' };
    /* 직업: 일간이 잘 맞는 분야 3개를 칸으로 */
    var igJ = (typeof ILGAN !== 'undefined' && ILGAN[ra.pillars.day.stem]) || {}, igJT = String(igJ.t || '').replace(/\(.*?\)/g, '');
    var ng = natalGroups(ra), top = Object.keys(ng).sort(function(a, b){ return ng[b] - ng[a]; })[0], J = CAT_JOB[top];
    return { kind:'c', title:A.name + '님은 ' + J.t + '에서 힘이 나요', desc:'잘 맞는 직업 ' + J.jobs.slice(0, 3).join(' · ') + ' · 나에게 맞는 일은 뭘까?', kicker:A.name + '님에게 맞는 직업', head:J.t + '에서 힘이 나는 사람',
      chips:J.jobs.slice(0, 3).map(function(x, i){ return ['잘 맞는 직업 ' + (i + 1), x]; }), kws:(igJ.kw || []).slice(0, 3), line:IG_LINE[ra.pillars.day.stem] || '', tease:['나에게 맞는 일은', '뭘까?'], teaseTag:'?', cta:'나에게 맞는 일은? 무료로 보기' };
  }
  return { decode:decode, card:card, sajuCard:sajuCard, decodeInvite:decodeInvite, inviteCard:inviteCard, CAT_JOB:CAT_JOB, natalGroups:natalGroups, EL_KO:EL_KO, drawYong:drawYong, seedHash:seedHash, mulberry32:mulberry32, CAT:CAT };
})();
if (typeof module !== 'undefined') module.exports = SHARE;
