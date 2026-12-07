/* Cloudflare Workers 용 공유 미리보기 이미지(/api/og). Vercel 의 api/og.js 와 같은 카드(api/_lib/og-tree.js)를 그린다.
   차이: Node 전용 @resvg/resvg-js 대신 wasm 판(@resvg/resvg-wasm). satori 는 0.12 대(별칭 satori-w, yoga-wasm)를 쓴다 —
   최신 satori(0.6x)는 harfbuzz wasm 을 fetch 로 받는데 Workers 에서는 멈춘다(2026-12-07 확인). 0.12 는 harfbuzz 없이 같은 카드를 그린다.
   Workers 는 실행 중에 wasm 을 바이트에서 컴파일할 수 없어서, wasm 파일을 모듈로 import 한다(wrangler 가 미리 컴파일). */
import satori, { init as initSatori } from 'satori-w/wasm';
import initYoga from 'yoga-wasm-web';
import yogaWasm from 'yoga-wasm-web/dist/yoga.wasm';
import { Resvg, initWasm } from '@resvg/resvg-wasm';
import resvgWasm from '@resvg/resvg-wasm/index_bg.wasm';
import fontData from '../api/_assets/Pretendard-Bold.subset.otf';
import uWave from '../api/_assets/u-wave.png';
import uPouch from '../api/_assets/u-pouch.png';
import ujHug from '../api/_assets/uj-hug.png';
import joaLetter from '../api/_assets/joa-letter.png';
import ogTree from '../api/_lib/og-tree.js';
import core from '../api/_lib/core.js';

const PNG = { 'u-wave': uWave, 'u-pouch': uPouch, 'uj-hug': ujHug, 'joa-letter': joaLetter };
const urls = {};
function b64(buf){
  const u8 = new Uint8Array(buf); let s = '';
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(s);
}
const png = n => urls[n] || (urls[n] = 'data:image/png;base64,' + b64(PNG[n]));
let ready = null;
const boot = () => ready || (ready = Promise.all([initYoga(yogaWasm).then(y => initSatori(y)), initWasm(resvgWasm)]).catch(e => { ready = null; throw e; }));

export async function og(url){
  const q = url.searchParams;
  const got = q.get('i') ? core.readInvite(String(q.get('i'))) : core.read(String(q.get('r') || ''));
  if (!got) return Response.redirect(url.origin + '/og.jpg', 302);
  try {
    await boot();
    const svg = await satori(ogTree.tree(got.card, png), { width: 1200, height: 630, fonts: [{ name: 'Pretendard', data: fontData, weight: 700, style: 'normal' }] });
    const out = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 }, font: { loadSystemFonts: false } }).render();
    const buf = out.asPng();
    return new Response(buf, { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400, s-maxage=31536000, immutable' } });
  } catch (e) {
    console.error('og', e && e.stack || e);
    return Response.redirect(url.origin + '/og.jpg', 302);
  }
}
