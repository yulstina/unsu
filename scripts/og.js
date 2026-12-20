/* Generate the 1200x630 share preview and app icons, then run npm run build:site. */
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const ROOT = __dirname + '/..';
  const source = fs.readFileSync(ROOT + '/scripts/assets/og-source.png').toString('base64');
  const b = await chromium.launch();

  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await p.setContent('<body style="margin:0"><img alt="" style="display:block;width:1200px;height:630px;object-fit:cover" src="data:image/png;base64,' + source + '"></body>');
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
