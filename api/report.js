/**
 * POST /api/report — 개편판(v2) 결제한 리포트 본문 (2026-12-09 PM 리뷰 P0 '결제 후 유료 콘텐츠 열림')
 * body: { code: 'WJ-XXXX-XXXX', key: 'y2027'|'money'|'love'|'duo'|'life'|'one', birth, name, partner? (궁합 상대 생일), oid? (고민 하나: 그 질문의 주문번호) }
 * 1) 보관 코드로 결제(paid)한 주문에 key 가 들어 있는지 서버가 확인한다
 * 2) 원국은 서버 엔진으로 다시 계산하고(saju-ai facts), Claude Haiku 로 장마다 본문을 쓴다. 검증에 걸리면 한 번 고쳐 쓴다
 * 3) 같은 코드·리포트·생일이면 처음 쓴 본문을 그 주문 raw.rep 에 보관해 두고 다시 준다(다시 열어도 내용이 바뀌지 않게, AI 비용도 한 번)
 * 생년월일 자체는 저장하지 않는다(해시만 키로 쓴다)
 */
const S = require('./_lib/srv');
const AI = require('./_lib/saju-ai');
const { V2_PER } = require('./_lib/shop');

const VAULT_RE = /^WJ-[A-Z2-9]{4}-[A-Z2-9]{4}$/;
/* 목차는 화면(src/v2/app.js FL[].toc)과 같게 */
const TOC = {
  y2027: ['2027년, 나에게 어떤 해인가요', '열두 달 운세, 달마다 흐름으로', '움직일 달과 쉬어 갈 달', '돈 · 일 · 사람, 어디에 힘을 줄까요', '2027년 조심할 사람과 자리', '나를 끌어 줄 귀인의 띠와 방향', '2028년까지 이어지는 흐름'],
  money: ['내 돈 그릇, 얼마나 큰가요', '돈이 새는 진짜 구멍은 어디인가요', '2027년 열두 달, 언제 벌고 언제 아껴야 하나요', '나한테 돈이 되는 일 1~3위는요', '투자·부업, 움직이기 좋은 해와 조심할 해', '돈을 부르는 방향 · 색 · 사람', '앞으로 10년, 재물 기운이 가장 크게 열리는 때'],
  love: ['내 인연 기운이 열리는 해와 달', '나와 잘 맞는 사람의 성격', '어디서 만나기 쉬운가요', '나와 맞는 띠, 조심할 띠', '내 연애가 늘 비슷하게 끝나는 이유', '결혼 운이 열리는 때', '인연을 당기는 색과 방향'],
  duo: ['우리 둘, 어떤 궁합인가요', '서로에게 끌린 이유', '자주 부딪히는 지점과 그 달', '두 사람이 가까워지는 해', '결혼까지 간다면 언제가 좋을까요', '다툼이 생길 때 먼저 할 말', '오래 가는 두 사람의 약속 하나'],
  life: ['내 여덟 글자, 한 글자씩 읽기', '타고난 성격과 마음의 결', '나를 살리는 기운, 나를 지치게 하는 기운', '일과 재능, 나한테 맞는 길', '돈을 대하는 방식과 재물 그릇', '사람과 인연, 나와 맞는 관계', '대운으로 보는 인생 흐름과 큰 전환점', '지금 대운과 앞으로 10년', '평생 곁에 두면 좋은 색 · 방향 · 습관'],
  one: ['한 줄 답과 그렇게 본 이유', '내 사주로 보는 이 고민의 뿌리', '움직이기 좋은 때와 피할 때', '지금 해 볼 일 하나'],
  tarot: ['세 장이 말하는 한 줄 답', '카드 한 장씩, 내 고민 속 깊은 뜻', '세 장이 밀어주는 곳과 부딪히는 곳', '그림자 카드와 조언 카드', '흐름이 바뀌는 때와 지금 할 일']
};
/* 2026-12-13 타로 깊은 풀이: 생년월일 없이 카드만으로 쓴다(주문에 붙은 세 장·그림자·조언 카드) */
const DECK = require('./_lib/tarot-deck');
const T_TOPIC = { love: ['연애 · 그 사람 마음', ['내 마음', '그 사람 마음', '우리 앞날']], money: ['재물 · 돈의 흐름', ['지나온 돈길', '지금 돈의 흐름', '들어올 길']], work: ['일 · 진로', ['지나온 일', '지금 자리', '다가올 일']], now: ['지금 고민', ['지나온 일', '지금', '다가올 일']] };
const T_EL = ['나무', '불', '흙', '쇠', '물'];
const T_SYSTEM = `우니조아의 유료 타로 풀이 본문을 써요. 화자는 천계신녀(차분하고 신비로운 해요체)예요. 읽는 사람은 이 풀이를 돈을 내고 열었어요.

[카드]는 사용자가 직접 뽑은 우니조아 달빛 카드예요. 카드 이름·자리·방향(바로/거꾸로)·뜻은 적힌 그대로만 쓰고, 다른 카드를 지어내지 않아요. 전통 타로 이름은 괄호 속 참고예요.

형식
- 장마다 첫 줄에 "=== 장번호 ===" 한 줄만 쓰고, 그 아래 본문을 써요. 장 제목은 쓰지 않아요(화면이 붙여요).
- 한 장은 2~3문단, 문단 사이는 빈 줄. 한 장에 250~420자.
- 1장 첫 문장은 고민에 대한 한 줄 답이에요. 세 장을 따로 풀지 말고 늘 이어서 읽어요(앞 카드가 뒤 카드에 무엇을 넘겨주는지).
- 4장은 그림자 카드(카드 더미 맨 아래, 마음 밑에 숨은 것)와 조언 카드(지금 꺼내 쓸 힘)를 풀어요.
- 5장의 시기는 '이번 주', '이번 달', '석 달 안'처럼 넓게 말하고, 마지막에 오늘 해 볼 행동 하나를 써요.
- 이모지·마크다운·목록 기호 금지.

지켜야 할 것
- "반드시", "무조건", "100%" 같은 단정과 겁주는 말 금지. "~하기 쉬워요", "~하면 좋아요".
- 숫자·번호 추천, 복권·로또·도박, 투자 종목·코인·부동산 매매 시점, 건강 진단, 법률 판단은 쓰지 않아요.
- 상대의 마음을 단정하지 않아요. 카드가 비추는 쪽으로 말하고, 확인하는 방법을 권해요.
- 타로는 마음을 비추는 참고 자료라는 태도를 지켜요.`;
function tarotUser(t, q){
  const T = T_TOPIC[t.t] || T_TOPIC.now, card = (i, rv) => { const d = DECK[i]; return d.n + '(' + d.tr + ') · ' + (rv ? '거꾸로 · ' + d.rk : '바로 · ' + d.k) + ' · ' + T_EL[d.el] + ' 기운'; };
  return `[리포트] 세 장 타로 깊은 풀이\n[고민 갈래] ${T[0]}\n` + (q ? `[고민] ${q}\n` : '') +
    `[카드]\n` + t.c.map((x, i) => `${i + 1}. ${T[1][i]}: ${card(x[0], x[1])}`).join('\n') +
    `\n그림자 카드: ${card(t.b, 0)}\n조언 카드: ${card(t.a, 0)}\n\n[목차]\n${TOC.tarot.map((x, i) => (i + 1) + '. ' + x).join('\n')}\n\n`;
}
const TOPIC = { y2027: 'etc', money: 'money', love: 'love', duo: 'love', life: 'work' };
const ONE_TOPIC = ['money', 'love', 'people', 'etc', 'etc', 'work', 'people'];   /* 고민 하나 분야(화면 FL.one 첫 질문 순서) */
/* 자녀운·커리어·재회 화면의 2·3순위 '자세히'로 연 주문(화면 src/v2/app.js XQT·xqSheet 와 같은 꼴). 해 순서는 화면 엔진이 이미 보여 준 값이라 본문이 어긋나면 안 된다 */
const XQ_RE = /^(자녀운|커리어|재회) · (.+?)(?: · 해 (\d{4}(?:, \d{4}){0,2}))?$/;
const NAME = { y2027: '2027 신년운세', money: '재물운', love: '인연', duo: '우리 둘 궁합', life: '평생 사주(타고난 운 전체)', one: '고민 하나 상세 풀이' };
const MAXTOK = { life: 7200, one: 2400 };
const OID_RE = /^wjv[a-z0-9]{6,40}$/;

