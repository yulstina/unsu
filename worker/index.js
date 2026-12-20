/* 우니조아 Cloudflare Worker (2026-12-07, Vercel → Cloudflare 이전)
   - 정적 파일(public/)은 Workers Static Assets 가 바로 내준다. 헤더는 public/_headers.
   - /api/*, /auth/*, /pay/success, /s/*, /i/* 만 이 Worker 가 받는다(wrangler.jsonc 의 run_worker_first).
   - api/*.js 는 Vercel 의 (req, res) 핸들러 그대로 쓴다. 아래 node() 가 Request ↔ req/res 를 이어 준다.
   - vercel.json 의 rewrites·headers 를 여기서 똑같이 한다. 하나를 바꾸면 둘 다 바꿀 것(Vercel 은 롤백용으로 남겨 둠). */
import auth from '../api/auth.js';
import me from '../api/me.js';
import coins from '../api/coins.js';
import pay from '../api/pay.js';
import share from '../api/share.js';
import chat from '../api/chat.js';
import dream from '../api/dream.js';
import report from '../api/report.js';
import invite from '../api/invite.js';
import { og } from './og.js';

const API = { auth, me, coins, pay, share, chat, dream, report, invite };
/* vercel.json rewrites 와 같은 표 */
const REWRITE = [
  [/^\/auth\/kakao$/, 'auth', { a: 'kakao' }],
  [/^\/auth\/kakao\/callback$/, 'auth', { a: 'callback' }],
  [/^\/auth\/google$/, 'auth', { a: 'google' }],
  [/^\/auth\/google\/callback$/, 'auth', { a: 'gcallback' }],
  [/^\/auth\/naver$/, 'auth', { a: 'naver' }],
  [/^\/auth\/naver\/callback$/, 'auth', { a: 'ncallback' }],
  [/^\/pay\/success$/, 'pay', { a: 'confirm' }],
  [/^\/s\/([^/]+)$/, 'share', m => ({ r: m[1] })],
  [/^\/i\/([^/]+)$/, 'share', m => ({ i: m[1] })]
];

/* 환경변수: 핸들러들이 process.env 를 읽으므로 Worker 의 vars·secrets 를 매 요청 process.env 에 채운다 */
function fillEnv(env){
  for (const k in env){ const v = env[k]; if (typeof v === 'string') process.env[k] = v; }
}

async function readBody(request){
  if (request.method === 'GET' || request.method === 'HEAD') return { raw: '', parsed: undefined };
  const raw = await request.text();
  const ct = (request.headers.get('content-type') || '').toLowerCase();
  let parsed;
  if (ct.includes('application/json')){ try { parsed = raw ? JSON.parse(raw) : {}; } catch (e) { parsed = {}; } }
  else if (ct.includes('application/x-www-form-urlencoded')) parsed = Object.fromEntries(new URLSearchParams(raw));
  else if (ct.startsWith('text/')) parsed = raw;
  return { raw, parsed };
}

