/* 2027 내 운 순위 분포표 만들기: 1940-01-01 ~ 2010-12-31 모든 날 × 12시진 × 남녀 → src/v2/rank.json
   실행: node scripts/v2-rank.js  (엔진·점수 규칙을 바꾸면 다시 돌린다) */
const fs = require('fs'), path = require('path');
const MS = require('../src/engine.js'), SC = require('../src/v2/score.js');
const acc = { money: {}, love: {}, health: {} }; let n = 0;
for (let t = Date.UTC(1940, 0, 1); t <= Date.UTC(2010, 11, 31); t += 864e5) {
  const d = new Date(t);
  for (let hr = 0; hr < 24; hr += 2) for (const g of ['F', 'M']) {
    const r = MS.calc({ y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), hour: hr + 1, minute: 0, gender: g, cal: 'solar', now: new Date('2027-06-01T00:00:00+09:00') });
    if (r.error) continue;
    const s = SC.score(r, g);
    for (const k of ['money', 'love', 'health']) acc[k][s[k]] = (acc[k][s[k]] || 0) + 1;
    n++;
  }
}
const out = {};
for (const k in acc) { out[k] = {}; for (const s in acc[k]) out[k][s] = +(acc[k][s] / n).toFixed(6); }
out.n = n;
fs.writeFileSync(path.join(__dirname, '../src/v2/rank.json'), JSON.stringify(out));
console.log('charts', n);
