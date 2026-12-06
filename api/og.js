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
const { tree: drawTree } = require('./_lib/og-tree.js');
const tree = c => drawTree(c, png);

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