/* Vercel(Node) 식 req/res 를 흉내 낸다. 핸들러가 쓰는 것만: req.method/headers/query/body/on, res.statusCode/status/setHeader/getHeader/json/send/end */
async function node(handler, request, url, extraQuery){
  const headers = {};
  request.headers.forEach((v, k) => { headers[k] = v; });
  headers.host = url.host;
  headers['x-forwarded-host'] = url.host;
  headers['x-forwarded-proto'] = url.protocol.replace(':', '');
  if (!headers['x-forwarded-for']) headers['x-forwarded-for'] = request.headers.get('cf-connecting-ip') || '';
  const query = Object.fromEntries(url.searchParams);
  Object.assign(query, extraQuery || {});
  const { raw, parsed } = await readBody(request);
  const req = {
    method: request.method, url: url.pathname + url.search, headers, query, body: parsed,
    on(ev, fn){ if (ev === 'data' && raw) queueMicrotask(() => fn(raw)); if (ev === 'end') queueMicrotask(() => queueMicrotask(fn)); return req; },
    destroy(){}
  };
  let done; const finished = new Promise(ok => { done = ok; });
  const out = new Headers(); let sent = false;
  const res = {
    statusCode: 200,
    status(c){ res.statusCode = c; return res; },
    setHeader(k, v){ out.delete(k); [].concat(v).forEach(x => out.append(k, String(x))); return res; },
    getHeader(k){ const v = k.toLowerCase() === 'set-cookie' ? out.getSetCookie() : out.get(k); return Array.isArray(v) && !v.length ? undefined : v === null ? undefined : v; },
    json(o){ if (!out.has('content-type')) out.set('Content-Type', 'application/json; charset=utf-8'); return res.end(JSON.stringify(o)); },
    send(b){ if (b && typeof b === 'object' && !(b instanceof Uint8Array) && !(b instanceof ArrayBuffer)) return res.json(b); return res.end(b); },
    redirect(a, b){ const code = typeof a === 'number' ? a : 302, loc = typeof a === 'number' ? b : a; res.statusCode = code; out.set('Location', loc); return res.end(); },
    end(b){ if (sent) return res; sent = true; done(b); return res; }
  };
  const ret = handler(req, res);
  /* 핸들러가 res.end 없이 끝나면(버그) 500 으로 */
  const body = await Promise.race([finished, Promise.resolve(ret).then(() => sent ? finished : (res.statusCode = 500, null))]);
  const noBody = request.method === 'HEAD' || res.statusCode === 204 || res.statusCode === 304;
  return new Response(noBody ? null : body == null ? null : body, { status: res.statusCode, headers: out });
}

/* vercel.json headers 와 같은 규칙(정적 파일 쪽은 public/_headers) */
function withHeaders(resp, path){
  const r = new Response(resp.body, resp);
  if (/^\/api\/(me|coins|pay|auth|report)/.test(path)) r.headers.set('Cache-Control', 'no-store');
  if (path.startsWith('/api/')) r.headers.set('X-Robots-Tag', 'noindex');
  r.headers.set('X-Content-Type-Options', 'nosniff');
  r.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  return r;
}

let indexHtml = null;
export default {
  async fetch(request, env, ctx){
    fillEnv(env);
    const url = new URL(request.url);
    const path = url.pathname;
    /* www → 대표 주소(Vercel 의 308 과 같게) */
    if (url.hostname === 'www.woonijoa.com'){ url.hostname = 'woonijoa.com'; return Response.redirect(url.toString(), 308); }
    try {
      let name = null, extra = null;
      for (const [re, n, q] of REWRITE){ const m = path.match(re); if (m){ name = n; extra = typeof q === 'function' ? q(m) : q; break; } }
      if (!name){ const m = path.match(/^\/api\/([a-z]+)\/?$/); if (m) name = m[1]; }
      if (name === 'og'){
        /* 2026-12-09: Worker 응답은 Cloudflare 가장자리에 저절로 캐시되지 않는다 → 같은 카드는 한 번만 그리고 캐시에서 바로 준다.
           (카카오 미리보기 수집기는 기다려 주는 시간이 짧아서 매번 새로 그리면 카드 없이 주소만 갈 수 있다) */
        const cache = caches.default, key = new Request(url.toString(), { method: 'GET' });
        const hit = await cache.match(key);
        if (hit) return hit;
        const resp = withHeaders(await og(url), path);
        if (resp.status === 200) ctx.waitUntil(cache.put(key, resp.clone()));
        return resp;
      }
      if (name === 'share' && !indexHtml){
        /* api/share.js 는 Vercel 에선 파일에서 index.html 을 읽는다. 여기선 정적 파일에서 받아 넘긴다 */
        const r = await env.ASSETS.fetch(new Request(url.origin + '/old/', { headers: { accept: 'text/html' } }));
        indexHtml = await r.text();
        globalThis.__WJ_INDEX_HTML = indexHtml;
      }
      if (name && API[name]) return withHeaders(await node(API[name], request, url, extra), path);
      return env.ASSETS.fetch(request);
    } catch (e) {
      console.error('worker', path, e && e.stack || e);
      return withHeaders(new Response(JSON.stringify({ ok: false, error: 'server' }), { status: 500, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } }), path);
    }
  }
};
