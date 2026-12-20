/* /api/invite — 2026-12-20 친구 초대 이벤트(소율 7-3)
   POST { a:'join', ref, dev }  초대 링크(?ref=)로 처음 온 친구가 생년월일을 넣었을 때 한 번. 같은 기기는 한 번만, 같은 곳(IP)은 하루 3명까지만 셈
   GET  ?a=stat&ref=…         내 초대 코드로 들어온 친구 수
   테이블은 supabase/003_invites.sql(소율이 Supabase SQL 편집기에서 한 번 실행). 없으면 { ok:false, err:'off' } — 화면은 조용히 넘어간다 */
const S = require('./_lib/srv');
const REF_RE = /^[A-Z0-9]{8}$/, DEV_RE = /^[a-z0-9]{12,32}$/;
module.exports = async (req, res) => {
  try {
    if (!S.CONF.db) return S.send(res, 200, { ok: false, err: 'off' });
    const q = req.query || {};
    if (req.method === 'GET' && q.a === 'stat'){
      const ref = String(q.ref || '').toUpperCase(); if (!REF_RE.test(ref)) return S.send(res, 400, { ok: false, err: 'bad' });
      const rows = await S.db('invites?ref=eq.' + ref + '&select=dev&limit=50').catch(() => null);
      if (!Array.isArray(rows)) return S.send(res, 200, { ok: false, err: 'off' });
      return S.send(res, 200, { ok: true, n: rows.length });
    }
    if (req.method !== 'POST' || !S.sameOrigin(req)) return S.send(res, 405, { ok: false });
    const b = await S.body(req);
    const ref = String(b.ref || '').toUpperCase(), dev = String(b.dev || '').toLowerCase();
    if (b.a !== 'join' || !REF_RE.test(ref) || !DEV_RE.test(dev)) return S.send(res, 400, { ok: false, err: 'bad' });
    const ip = String(req.headers['cf-connecting-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    const ih = S.sha('inv|' + ip).slice(0, 24), since = new Date(Date.now() - 864e5).toISOString();
    const same = await S.db('invites?ip_hash=eq.' + ih + '&created_at=gte.' + encodeURIComponent(since) + '&select=dev&limit=5').catch(() => null);
    if (!Array.isArray(same)) return S.send(res, 200, { ok: false, err: 'off' });
    if (same.length >= 3) return S.send(res, 200, { ok: true, counted: false });
    await S.db('invites?on_conflict=ref,dev', { method: 'POST', prefer: 'resolution=ignore-duplicates,return=minimal', body: { ref, dev, ip_hash: ih } });
    return S.send(res, 200, { ok: true, counted: true });
  } catch (e) {
    console.error('invite', e.message);
    return S.send(res, 200, { ok: false, err: 'server' });
  }
};
