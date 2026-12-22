/* 서버 공통: Supabase(REST) · 로그인 세션 쿠키 · 응답 헬퍼
   환경변수 (Vercel)
     SUPABASE_URL, SUPABASE_SERVICE_KEY      DB. service_role 키는 서버에서만 쓴다(브라우저로 절대 보내지 않음)
     SESSION_SECRET                          세션 쿠키 서명용 임의 문자열(32자 이상)
     KAKAO_REST_KEY, KAKAO_CLIENT_SECRET     카카오 로그인 (CLIENT_SECRET 은 콘솔에서 켰을 때만)
     KAKAO_ADMIN_KEY                         (선택) 탈퇴 시 카카오 연결 끊기
     KAKAO_JS_KEY                            (선택) 카카오톡 카드 공유 버튼 (콘솔 > 앱 키 > JavaScript 키)
     NAVER_CLIENT_ID, NAVER_CLIENT_SECRET    (선택) 네이버 로그인
     RESEND_API_KEY, MAIL_FROM               (선택) 이메일 인증번호 로그인. supabase/002_email_login.sql 을 먼저 실행. MAIL_FROM 예: 우니조아 <login@woonijoa.com>
     COUPON_OFF                              1 이면 출시 기념 첫 결제 할인을 끈다
     EVENT_FROM, EVENT_TO                    새해 복주머니 이벤트 기간(ISO, 기본 2026-12-14 ~ 2027-01-31 KST)
     TOSS_CLIENT_KEY, TOSS_SECRET_KEY        토스페이먼츠 (API 개별 연동 키 · test_ck_ / test_sk_ 로 시작하면 테스트 결제)
     PAY_PROVIDER                            toss 이면 포트원 키가 있어도 토스를 쓴다(토스 심사 기간용). 비우면 예전처럼 포트원 우선
     PORTONE_STORE_ID, PORTONE_CHANNEL_KEY, PORTONE_API_SECRET   포트원 V2 (둘 다 있으면 포트원 우선, PAY_PROVIDER=toss 가 아니면). PORTONE_TEST=1 이면 테스트 채널이라 항상 켜짐
     PORTONE_KAKAOPAY_CHANNEL_KEY            (선택) 카카오페이 채널 키. 있으면 결제 버튼이 '카드 / 카카오페이' 둘로 나뉜다. PORTONE_CHANNEL_KEY 는 카드(KPN 등) 채널
     PAY_LIVE                                실결제 스위치. 라이브 키(live_ck_)는 PAY_LIVE=1 이고 개업일(2026-12-04 KST) 이후일 때만 켜진다. 테스트 키는 항상 켜짐
     OWNER_KEY                               (선택) 운영자 계정 열쇠. 로그인한 채로 /?owner=열쇠 로 한 번 들어오면 그 기기에서 모든 콘텐츠가 결제 없이 열린다
     PAY_OFF                                 비상 스위치. 1 이면 키가 있어도 결제를 전부 '준비 중'으로 되돌린다
   하나라도 비어 있으면 그 기능만 꺼지고, 앱은 예전처럼 기기 저장 모드로 동작한다. */
const crypto = require('crypto');

