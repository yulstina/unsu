/* public/js/lunar.js + core.js(빌드 결과) → api/_lib/engine.gen.js
   서버에서 vm 없이 같은 계산 엔진을 require 로 쓰기 위한 묶음. Cloudflare Workers 는 node:vm 이 동작하지 않는다(2026-12-07).
   build.js 가 끝에 자동으로 부른다. 따로 돌릴 땐: node scripts/engine.js */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..');
const js = f => fs.readFileSync(path.join(ROOT, 'public/js', f), 'utf8');
module.exports = function makeEngine(){
  const lunar = js('lunar.js'), core = js('core.js');
  /* 어떤 전역 이름이 생기는지는 생성할 때 vm 으로 한 번 돌려서 알아낸다 */
  const c = vm.createContext({ console, Buffer });
  const before = new Set(Object.keys(c));
  vm.runInContext(lunar, c); vm.runInContext(core, c);
  const names = Object.keys(c).filter(k => !before.has(k) && /^[A-Za-z_$][\w$]*$/.test(k) && k !== 'KoreanLunarCalendar');
  const out = '/* 자동 생성 파일 — 고치지 말 것. scripts/engine.js (npm run build:site) 가 public/js/lunar.js + core.js 로 만든다 */\n' +
    'var KoreanLunarCalendar = (function(){ var module = { exports: {} }, exports = module.exports, define;\n' + lunar + '\nreturn module.exports; })();\n' +
    core + '\n;module.exports = { KoreanLunarCalendar: KoreanLunarCalendar, ' + names.map(n => n + ': ' + n).join(', ') + ' };\n';
  fs.writeFileSync(path.join(ROOT, 'api/_lib/engine.gen.js'), out);
  return names;
};
if (require.main === module) console.log('engine.gen.js:', module.exports().join(' '));
