/* ================= 글 내용 검사: 반복·자모·무의미 글자 막기 =================
   - 꿈 이야기, 우니에게 묻기 질문처럼 '결제·질문권을 쓰는 글'에 쓴다
   - 앱(src/app.js)과 서버(api/dream.js, api/chat.js)가 같은 규칙을 쓴다. 바꿀 땐 이 파일 하나만
   - 막는 것: ㅋㅋㅋㅋ·ㅏㅏ 같은 낱자모, 아아아아·하하하하 같은 반복, 엄마엄마엄마 같은 덩어리 반복,
             킈·븨 같은 거의 안 쓰는 글자 여러 개, 글자 종류가 너무 적은 글, asdf 같은 한글 없는 글
   - 돌려주는 값: 문제가 없으면 '', 있으면 사용자에게 그대로 보여 줄 안내 문장 */
var TXT = (function(){
  var JAMO = /[ᄀ-ᇿㄱ-ㆎ]/g;
  var SYL = /[가-힣]/g;
  /* 받침 없이 'ㅢ'를 쓰는 글자 중 실제로 자주 쓰는 건 의·희·늬·씌·띄·틔 정도. 나머지(킈·븨·즤…)는 키보드 막치기에서 주로 나온다 */
  var UI_OK = { 0x110B:1, 0x1112:1, 0x1102:1, 0x110A:1, 0x1104:1, 0x1110:1 };
  function rare(c){
    var n = c.charCodeAt(0) - 0xAC00; if (n < 0 || n > 11171) return false;
    var cho = 0x1100 + Math.floor(n / 588), jung = Math.floor((n % 588) / 28);
    return jung === 19 && !UI_OK[cho];   /* 19 = ㅢ */
  }
  function junk(text, o){
    o = o || {};
    var what = o.what || '내용을';   /* 조사까지: '꿈 이야기를', '질문을' */
    var raw = String(text || '');
    var s = raw.replace(/[\s.,!?~…·'"“”‘’()\[\]{}\-_=+*^;:/\\|<>@#$%&`]+/g, '');   /* 띄어쓰기·문장부호는 빼고 본다 */
    if (!s) return '';
    var jamo = (s.match(JAMO) || []).length;
    if (jamo >= 3 || (jamo && jamo / s.length > 0.2)) return 'ㅋㅋ, ㅏ처럼 자음이나 모음만 있는 글자는 빼고 ' + what + ' 문장으로 적어 주세요.';
    if (/(.)\1{3,}/.test(s)) return '같은 글자를 여러 번 반복한 부분이 있어요. ' + what + ' 문장으로 적어 주세요.';
    if (/(.{2,4})\1{2,}/.test(s)) return '같은 말을 여러 번 반복한 부분이 있어요. ' + what + ' 문장으로 적어 주세요.';
    var syl = s.match(SYL) || [];
    var r = syl.filter(rare).length;
    if (r >= 2 || (r && r / Math.max(1, syl.length) > 0.15)) return '알아보기 어려운 글자가 섞여 있어요. ' + what + ' 문장으로 적어 주세요.';
    var minSyl = o.minSyl || 3;
    if (syl.length < minSyl) return what + ' 한글 문장으로 적어 주세요.';
    var uniq = {}; syl.forEach(function(c){ uniq[c] = 1; });
    var u = Object.keys(uniq).length;
    if (syl.length >= 8 && (u < 5 || u / syl.length < 0.34)) return '비슷한 글자만 이어져 있어요. ' + what + ' 문장으로 적어 주세요.';
    return '';
  }
  return { junk:junk };
})();
if (typeof module !== 'undefined') module.exports = TXT;
