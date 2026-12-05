/**
 * GET /api/og?r=code — 결과 공유 링크의 미리보기 이미지(1200×630 PNG) · ?i=code — 궁합 신청 링크 카드
 * 링크 코드로 서버에서 같은 계산을 다시 해서 "정리된 결과 카드"를 그린다(점수 · 행운 숫자 · 궁합 점수).
 * 주소에 들어온 글자를 그대로 그리지 않고 코드에서 계산한 값만 그리므로, 임의 문구를 넣은 이미지를 만들 수 없다.
 */
const fs = require('fs');
const path = require('path');
const core = require('./_lib/core.js');
const A = n => path.join(__dirname, '_assets', n);
let font = null; const imgs = {};
const png = n => imgs[n] || (imgs[n] = 'data:image/png;base64,' + fs.readFileSync(A(n + '.png')).toString('base64'));
const h = (style, children, type) => ({ type: type || 'div', props: { style: Object.assign({ display: 'flex' }, style), children } });
const tierCol = v => v >= 80 ? '#F6D98C' : v >= 60 ? '#C9B9FF' : v >= 40 ? '#9FE6D6' : '#FFA9C4';
function rnd(seed) { let a = seed; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function tree(c) {
  const r = rnd(c.kicker.length * 7919 + 13), stars = [];
  for (let i = 0; i < 46; i++) { const s = 2 + r() * 4; stars.push(h({ position: 'absolute', left: r() * 1200, top: r() * 630, width: s, height: s, borderRadius: 9, background: '#fff', opacity: .2 + r() * .55 })); }
  const body = [];
  body.push(h({ fontSize: 32, color: '#DCD2FF' }, c.kicker));
  const F = c.chips ? (c.head.length > 14 ? 36 : 44) : (c.head.length > 26 || (c.rows && c.rows.length > 1 && c.head.length > 15)) ? 46 : 58;   /* 두 줄까지만, 길면 글자를 줄인다 */
  body.push(h({ fontSize: F, color: '#FFF4D8', lineHeight: 1.25, marginTop: 12, letterSpacing: '-0.02em', flexShrink: 0, maxHeight: Math.ceil(F * 1.25 * 2) + 4, overflow: 'hidden' }, c.head));
  if (c.kind !== 's' && c.kws && c.kws.length) body.push(h({ marginTop: 18, gap: 12, flexShrink: 0 }, c.kws.map(k => h({ fontSize: 26, color: '#F6D98C', padding: '6px 18px', borderRadius: 999, border: '2px solid rgba(246,217,140,.75)', background: 'rgba(246,217,140,.14)' }, '#' + k))));
  if (c.kind !== 's' && c.line) body.push(h({ fontSize: 30, color: '#fff', marginTop: 16, flexShrink: 0 }, '“' + c.line + '”'));
  if (c.chips) body.push(h({ marginTop: 16, gap: 12, flexShrink: 0 }, c.chips.map(ch => h({ flexDirection: 'column', width: 196, padding: '10px 16px', borderRadius: 18, background: 'rgba(255,255,255,.09)', border: '2px solid rgba(214,196,255,.3)' }, [
    h({ fontSize: 20, color: '#CFC4FF' }, ch[0]), h({ fontSize: 28, color: '#fff', marginTop: 2, overflow: 'hidden', whiteSpace: 'nowrap' }, String(ch[1]).slice(0, 8))]))));
  if (c.tag) body.push(h({ marginTop: 22 }, [h({ fontSize: 28, color: '#2a1c00', background: '#f5d48a', padding: '8px 24px', borderRadius: 999 }, c.tag)]));
  if (c.nums) body.push(h({ marginTop: 30, gap: 16 }, c.nums.map(n => h({ minWidth: 104, height: 84, padding: '0 22px', borderRadius: 22, alignItems: 'center', justifyContent: 'center', fontSize: 46, color: '#f5d48a',
    background: 'rgba(245,212,138,.14)', border: '2px solid #f5d48a' }, String(n)))));
  const tight = !!c.chips;   /* 부적: 칸 + 점수 3줄이 함께 들어가 줄 간격을 줄인다 */
  if (c.rows) body.push(h({ flexDirection: 'column', marginTop: tight ? 16 : 26, gap: c.rows.length > 1 ? (tight ? 4 : 14) : 0, width: 640 }, c.rows.map(rw => h({ alignItems: 'center', gap: 20, height: tight ? 46 : 'auto' }, [
    h({ width: c.rows.length > 1 ? 120 : 190, fontSize: tight ? 26 : 30, color: '#e6e1f7' }, rw[0]),
    h({ flexGrow: 1, height: 16, borderRadius: 8, background: 'rgba(255,255,255,.16)' }, [h({ width: Math.max(4, Math.min(100, rw[1])) + '%', height: 16, borderRadius: 8, background: tierCol(rw[1]) })]),
    h({ width: 112, justifyContent: 'flex-end', fontSize: tight ? 34 : 42, color: tierCol(rw[1]) }, rw[1] + '점')
  ]))));
  /* 사주(kind s): 머리 아래를 해시태그 · 한 줄 성격 · 오행 다섯 칸으로 채운다 (2026-12-04) */
  if (c.kind === 's' && c.kws) {
    body.length = 0;
    body.push(h({ fontSize: 28, color: '#DCD2FF' }, c.kicker));
    body.push(h({ fontSize: 46, color: '#FFF4D8', lineHeight: 1.2, marginTop: 10, letterSpacing: '-0.02em' }, c.head.split(',')[0] + ' 타입'));
    body.push(h({ fontSize: 26, color: '#CFC4FF', marginTop: 4 }, c.head.split(', ').slice(1).join(', ')));
    body.push(h({ marginTop: 18, gap: 12 }, c.kws.map(k => h({ fontSize: 26, color: '#F6D98C', padding: '6px 18px', borderRadius: 999, border: '2px solid rgba(246,217,140,.75)', background: 'rgba(246,217,140,.14)' }, '#' + k))));
    body.push(h({ fontSize: 36, color: '#fff', marginTop: 20, letterSpacing: '-0.02em' }, '“' + c.line + '”'));
    const EC = ['#7EDB97', '#FF9A84', '#F6D27A', '#F1F3FA', '#7FA8FF'], mx = Math.max(1, ...c.els);
    body.push(h({ marginTop: 22, gap: 18, alignItems: 'flex-end' }, c.els.map((n, i) => {
      const d = n ? Math.round(40 + 22 * n / mx) : 44;
      return h({ flexDirection: 'column', alignItems: 'center', gap: 6, width: 74 }, [
        h({ width: d, height: d, borderRadius: 99, alignItems: 'center', justifyContent: 'center', fontSize: 24, color: n ? '#1d1546' : '#CFC4FF',
          background: n ? EC[i] : 'transparent', border: c.elTop.indexOf(i) > -1 ? '4px solid #F6D98C' : n ? '0px solid transparent' : '2px dashed rgba(214,196,255,.6)' }, String(n)),
        h({ fontSize: 22, color: c.elTop.indexOf(i) > -1 ? '#F6D98C' : '#E6DEFF' }, ['나무', '불', '흙', '쇠', '물'][i])
      ]);
    })));
  }
  /* 궁합 신청(kind i, 2026-12-05): 띠·타입 · 해시태그 · 한 줄 성격 · 가려진 궁합 점수. 생년월일·시간은 그리지 않는다 */
  if (c.kind === 'i') {
    body.length = 0;
    body.push(h({ fontSize: 30, color: '#DCD2FF' }, c.kicker));
    body.push(h({ fontSize: 60, color: '#FFF4D8', lineHeight: 1.2, marginTop: 8, letterSpacing: '-0.02em' }, c.head));
    body.push(h({ marginTop: 16, gap: 12, flexWrap: 'wrap' }, [h({ fontSize: 26, color: '#2a1c00', background: '#f5d48a', padding: '6px 20px', borderRadius: 999 }, c.tag)].concat(
      (c.kws || []).map(k => h({ fontSize: 26, color: '#F6D98C', padding: '6px 18px', borderRadius: 999, border: '2px solid rgba(246,217,140,.75)', background: 'rgba(246,217,140,.14)' }, '#' + k)))));
    if (c.line) body.push(h({ fontSize: 32, color: '#fff', marginTop: 18, letterSpacing: '-0.02em' }, '“' + c.line + '”'));
    body.push(h({ marginTop: 22, alignItems: 'center', gap: 22, width: 620, padding: '16px 24px', borderRadius: 26, border: '3px dashed rgba(246,217,140,.8)', backgroundImage: 'linear-gradient(100deg,rgba(246,217,140,.16),rgba(176,91,224,.2))' }, [
      h({ flexDirection: 'column', alignItems: 'center', width: 44 }, [
        h({ width: 28, height: 20, borderTopLeftRadius: 14, borderTopRightRadius: 14, border: '5px solid #F6D98C', borderBottomWidth: 0 }),
        h({ width: 44, height: 34, borderRadius: 8, background: '#F6D98C' })]),
      h({ flexDirection: 'column', flexGrow: 1 }, [h({ fontSize: 30, color: '#fff' }, c.tease[0]), h({ fontSize: 26, color: '#F6D98C', marginTop: 4 }, c.tease[1])]),
      h({ fontSize: 44, color: '#F6D98C', padding: '6px 22px', borderRadius: 999, background: 'rgba(20,14,60,.55)', border: '2px solid rgba(246,217,140,.6)' }, c.teaseTag)
    ]));
  }
  /* 2026-12-03 새 캐릭터(토끼 우니·조아)로 교체. 부적·운세 = 복주머니 우니 / 손 흔드는 우니, 궁합 = 껴안은 우니와 조아 */
  const art = c.kind === 'i' ? 'joa-letter' : c.kind === 'g' ? 'uj-hug' : c.kind === 'n' ? 'u-pouch' : 'u-wave';
  const G = c.kind === 'g';
  return h({ width: 1200, height: 630, position: 'relative', fontFamily: 'Pretendard', backgroundImage: 'linear-gradient(160deg,#16103f 0%,#2a1d73 55%,#4a37a3 100%)' }, [
    ...stars,
    h({ position: 'absolute', right: 40, top: 70, width: 440, height: 440, borderRadius: 999, backgroundImage: 'radial-gradient(circle at center,rgba(190,160,255,.45),rgba(190,160,255,0) 68%)' }),
    h({ position: 'absolute', right: 60, top: 96, width: 400, height: 400, borderRadius: 999, border: '3px solid rgba(225,210,255,.45)' }),
    { type: 'img', props: { src: png(art), width: G ? 390 : 360, height: G ? 390 : 360, style: { position: 'absolute', right: G ? 65 : 80, top: G ? 100 : 110 } } },
    h({ position: 'absolute', left: 64, top: 48, fontSize: 34, color: '#fff' }, '우니조아'),
    h({ position: 'absolute', left: 64, top: 112, width: 640, height: 400, flexDirection: 'column', justifyContent: 'center' }, body),
    h({ position: 'absolute', left: 64, bottom: 44, alignItems: 'center', gap: 20 }, [
      h({ fontSize: 28, color: '#fff', backgroundImage: 'linear-gradient(100deg,#7354E8,#B05BE0)', padding: '14px 32px', borderRadius: 999 }, c.kind === 's' && c.kws ? '나는 어떤 타입일까? 내 사주도 무료로 보기 →' : c.cta ? c.cta + ' →' : '눌러서 결과 보기 · 내 운세도 보러 가기 →'),
      h({ fontSize: 24, color: '#cfc7f2' }, 'woonijoa.com')
    ])
  ]);
}

module.exports = async (req, res) => {
  const q = req.query || {};
  const got = q.i ? core.readInvite(String(q.i)) : core.read(String(q.r || ''));   /* i = 궁합 신청 링크 */
  if (!got) { res.statusCode = 302; res.setHeader('Location', '/og.jpg'); return res.end(); }
  try {
    if (!font) font = fs.readFileSync(A('Pretendard-Bold.subset.otf'));
    const satori = (await import('satori')).default;
    const { Resvg } = require('@resvg/resvg-js');
    const svg = await satori(tree(got.card), { width: 1200, height: 630, fonts: [{ name: 'Pretendard', data: font, weight: 700, style: 'normal' }] });
    const buf = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 }, font: { loadSystemFonts: false } }).render().asPng();
    res.statusCode = 200;
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=31536000, immutable');
    res.end(buf);
  } catch (e) {
    console.error('og', e);
    res.statusCode = 302; res.setHeader('Location', '/og.jpg'); res.end();
  }
};
module.exports.tree = tree;
