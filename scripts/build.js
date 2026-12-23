/* src/ → public/ 빌드: index.html + css/style.css + js/*.js 로 분리·압축
   실행: npm install && npm run build:site  (og 이미지·아이콘은 scripts/og.js) */
const fs = require('fs');
const crypto = require('crypto');
const ver = s => crypto.createHash('md5').update(s).digest('hex').slice(0, 8);
const path = require('path');
/* GA4 측정 ID(G-XXXX). 받으면 여기 넣거나 빌드 환경변수 GA4_ID 로. 없으면 화면은 dataLayer 에만 쌓는다 */
const GA4_ENV = process.env.GA4_ID || 'G-EX8GBFH6TZ';
const GA4 = /^G-[A-Z0-9]{4,}$/.test(GA4_ENV) ? GA4_ENV : '';
/* 카카오톡 채널 주소(https://pf.kakao.com/_xxxx). 받으면 빌드 환경변수 KAKAO_CHANNEL_URL 로. 없으면 개편판 홈의 '카톡으로 소식 받기' 줄을 숨긴다 */
const KCH_ENV = process.env.KAKAO_CHANNEL_URL || '';
const KCH = /^https:\/\/pf\.kakao\.com\/_[A-Za-z0-9]+$/.test(KCH_ENV) ? KCH_ENV : '';
const { minify } = require('terser');
const CleanCSS = require('clean-css');
const SEO = require('./seo.js');
const ROOT = path.join(__dirname, '..');
const r = f => fs.readFileSync(path.join(ROOT, f.startsWith('node_modules') ? f : 'src/' + f), 'utf8');
const OUT = path.join(ROOT, 'public');
const SITE = 'https://woonijoa.com';
/* og.jpg가 바뀌면 주소도 바뀌게(?v=해시): 카톡·SNS가 예전 미리보기를 캐시해 두는 문제 방지 */
const OG = SITE + '/og.jpg?v=' + ver(fs.readFileSync(path.join(__dirname, '..', 'public', 'og.jpg')));
/* 아이콘도 바뀌면 주소가 바뀌게(브라우저 탭·홈 화면 아이콘 캐시 방지) */
const FAV = ver(fs.readFileSync(path.join(OUT, 'icons', 'favicon-32.png'))), ICV = ver(fs.readFileSync(path.join(OUT, 'icons', 'icon-512.png')));

