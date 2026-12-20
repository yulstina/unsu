/* Generate the 1200x630 share preview and app icons, then run npm run build:site. */
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const ROOT = __dirname + '/..';
  const source = fs.readFileSync(ROOT + '/scripts/assets/og-source.png').toString('base64');
  const b = await chromium.launch();

  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  /* 2026-12-20 소율: 링크 미리보기에 궁금증을 부르는 글. 그림 속 한글은 HTML로 얹는다(고운바탕), 그림 왼쪽 빈 하늘에만 */
  const font = (w, sub) => fs.readFileSync(ROOT + '/scripts/assets/fonts/gowun-batang-' + (sub || 'korean') + '-' + w + '-normal.woff2').toString('base64');
  await p.setContent(`<html><head><style>
    @font-face{font-family:GB;font-weight:400;src:url(data:font/woff2;base64,${font(400)}) format('woff2')}
    @font-face{font-family:GB;font-weight:700;src:url(data:font/woff2;base64,${font(700)}) format('woff2')}
    @font-face{font-family:GB;font-weight:400;src:url(data:font/woff2;base64,${font(400, 'latin')}) format('woff2');unicode-range:U+0000-00FF}
    @font-face{font-family:GB;font-weight:700;src:url(data:font/woff2;base64,${font(700, 'latin')}) format('woff2');unicode-range:U+0000-00FF}
    body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;font-family:GB,serif;background:#3b2138}
    .bg{position:absolute;inset:0;width:1200px;height:630px;object-fit:cover;object-position:62% 50%}
    .veil{position:absolute;inset:0;background:linear-gradient(90deg,rgba(40,18,38,.72) 0,rgba(48,22,45,.45) 30%,rgba(48,22,45,0) 46%)}
    .tx{position:absolute;left:72px;top:0;bottom:0;width:440px;display:flex;flex-direction:column;justify-content:center;color:#fbf1e2}
    .eb{display:flex;align-items:center;gap:12px;font-size:21px;letter-spacing:.14em;color:#e9c987;font-weight:700}
    .eb i{display:block;width:34px;height:1px;background:linear-gradient(90deg,#e9c987,transparent)}
    h1{margin:22px 0 0;font-size:50px;line-height:1.32;font-weight:700;letter-spacing:-.01em;text-shadow:0 2px 18px rgba(30,10,28,.55)}
    h1 em{font-style:normal;color:#f3d48f}
    p{margin:22px 0 0;font-size:22px;line-height:1.55;color:rgba(251,241,226,.86)}
    .go{margin-top:30px;align-self:flex-start;padding:12px 24px 13px;border:1.5px solid rgba(233,201,135,.85);border-radius:999px;font-size:20px;font-weight:700;color:#f3d48f;background:rgba(40,18,38,.35)}
  </style></head><body><img class="bg" alt="" src="data:image/png;base64,${source}"><div class="veil"></div>
    <div class="tx"><div class="eb">우니조아<i></i></div>
      <h1>2027년, 나에게<br>먼저 오는 건<br><em>돈</em>일까, <em>사람</em>일까</h1>
      <p>생년월일을 넣으면<br>우니가 봉인된 편지를 열어 줘요</p>
      <div class="go">무료로 먼저 열어 보기</div></div></body></html>`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: ROOT + '/public/og.jpg', type: 'jpeg', quality: 90 });
  await p.close();

  // icons — 2026-11-15부터 우니조아 앱 아이콘 PNG(docs/brand/woonijoa-app-icon.png)가 원본
  const iconSrc = 'data:image/png;base64,' + fs.readFileSync(ROOT + '/docs/brand/woonijoa-app-icon.png').toString('base64');
  for (const [name, size] of [['icon-512', 512], ['icon-192', 192], ['apple-touch-icon', 180], ['favicon-32', 32]]){
    const q = await b.newPage({ viewport: { width: size, height: size } });
    await q.setContent(`<html><body style="margin:0;background:#05060f"><img src="${iconSrc}" width="${size}" height="${size}" style="display:block"></body></html>`);
    await q.screenshot({ path: ROOT + `/public/icons/${name}.png`, omitBackground: false });
  }
  await b.close();
  for (const f of ['og.jpg', 'icons/icon-512.png', 'icons/icon-192.png', 'icons/apple-touch-icon.png']) console.log(f, fs.statSync(ROOT + '/public/' + f).size);
})();