const E = process.env;
const PAY_OPEN_AT = Date.parse('2026-12-04T00:00:00+09:00');   /* 개업일(사업자등록) 전에는 실결제 금지 */
const CONF = {
  db: !!(E.SUPABASE_URL && E.SUPABASE_SERVICE_KEY && E.SESSION_SECRET),
  get kakao(){ return this.db && !!E.KAKAO_REST_KEY; },
  get google(){ return this.db && !!(E.GOOGLE_CLIENT_ID && E.GOOGLE_CLIENT_SECRET); },
  get naver(){ return this.db && !!(E.NAVER_CLIENT_ID && E.NAVER_CLIENT_SECRET); },
  get email(){ return this.db && !!E.RESEND_API_KEY && E.EMAIL_LOGIN !== '0'; },
  get toss(){ return this.db && !!(E.TOSS_CLIENT_KEY && E.TOSS_SECRET_KEY); },
  /* 결제가 열려 있는가 — 화면(me.js 의 cfg.pay.on)과 주문 API(pay.js)가 이 한 곳만 본다.
     키가 있고, 비상 스위치(PAY_OFF)가 꺼져 있고, 테스트 키이거나(돈이 안 나감) 라이브 키 + PAY_LIVE=1 + 개업일 이후일 때만 true */
  /* PAY_PROVIDER=toss 이면 포트원 키가 있어도 토스 결제창을 쓴다(토스 심사용 테스트 결제). 포트원 설정은 지우지 않고 그대로 둔다 */
  get portone(){ return this.db && E.PAY_PROVIDER !== 'toss' && !!(E.PORTONE_STORE_ID && E.PORTONE_CHANNEL_KEY && E.PORTONE_API_SECRET); },
  get provider(){ return this.portone ? 'portone' : this.toss ? 'toss' : null; },
  get payTest(){ return this.portone ? E.PORTONE_TEST === '1' : /^test_/.test(E.TOSS_CLIENT_KEY || ''); },
  /* 2026-12-15 소율: 예전 앱(/old/)의 결제(api/pay.js a=order)는 테스트 결제일 때만 연다.
     실결제(PAY_LIVE=1)로 바꾸면 예전 앱 판매는 자동으로 닫힌다. 다시 열려면 OLD_SALE=1. 개편판(a=v2order)은 상관없음 */
  get oldSale(){ return this.pay && (this.payTest || E.OLD_SALE === '1'); },
  get pay(){
    if (!this.provider || E.PAY_OFF === '1') return false;
    if (this.payTest) return true;
    return E.PAY_LIVE === '1' && Date.now() >= PAY_OPEN_AT;
  }
};

/* ---- Supabase PostgREST ---- */
async function db(path, opt = {}){
  const r = await fetch(E.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/' + path, {
    method: opt.method || 'GET',
    headers: Object.assign({
      apikey: E.SUPABASE_SERVICE_KEY,
      Authorization: 'Bearer ' + E.SUPABASE_SERVICE_KEY,
      'Content-Type': 'application/json',
      Prefer: opt.prefer || 'return=representation'
    }, opt.headers || {}),
    body: opt.body !== undefined ? JSON.stringify(opt.body) : undefined
  });
  const txt = await r.text();
  let data = null; try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
  if (!r.ok){ const err = new Error('db ' + r.status + ' ' + (data && data.message || txt).slice(0, 200)); err.status = r.status; throw err; }
  return data;
}
const rpc = (fn, args) => db('rpc/' + fn, { method: 'POST', body: args });
const one = async (path) => { const a = await db(path); return Array.isArray(a) ? a[0] || null : a; };

/* ---- 세션 쿠키: base64url(JSON).HMAC ---- */
const COOKIE = 'wj_s', MAX_AGE = 60 * 24 * 3600;
const b64u = b => Buffer.from(b).toString('base64url');
const sign = s => crypto.createHmac('sha256', E.SESSION_SECRET).update(s).digest('base64url');
function makeSession(uid){ const p = b64u(JSON.stringify({ u: uid, e: Date.now() + MAX_AGE * 1000 })); return p + '.' + sign(p); }
function readCookies(req){
  const o = {}; (req.headers.cookie || '').split(/;\s*/).forEach(kv => { const i = kv.indexOf('='); if (i > 0) o[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1)); });
  return o;
}
function sessionUid(req){
  if (!CONF.db) return null;
  const c = readCookies(req)[COOKIE]; if (!c) return null;
  const [p, s] = c.split('.');
  if (!p || !s) return null;
  const want = sign(p);
  if (want.length !== s.length || !crypto.timingSafeEqual(Buffer.from(want), Buffer.from(s))) return null;
  try { const o = JSON.parse(Buffer.from(p, 'base64url').toString()); return o.e > Date.now() ? o.u : null; } catch (e) { return null; }
}
function isLocal(req){ return /^(localhost|127\.)/.test(req.headers.host || ''); }
function cookie(req, name, val, maxAge){
  return name + '=' + encodeURIComponent(val) + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + maxAge + (isLocal(req) ? '' : '; Secure');
}
function addCookie(res, c){ const prev = res.getHeader('Set-Cookie'); res.setHeader('Set-Cookie', prev ? [].concat(prev, c) : c); }
const setSession = (req, res, uid) => addCookie(res, cookie(req, COOKIE, makeSession(uid), MAX_AGE));
const clearSession = (req, res) => { addCookie(res, cookie(req, COOKIE, '', 0)); addCookie(res, cookie(req, PIC_COOKIE, '', 0)); };

