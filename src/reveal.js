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

  return { build:build, josa:j };
})();
if (typeof module !== 'undefined') module.exports = REVEAL;
