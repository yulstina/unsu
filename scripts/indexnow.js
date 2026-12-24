/* IndexNow 알림: 배포가 끝나 운영 sitemap.xml 이 저장소 것과 같아지면, 가장 최근에 고친 주소만 검색엔진에 알린다.
   GitHub Actions(.github/workflows/indexnow.yml)가 돌린다. 보내지 않고 목록만 보기: node scripts/indexnow.js --dry */
const fs = require('fs'), path = require('path');
const PUB = path.join(__dirname, '../public');
/* 열쇠 = public/<열쇠>.txt 파일 이름. seo.js 를 부르면 npm 설치가 필요해져서 파일에서 바로 읽는다 */
const INDEXNOW = (fs.readdirSync(PUB).find(f => /^[0-9a-f]{32}\.txt$/.test(f)) || '').slice(0, -4);
if (!INDEXNOW) throw new Error('public/<열쇠>.txt 가 없어요. npm run build:site 를 확인해 주세요.');
const HOST = 'woonijoa.com', SITE = 'https://' + HOST;
const local = fs.readFileSync(path.join(PUB, 'sitemap.xml'), 'utf8');
const rows = [...local.matchAll(/<loc>(.+?)<\/loc><lastmod>(.+?)<\/lastmod>/g)].map(m => [m[1], m[2]]);
const last = rows.map(r => r[1]).sort().pop(), urlList = rows.filter(r => r[1] === last).map(r => r[0]);
const wait = ms => new Promise(ok => setTimeout(ok, ms));

(async () => {
  console.log(last + ' 에 고친 주소 ' + urlList.length + '개\n' + urlList.join('\n'));
  if (process.argv.includes('--dry')) return;
  /* Cloudflare 배포가 끝날 때까지 기다린다(최대 20분) */
  let live = false;
  for (let i = 0; i < 40 && !live; i++) {
    live = await fetch(SITE + '/sitemap.xml?t=' + Date.now()).then(r => r.text()).then(t => t.trim() === local.trim()).catch(() => false);
    if (!live) await wait(30000);
  }
  if (!live) throw new Error('20분 안에 운영 사이트에 반영되지 않았어요. Cloudflare 빌드를 확인하고 Actions 에서 다시 실행해 주세요.');
  const body = JSON.stringify({ host: HOST, key: INDEXNOW, keyLocation: `${SITE}/${INDEXNOW}.txt`, urlList });
  let ok = 0;
  for (const u of ['https://searchadvisor.naver.com/indexnow', 'https://api.indexnow.org/indexnow']) {
    const r = await fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body }).catch(e => ({ status: 0, text: async () => String(e) }));
    console.log(u, r.status, (await r.text()).slice(0, 300));
    if (r.status === 200 || r.status === 202) ok++;
  }
  if (!ok) throw new Error('알림을 받은 검색엔진이 없어요');
})().catch(e => { console.error(e.message); process.exit(1); });
