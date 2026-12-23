/* 공유 이미지 1200×630 만들기: node scripts/og-share.js [slug …]  → src/img/og-<slug>.jpg (글·그림은 scripts/share-pages.js) */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const { PAGES } = require('./share-pages.js');
const b64 = f => fs.readFileSync(path.join(R, f)).toString('base64');
const font = (w, s) => b64('scripts/assets/fonts/gowun-batang-' + s + '-' + w + '-normal.woff2');
const FF = [['korean', ''], ['latin', ';unicode-range:U+0000-00FF']].map(([s, u]) => [400, 700].map(w => `@font-face{font-family:GB;font-weight:${w};src:url(data:font/woff2;base64,${font(w, s)}) format('woff2')${u}}`).join('')).join('');
/* 별자리 그림: 같은 밤하늘 위에 그 별자리를 크게 */
const star = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r * 3.4}" fill="url(#g)"/><path d="M${x} ${y - r * 2.4}L${x + r * .42} ${y - r * .42}L${x + r * 2.4} ${y}L${x + r * .42} ${y + r * .42}L${x} ${y + r * 2.4}L${x - r * .42} ${y + r * .42}L${x - r * 2.4} ${y}L${x - r * .42} ${y - r * .42}Z" fill="#FFF7DF"/>`;
const con = C => `<svg class="con" viewBox="0 0 100 100"><defs><radialGradient id="g"><stop offset="0" stop-color="#FFE9B0" stop-opacity=".85"/><stop offset=".35" stop-color="#F3CB72" stop-opacity=".28"/><stop offset="1" stop-color="#F3CB72" stop-opacity="0"/></radialGradient></defs>${C.l.map(l => { const a = C.s[l[0]], b = C.s[l[1]]; return `<path d="M${a}L${b}" stroke="#F6E3B4" stroke-width=".55" stroke-opacity=".8"/>`; }).join('')}${C.s.map((p, i) => star(p[0], p[1], i % 3 ? 1.7 : 2.4)).join('')}</svg>`;
const html = P => { const src = 'data:image/webp;base64,' + b64('src/img/' + P.art + '.webp'), bg = P.bg ? 'data:image/webp;base64,' + b64('src/img/' + P.bg + '.webp') : src; return `<html><head><style>${FF}
  *{box-sizing:border-box}body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;font-family:GB,serif;background:#1B1030}
  .bg{position:absolute;inset:-80px;width:1360px;height:790px;object-fit:cover;filter:blur(46px) saturate(1.1) brightness(.62)}
  .veil{position:absolute;inset:0;background:linear-gradient(90deg,rgba(22,12,38,.78),rgba(22,12,38,.5) 45%,rgba(22,12,38,0) 70%)}
  .art{position:absolute;right:0;top:0;width:650px;height:630px;object-fit:cover;object-position:50% ${P.y || 0}%;-webkit-mask:linear-gradient(90deg,transparent,#000 34%)}
  .art.fit{object-fit:contain;right:40px;top:35px;width:560px;height:560px;-webkit-mask:none;transform:rotate(${P.rot || 0}deg);filter:drop-shadow(0 18px 26px rgba(10,4,20,.55))}
  .art.off{display:none}.sky{position:absolute;inset:0;width:1200px;height:630px;object-fit:cover;object-position:50% 0;transform:scale(1.42);transform-origin:44% 0;filter:brightness(.55) saturate(1.1);-webkit-mask:linear-gradient(90deg,transparent 20%,#000 62%)}
  .con{position:absolute;right:20px;top:0;width:630px;height:630px;overflow:visible}
  .tx{position:absolute;left:76px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;color:#FBF6FF}
  .eb{font-size:27px;font-weight:700;color:#E8D3A4;letter-spacing:.02em}.eb b{color:#CDBDEB;font-weight:400;margin-left:16px}
  h1{margin:24px 0 0;font-size:66px;line-height:1.3;font-weight:700;letter-spacing:-.02em;white-space:nowrap;text-shadow:0 3px 22px rgba(14,6,28,.7)}
  p{margin:20px 0 0;font-size:29px;line-height:1.5;color:#E4D9F5;white-space:nowrap;text-shadow:0 2px 12px rgba(14,6,28,.7)}
  .go{margin-top:36px;align-self:flex-start;padding:15px 32px 17px;border-radius:18px;font-size:27px;font-weight:700;color:#2A1748;background:#E9DFFB;box-shadow:0 6px 0 #A893D0}
  </style></head><body><img class="bg" src="${bg}"><div class="veil"></div>${P.con ? `<img class="sky" src="${src}">` + con(P.con) : ''}<img class="art${P.con ? ' off' : ''}${P.fit ? ' fit' : ''}" src="${src}">
  <div class="tx"><div class="eb">우니조아<b>${P.k}</b></div><h1>${P.t}</h1><p>${P.p}</p><div class="go">${P.b}</div></div></body></html>`; };
(async () => {
  const only = process.argv.slice(2), b = await chromium.launch(), L = PAGES.filter(P => !only.length || only.includes(P.s));
  await Promise.all([0, 1, 2, 3].map(async n => { const p = await b.newPage({ viewport:{ width:1200, height:630 } });
    for (let i = n; i < L.length; i += 4){ await p.setContent(html(L[i])); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path:path.join(R, 'src/img/og-' + L[i].s + '.jpg'), type:'jpeg', quality:86 }); } }));
  await b.close();
})();