const SYSTEM = `우니조아의 유료 사주 리포트 본문을 써요. 읽는 사람은 이 리포트를 돈을 내고 열었어요.

[사주 원국]은 만세력 엔진이 계산한 확정값이에요. 글자·오행 개수·신강약·용신·십성·대운·세운은 적힌 그대로만 쓰고 다시 계산하거나 지어내지 않아요. 근거는 [명리 참고]에서 가져와요.

형식
- 장마다 첫 줄에 "=== 장번호 ===" 한 줄만 쓰고, 그 아래 본문을 써요. 장 제목은 쓰지 않아요(화면이 붙여요).
- 한 장은 2~3문단, 문단 사이는 빈 줄. 한 장에 250~420자.
- 장마다 결론을 첫 문장에 쓰고, 다음 문단에 사주 근거(어느 글자·어떤 기운 때문인지)를 쉬운 말로, 마지막에 생활에서 해 볼 행동 하나를 써요.
- 시기는 해·달·계절로 말해요. 날짜를 하루까지 못 박지 않아요.
- 다정한 해요체. 이모지·마크다운·목록 기호 금지. 한자 용어는 쓰면 바로 풀어 줘요.
- 어려운 용어 금지: 일간 · 대운 · 세운 · 십성(정관 · 편재 등) · 용신 · 원국 · 신강/신약 대신 "나를 뜻하는 글자", "10년마다 바뀌는 큰 흐름", "올해 기운", "나를 돕는 기운", "내 힘이 센 편/약한 편"처럼 써요. 처음 사주를 보는 사람도 한 번에 알아듣게.

읽는 원칙(우니조아 해설 기준)
- 기운이 많은 쪽: 한 가지 오행이 몰려 있으면 그 기운을 흘려보내는 기운(목→화, 화→토, 토→금, 금→수, 수→목)이나 눌러 주는 기운(목→금, 화→수, 토→목, 금→화, 수→토)으로 균형을 말해요. 몇 개부터 많다는 정해진 선은 없어요. 많은 기운이 나를 돕는 기운이면 줄이라고 하지 않아요.
- 12단계 흐름(태어나 자라고 힘이 차오르다 쉬고 다시 시작하는 순서): 이름만 보고 좋고 나쁨을 말하지 않아요. "힘이 차오르는 자리", "쉬어 가며 다지는 자리"처럼 그 자리의 성격으로 풀어요.
- 서로 끌어당기는 짝·모임(셋이 모이는 합, 둘이 짝짓는 합, 같은 방향 셋): 사이가 잘 맞고 힘을 모은다는 뜻이지만, 합이 있다고 늘 성질이 바뀌는 건 아니고 나를 돕는 기운을 묶어 둘 때도 있어요.
- 부딪힘·꺾임·깨짐·해침·미워함: 사건을 단정하지 않고 "이런 때 조심하면 좋은 결"로 말하고, 피하는 생활 방법을 같이 써요.
- 삼재: 옛사람들이 물·불·바람 세 가지 어려움을 조심하던 민간의 믿음이에요. 겁주지 말고 "속도를 늦추고 지키는 해"로 풀어요.

지켜야 할 것
- "반드시", "무조건", "100%" 같은 단정과 겁주는 말 금지. "~하기 쉬워요", "~하면 좋아요".
- 숫자·번호 추천, 복권·로또·도박, 투자 종목·코인·부동산 매매 시점, 건강 진단, 법률 판단은 쓰지 않아요.
- 명리 해석은 흐름을 읽는 참고 자료라는 태도를 지켜요.`;

