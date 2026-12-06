/* =========================================================
   우니 도사의 비밀 풀이 (2026-12-06 소율 확정: "제안 그대로 시작")
   실사용자 피드백 "귀엽기만 하고 글이 안 읽힌다" → 사주를 이미 아는 사람도 혹하게
   ① 없는 오행을 바로 찌르고 ② 떡밥 3개(숨은 기운 · 재물 그릇 · 내년)를 심고
   ③ 맞히기 3줄로 끌고 가다 ④ 숨은 기운만 절반 풀어 주고 ⑤ "여기까지 무료"에서 끊는다.
   모든 문장은 원국 오행 개수 · 지장간 · 대운 · 세운 값에서만 뽑는다(사람마다 달라짐).
   지킬 선: 가짜 긴박감·겁주기(단명·사고·이혼 단정) 금지, 호통은 아끼는 잔소리까지.
   ========================================================= */
var REVEAL = (function(){
  var EL = ['목','화','토','금','수'], ELH = ['木','火','土','金','水'];
  var SK = ['갑','을','병','정','무','기','경','신','임','계'], SH = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
  var BK = ['자','축','인','묘','진','사','오','미','신','유','술','해'], BH = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
  var BR_EL = [4,2,0,0,2,1,1,2,3,3,2,4];
  var JIJANG = [[8,9],[9,7,5],[4,2,0],[0,1],[1,9,4],[4,6,2],[2,5,3],[3,1,5],[4,8,6],[6,7],[7,3,4],[4,0,8]];   /* engine.js 와 같은 표 */
  var se = function(s){ return Math.floor(s / 2); };

  /* 받침 조사 */
  function jong(w){ var c = String(w).charCodeAt(String(w).length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 > 0; }
  function j(w, a, b){ return w + (jong(w) ? a : b); }   /* j('목','이','가') */
  function andJ(w){ return w + (jong(w) ? '이랑' : '랑'); }
  function listK(arr){ if (arr.length === 1) return arr[0]; return arr.slice(0, -1).map(andJ).join(' ') + ' ' + arr[arr.length - 1]; }

  /* 일간: 한 줄 이미지 + 맞히기 */
  var STEM = [
    ['큰 나무', '꺾이느니 부러지는 타입이야. 한번 정하면 남이 뭐래도 밀고 가지?'],
    ['덩굴꽃', '부드러워 보여도 질겨. 결국 원하는 건 다 손에 넣지?'],
    ['한낮의 태양', '기분이 얼굴에 다 써 있어. 숨기는 거 진짜 못 하지?'],
    ['밤을 밝히는 촛불', '겉은 조용한데 속은 뜨거워. 한번 서운하면 오래 가지?'],
    ['큰 산', '웬만해선 안 흔들려. 대신 한번 움직이면 아무도 못 말리지?'],
    ['기름진 밭', '남 챙기다 정작 네 건 뒷전이지? 다 받아 주다 혼자 지칠 때 많잖아.'],
    ['단단한 바위', '돌려 말하는 거 싫어하지? 할 말은 해야 속이 풀리는 타입이야.'],
    ['칼날 같은 보석', '남한테 지는 건 참아도, 남이 너를 함부로 대하는 건 절대 못 참지?'],
    ['끝이 안 보이는 바다', '속을 다 안 보여 줘. 친한 사람도 네 진짜 생각은 잘 모르지?'],
    ['새벽 이슬', '눈치가 빨라. 상대 기분부터 읽고 맞춰 주다 혼자 지치지?']
  ];
  /* 십성 묶음 (일간 기준 관계 0 비겁 · 1 식상 · 2 재성 · 3 관성 · 4 인성) */
  var REL_NAME = ['비겁','식상','재성','관성','인성'];
  var REL_MEAN = ['너를 지키는 힘, 네 편이야.', '말과 재능, 표현하는 힘이야.', '돈이야. 현실을 굴리는 힘.', '자리와 이름, 너를 세워 주는 기운이야.', '공부와 생각, 너를 돕는 손이야.'];
  var REL_FEEL = ['혼자 버티느라 외로웠을', '할 말 못 하고 답답했을', '돈 때문에 속 끓였을', '어디에도 딱 맞는 자리가 없다고 느꼈을', '기댈 데 없이 막막했을'];
  var REL_MANY = [
    '남 밑에 있는 거 답답하지? 네 방식대로 해야 직성이 풀려.',
    '머릿속에 하고 싶은 게 너무 많아. 시작은 빠른데 질리는 것도 빠르지?',
    '계산이 빨라. 손해 보는 자리는 들어서자마자 눈에 보이지?',
    '책임감에 눌려 살지? 남들 기대 맞추느라 정작 너는 뒷전이야.',
    '생각이 너무 많아. 머릿속으로 백 번 그려 보고 나서야 움직이지?'
  ];
  var REL_NONE = [
    '다 퍼 주는데, 막상 힘들 땐 기댈 데가 없었지?',
    '하고 싶은 말 삼키는 날이 많지? 속에서 끓기만 하고.',
    '돈이 들어와도 손에 안 붙는 느낌이었지?',
    '남이 시키는 일 하면 시들어. 네 판을 직접 짜야 살아나는 사주야.',
    '누가 알려 준 적 없이 혼자 다 부딪혀서 배웠지?'
  ];
  var REL_KEY = ['네 곁의 사람들', '네 말과 손재주', '돈 흐름을 읽는 감각', '책임 있는 자리', '공부와 자격'];
  var REL_YEAR = ['경쟁자이자 동료', '판을 벌일 일', '돈 기회', '자리와 책임', '도와줄 사람과 문서'];

  function yearP(Y){ var s = ((Y - 4) % 10 + 10) % 10, b = ((Y - 4) % 12 + 12) % 12; return { y:Y, s:s, b:b, name:SK[s] + BK[b], hanja:SH[s] + BH[b], els:[se(s), BR_EL[b]] }; }

  /* r = MS.calc 결과, o = { name, wlSize(1~5), year(기준 연도, 기본 2027) } */
  function build(r, o){
    o = o || {};
    var P = r.pillars, d = P.day.stem, dEl = r.dEl, cnt = r.cnt;
    var rel = function(e){ return ((e - dEl) % 5 + 5) % 5; };
    var keys = ['year','month','day','hour'].filter(function(k){ return P[k]; });
    var nm = o.name || '너';
    var Y = o.year || 2027, Yp = yearP(Y), Y0 = yearP(Y - 1);

    /* 없는 오행 · 숨은 오행(지장간) */
    var missing = [0,1,2,3,4].filter(function(e){ return !cnt[e]; });
    var min = Math.min.apply(null, cnt), weak = [0,1,2,3,4].filter(function(e){ return cnt[e] === min; });
    var target = missing.length ? missing : weak.slice(0, 1);
    var hid = null;   /* { e, k(기둥), br, st } */
    target.some(function(e){
      return keys.some(function(k){
        var br = P[k].br, st = JIJANG[br].filter(function(s){ return se(s) === e; })[0];
        if (st === undefined) return false;
        hid = { e:e, k:k, br:br, st:st }; return true;
      });
    });
    var focus = hid ? hid.e : target[0];

    /* 대운에서 focus 오행이 겉으로 나오는 때 */
    var dw = null, dwNow = false;
    (r.daeun || []).some(function(p){
      if (se(p.stem) !== focus && BR_EL[p.br] !== focus) return false;
      if (r.ageK >= p.age + 10) return false;   /* 지나간 대운은 건너뜀 */
      dw = p; dwNow = r.ageK >= p.age; return true;
    });
    /* 올해·내년에 없던 기운이 들어오나 */
    var inY = missing.filter(function(e){ return Yp.els.indexOf(e) > -1; });
    var inY0 = missing.filter(function(e){ return Y0.els.indexOf(e) > -1; });
    var both = inY.filter(function(e){ return inY0.indexOf(e) > -1; });

    var ELK = function(e){ return EL[e] + '(' + ELH[e] + ')'; };
    var hook = missing.length
      ? '너, ' + j(listK(missing.map(function(e){ return EL[e]; })), '이', '가') + ' 하나도 없지? ' + REL_FEEL[rel(missing[0])] + ' 거야.'
      : '너, ' + j(EL[weak[0]], '이', '가') + ' 딱 ' + min + '개뿐이지? ' + REL_FEEL[rel(weak[0])] + ' 거야.';
    var tease1 = hid
      ? (missing.length > 1 ? '근데 그중 하나는 없는 게 아니라 숨어 있어.' : missing.length ? '근데 그거, 없는 게 아니라 숨어 있어.' : '근데 그 ' + EL[focus] + ', 겉에 보이는 게 다가 아니야. 숨어 있는 게 있어.')
      : '근데 없는 걸로 끝이 아니야. 그게 밖에서 들어오는 때가 따로 있어.';
    /* 맞히기 3줄: 일간 · 가장 많은 묶음 · 없는(적은) 묶음 */
    var order = [4,1,2,3,0], best = -1, bestN = -1;
    order.forEach(function(rl){ var e = (dEl + rl) % 5; if (cnt[e] > bestN){ bestN = cnt[e]; best = rl; } });
    var noneRel = rel(target[0]);
    if (noneRel === best) noneRel = rel(focus);
    var hits = [STEM[d][1], REL_MANY[best], REL_NONE[noneRel]];
    if (hits[2] === hits[1]) hits.splice(2, 1);

    /* 떡밥 ③ 내년 */
    var tease3;
    if (both.length) tease3 = (Y - 1) + ', ' + Y + ' 두 해 연속으로 너한테 없던 ' + j(EL[both[0]], '이', '가') + ' 쏟아져 들어와.';
    else if (inY.length) tease3 = Y + '년에 너한테 없던 ' + j(EL[inY[0]], '이', '가') + ' 들어와. 평생 없던 게 들어오는 해야.';
    else tease3 = Y + '년(' + Yp.name + ')엔 너한테 ' + j(REL_YEAR[rel(se(Yp.s))], '이', '가') + ' 찾아와.';
    var y3e = both.length ? both[0] : inY.length ? inY[0] : se(Yp.s);

    /* 떡밥 ① 절반 회수 */
    var half = [];
    if (hid){
      half.push('숨어 있던 건 ' + j(EL[hid.e], '이야', '야') + '. ' + BK[hid.br] + '(' + BH[hid.br] + ') 속에 ' + SK[hid.st] + EL[hid.e] + '(' + SH[hid.st] + ELH[hid.e] + ')' + (jong(EL[hid.e]) ? '이' : '가') + ' 들어 있어.');
      half.push('너한테 ' + j(EL[hid.e], '은', '는') + ' ' + REL_MEAN[rel(hid.e)] + ' 없는 게 아니라 꺼내지 않았던 거지.');
    } else {
      half.push(j(EL[focus], '은', '는') + ' 원국엔 진짜 없어. 너한테 ' + j(EL[focus], '은', '는') + ' ' + REL_MEAN[rel(focus)]);
    }
    if (dw) half.push(dwNow
      ? '그리고 지금 ' + dw.age + '세부터 시작된 대운(' + dw.name + ')에 그 ' + j(EL[focus], '이', '가') + ' 겉으로 나와 있어. 요즘 뭔가 달라졌다고 느꼈다면 그거야.'
      : dw.age + '세에 시작하는 대운(' + dw.name + ')에서 그 ' + j(EL[focus], '이', '가') + ' 겉으로 나와. 그때가 판이 바뀌는 때야.');
    else if (inY.indexOf(focus) > -1) half.push('그리고 ' + Y + '년에 그 ' + j(EL[focus], '이', '가') + ' 밖에서 들어와. 그래서 내년이 중요해.');

    /* 잠금 미리보기: 문장 중간에서 끊는다 */
    var gen = (focus + 4) % 5;
    var locked = [
      { k:'숨은 기운', head:(hid ? '숨은 ' + j(EL[focus], '을', '를') + ' 꺼내는 법' : '없는 ' + j(EL[focus], '을', '를') + ' 채우는 법'), t:(hid ? '숨은 ' + j(EL[focus], '을', '를') + ' 꺼내는' : '없는 ' + j(EL[focus], '을', '를') + ' 채우는') + ' 열쇠는 ' + j(REL_KEY[rel(gen)], '이야', '야') + '. ' + j(EL[gen], '이', '가') + ' ' + j(EL[focus], '을', '를') + ' 키우는 구조라서, ' + Y + '년엔 특히' },
      { k:'재물 그릇', head:'재물 그릇 숫자', t:'네 재물 그릇은 다섯 칸 중 ', blank:true, t2:'칸. 크기보다 문제는 새는 구멍인데, 그게' },
      { k:Y + '년', head:Y + '년 ' + EL[y3e] + '의 정체', t:Y + ' ' + Yp.name + '년의 ' + j(EL[y3e], '은', '는') + ' 너한테' }
    ];

    var steps = [
      { say:[nm + ', 너는 ' + SK[d] + EL[dEl] + '(' + SH[d] + ELH[dEl] + ') 일간이야. ' + STEM[d][0] + ' 같은 사람.', hook], btns:['어떻게 알았어?'] },
      { say:[tease1, '끝까지 따라와. 이따 다시 짚어 줄게.'], plant:0, btns:['따라갈게'] },
      { say:['그 전에 너부터 맞혀 볼게.', hits[0]], ask:true },
      { say:[hits[1]], ask:true }
    ];
    if (hits[2]) steps.push({ say:[hits[2]], ask:true });
    steps.push(
      { say:['좋아. 하나 더 심어 둘게.', '네 재물 그릇 크기, 다섯 칸짜리 숫자로 나와 있어. 근데 그건 이따 보여 줄게.'], plant:1, btns:['궁금한데'] },
      { say:[tease3, '기회인지 독인지는 맨 마지막에 말해 줄게.'], plant:2, btns:['다음'] },
      { say:['약속한 거 하나는 풀어 줄게.'].concat(half), half:0, btns:['그럼 어떻게 꺼내?'] },
      { say:['여기까지가 무료야.', '재물운, 신년운 따로따로 사 봤자 조각이야. 진짜 너를 봐야지.', '남은 비밀은 제대로 볼 사람한테만 말해 줄게.'], end:true }
    );
    return {
      steps:steps, locked:locked,
      secrets:[ { k:'숨은 기운', s:'①' }, { k:'재물 그릇', s:'②' }, { k:Y + '년', s:'③' } ],
      /* 홈·사주 결과 맨 위 한 줄 */
      teaser: missing.length
        ? nm + ', 너 ' + j(listK(missing.map(function(e){ return EL[e]; })), '이', '가') + ' 없지? ' + (hid ? '하나는 숨어 있어.' : '들어오는 때가 따로 있어.')
        : nm + ', 너 ' + j(EL[weak[0]], '이', '가') + ' 딱 ' + min + '개지? ' + (hid ? '숨은 게 더 있어.' : '들어오는 때가 따로 있어.'),
      focus:focus, hidden:hid, missing:missing, daeun:dw, wlSize:o.wlSize || 0
    };
  }


  /* =========================================================
     이야기형 사주 (2026-12-06 소율 결정 "시안대로 진행")
     프롤로그 → 1~4장(무료) → 여기까지 무료 → 5~12장. 문장은 모두 원국 값에서 뽑는다
     ========================================================= */
  var ELW = ['나무','불','흙','쇠','물'];
  var REL_SHORT = ['네 편','말과 재능','돈','너를 세워 줄 자리','기댈 언덕'];
  var STEM_STORY = [
    ['넌 숲에서 제일 먼저 하늘로 뻗는 나무야.', '굽히는 법을 잘 몰라.', '그래서 꺾일 땐 크게 꺾여.', '대신 한번 뿌리내린 곳은 끝까지 지키지.'],
    ['넌 바위틈에서도 기어이 피는 꽃이야.', '약해 보인다는 말, 많이 들었지?', '근데 제일 오래 살아남는 건 너야.', '휘어질 줄 알아서 안 부러지거든.'],
    ['넌 하늘 한가운데 뜬 해야.', '네가 들어오면 방이 환해져.', '숨기는 것도, 돌려 말하는 것도 못 해.', '대신 네가 식으면 다들 바로 알아채.'],
    ['넌 어두운 방을 밝히는 촛불이야.', '크게 타오르진 않아도 오래 타.', '사람들이 네 곁에서 속 얘기를 꺼내지.', '근데 정작 네 속은 아무도 몰라.'],
    ['넌 들판 한가운데 선 큰 산이야.', '웬만한 바람엔 꿈쩍도 안 해.', '그래서 다들 너한테 기대러 와.', '근데 산도 가끔은 기대고 싶지.'],
    ['넌 씨앗을 받아 키우는 기름진 밭이야.', '뭐든 받아 주고, 뭐든 키워 내.', '그래서 네 것보다 남의 것이 먼저 자라.', '이제 네 밭에도 뭘 심을 때야.'],
    ['넌 아직 다듬지 않은 바위, 원석이야.', '부딪히면서 단단해지는 사람.', '할 말은 해야 속이 풀리지.', '불에 달궈질수록 칼이 되는 운명이야.'],
    ['넌 땅속에서 막 캐낸 돌이 아니야.', '이미 깎이고 다듬어진 보석이지.', '그래서 대충은 못 참아.', '남이 널 함부로 대하는 건 더 못 참고.'],
    ['넌 끝이 안 보이는 바다야.', '겉은 잔잔해도 속은 늘 움직여.', '큰 그림 그리는 건 누구보다 빨라.', '근데 네 깊이를 아는 사람은 드물지.'],
    ['넌 새벽에 맺히는 이슬, 조용한 비야.', '소리 없이 스며서 다 적셔 놓지.', '눈치가 빠르고 마음이 여려.', '네가 지나간 자리엔 꼭 뭔가 자라.']
  ];
  var HOUR_W = ['한밤중', '모두가 잠든 새벽', '동트기 전 새벽', '해 뜨는 아침', '이른 아침', '늦은 아침', '한낮', '나른한 오후', '해 기우는 오후', '노을 지는 저녁', '어스름 저녁', '깊은 밤'];
  var ACT = [
    '혼자 다 하지 말고 같이 할 사람을 붙여. 동업, 스터디, 모임. 사람이 모일수록 ',
    '머릿속에만 두지 말고 꺼내. 말하고, 쓰고, 만들고, 올려. 밖으로 낼수록 ',
    '돈 흐름을 직접 만져. 가계부, 견적, 가격표. 숫자를 들여다볼수록 ',
    '책임 있는 자리를 피하지 마. 직함, 마감, 약속. 틀이 생길수록 ',
    '배워. 자격증, 공부, 스승. 배움이 쌓일수록 '
  ];
  var LIFE = [
    { c:'초록 · 청록', d:'동쪽', t:'오전 5~9시', f:'신맛, 푸른 채소', p:'숲길, 공원, 화분 곁' },
    { c:'빨강 · 주황', d:'남쪽', t:'오전 9시~오후 1시', f:'쓴맛, 따뜻한 차', p:'햇볕 드는 창가, 밝은 조명' },
    { c:'노랑 · 베이지', d:'가운데 · 집 안', t:'환절기, 오후 1~3시', f:'단맛, 뿌리채소', p:'흙길, 도자기, 텃밭' },
    { c:'흰색 · 은색', d:'서쪽', t:'오후 3~7시', f:'매운맛, 흰 음식', p:'정돈된 책상, 금속 소품' },
    { c:'검정 · 남색', d:'북쪽', t:'밤 9시~새벽 1시', f:'짠맛, 물 많이', p:'물가, 욕조, 비 오는 날 산책' }
  ];
  function dayGz(Y, M, D){   /* 그날 일진(엔진 jd 대신 율리우스 적일 직접 계산: 2000-01-01 = 戊午) */
    var a = Math.floor((14 - M) / 12), y = Y + 4800 - a, m = M + 12 * a - 3;
    var jdn = D + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
    var d60 = ((jdn + 49) % 60 + 60) % 60;
    return { s:d60 % 10, b:d60 % 12, name:SK[d60 % 10] + BK[d60 % 12], hanja:SH[d60 % 10] + BH[d60 % 12], els:[se(d60 % 10), BR_EL[d60 % 12]] };
  }

  /* r = MS.calc 결과, o = { name, year, today:{y,m,d} } */
  function story(r, o){
    o = o || {};
    var B = build(r, o), P = r.pillars, d = P.day.stem, dEl = r.dEl, cnt = r.cnt;
    var rel = function(e){ return ((e - dEl) % 5 + 5) % 5; };
    var nm = o.name || '너', Y = o.year || 2027, Yp = yearP(Y);
    var hid = B.hidden, focus = B.focus, miss = B.missing;
    var keys = ['year','month','day','hour'];
    var eight = keys.map(function(k){ var p = P[k]; return p ? [{ h:SH[p.stem], e:se(p.stem) }, { h:BH[p.br], e:BR_EL[p.br] }] : [{ h:'?', e:-1 }, { h:'?', e:-1 }]; });
    var hb = P.hour ? P.hour.br : -1;
    var born = (hb > -1 ? HOUR_W[hb] : '어느 날') + ',';

    /* 1장 */
    var ch1 = {
      n:1, t:STEM[d][0], big:SH[d], cap:'너를 나타내는 글자 · ' + SK[d] + EL[dEl] + '(' + SH[d] + ELH[dEl] + ')',
      lines:STEM_STORY[d].slice(),
      last:miss.length ? '근데 이 ' + STEM[d][0] + ', 비어 있는 자리가 ' + ['','하나','두 개','세 개','네 개'][miss.length] + ' 있어.' : '근데 이 ' + STEM[d][0] + ', 유난히 가벼운 자리가 하나 있어.',
      cta:miss.length ? '비어 있는 자리 보기' : '가벼운 자리 보기'
    };
    /* 2장 */
    var max = Math.max.apply(null, cnt), rich = [0,1,2,3,4].filter(function(e){ return cnt[e] === max && max >= 3; });
    var NUM = ['','하나','둘','셋','넷','다섯','여섯','일곱','여덟'];
    var weakE = miss.length ? miss : [focus];
    var ch2 = {
      n:2, t:miss.length ? '비어 있는 ' + ['','한','두','세','네'][miss.length] + ' 자리' : '가장 가벼운 자리',
      slots:[0,1,2,3,4].map(function(e){ return { h:ELH[e], w:ELW[e], n:cnt[e], hid:!!(hid && hid.e === e), empty:!cnt[e] && !(hid && hid.e === e) }; }),
      lines:[
        rich.length ? j(listK(rich.map(function(e){ return ELW[e]; })), '은', '는') + ' ' + NUM[max] + (rich.length > 1 ? '씩' : '') + ', 넘치게 받았어.' : '빈 자리 말고는 고르게 들어 있어.',
        miss.length ? '그런데 ' + j(listK(miss.map(function(e){ return ELW[e]; })), '이', '가') + ' 하나도 없어.' : '그런데 ' + j(ELW[focus], '이', '가') + ' 딱 ' + NUM[cnt[focus]] + '이야.'
      ],
      mean:weakE.slice(0, 2).map(function(e){ return { w:ELW[e], m:REL_SHORT[rel(e)] }; }),
      feel:'그래서 늘 뭔가 비어 있는 느낌이었지?',
      tease:B.steps[1].say[0] + ' 끝까지 따라와. 이따 다시 짚어 줄게.'
    };
    /* 3장: 맞히기 */
    var asks = B.steps.filter(function(s){ return s.ask; }).map(function(s){ return s.say[s.say.length - 1]; });
    var ord = [4,1,2,3,0], best = -1, bestN = -1;
    ord.forEach(function(rl){ var e = (dEl + rl) % 5; if (cnt[e] > bestN){ bestN = cnt[e]; best = rl; } });
    var bestE = (dEl + best) % 5;
    var labels = [SK[d] + EL[dEl] + ' 일간', ELW[bestE] + '(' + REL_NAME[best] + ') ' + NUM[cnt[bestE]], miss.length ? '없는 ' + ELW[weakE[0]] + '(' + REL_NAME[rel(weakE[0])] + ')' : '적은 ' + ELW[weakE[0]] + '(' + REL_NAME[rel(weakE[0])] + ')'];
    var ch3 = { n:3, t:'너부터 맞혀 볼게', asks:asks.map(function(a, i){ return { k:labels[i] || '', t:a }; }),
      wl:'좋아. 하나 더 심어 둘게. 네 재물 그릇 크기, 다섯 칸짜리 숫자로 나와 있어. 근데 그건 이따 보여 줄게.' };
    /* 4장 */
    var halfStep = B.steps.filter(function(s){ return s.half !== undefined; })[0];
    var yStep = B.steps.filter(function(s){ return s.plant === 2; })[0];
    var y3e = /쏟아져|들어와\./.test(yStep.say[0]) ? (function(){ var x = miss.filter(function(e){ return Yp.els.indexOf(e) > -1; }); return x.length ? x[0] : se(Yp.s); })() : se(Yp.s);
    var REL_NOUN = ['네 편', '재능', '돈', '자리', '기댈 언덕'];
    var dw = B.daeun, dwNow = dw && r.ageK >= dw.age, fw = ELW[focus];
    var dwLine = dw ? (dwNow ? '그리고 ' + dw.age + '세에 시작된 대운(' + SH[dw.stem] + BH[dw.br] + ')에서 그 ' + j(fw, '이', '가') + (hid ? ' 처음 땅 위로 올라왔어.' : ' 밖에서 들어와 있어.') + ' 요즘 뭔가 달라졌다면 그거야.'
        : dw.age + '세에 시작하는 대운(' + SH[dw.stem] + BH[dw.br] + ')에서 그 ' + j(fw, '이', '가') + (hid ? ' 땅 위로 올라와.' : ' 밖에서 들어와.') + ' 그때 판이 바뀌어.')
      : (Yp.els.indexOf(focus) > -1 ? Y + '년엔 그 ' + j(fw, '이', '가') + ' 밖에서도 들어와. 그래서 내년이 중요해.' : '');
    var ch4Lines = (hid ? [
        '너한테 ' + j(fw, '은', '는') + ' ' + j(REL_SHORT[rel(focus)], '이라고', '라고') + ' 했지?',
        j(REL_NOUN[rel(focus)], '이', '가') + ' 없는 사주가 아니야.', '땅속에 묻어 두고 안 꺼낸 사주야.', dwLine
      ] : [
        j(fw, '은', '는') + ' 원국에 진짜 없어. 너한테 ' + j(fw, '은', '는') + ' ' + j(REL_SHORT[rel(focus)], '이라고', '라고') + ' 했지?',
        j(REL_NOUN[rel(focus)], '이', '가') + ' 없다는 게 아니야.', '밖에서 데려와야 하는 사주라는 거야.', dwLine
      ]).filter(Boolean);
    var ch4 = {
      n:4, t:hid ? BK[hid.br] + '(' + BH[hid.br] + ') 속의 ' + ELW[hid.e] : j(ELW[focus], '이', '가') + ' 들어오는 때',
      jj:hid ? { br:BH[hid.br], brK:BK[hid.br], k:{ year:'태어난 해', month:'태어난 달', day:'태어난 날', hour:'태어난 시' }[hid.k], st:JIJANG[hid.br].map(function(s){ return { h:SH[s], k:SK[s] + EL[se(s)], on:s === hid.st, w:ELW[se(s)] }; }) } : null,
      lines:ch4Lines,
      reveal:hid ? ELW[hid.e] : ELW[focus],
      meanLine:'너한테 ' + j(ELW[focus], '은', '는') + ' ' + j(REL_SHORT[rel(focus)], '이라고', '라고') + ' 했지?',
      next:'그럼 어떻게 꺼내냐고? 그리고 ' + Y + '년에 너한테 오는 ' + j(ELW[y3e], '은', '는') + '… 이건 다음 장에서.',
      yTease:yStep.say[0]
    };
    /* 5장 (첫 비밀 풀이): 숨은 기운 꺼내는 법 */
    var gen = (focus + 4) % 5, L = LIFE[focus];
    var helpY = Yp.els.indexOf(focus) > -1 || Yp.els.indexOf(gen) > -1;
    var ch5 = { n:5, t:(hid ? '숨은 ' : '없는 ') + j(ELW[focus], '을', '를') + (hid ? ' 꺼내는 법' : ' 채우는 법'),
      lines:[
        '약속한 거 마저 풀어 줄게.',
        hid ? '네 안의 ' + j(ELW[focus], '은', '는') + ' ' + BK[hid.br] + '(' + BH[hid.br] + ') 속에 묻혀 있어. 땅을 파야 나와.' : '너한테 ' + j(ELW[focus], '은', '는') + ' 원국에 없어. 밖에서 데려와야 해.',
        '열쇠는 ' + j(REL_KEY[rel(gen)], '이야', '야') + '. ' + j(ELW[gen], '이', '가') + ' ' + j(ELW[focus], '을', '를') + ' 키우는 구조거든.',
        ACT[rel(gen)] + j(ELW[focus], '이', '가') + ' 올라와.',
        helpY ? Y + '년(' + Yp.name + ')엔 ' + j(ELW[focus], '을', '를') + ' 키우는 기운이 밖에서 들어와. 꺼내기 가장 좋은 해야.' : Y + '년엔 밖에서 도와주진 않아. 그래서 아래 습관이 더 중요해.',
        dw ? (dwNow ? '지금 지나는 ' + dw.age + '세 대운(' + dw.name + ')에 ' + j(fw, '이', '가') + (hid ? ' 이미 올라와 있어.' : ' 이미 들어와 있어.') + ' 지금 습관을 들이는 사람만 그걸 써.' : dw.age + '세 대운(' + dw.name + ')에서 ' + j(fw, '이', '가') + (hid ? ' 땅 위로 올라와.' : ' 밖에서 들어와.') + ' 그때까지 습관을 들여 둔 사람만 그걸 써.') : '',
        '없는 게 아니라 안 꺼낸 거였어. 이제 꺼내.'
      ].filter(Boolean),
      life:[['색', L.c], ['방향', L.d], ['시간', L.t], ['음식', L.f], ['곁에 둘 곳', L.p]] };
    /* 7장 (2027) */
    var good = y3e === r.yong || y3e === r.hee;
    var ch7 = { n:7, t:Y + ' ' + Yp.name + '년, ' + ELW[y3e] + '의 정체',
      lines:[
        (function(){ var bothY = Yp.els.indexOf(y3e) > -1 && yearP(Y - 1).els.indexOf(y3e) > -1 && miss.indexOf(y3e) > -1;
          return bothY ? (Y - 1) + ', ' + Y + ' 두 해 연속, 평생 없던 ' + j(ELW[y3e], '이', '가') + ' 쏟아져 들어와.' : miss.indexOf(y3e) > -1 ? Y + '년, 평생 없던 ' + j(ELW[y3e], '이', '가') + ' 들어와.' : Y + '년엔 ' + ELW[y3e] + '의 기운이 세게 들어와.'; })(),
        good ? '결론부터 말할게. 이 ' + j(ELW[y3e], '은', '는') + ' 너한테 약이야. 네 사주가 기다리던 기운이거든.' : '결론부터 말할게. 이 ' + j(ELW[y3e], '은', '는') + ' 반은 기회, 반은 숙제야. 받는 법을 알아야 약이 돼.',
        '너한테 ' + j(ELW[y3e], '은', '는') + ' ' + j(REL_SHORT[rel(y3e)], '이야', '야') + '. 그러니까 ' + Y + '년은 ' + j(REL_YEAR[rel(y3e)], '이', '가') + ' 몰려오는 해야.',
        good ? '이 해엔 망설이지 마. 들어오는 걸 받는 쪽이 이겨.' : '이 해엔 서두르지 마. 들어온다고 다 잡으면 체해.'
      ] };
    /* 오늘의 한 쪽 */
    var T = o.today ? dayGz(o.today.y, o.today.m, o.today.d) : null, today = null;
    if (T){
      var tf = T.els.indexOf(focus) > -1, te = se(T.s), tr = rel(te);
      today = { gz:T, hanja:T.hanja, name:T.name, el:te,
        head:tf ? '오늘은 ' + ELW[focus] + '의 날이야.' : '오늘은 ' + ELW[te] + '의 날이야.',
        line:tf ? (hid ? '네 안에 숨어 있던 ' + j(ELW[focus], '이', '가') + ' 하루 동안 밖으로 나와.' : '너한테 없던 ' + j(ELW[focus], '이', '가') + ' 하루 동안 들어와.') : '너한테 ' + j(ELW[te], '은', '는') + ' ' + j(REL_SHORT[tr], '이야', '야') + '. 오늘은 그 기운이 세.',
        tip:[
          '혼자 끙끙대던 일, 오늘은 사람한테 털어놔. 같이 하면 풀려.',
          '미뤄 둔 말, 글, 제안. 오늘은 밖으로 꺼내기 좋은 날이야.',
          '미뤄 둔 견적, 정산, 돈 얘기. 오늘 꺼내면 손해 안 봐.',
          '맡은 일 마무리, 약속 지키기. 오늘 한 건 이름으로 남아.',
          '읽다 만 책, 듣다 만 강의. 오늘 머리에 잘 붙어.'
        ][tf ? rel(focus) : tr],
        life:LIFE[tf ? focus : te] };
    }
    /* 잠금 미리보기(문장 중간에서 끊음) — 이야기 말투(나무·불·흙·쇠·물) */
    var lock = [
      { t:(hid ? '숨은 ' : '없는 ') + j(fw, '을', '를') + (hid ? ' 꺼내는' : ' 채우는') + ' 열쇠는 ' + j(REL_KEY[rel(gen)], '이야', '야') + '. ' + j(ELW[gen], '이', '가') + ' ' + j(fw, '을', '를') + ' 키우는 구조라서, ' + Y + '년엔 특히' },
      { t:'네 재물 그릇은 다섯 칸 중 ', blank:true, t2:'칸. 크기보다 문제는 새는 구멍인데, 그게' },
      { t:Y + ' ' + Yp.name + '년의 ' + j(ELW[y3e], '은', '는') + ' 너한테' }
    ];
    /* 이야기 지도 12장 */
    var map = [
      { n:1, t:ch1.t }, { n:2, t:ch2.t }, { n:3, t:ch3.t }, { n:4, t:ch4.t },
      { n:5, t:ch5.t, tz:lock[0].t, tier:'secret' },
      { n:6, t:'재물 그릇은 몇 칸', tz:'크기보다 문제는 새는 구멍인데, 그게', tier:'secret', item:'wl' },
      { n:7, t:Y + ', ' + ELW[y3e] + '의 정체', tz:lock[2].t, tier:'secret', item:'ny' },
      { n:8, t:'대운 10년, 판이 바뀌는 때', tz:(r.curDaeun ? '지금 ' + r.curDaeun.name + ' 대운은 ' : '') + '네 판이 바뀌는 해가', tier:'full', item:'du' },
      { n:9, t:'인연이 오는 해와 달', tz:'인연이 가장 가까운 해는', tier:'full', item:'lv' },
      { n:10, t:'나를 돕는 사람, 조심할 사람', tz:'너를 끌어올릴 사람의 띠는', tier:'full', item:'gw' },
      { n:11, t:'전생이 남긴 숙제', tz:'네가 전생에 하다 만 일이', tier:'full', soon:true },
      { n:12, t:'느루의 편지 · 너에게', tz:nm + '에게. 천 년을 걸어 오면서', tier:'full', item:'ez' }
    ];
    return { B:B, lock:lock, eight:eight, born:born, img:STEM[d][0], ch:[ch1, ch2, ch3, ch4], ch5:ch5, ch7:ch7, map:map, today:today, y3e:y3e, focusW:ELW[focus] };
  }

  return { build:build, story:story, dayGz:dayGz, josa:j, jong:jong };
})();
if (typeof module !== 'undefined') module.exports = REVEAL;
