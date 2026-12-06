# Cloudflare 이전 (2026-12-07)

Vercel → Cloudflare Workers(+Static Assets). 코드 구조는 그대로고, `api/*.js` 를 `worker/index.js` 가 감싸서 돌린다. **Vercel 설정(vercel.json, api/)도 그대로 남겨 롤백용으로 쓴다.**

## 구성
| 무엇 | 어디 |
|---|---|
| 정적 파일 | `public/` → Workers Static Assets (헤더는 `public/_headers`) |
| API·로그인·결제·공유 | `worker/index.js` → `api/auth·me·coins·pay·share·chat·dream.js` (Vercel 의 `(req,res)` 핸들러 그대로, 어댑터가 Request↔req/res 변환) |
| 주소 바꾸기(rewrite) | `worker/index.js` 의 `REWRITE` 표 = vercel.json rewrites 와 같은 것 |
| 공유 미리보기 그림 | `worker/og.js` (satori 0.12 + resvg-wasm). 카드 모양은 `api/_lib/og-tree.js` 를 Vercel 과 같이 쓴다 |
| 사주 엔진 | `api/_lib/engine.gen.js` (빌드가 `public/js/lunar.js+core.js` 로 자동 생성. `node:vm` 은 Workers 에서 안 돼서 묶음 방식으로 바꿈, 계산 결과 동일) |
| DB | Supabase 그대로 (fetch) |

## 명령
- `npm run build:site` 후 `npm run cf:dev` (로컬 workerd, 키는 `.dev.vars` — git 에 안 올라감)
- `npm run cf:deploy` (또는 Cloudflare 에서 GitHub 연결 빌드: 빌드 명령 `npm run build:site`, 배포 명령 `npx wrangler deploy`)

## 바꿀 때 주의
- 가격·라우팅·헤더를 바꾸면 **vercel.json 과 worker/index.js·public/_headers 둘 다** (Vercel 롤백용 유지하는 동안).
- 공유 카드 모양을 바꾸면 `api/_lib/og-tree.js` 만 고치고, Workers(satori 0.12)와 Vercel(0.63) 둘 다에서 그림을 확인한다(예전 satori 는 padding·flex 폭 계산이 달라서 폭은 `boxSizing:'border-box'`+고정 폭으로 적는다).

## 환경변수 (Cloudflare 대시보드 > Workers & Pages > woonijoa > Settings > Variables and Secrets 에 Secret 으로)
필수: `SUPABASE_URL` `SUPABASE_SERVICE_KEY` `SESSION_SECRET`
로그인: `KAKAO_REST_KEY` `KAKAO_CLIENT_SECRET` `KAKAO_JS_KEY` `KAKAO_ADMIN_KEY` `GOOGLE_CLIENT_ID` `GOOGLE_CLIENT_SECRET` `NAVER_CLIENT_ID` `NAVER_CLIENT_SECRET` `RESEND_API_KEY` `MAIL_FROM` `EMAIL_LOGIN`
결제: `TOSS_CLIENT_KEY` `TOSS_SECRET_KEY` `PAY_PROVIDER` `PAY_LIVE`(실결제 스위치, 지금은 비움) `PAY_OFF` `PORTONE_*`(쓰면)
AI: `ANTHROPIC_API_KEY` `AI_MODEL`
기타: `OWNER_KEY` `LUCKY_NUMS` `COUPON_OFF` `EVENT_FROM` `EVENT_TO` `LAUNCH_PRICE` `WON_SALE` `PASS_SALE` `PKG_SALE` `COIN_SALE` `AD_COIN_ON`
→ 값은 Vercel > Settings > Environment Variables 에 있는 것과 같게. 이름이 같아야 한다.

## 전환 체크리스트 (소율 승인 후)
1. 미리보기(`woonijoa.<계정>.workers.dev`)에서 로그인·결제(테스트)·공유 미리보기·AI 확인
2. 카카오·구글·네이버 콘솔에 미리보기 redirect URI 임시 추가(`https://<미리보기 주소>/auth/<kakao|google|naver>/callback`) — 시험 후 삭제해도 됨
3. Workers > Settings > Domains & Routes 에 `woonijoa.com`·`www.woonijoa.com` 을 Custom Domain 으로 추가 (DNS 가 Cloudflare 라서 CNAME 은 자동 교체. 기존 Vercel 용 CNAME 과 충돌하면 Cloudflare 가 안내함)
4. 전환 직후: `/`, `/s/코드`, `/api/me`, 카카오 로그인, 토스 테스트 결제 확인. 토스 웹훅 주소·로그인 redirect URI 는 도메인이 같아 그대로 유지
5. 문제 생기면 롤백: Custom Domain 을 지우고 DNS 의 `@`·`www` CNAME 을 Vercel 값으로 되돌림(Vercel 프로젝트는 그대로 둠)