(async () => {
  ['css', 'js', 'icons', 'img'].forEach(d => fs.mkdirSync(path.join(OUT, d), { recursive: true }));
  /* src/img/* → public/img/* (배너 등 정적 이미지) */
  if (fs.existsSync(path.join(ROOT, 'src/img'))) for (const f of fs.readdirSync(path.join(ROOT, 'src/img'))) fs.copyFileSync(path.join(ROOT, 'src/img', f), path.join(OUT, 'img', f));
  const src = r('app.src.html');
  const styleStart = src.indexOf('<style>'), styleEnd = src.indexOf('</style>');
  const cssSrc = src.slice(styleStart + 7, styleEnd);
  /* 밝은 테마: 어두운 CSS를 바꾼 사본을 자리표에 끼운다 (scripts/light-theme.js) */
  const css = require('./light-theme.js').withLight(cssSrc);
  const bodyStart = src.indexOf('<canvas id="atmosphere"');
  const scriptsStart = src.indexOf('<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap');
  const markup = src.slice(bodyStart, scriptsStart).trim();

  const cssMin = new CleanCSS({ level: 1 }).minify(css).styles;
  fs.writeFileSync(path.join(OUT, 'css/style.css'), cssMin);

  const jsOpts = { compress: { passes: 2 }, mangle: true, format: { ascii_only: false, comments: false } };
  const lunar = r('node_modules/korean-lunar-calendar/dist/korean-lunar-calendar.min.js').replace(/\/\/# sourceMappingURL=.*$/m, '').trim();
  fs.writeFileSync(path.join(OUT, 'js/lunar.js'), '/*! korean-lunar-calendar v0.4.0 | MIT License | (c) 2022 Jinil Lee */\n' + lunar + '\n');
  const figures = (await minify(r('figures.js') + '\n' + r('render.js'), jsOpts)).code;
  fs.writeFileSync(path.join(OUT, 'js/figures.js'), figures);
  const core = (await minify(r('engine.js').replace(/if \(typeof module[^\n]*\n?/, '') + '\n' + r('content.js') + '\n' + r('content_legacy.js') + '\n' + r('daily.js') + '\n' + r('taekil.js').replace(/if \(typeof module[^\n]*\n?/, '') + '\n' + r('lens.js').replace(/if \(typeof module[^\n]*\n?/, '') + '\n' + r('story.js') + '\n' + r('reveal.js').replace(/if \(typeof module[^\n]*\n?/, '') + '\n' + r('dream.js').replace(/if \(typeof module[^\n]*\n?/, '') + '\n' + r('textcheck.js').replace(/if \(typeof module[^\n]*\n?/, '') + '\n' + r('share.js').replace(/if \(typeof module[^\n]*\n?/, '') + '\n' + r('legal.js').replace(/if \(typeof module[^\n]*\n?/, ''), jsOpts)).code;
  fs.writeFileSync(path.join(OUT, 'js/core.js'), core);
  const app = (await minify(r('app.js'), jsOpts)).code;
  fs.writeFileSync(path.join(OUT, 'js/app.js'), app);

  const markupMin = markup.replace(/\n\s+/g, '\n').replace(/>\s+</g, '><');
  const html = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>우니조아 — 매일 열어보는 나만의 행운 부적</title>
<meta name="description" content="만세력으로 푸는 사주 원국·대운, 매일 바뀌는 오늘의 운세, 궁합, 꿈해몽, 행운 부적까지. 생년월일만 입력하면 30초면 시작해요.">
<meta name="theme-color" content="#0d0b1e">
<script>try{if(localStorage.getItem('unsu_theme')==='light'){document.documentElement.setAttribute('data-theme','light');document.querySelector('meta[name=theme-color]').content='#F6F0E7'}}catch(e){}try{var f=parseInt(localStorage.getItem('unsu_fs'),10);if(f>=0&&f<=2)document.documentElement.setAttribute('data-fs',f);var x=localStorage.getItem('unsu_fx'),a=(localStorage.getItem('unsu_fxauto')||'').split('|');if(x==='lite'||(x!=='full'&&a[0]==='lite'))document.documentElement.setAttribute('data-perf','lite')}catch(e){}</script>
<link rel="canonical" href="${SITE}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="우니조아">
<meta property="og:locale" content="ko_KR">
<meta property="og:url" content="${SITE}/">
<meta property="og:title" content="우니조아 — 매일 열어보는 나만의 행운 부적">
<meta property="og:description" content="만세력 사주 풀이 · 오늘의 운세 · 궁합 · 꿈해몽 · 행운 부적. 생년월일만 입력하면 바로 시작해요.">
<meta property="og:image" content="${OG}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="2027년, 나에게 먼저 오는 건 돈일까 사람일까 — 봉인된 편지를 든 우니와 복주머니를 든 조아">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="우니조아 — 매일 열어보는 나만의 행운 부적">
<meta name="twitter:description" content="만세력 사주 풀이 · 오늘의 운세 · 궁합 · 꿈해몽 · 행운 부적">
<meta name="twitter:image" content="${OG}">
<link rel="icon" href="/icons/favicon-32.png?v=${FAV}" type="image/png" sizes="32x32">
<link rel="icon" href="/icons/icon-192.png?v=${ICV}" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png?v=${ICV}">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="우니조아">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=IBM+Plex+Sans+KR:wght@400;500;600&family=Noto+Serif+KR:wght@500;700&family=Gowun+Batang:wght@400;700&display=swap">
<link rel="stylesheet" href="/css/style.css?v=${ver(cssMin)}">
<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0}</style>
</head>
<body>
${markupMin}
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>
<script src="/js/lunar.js?v=${ver(lunar)}"></script>
<script src="/js/figures.js?v=${ver(figures)}"></script>
<script src="/js/core.js?v=${ver(core)}"></script>
<script src="/js/app.js?v=${ver(app)}"></script>
</body>
</html>
`;
  /* 2026-12-09 소율: woonijoa.com 첫 화면은 개편판(v2). 예전 앱은 /old/ 에 그대로 둔다(공유 링크 /s/·/i/ 도 예전 앱으로 열림) */
  fs.mkdirSync(path.join(OUT, 'old'), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'old/index.html'), html.replace('<link rel="canonical" href="https://woonijoa.com/">', '<link rel="canonical" href="https://woonijoa.com/old/">'));

  fs.writeFileSync(path.join(OUT, 'manifest.webmanifest'), JSON.stringify({
    name:'우니조아 — 고민 하나, 날짜까지 읽어 드려요', short_name:'우니조아', lang:'ko', start_url:'/', scope:'/', display:'standalone',
    background_color:'#0d0b1e', theme_color:'#0d0b1e',
    icons:[{ src:'/icons/icon-192.png?v=' + ICV, sizes:'192x192', type:'image/png' }, { src:'/icons/icon-512.png?v=' + ICV, sizes:'512x512', type:'image/png' }]
  }));
  /* 정적 약관 페이지 /terms /privacy /refund — PG·통신판매업 심사, 카카오 콘솔에 넣을 주소. 내용은 src/legal.js 하나에서 */
  delete require.cache[require.resolve('../src/legal.js')];
  const LEGAL = require('../src/legal.js');
  const page = (k, slug) => {
    const d = LEGAL.DOCS[k];
    const nav = [['terms', '이용약관'], ['privacy', '개인정보처리방침'], ['refund', '환불 정책']].map(([s, t]) => s === slug ? `<b>${t}</b>` : `<a href="/${s}/" data-sw>${t}</a>`).join(' · ');
    return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${d.title} — 우니조아</title><link rel="canonical" href="${SITE}/${slug}/"><meta name="robots" content="index,follow"><meta name="theme-color" content="#0d0b1e">
<link rel="icon" href="/icons/favicon-32.png?v=${FAV}" type="image/png" sizes="32x32">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<style>
:root{color-scheme:dark}body{margin:0;background:#0d0b1e;color:#c9c6e0;font:15px/1.75 'Pretendard Variable',Pretendard,system-ui,sans-serif;word-break:keep-all}
main{max-width:720px;margin:0 auto;padding:28px 20px 64px}header a{color:#fff;text-decoration:none;font-weight:700;font-size:17px}
h1{color:#fff;font-size:24px;margin:22px 0 6px}h4{color:#fff;font-size:16px;margin:26px 0 6px}nav{font-size:14px;color:#8d89ad}nav a{color:#b8b4d8}
a{color:#b9a8ff}ol,ul{padding-left:20px}li{margin:3px 0}.todo{background:rgba(255,154,138,.14);color:#ffb4a8;border-radius:6px;padding:0 6px;font-size:.92em}
.doc-date{color:#8d89ad;margin-top:28px}footer{margin-top:40px;padding-top:18px;border-top:1px solid rgba(255,255,255,.1);font-size:12.5px;color:#8d89ad;line-height:1.8}
</style></head><body><main><header><a href="/#/my" id="bk">← 돌아가기</a></header><h1>${d.title}</h1><nav>${nav}</nav>
${d.html()}
<footer>${LEGAL.footer()}</footer></main>
<script>/* 앱 목록에서 들어왔으면 보던 자리로 돌아간다. 문서끼리 옮길 때는 방문 기록을 쌓지 않는다 */
(function(){var b=document.getElementById('bk');b.onclick=function(e){if(history.length>1&&document.referrer.indexOf(location.origin)===0){e.preventDefault();history.back()}};
document.querySelectorAll('[data-sw]').forEach(function(a){a.onclick=function(e){if(e.metaKey||e.ctrlKey)return;e.preventDefault();location.replace(a.href)}})})()</script></body></html>
`;
  };
  for (const [k, slug] of [['terms', 'terms'], ['privacy', 'privacy'], ['refund', 'refund']]){
    fs.mkdirSync(path.join(OUT, slug), { recursive: true });
    fs.writeFileSync(path.join(OUT, slug, 'index.html'), page(k, slug));
  }
  /* 개편판(v2) 베타 — /v2/ . 엔진·해설은 /js/core.js 그대로, 화면은 src/v2/ (2026-12-07 결정) */
  {
    fs.mkdirSync(path.join(OUT, 'v2'), { recursive: true });
    const v2css = new CleanCSS({ level: 1 }).minify(r('v2/style.css') + '\n' + r('v2/tarot.css')).styles;
    const v2js = (await minify(r('v2/score.js').replace(/if \(typeof module[^\n]*\n?/, '') + '\nwindow.V2RANK=' + r('v2/rank.json').trim() + ';\n' + r('v2/tarot.js') + '\n' + r('v2/motion.js') + '\n' + r('v2/app.js'), jsOpts)).code;
    fs.writeFileSync(path.join(OUT, 'v2/v2.css'), v2css);
    fs.writeFileSync(path.join(OUT, 'v2/v2.js'), v2js);
    /* 2026-12-09 소율: 하단 메뉴 5칸, 가운데는 마법구슬 '물어보기'(동그랗게, 오로라). 아이콘은 둥근 선 + 고르면 옅게 채움 */
    const ico = {
      home: '<path d="M3.5 10.5 12 4l8.5 6.5V19a2 2 0 0 1-2 2h-3.5v-5.5h-6V21H5.5a2 2 0 0 1-2-2z"/>',
      rep: '<path d="M7 3h10a2 2 0 0 1 2 2v16l-3.5-2-3.5 2-3.5-2L5 21V5a2 2 0 0 1 2-2z"/><path d="m12 7.2 1.1 2.2 2.4.35-1.75 1.7.42 2.4L12 12.7l-2.17 1.15.42-2.4-1.75-1.7 2.4-.35z"/>',
      luck: '<path d="M11 3.5l1.9 4.9 4.9 1.9-4.9 1.9L11 17.1l-1.9-4.9-4.9-1.9 4.9-1.9z"/><path d="M18.5 14.5l.75 2 2 .75-2 .75-.75 2-.75-2-2-.75 2-.75z"/>',
      my: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20.5c1.4-3.6 4.2-5.5 7.5-5.5s6.1 1.9 7.5 5.5"/>',
      tarot: '<rect x="4" y="5" width="9.5" height="14" rx="1.6" transform="rotate(-10 8.75 12)"/><rect x="10.5" y="4" width="9.5" height="14" rx="1.6" transform="rotate(8 15.25 11)"/><path d="m15.4 8.6.7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2z"/>',
      star: '<circle cx="5" cy="17" r="1.3"/><circle cx="10" cy="9" r="1.3"/><circle cx="15.5" cy="13" r="1.3"/><circle cx="19.5" cy="5" r="1.3"/><path d="M6 16l3.3-6M11.1 9.8l3.3 2.4M16.2 12l2.7-5.9"/>'
    };
    /* 2026-12-12 소율: 아이콘은 자개(진주빛 무지개) 선, 고르면 자개로 채움 */
    const ti = (h, k, t) => `<a href="${h}"><svg viewBox="0 0 24 24" fill="none" stroke="url(#nacreI)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ico[k]}</svg><span>${t}</span></a>`;
    const tab = '<svg class="nacdefs" width="0" height="0" aria-hidden="true" focusable="false"><defs><linearGradient id="nacreI" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6D3E4"/><stop offset=".3" stop-color="#CFE9F2"/><stop offset=".55" stop-color="#DCD0F8"/><stop offset=".8" stop-color="#F6E4BD"/><stop offset="1" stop-color="#BDE6D6"/></linearGradient></defs></svg>' +
      /* 2026-12-23 소율 손그림: 가운데가 원을 따라 파인 바탕. 파인 원 중심 (62,8.5) · 반지름 33, 어깨 둥글기 8 */
      '<span class="tbg" aria-hidden="true"><i></i><svg viewBox="0 0 124 120" width="124" height="120"><path class="h" d="M21 0H103L95 8.5A33 33 0 0 1 29 8.5Z"/><path class="f" d="M0 .5H21A8 8 0 0 1 29 8.5A33 33 0 0 0 95 8.5A8 8 0 0 1 103 .5H124V120H0Z"/><path class="l" d="M0 .5H21A8 8 0 0 1 29 8.5A33 33 0 0 0 95 8.5A8 8 0 0 1 103 .5H124"/></svg><i></i></span>' +
      ti('#/', 'home', '홈') + ti('#/cat/0', 'rep', '사주') +
      '<a href="#/chat/0" class="orb"><span class="ball" aria-hidden="true"><span class="gl"><i class="au"></i><i class="bA"></i><i class="bB"></i><i class="sw"></i><i class="sh"></i></span></span><span>물어보기</span></a>' +
      ti('#/tarot', 'tarot', '타로') + ti('#/star', 'star', '별자리');   /* 2026-12-13 밤 소율: 마이 → 별자리로 되돌림. 마이페이지는 오른쪽 위 사람 아이콘(MYIC) */
    const QR = fs.readFileSync(path.join(ROOT, 'src/img/qr-woonijoa.svg'), 'utf8').replace(/<\?xml[^>]*>/, '');
    fs.writeFileSync(path.join(OUT, 'v2/index.html'), `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="robots" content="noindex"><script>location.replace('/' + location.hash)</script><meta http-equiv="refresh" content="0;url=/"></head><body><a href="/">우니조아로 이동</a></body></html>\n`);
    fs.writeFileSync(path.join(OUT, 'index.html'), `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>무료 사주 · 2027 신년운세 · 토정비결 · 꿈해몽 | 우니조아</title>
<meta name="description" content="생년월일만 넣으면 무료로 보는 사주풀이와 만세력. 2027 신년운세, 토정비결, 궁합, 꿈해몽, 띠별 운세, 별자리, 타로, 행운 숫자까지 회원가입 없이 바로 볼 수 있어요.">
<link rel="canonical" href="https://woonijoa.com/">
<meta property="og:type" content="website"><meta property="og:site_name" content="우니조아"><meta property="og:locale" content="ko_KR">
<meta property="og:url" content="https://woonijoa.com/"><meta property="og:title" content="우니조아 — 운명을 읽고, 매일의 행운을 만나다">
<meta property="og:description" content="나를 이해하는 사주부터 오늘의 행운까지. 돈 · 인연 · 2027년을 근거와 함께 읽어 드려요. 매일 바뀌는 행운 숫자는 무료.">
<meta property="og:image" content="https://woonijoa.com/og.jpg?v=${ver(fs.readFileSync(path.join(OUT, 'og.jpg')))}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="2027년, 나에게 먼저 오는 건 돈일까 사람일까 — 봉인된 편지를 든 우니와 복주머니를 든 조아">
<meta name="twitter:card" content="summary_large_image">
${SEO.homeHead()}
<link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/icons/apple-touch-icon.png?v=${ICV}">
<meta name="theme-color" content="#110B18">
<script>/* 예전 앱의 로그인·결제 복귀(/?login= · /?pay=)는 /old/ 로 넘긴다. /?owner= 는 열쇠를 주소에서 지우고 새 우니조아 운영자 화면(#/owner)으로 */if(/[?&]owner=/.test(location.search))location.replace('/#/owner');else if(/[?&](login|pay)=/.test(location.search))location.replace('/old/'+location.search+location.hash)</script>
<link rel="icon" href="/icons/favicon-32.png?v=${FAV}" type="image/png" sizes="32x32">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&display=swap"><link rel="preload" as="font" type="font/woff2" crossorigin href="https://cdn.jsdelivr.net/npm/@sun-typeface/suit@2.0.5/fonts/variable/woff2/SUIT-Variable.woff2">
<link rel="stylesheet" href="/v2/v2.css?v=${ver(v2css)}">
${KCH ? `<meta name="wj-kch" content="${KCH}">` : ''}
${GA4 ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA4}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA4}')</script>` : ''}
</head>
<body>
<main id="app" aria-live="polite">${SEO.homeStatic()}</main>
<nav id="tab" aria-label="주요 메뉴">${tab}</nav>
<aside class="side l" aria-label="우니조아 소개"><span class="moon" aria-hidden="true"></span><span class="brand">우니조아</span><p class="tag">여섯 수호자가 당신의 여덟 글자를 읽어요.<br>풀이까지는 언제나 무료예요.</p><div class="crew" aria-hidden="true"><img src="/img/v2-reader.webp?v=1213e" alt=""><img src="/img/v2-dory.webp?v=1213e" alt=""><img src="/img/v2-neuru.webp?v=1213e" alt=""><img src="/img/v2-yahwa.webp?v=1213e" alt=""></div><p class="names">천계신녀 · 적사도령 · 느루 · 야화 · 우니 · 조아</p></aside>
<aside class="side r" aria-label="휴대폰으로 보기"><span class="moon" aria-hidden="true"></span><div class="qr"><span class="code" role="img" aria-label="woonijoa.com 으로 가는 QR 코드">${QR}</span><b>휴대폰으로 이어 보기</b><small>카메라로 비추면 바로 열려요.<br>홈 화면에 추가하면 앱처럼 써요.</small></div><div class="r2"><a href="#/past"><img src="/img/ic-mirror.webp?v=1213e" alt=""><span>구미호 거울<small>천 년 전, 나는 누구였을까</small></span></a><a href="#/r/love?s=1"><img src="/img/v2-face-dory.webp?v=1213e" alt=""><span>적사도령 따라가기<small>내 인연은 언제, 어떤 사람일까</small></span></a><a href="#/lucky"><img src="/img/v2-face-joa.webp?v=1213e" alt=""><span>조아의 복주머니<small>오늘의 행운 숫자 세 개</small></span></a></div></aside>
<script src="/js/lunar.js?v=${ver(lunar)}"></script>
<script src="/js/core.js?v=${ver(core)}"></script>
<script src="/v2/v2.js?v=${ver(v2js)}"></script>
</body>
</html>
`);
  }
  /* 공유 링크 미리보기 /go/<slug>/ (scripts/share-pages.js) */
  const SP = require('./share-pages.js');
  SP.PAGES.forEach(P => { const d = path.join(OUT, 'go', P.s); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'index.html'), SP.page(P, ver(fs.readFileSync(path.join(ROOT, 'src/img/og-' + P.s + '.jpg'))))); });
  /* SEO · AEO · GEO: /guide/ 안내 페이지 · sitemap.xml · robots.txt · llms.txt (scripts/seo.js) */
  SEO.write(OUT, LEGAL.footer(), GA4);
  /* 서버(api/_lib/core.js)가 쓰는 계산 엔진 묶음 — Cloudflare Workers 용(vm 없이) */
  require('./engine.js')();
  
  for (const f of fs.readdirSync(OUT, { recursive: true })) {
    const p = path.join(OUT, f); if (fs.statSync(p).isFile()) console.log(f.padEnd(26), fs.statSync(p).size);
  }
})();