function hash(x){ return S.sha(JSON.stringify(x)).slice(0, 24); }
const hits = new Map();
function limited(ip){ const now = Date.now(), a = (hits.get(ip) || []).filter(t => now - t < 36e5); a.push(now); hits.set(ip, a); if (hits.size > 5000) hits.clear(); return a.length > 30; }

/* 2026-12-20: 장마다 마지막 문단이 문장 중간에서 끝나면 완성된 문장까지만(빈 장이 되진 않게) */
function fixCh(paras){ if (!Array.isArray(paras) || !paras.length) return paras; const out = paras.slice(), i = out.length - 1; out[i] = AI.cutToSentence(out[i]); if (out.length > 1 && !AI.endsWell(out[i])) out.pop(); return out.filter(Boolean); }
/* 예전에 잘린 채 저장된 본문 찾기: 어느 장이든 마지막 문단이 문장으로 끝나지 않음 */
function cutAny(ch){ return Array.isArray(ch) && ch.some(p => Array.isArray(p) && p.length && !AI.endsWell(p[p.length - 1])); }
module.exports = async (req, res) => {
  try {
    if (req.method !== 'POST' || !S.sameOrigin(req)) return S.send(res, 405, { ok: false });
    if (!S.CONF.db) return S.send(res, 503, { ok: false, err: 'off' });
    const b = await S.body(req);
    const code = String(b.code || '').toUpperCase(), key = String(b.key || '');
    if (!VAULT_RE.test(code) || !TOC[key]) return S.send(res, 400, { ok: false, err: 'bad' });
    const ip = String(req.headers['cf-connecting-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0];
    if (limited(ip)) return S.send(res, 429, { ok: false, err: 'slow' });

    const rows = await S.db('orders?status=eq.paid&pack=like.v2:*&raw->>vault=eq.' + encodeURIComponent(code) + '&select=order_id,pack,raw&order=created_at.asc&limit=50');
    const oid = String(b.oid || '');
    if ((key === 'one' || key === 'tarot') && !OID_RE.test(oid)) return S.send(res, 400, { ok: false, err: 'bad' });
    const all = (Array.isArray(rows) ? rows : []).filter(x => x.pack.split(':')[2].split('+').includes(key) && ((key !== 'one' && key !== 'tarot') || x.order_id === oid));
    let o = all[0];
    /* 2026-12-20 소율 결정(카드): 유료 풀이는 사람마다 따로. 주문의 pid(그 사람 생년월일 지문)와 지금 읽으려는 사람이 같아야 열린다.
       pid 가 없는 예전 주문은 이미 써 둔 사람만, 아직 아무도 안 썼으면 처음 여는 사람에게 묶는다 */
    if (V2_PER.includes(key)){
      const me = AI.pidOf(b.birth), want = key === 'duo' ? me + '~' + AI.pidOf(b.partner) : me;
      if (!me || (key === 'duo' && want.length !== 17)) return S.send(res, 400, { ok: false, err: 'birth' });
      const h0 = key + ':' + hash([AI.readBirth(b.birth), key === 'duo' ? AI.readBirth(b.partner) : null]);
      o = all.find(x => x.raw && (x.raw.pid === want || (key === 'duo' && x.raw.pid === me && x.pack.split(':')[2].includes('+'))))
        || all.find(x => x.raw && !x.raw.pid && x.raw.rep && x.raw.rep[h0]);   /* 예전 주문으로 이미 써 둔 사람은 그대로 */
      const fresh = !o && all.find(x => x.raw && !x.raw.pid && !Object.keys(x.raw.rep || {}).some(k => k.indexOf(key + ':') === 0));
      if (fresh){ o = fresh; o.raw = Object.assign({}, o.raw, { pid: want }); await S.db('orders?order_id=eq.' + o.order_id, { method: 'PATCH', prefer: 'return=minimal', body: { raw: o.raw } }).catch(() => null); }
      if (!o) return S.send(res, 403, { ok: false, err: 'other' });
    }
    if (!o) return S.send(res, 403, { ok: false, err: 'not_paid' });
    if (key === 'one' && o.raw && o.raw.pid && o.raw.pid !== AI.pidOf(b.birth)) return S.send(res, 403, { ok: false, err: 'other' });
    if (key === 'tarot'){
      const t = o.raw && o.raw.tarot;
      if (!t || !Array.isArray(t.c) || t.c.length !== 3) return S.send(res, 400, { ok: false, err: 'tc' });
      const tout = { c: t.c, b: t.b, a: t.a, t: t.t };
      if (o.raw.rep && o.raw.rep.tarot && !(cutAny(o.raw.rep.tarot) && AI.ready())) return S.send(res, 200, { ok: true, toc: TOC.tarot, ch: o.raw.rep.tarot, tarot: tout, cached: true });
      if (!AI.ready()) return S.send(res, 503, { ok: false, err: 'ai_off' });
      const x = await AI.generateChecked(T_SYSTEM, tarotUser(t, String(o.raw.q || '').slice(0, 80)) + '목차 5장을 순서대로 모두 써 주세요.', null, 5 * 1800 + 600, { timeout: 75e3 });
      if (!x || !x.text) return S.send(res, 502, { ok: false, err: 'ai' });
      const segs = x.text.split(/^\s*=+\s*(\d+)\s*=+\s*$/m), ch = [];
      for (let i = 1; i < segs.length; i += 2){ const no = +segs[i] - 1, body = (segs[i + 1] || '').trim(); if (body && no >= 0 && no < 5 && !ch[no]) ch[no] = fixCh(body.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean)); }
      if (ch.filter(Boolean).length < 4) return S.send(res, 502, { ok: false, err: 'ai_format' });
      for (let i = 0; i < 5; i++) if (!ch[i]) ch[i] = [];
      await S.db('orders?order_id=eq.' + o.order_id, { method: 'PATCH', prefer: 'return=minimal', body: { raw: Object.assign({}, o.raw, { rep: Object.assign({}, o.raw.rep || {}, { tarot: ch }) }) } });
      return S.send(res, 200, { ok: true, toc: TOC.tarot, ch, tarot: tout });
    }

    const f = AI.facts(b.birth, String(b.name || '').slice(0, 12));
    if (!f) return S.send(res, 400, { ok: false, err: 'birth' });
    let pf = null;
    if (key === 'duo'){ pf = AI.facts(b.partner, String(b.pname || '그 사람').slice(0, 12)); if (!pf) return S.send(res, 400, { ok: false, err: 'partner' }); }
    const h = key + ':' + hash([AI.readBirth(b.birth), pf ? AI.readBirth(b.partner) : null]);
    const saved = o.raw && o.raw.rep && o.raw.rep[h];
    if (saved && !(cutAny(saved) && AI.ready())) return S.send(res, 200, { ok: true, toc: TOC[key], ch: saved, cached: true });   /* 잘린 채 저장된 예전 본문은 다시 써서 바꿔 둔다 */

    if (!AI.ready()) return S.send(res, 503, { ok: false, err: 'ai_off' });
    const who = String(b.name || '').slice(0, 12);
    const oq = key === 'one' ? String((o.raw && o.raw.q) || '').slice(0, 80) : '';
    if (key === 'one' && !oq) return S.send(res, 400, { ok: false, err: 'q' });
    const xq = key === 'one' && o.raw.pid ? XQ_RE.exec(oq) : null, ask = xq ? xq[1] + ' · ' + xq[2] : oq;
    const topic = key === 'one' ? ONE_TOPIC[(o.raw && o.raw.cat) | 0] || 'etc' : TOPIC[key];
    const user = `[리포트] ${NAME[key]}\n` + (oq ? `[고민] ${ask}\n` + (xq && xq[3] ? `[엔진이 고른 해] ${xq[3].split(', ').map((y, i) => (i + 1) + '순위 ' + y + '년').join(' · ')}\n이 해와 순서는 독자가 이미 본 확정값이에요. 바꾸거나 다른 해를 더 좋다고 하지 않아요. 3장에서 이 해들을 하나씩, 왜 좋은지와 그 해에 할 일을 써요.\n` : '') + `이 고민 하나에 직접 답해요. 1장 첫 문장은 질문에 대한 답(해도 되는 쪽인지, 기다리는 쪽인지, 언제쯤인지)이에요.\n` : '') + `[목차]\n${TOC[key].map((t, i) => (i + 1) + '. ' + t).join('\n')}\n\n[사주 원국]\n${AI.factsText(f, who)}` +
      (pf ? `\n\n[상대 사주 원국]\n${AI.factsText(pf, b.pname || '그 사람')}` : '') +
      `\n\n[명리 참고]\n${AI.RULES}\n${AI.knowledge(f, topic) || ''}\n\n목차 ${TOC[key].length}장을 순서대로 모두 써 주세요.`;
    /* 2026-12-12: 평생 사주 9장을 한 번에 쓰면 25초 제한에 걸려 '쓰는 중'에서 멈췄다 → 장을 묶음으로 나눠 동시에 쓴다 */
    const n = TOC[key].length, size = n > 4 ? 3 : n, parts = [];
    for (let a = 0; a < n; a += size) parts.push([a, Math.min(n, a + size)]);
    const outs = await Promise.all(parts.map(([a, z]) => AI.generateChecked(SYSTEM, user.replace(/목차 \d+장을 순서대로 모두 써 주세요\.$/, '') +
      (parts.length > 1 ? `이번에는 ${a + 1}~${z}장만 써요. 장 번호는 위 목차 번호 그대로 "=== ${a + 1} ===" 처럼 써요.` : `목차 ${n}장을 순서대로 모두 써 주세요.`),
      f, (z - a) * 1800 + 600, { timeout: 75e3 })));
    if (outs.some(x => !x || !x.text)) return S.send(res, 502, { ok: false, err: 'ai' });
    const ch = [];
    outs.forEach((x, pi) => { const [a, z] = parts[pi];
      const segs = x.text.split(/^\s*=+\s*(\d+)\s*=+\s*$/m);
      /* segs = [앞글, 번호, 본문, 번호, 본문 …] — 번호가 맞지 않으면 순서대로 채운다 */
      let k = a;
      for (let i = 1; i < segs.length; i += 2){ const no = +segs[i] - 1, body = (segs[i + 1] || '').trim(); if (!body) continue;
        const at = no >= a && no < z && !ch[no] ? no : k; if (at >= z) break; ch[at] = fixCh(body.split(/\n\s*\n/).map(q => q.trim()).filter(Boolean)); k = at + 1; }
    });
    const got = ch.filter(Boolean).length;
    if (got < n - 1) return S.send(res, 502, { ok: false, err: 'ai_format' });
    for (let i = 0; i < n; i++) if (!ch[i]) ch[i] = [];
    const rep = Object.assign({}, (o.raw && o.raw.rep) || {}); rep[h] = ch.slice(0, TOC[key].length);
    await S.db('orders?order_id=eq.' + o.order_id, { method: 'PATCH', prefer: 'return=minimal', body: { raw: Object.assign({}, o.raw, { rep }) } });
    return S.send(res, 200, { ok: true, toc: TOC[key], ch: rep[h] });
  } catch (e) {
    console.error('report', e.message);
    return S.send(res, 500, { ok: false, err: 'server' });
  }
};
