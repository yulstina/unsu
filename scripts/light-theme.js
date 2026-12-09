/* 밝은 테마 자동 생성 (2026-12-02 소율: 어두운 테마 + 밝은 테마 둘 다)
   app.src.html 의 CSS 는 밤하늘(어두운) 기준으로 3천 줄 넘게 색이 직접 적혀 있다.
   빌드할 때 규칙마다 색을 밝은 바탕용으로 바꾼 사본을 html[data-theme="light"] 아래에 만들어 붙인다.
   - 글자색(color·fill·stroke): 밝은 색 → 같은 색조의 짙은 색. 이미 짙은 글자(종이 카드 위 글자)는 그대로.
   - 바탕(background): 짙은 색 → 같은 색조의 아주 옅은 색. 채도 높은 중간 색(보라 버튼 등)·밝은 종이는 그대로.
   - 흰 반투명(유리 윤곽·하이라이트) → 옅은 보라 먹 반투명.
   - 자기 바탕이 그대로 남는 규칙(보라 버튼 위 흰 글자 등)은 글자색도 그대로 둔다.
   손으로 맞출 곳은 app.src.html 끝의 '밝은 테마 손질' 블록에서 덮어쓴다. */
'use strict';

const HEX = /#([0-9a-fA-F]{3,8})\b/g;
const RGB = /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+%?)\s*)?\)/g;
const NAMED = /(^|[\s,(:])(white|black)(?=$|[\s,);!])/g;

function parseHex(h){
  h = h.slice(1);
  if (h.length === 3 || h.length === 4) h = h.split('').map(c => c + c).join('');
  if (h.length !== 6 && h.length !== 8) return null;
  const n = parseInt(h.slice(0, 6), 16);
  return { r:(n >> 16) & 255, g:(n >> 8) & 255, b:n & 255, a:h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1 };
}
function toHsl({ r, g, b }){
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  let h = 0, s = 0;
  if (mx !== mn){
    const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6;
  }
  return { h, s, l };
}
function fromHsl(h, s, l){
  if (!s){ const v = Math.round(l * 255); return { r:v, g:v, b:v }; }
  const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = t => { t = (t + 1) % 1; return t < 1/6 ? p + (q - p) * 6 * t : t < 1/2 ? q : t < 2/3 ? p + (q - p) * (2/3 - t) * 6 : p; };
  return { r:Math.round(f(h + 1/3) * 255), g:Math.round(f(h) * 255), b:Math.round(f(h - 1/3) * 255) };
}
const out = (c, a) => a >= 1 ? '#' + [c.r, c.g, c.b].map(v => v.toString(16).padStart(2, '0')).join('') : `rgba(${c.r},${c.g},${c.b},${+a.toFixed(3)})`;

/* 종류: 'fg' 글자·선, 'bg' 바탕, 'line' 윤곽·그림자 */
function mapColor(c, kind){
  const { h, s, l } = toHsl(c), a = c.a;
  const whiteish = l > .9 && s < .5;
  if (kind === 'fg'){
    if (l < .5) return null;                       /* 이미 짙은 글자 */
    if (whiteish) return out({ r:35, g:27, b:61 }, a);   /* 흰 글자 → 잉크 #231B3D */
    /* 밝은 색 글자 → 같은 색조로 짙게 (금 → 짙은 금, 연보라 → 보라) */
    const nl = Math.max(.2, Math.min(.34, 1.02 - l));
    return out(fromHsl(h, Math.min(1, s * .9 + .15), nl), a);
  }
  if (kind === 'bg'){
    if (whiteish) return a >= .95 ? null : out({ r:74, g:52, b:150 }, Math.min(1, a * .55));   /* 흰 반투명 덧칠 → 옅은 보라 (불투명 흰 면은 그대로) */
    if (l > .7 && a < .5) return out(fromHsl(h, Math.min(1, s), .5), Math.min(.16, a * 1.1));   /* 옅은 색 덧칠 → 같은 색조로 살짝 */
    if (l <= .32){                                  /* 짙은 바탕 → 옅은 유리 */
      const tint = fromHsl(h, Math.min(.6, s), .975 - l * .12);
      return out(tint, a < 1 ? Math.min(1, .55 + a * .4) : 1);
    }
    return null;                                    /* 중간 채도 색·밝은 종이는 그대로 */
  }
  /* line: 테두리·그림자 */
  if (whiteish || (l > .7 && a < 1)) return out({ r:60, g:40, b:120 }, Math.min(1, a * .6));
  if (l < .2 && a < 1) return out({ r:60, g:40, b:110 }, Math.min(.18, a * .3));   /* 검은 그림자는 옅게 */
  if (l < .3) return out(fromHsl(h, Math.min(.5, s), .9), a);
  if (l > .7) return out(fromHsl(h, Math.min(1, s), Math.max(.35, 1.05 - l)), a);
  return null;
}
function kindOf(prop){
  if (/^(color|fill|stroke|-webkit-text-fill-color|caret-color|text-decoration-color|outline-color|accent-color)$/.test(prop)) return 'fg';
  if (/^background/.test(prop)) return 'bg';
  if (/^(border|box-shadow|text-shadow|filter|outline|column-rule)/.test(prop)) return 'line';
  return null;
}
function mapValue(v, kind){
  let changed = false;
  const rep = (m, c) => { if (!c) return m; const n = mapColor(c, kind); if (n){ changed = true; return n; } return m; };
  /* var(--x, #fff) 같은 대체값도 바꾼다. url(...) 안은 건드리지 않는다 */
  const parts = v.split(/(url\([^)]*\))/);
  const nv = parts.map(p => p.startsWith('url(') ? p : p
    .replace(HEX, m => rep(m, parseHex(m)))
    .replace(RGB, (m, r, g, b, a) => rep(m, { r:+r, g:+g, b:+b, a:a == null ? 1 : a.endsWith('%') ? parseFloat(a) / 100 : +a }))
    .replace(NAMED, (m, pre, w) => pre + rep(w, w === 'white' ? { r:255, g:255, b:255, a:1 } : { r:0, g:0, b:0, a:1 }))
  ).join('');
  return changed ? nv : null;
}

