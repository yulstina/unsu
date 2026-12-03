/* POST /api/coins  { kind, n, why, key, item }
   - 적립(kind ∈ EARN): 서버가 정한 양만, 하루 한도 안에서. 광고 보상(ad)은 AD_COIN_ON 일 때만
   - 사용(kind = 'spend', item = '상품:대상'): 서버 가격표(PRICES)로 차감 (무료 엽전부터).
     item 이 구매 기록 키가 된다 → 같은 상품을 두 번 보내도 한 번만 차감되고 원장에 무엇을 샀는지 남는다.
     브라우저가 보낸 n 이 서버 가격과 다르면(옛 화면·조작) 차감하지 않고 'price' 로 돌려보낸다
   key 는 같은 적립이 두 번 전송돼도 한 번만 반영되도록 브라우저가 만든 값 */
const S = require('./_lib/srv');
const crypto = require('crypto');
const { EARN, PRICES, WON, AD_COIN_ON, PASS_DREAM_MAX, SPEND_MAX, eventOn, bokPrize } = require('./_lib/shop');
const { passUntil } = require('./_lib/pass');
const ITEM_RE = /^([a-z]+):?([^\s]{0,100})$/;

module.exports = async (req, res) => {
  if (req.method !== 'POST' || !S.sameOrigin(req)) return S.send(res, 405, { ok: false });
  const uid = S.sessionUid(req); if (!uid) return S.send(res, 401, { ok: false, err: 'login' });
  const b = await S.body(req);
  const kind = String(b.kind || ''), why = String(b.why || '').slice(0, 60) || null;
  const key = b.key ? String(b.key).slice(0, 80) : null;
  let args, ikey = key ? kind + ':' + key : null;
  if (kind === 'spend'){
    const m = ITEM_RE.exec(String(b.item || ''));
    const price = m && PRICES[m[1]];
    /* 2026-12-03 원화 전용 상품(엽전 가격 없음 — 꿈 풀이 리포트·이야기책 등): 원화 결제가 남긴 'spend:<item>' 기록이 있으면
       차감 없이 dup 으로 열어 준다. 없으면 'short' → 화면이 원화 결제 시트를 연다. (전에는 'item' 400 이라 결제 뒤 결과가 안 열렸다) */
    if (!price && m && WON[m[1]]){
      try {
        const keys = ['spend:' + m[0], 'spend:' + m[1]].filter((k, i, a) => a.indexOf(k) === i);
        for (const k of keys){
          const got = await S.one('coin_ledger?user_id=eq.' + uid + '&ikey=eq.' + encodeURIComponent(k) + '&select=id');
          if (got) return S.send(res, 200, { ok: true, dup: true });
        }
        return S.send(res, 409, { ok: false, err: 'short' });
      } catch (e) { console.error('coins won-only', e.message); return S.send(res, 500, { ok: false, err: 'server' }); }
    }
    if (!price || price > SPEND_MAX) return S.send(res, 400, { ok: false, err: 'item' });
    if (b.n !== undefined && Math.round(Number(b.n)) !== -price) return S.send(res, 409, { ok: false, err: 'price', price });
    args = { p_delta: -price, p_daily_max: null };
    ikey = 'spend:' + m[0];
    /* 우니 패스 기간: 엽전 대신 0닢으로 기록만 남긴다(구매 기록·중복 방지는 그대로). 꿈 풀이 리포트는 하루 한도, 넘으면 엽전으로 */
    try {
      const owner = S.isOwner(req, uid);
      if (owner || await passUntil(uid) > Date.now()){
        const dream = m[1] === 'dream' && !owner;
        const r = await S.rpc('coin_apply', { p_user: uid, p_delta: 0, p_kind: owner ? 'owner_use' : dream ? 'pass_dream' : 'pass_use', p_why: why, p_key: ikey, p_day: S.kstDay(), p_daily_max: dream ? PASS_DREAM_MAX : null, p_paid: 0 });
        if (r.ok) return S.send(res, 200, Object.assign(r, { pass: true }));
        if (r.err !== 'limit') return S.send(res, 409, r);
      }
    } catch (e) { console.error('coins pass', e.message); }
  } else if (kind === 'bok'){   /* 새해 복주머니: 기간 안 하루 1번, 양은 서버가 뽑는다 */
    if (!eventOn()) return S.send(res, 403, { ok: false, err: 'event_off' });
    const n = bokPrize(crypto.randomInt(0, 1e6) / 1e6);
    args = { p_delta: n, p_daily_max: 1 };
    ikey = 'bok:' + S.kstDay();
  } else if (kind === 'ad' && !AD_COIN_ON){
    return S.send(res, 403, { ok: false, err: 'ad_off' });
  } else if (EARN[kind]){
    args = { p_delta: EARN[kind].n, p_daily_max: EARN[kind].max };
  } else return S.send(res, 400, { ok: false, err: 'kind' });
  try {
    const r = await S.rpc('coin_apply', Object.assign({ p_user: uid, p_kind: kind, p_why: why, p_key: ikey, p_day: S.kstDay(), p_paid: 0 }, args));
    if (r.ok && kind === 'bok') r.n = args.p_delta;
    return S.send(res, r.ok ? 200 : 409, r);
  } catch (e) { console.error('coins', e.message); return S.send(res, 500, { ok: false, err: 'server' }); }
};
