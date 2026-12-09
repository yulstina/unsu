/* 우니조아 개편판(v2) — 2027 내 운 점수.
   같은 함수를 브라우저(순위 화면)와 scripts/v2-rank.js(1940~2010년 전체 분포 → rank.json)가 쓴다.
   점수는 '이 사람 원국에 2027 정미년(丁未)이 무엇으로 들어오는가'만으로 정해지는 결정값이다.
   순위는 분포 표에서 찾는다 → "1940~2010년에 태어난 모든 생일·시간과 비교" 문구가 사실이 된다. */
var V2SCORE = (function(){
  var Y_STEM = 3, Y_BR = 7;               /* 2027 = 丁未 */
  var STEM_EL = [0,0,1,1,2,2,3,3,4,4];
  var BR_EL = [4,2,0,0,2,1,1,2,3,3,2,4];
  var BR_MAIN = [9,5,0,1,4,2,3,5,6,7,4,8];   /* 지지 본기 천간 */
  function mod(a, n){ return ((a % n) + n) % n; }
  function grp(dayStem, stem){ return mod(STEM_EL[stem] - STEM_EL[dayStem], 5); }   /* 0비겁 1식상 2재 3관 4인 */
  function rel(a, b){
    if ((a + b) % 12 === 1) return 'hap';
    if (a !== b && a % 4 === b % 4) return 'samhap';
    if (mod(a - b, 12) === 6) return 'chung';
    return 'none';
  }
  function clamp(v){ return Math.max(5, Math.min(99, Math.round(v))); }
  /* r = MS.calc 결과, gender 'F'|'M' */
  function score(r, gender){
    var ds = r.pillars.day.stem, db = r.pillars.day.br;
    var gS = grp(ds, Y_STEM), gB = grp(ds, BR_MAIN[Y_BR]);
    var elS = STEM_EL[Y_STEM], elB = BR_EL[Y_BR];
    var weak = /신약/.test(r.strength), strong = /신강/.test(r.strength);
    var dr = rel(db, Y_BR);
    var yongHit = (elS === r.yong ? 1 : 0) + (elB === r.yong ? 1 : 0);
    var heeHit = (elS === r.hee ? 1 : 0) + (elB === r.hee ? 1 : 0);
    var cnt = r.cnt || [0,0,0,0,0];
    /* 재물 */
    var w = 45;
    if (gS === 2) w += 18; if (gB === 2) w += 14;
    if (gS === 1) w += 9; if (gB === 1) w += 7;
    if (weak && (gS === 2 || gB === 2)) w -= 10;
    if (strong && (gS === 2 || gB === 2)) w += 8;
    if (strong && (gS === 0 || gB === 0)) w -= 8;
    w += yongHit * 10 + heeHit * 5;
    if (dr === 'chung') w -= 9; else if (dr === 'hap' || dr === 'samhap') w += 4;
    /* 연애: 여성은 관성, 남성은 재성이 인연의 별 */
    var star = gender === 'M' ? 2 : 3;
    var l = 40;
    if (gS === star) l += 20; if (gB === star) l += 14;
    if (dr === 'hap') l += 16; else if (dr === 'samhap') l += 11; else if (dr === 'chung') l -= 12;
    if ([0,4,6,10].indexOf(db) > -1 && db === 6) l += 4;   /* 午 일지: 午未 합과 같은 결 (가산 작게) */
    l += yongHit * 6 + heeHit * 3;
    /* 건강: 2027 기운(화·토)이 내 원국의 모자란 기운을 채우면 +, 넘치는 기운을 더하면 − */
    var h = 55;
    [elS, elB].forEach(function(e){ if (cnt[e] === 0) h += 13; else if (cnt[e] === 1) h += 6; else if (cnt[e] >= 4) h -= 12; else if (cnt[e] === 3) h -= 5; });
    h += yongHit * 8 + heeHit * 4;
    if (dr === 'chung') h -= 12;
    return { money: clamp(w), love: clamp(l), health: clamp(h), why: { gS: gS, gB: gB, dr: dr, yongHit: yongHit } };
  }
  /* table: 각 영역의 점수 분포 [{score: 누적비율}] — 상위 몇 %인지 */
  function topPct(table, key, s){
    var t = table[key]; if (!t) return null;
    var above = 0; for (var k in t) if (+k > s) above += t[k];
    var same = t[s] || 0;
    return Math.max(1, Math.min(99, Math.round((above + same / 2) * 100)));
  }
  return { score: score, topPct: topPct };
})();
if (typeof module !== 'undefined') module.exports = V2SCORE;