/* 보라 버튼·금색 배지처럼 채도 있는 불투명 바탕이 있는가 (그 위 흰 글자는 그대로 둔다) */
function solidMid(v){
  const cols = [];
  v.replace(HEX, m => { const c = parseHex(m); if (c) cols.push(c); return m; })
   .replace(RGB, (m, r, g, b, a) => { cols.push({ r:+r, g:+g, b:+b, a:a == null ? 1 : +a }); return m; });
  return cols.some(c => { const { s, l } = toHsl(c); return c.a >= .5 && l > .32 && l < .86 && s > .25; });
}
function splitDecls(body){
  const res = []; let depth = 0, cur = '';
  for (const ch of body){
    if (ch === '(') depth++; else if (ch === ')') depth--;
    if (ch === ';' && !depth){ res.push(cur); cur = ''; } else cur += ch;
  }
  if (cur.trim()) res.push(cur);
  return res.map(d => { const i = d.indexOf(':'); return i < 0 ? null : { p:d.slice(0, i).trim().toLowerCase(), v:d.slice(i + 1).trim() }; }).filter(Boolean);
}
/* :where() 로 감싸 원래 규칙과 구체성이 같게 하고, 원래 규칙 바로 뒤에 붙인다 → 어두운 테마의 덮어쓰기 순서가 그대로 지켜진다 */
const PREFIX = ':where(html[data-theme="light"])';
function prefixSel(sel){
  return sel.split(',').map(s => {
    s = s.trim(); if (!s) return s;
    if (/^:root\b/.test(s)) return null;
    if (/^html\b/.test(s)) return s.replace(/^html/, 'html:where([data-theme="light"])');
    return PREFIX + ' ' + s;
  }).filter(Boolean).join(',');
}
/* 손으로 칠한 종이·도장 등 고유 색을 가진 화면은 건드리지 않는다 */
const SKIP_SEL = /\.(sb-|story|dsl-|ob-paper|paper|pkc|rp-off|hm3-off|ezs|ezw|ezg|rv-)/;   /* 2026-12-09 st-·stm- 제거: 설정 시트(.st-prof·.st-pn·.st-l 등)까지 걸려 밝은 테마에서 흰 글씨가 남았다. 이야기 화면 st-는 @LIGHT_AUTO@ 뒤라 원래 변환 대상이 아님 */   /* 2026-12-03 lz-(다섯 렌즈)·dc-big(대운)은 어두운 색으로 칠해져 있어 밝은 테마에서 흰 글씨가 남았다 → 변환 대상에 넣음 */

function transformRule(sel, body){
  if (SKIP_SEL.test(sel)) return '';
  const ps = prefixSel(sel); if (!ps) return '';
  const decls = splitDecls(body);
  const bgKeep = decls.some(d => kindOf(d.p) === 'bg' && solidMid(d.v));
  const outD = [];
  for (const d of decls){
    if (d.p.startsWith('--')){   /* 규칙 안 강조색 변수(--c, --elc 등)는 글자색처럼 짙게 */
      const vk = /tint|bg|surf|glass|wash|scrim|canvas|fill-bg|panel/.test(d.p) ? 'bg' : /shadow|line|edge|border|glow/.test(d.p) ? 'line' : 'fg';
      const nv = mapValue(d.v, vk); if (nv) outD.push(d.p + ':' + nv); continue;
    }
    const k = kindOf(d.p); if (!k) continue;
    if (k === 'fg' && bgKeep) continue;
    const nv = mapValue(d.v, k); if (nv) outD.push(d.p + ':' + nv);
  }
  return outD.length ? ps + '{' + outD.join(';') + '}' : '';
}

function walk(css){
  let i = 0, res = '';
  while (i < css.length){
    const open = css.indexOf('{', i); if (open < 0) break;
    const head = css.slice(i, open).trim();
    if (head.startsWith('@')){
      /* 블록 끝 찾기 */
      let depth = 1, j = open + 1;
      while (j < css.length && depth){ if (css[j] === '{') depth++; else if (css[j] === '}') depth--; j++; }
      const inner = css.slice(open + 1, j - 1);
      if (/^@(media|supports)/.test(head)) res += head + '{' + walk(inner) + '}';
      else res += head + '{' + inner + '}';
      i = j; continue;
    }
    const close = css.indexOf('}', open);
    res += head + '{' + css.slice(open + 1, close) + '}' + transformRule(head, css.slice(open + 1, close));
    i = close + 1;
  }
  return res;
}

/* 어두운 CSS 전체를 받아, 규칙마다 바로 뒤에 밝은 테마 사본을 끼운 CSS를 돌려준다.
   자리표(@LIGHT_AUTO@) 뒤(밝은 테마 손질 블록)는 그대로 붙인다. */
function withLight(css){
  const cut = css.indexOf('/*@LIGHT_AUTO@*/');
  const head = cut > 0 ? css.slice(0, cut) : css, tail = cut > 0 ? css.slice(cut) : '';
  return walk(head.replace(/\/\*[\s\S]*?\*\//g, '')) + tail;
}
module.exports = { withLight, mapColor, mapValue };
