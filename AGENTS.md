# AGENTS.md — 우니조아 (Codex·GPT·Claude 공통 입구)

작업을 시작하기 전에 **`docs/HANDOFF.md`를 끝까지 읽어요.** 규칙·구조·가격·디자인·그림 규칙이 모두 거기 있어요.

## 꼭 지킬 것 (요약)
1. `main`에 직접 푸시하지 않는다. 최신 `main`에서 새 브랜치(`codex/…`)를 따고 PR을 올린다. 머지(= 운영 배포)는 소율이 한다.
2. `src/`를 고친 뒤 `npm ci && npm run build:site`를 실행하고 `public/` 결과물까지 같이 커밋한다. `public/`을 손으로 고치지 않는다.
3. 가격은 `src/v2/app.js`의 `V2P`와 `api/_lib/shop.js`의 `v2Price()` 두 곳에 같이 있다. 하나만 바꾸지 않는다.
4. 디자인 작업에서 `api/` `worker/` `wrangler.jsonc` `vercel.json` `public/_headers` `supabase/` `src/engine.js` `src/legal.js` `api/_lib/shop.js`는 건드리지 않는다.
5. 화면 코드의 API 호출·localStorage 키(`v2_*`)·해시 주소·GA4 이벤트 이름·상품 키·리포트 목차는 이름을 바꾸지 않는다.
6. 그림을 같은 이름으로 바꾸면 `src/v2/app.js`의 `IMGV`와 `scripts/build.js`의 `?v=` 숫자를 올린다. 그림 안에 글자 금지.
7. 비밀 키를 코드·커밋·PR에 쓰지 않는다. 가짜 기한·가짜 후기·협박·"로또/번호 추천" 표현 금지(예외: 안내 글 `dream-lotto` 하나, 12-24 소율).
8. 모든 화면 하단의 사업자 정보 푸터를 지우지 않는다.
9. PR 설명: 무엇을 바꿨나 / 지킨 것 / 확인(320·390·430px 가로 넘침 0, JS 오류 0, 캡처) / 남은 것. 한국어로.