/* ---- 프로필 사진(2026-12-22): 소셜 계정 사진 '주소'만 이 기기 쿠키에 둔다(DB 저장 안 함, 로그아웃하면 삭제).
   카카오·네이버·구글 이미지 서버의 https 주소만 받고, 누구 것인지 계정으로 묶는다 ---- */
const PIC_COOKIE = 'wj_pic';
const PIC_HOST = /(^|\.)(googleusercontent\.com|kakaocdn\.net|pstatic\.net)$/;
function cleanPic(u){
  try { const x = new URL(String(u || '')); if (!/^https?:$/.test(x.protocol) || x.port || x.username || !PIC_HOST.test(x.hostname)) return ''; x.protocol = 'https:'; return x.href.length <= 600 ? x.href : ''; } catch (e) { return ''; }
}
function setPic(req, res, uid, u){ const p = cleanPic(u); addCookie(res, cookie(req, PIC_COOKIE, p ? sha(uid).slice(0, 16) + '.' + b64u(p) : '', p ? MAX_AGE : 0)); }
function getPic(req, uid){ const [h, p] = String(readCookies(req)[PIC_COOKIE] || '').split('.'); return p && h === sha(uid).slice(0, 16) ? cleanPic(Buffer.from(p, 'base64url').toString()) || null : null; }

/* ---- 운영자 계정: OWNER_KEY 를 아는 사람이 로그인한 채로 한 번 열쇠를 넣으면, 그 계정+기기에 1년짜리 서명 쿠키를 준다.
   열쇠를 바꾸면(OWNER_KEY 교체) 예전 쿠키는 전부 무효 ---- */
const OWNER_COOKIE = 'wj_o', OWNER_UNTIL = Date.parse('2099-12-31T00:00:00+09:00');
const ownerSig = uid => sign('owner:' + uid + ':' + sha(E.OWNER_KEY || '').slice(0, 12));
function isOwner(req, uid){
  if (!E.OWNER_KEY || !uid || !E.SESSION_SECRET) return false;
  const c = readCookies(req)[OWNER_COOKIE], want = ownerSig(uid);
  return !!c && c.length === want.length && crypto.timingSafeEqual(Buffer.from(c), Buffer.from(want));
}
function ownerKeyOk(k){
  const a = Buffer.from(String(k || '')), b = Buffer.from(String(E.OWNER_KEY || ''));
  return !!E.OWNER_KEY && a.length === b.length && crypto.timingSafeEqual(a, b);
}
const setOwner = (req, res, uid) => addCookie(res, cookie(req, OWNER_COOKIE, ownerSig(uid), 365 * 86400));
const clearOwner = (req, res) => addCookie(res, cookie(req, OWNER_COOKIE, '', 0));

/* ---- 기타 ---- */
function origin(req){
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const proto = req.headers['x-forwarded-proto'] || (isLocal(req) ? 'http' : 'https');
  return proto + '://' + host;
}
function kstDay(t){ const d = new Date((t || Date.now()) + 9 * 3600e3); return d.toISOString().slice(0, 10); }
function send(res, code, obj){ res.statusCode = code; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(obj)); }
function redirect(res, url){ res.statusCode = 302; res.setHeader('Location', url); res.setHeader('Cache-Control', 'no-store'); res.end(); }
async function body(req){
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string'){ try { return JSON.parse(req.body); } catch (e) { return {}; } }
  return await new Promise(ok => { let s = ''; req.on('data', c => { s += c; if (s.length > 4e5) req.destroy(); }); req.on('end', () => { try { ok(JSON.parse(s || '{}')); } catch (e) { ok({}); } }); req.on('error', () => ok({})); });
}
/* 같은 사이트에서 온 요청만 (CSRF 방지: 쿠키 로그인 + 상태 변경 요청) */
function sameOrigin(req){
  const o = req.headers.origin; if (!o) return true;   /* 같은 출처 GET/폼 이동은 Origin 이 없을 수 있다 */
  try { return new URL(o).host === (req.headers['x-forwarded-host'] || req.headers.host); } catch (e) { return false; }
}
const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex');

module.exports = { setPic, getPic, CONF, db, rpc, one, sessionUid, setSession, clearSession, origin, kstDay, send, redirect, body, sameOrigin, sha, readCookies, cookie, addCookie, isOwner, ownerKeyOk, setOwner, clearOwner, OWNER_UNTIL };
