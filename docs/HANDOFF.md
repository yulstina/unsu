# 우니조아 인수인계 · Claude + GPT 공동 작업 문서

> 최신 기준: 2026-12-13 · `main@c4c7bbb`(PR #135까지) · 저장소 `github.com/yulstina/unsu`
> 이 문서 하나로 Claude와 GPT(Codex 등)가 **같은 규칙으로** 일하는 것이 목표예요. 디자인·화면도 포함해요.
> 비밀 키 값은 적지 않았어요. 이름만 있어요. 코드 안 주석이 이 문서보다 최신일 수 있으니, 다르면 코드를 믿고 이 문서를 고쳐 주세요.

---

## 0. 먼저 읽을 것

| 항목 | 지금 상태 |
|---|---|
| 서비스 | 우니조아(사주·운세 모바일 웹). 웹 전용(앱스토어 출시 안 함) |
| 운영 주소 | https://woonijoa.com = **개편판(v2)** · https://woonijoa.com/old/ = 예전 앱 |
| 서버 | **Cloudflare Workers**(이름 `woonijoa`). `main`에 머지되면 자동 빌드·배포 |
| 롤백용 | Vercel 프로젝트 `woonijoa` 유지(요금제 내리지 말 것) |
| DB | Supabase 프로젝트 `woonijoa`(서울) |
| 결제 | 토스페이먼츠 **결제창(API 개별 연동)**, 지금 **테스트 키**(돈 안 나감) |
| 실결제 | 소율이 라이브 키 + `PAY_LIVE=1`을 넣고 "전환해줘"라고 할 때만 |
| 출시일 | **2026-12-21** |
| AI | Claude Haiku(`claude-haiku-5-5`), `ANTHROPIC_API_KEY` 입력돼 있음 |
| 그림 | **GPT-Image-2.6 Sunburst**(2026-12-13 소율 지정) |
| 분석 | GA4 `G-EX8GBFH6TZ` |

### 절대 규칙 (Claude·GPT 공통)
1. **`main`에 직접 푸시하지 않아요.** 브랜치를 만들고 PR을 올려요. 머지(= 운영 배포)는 소율이 해요.
2. **`src/`를 고친 뒤 `npm run build:site`를 돌리고 `public/` 결과물까지 같이 커밋**해요. `public/`을 손으로 고치지 않아요.
3. **가격은 화면과 서버 두 곳에 있어요.** 하나만 바꾸면 화면 금액과 실제 결제 금액이 달라져요 → [§10](#10-가격-두-곳에-똑같이).
4. 디자인 작업에서는 `api/`, `worker/`, `wrangler.jsonc`, `vercel.json`, `public/_headers`, `supabase/`, `src/engine.js`, `src/legal.js`, `api/_lib/shop.js`를 건드리지 않아요. 꼭 필요하면 PR 설명에 이유를 적어요.
5. 화면 코드 안의 **데이터 약속**(API 호출, 저장 키, 해시 주소, GA4 이벤트 이름, 리포트 목차, 상품 키)은 이름과 형식을 그대로 둬요 → [§9](#9-이름을-바꾸면-안-되는-것-데이터-약속).
6. 비밀 키는 코드·문서·커밋·채팅 어디에도 쓰지 않아요. Cloudflare 대시보드에만 넣어요(소율이 해요).
7. 거짓 기한, 가짜 정가 취소선, 가짜 후기, 가짜 "누가 방금 결제했어요" 알림, 협박("안 사면 불행해져요")은 넣지 않아요. "로또·당첨·번호 추천" 표현도 쓰지 않아요(PG 심사 거절 사유였음).

---

## 1. 누가 어디서 일하나

| 누구 | 어디서 | 하는 일 |
|---|---|---|
| 소율 | GitHub 웹, Cloudflare·토스·Supabase 대시보드, 로컬 `D:\! pp\운수 site` | 결정, PR 머지(= 배포), 환경변수·키 관리, 테스트 결제 |
| Claude | claude.ai 프로젝트 "우니조아"의 스레드(클라우드 컨테이너에서 저장소 복제) | 기능·서버·결제·디자인 구현, PR 작성 |
| GPT | ChatGPT **Codex**(chatgpt.com/codex, 클라우드) 또는 로컬 Codex CLI | 디자인·화면·그림 반영, PR 작성 |

- 저장소 루트의 `AGENTS.md`를 Codex가 자동으로 읽어요. 거기서 이 문서를 가리켜요.
- 그림 원본·캡처·기획 문서는 Claude 프로젝트 파일(`/mnt/project-files/…`)에 있어요. GPT는 이 경로를 못 읽으니, 필요한 파일은 소율이 첨부하거나 저장소에 넣어 줘요.

### 1-1. 브랜치·PR 규칙
- 브랜치 이름: Claude는 `claude/…`, GPT는 `codex/…` 또는 `gpt/…`. 작업 하나에 브랜치 하나.
- 시작 전에 항상 최신 `main`에서 브랜치를 새로 따요. 오래된 브랜치로 작업하지 않아요(예: 열린 채 남은 PR #93·#94·#96은 지금 `main`과 맞지 않아요).
- PR 제목은 한국어로 "무엇을 바꿨나"가 보이게. PR 설명에 쓸 것:
  - 무엇을 바꿨나(소율 요청 원문 요약)
  - 지킨 것(api·가격·저장 키·해시 주소·GA4 이벤트를 안 바꿨다는 확인)
  - 확인(390px·320px 캡처, 가로 넘침 0, 콘솔 오류 0)
  - 남은 것
- 같은 시간에 Claude와 GPT가 같은 파일을 크게 고치면 충돌이 나요. 특히 `src/v2/app.js`·`src/v2/style.css`는 둘 다 자주 고치는 파일이에요.
  - PR 설명 맨 위에 "지금 고치는 화면"을 적어요(예: `#/tj`, 홈 '매일 챙기기').
  - 충돌이 `public/` 빌드 파일에서만 나면, `src/`를 합친 뒤 `npm run build:site`를 다시 돌려 빌드 파일을 새로 만들어요(빌드 파일끼리 손으로 합치지 않아요).
  - `style.css`는 **파일 끝에 날짜 머리말과 함께 덮어쓰는 층을 추가**하는 방식으로 쌓여 왔어요(§6-3). 새 스타일도 끝에 날짜 머리말을 달아 추가하면 충돌이 적어요.

### 1-2. 머지하면 바로 운영 배포
- `main` 머지 → Cloudflare "Workers Builds: woonijoa"가 `npm run build:site` 다음 `npx wrangler deploy`를 실행해요. PR 체크 목록에 이 항목이 떠요. 1~2분이면 운영에 반영돼요.
- 배포가 안 되면 Cloudflare 빌드 설정에서 GitHub 연결이 끊겼는지부터 봐요(12-09에 한 번 끊겼음).
- 참고: PR 브랜치에서는 `Workers Builds: woonijoa` 체크가 **늘 실패로 떠요**(#131~#137 모두). `main` 빌드는 성공하니 운영과 무관해요. 이 실패를 고치려고 코드를 바꾸지 마세요. 확인은 Vercel 미리보기 주소나 로컬 빌드로 해요.
- 운영에 올라간 버전 확인: woonijoa.com 소스에서 `v2.js?v=해시`를 그 커밋의 `public/index.html`과 비교해요.

---

## 2. 소율 할 일: GPT가 직접 GitHub에 올리고 배포까지 하게 하려면

GPT가 하는 건 **브랜치 푸시 + PR 만들기**까지예요. 운영 반영은 소율이 PR을 머지할 때 일어나요. Cloudflare 키를 GPT에게 줄 필요는 없어요.

**A. Codex(클라우드, 추천)**
1. chatgpt.com/codex 접속 → GitHub 연결 → **ChatGPT Codex Connector** GitHub 앱을 `yulstina/unsu` 저장소에 설치(읽기·쓰기 권한).
2. Codex에서 환경(Environment) 만들기: 저장소 `yulstina/unsu`, 기본 브랜치 `main`.
   - 설정 스크립트: `npm ci`
   - 인터넷 접근: 설정 스크립트 단계에서 npm 설치가 되게 켜기(빌드 때 폰트·CDN은 받지 않아도 돼요)
   - 비밀 값(환경변수)은 **넣지 않아요**. 빌드에 필요한 키는 없어요.
3. 작업을 맡길 때 첫 줄에 "AGENTS.md와 docs/HANDOFF.md를 먼저 읽고 시작"이라고 적어요.
4. Codex가 PR을 만들면 GitHub에서 확인하고 머지 → 자동 배포.

**B. 로컬 Codex CLI(소율 PC에서)**
1. `D:\! pp\운수 site`가 `yulstina/unsu`를 복제한 폴더인지 확인(`git remote -v`).
2. 소율 PC의 git이 GitHub에 로그인돼 있어야 푸시돼요(GitHub Desktop이나 `gh auth login`).
3. Codex CLI에 "새 브랜치 만들고, 빌드하고, 커밋·푸시하고, PR 만들어"라고 요청. 머지는 GitHub 웹에서.

**C. 권장 안전장치(선택)**
- GitHub › Settings › Branches에서 `main` 보호 규칙: "PR 없이 푸시 금지". 실수로 `main`에 직접 올라가 바로 배포되는 걸 막아요.
- GPT에게 주지 않을 것: Cloudflare API 토큰, 토스 시크릿 키, Supabase service 키, Anthropic 키. 환경변수 변경은 계속 소율이 직접 해요.

**D. 그림 작업 순서**
GPT-Image-2.6 Sunburst로 그림 생성 → 소율이 파일 이름대로 저장 → Codex 작업에 첨부하거나 저장소 `src/img/`에 올림 → PR에서 `IMGV` 숫자 올리기(§7).

---

## 3. 서비스·사업자 정보

| 항목 | 값 |
|---|---|
| 서비스명 | 우니조아(화면엔 한글만, 영문 WooniJoa는 도메인·파일명에만) |
| 상호 / 대표 | 실로(SYLO) / 홍소율 |
| 사업자등록번호 | 471-06-03822 (간이과세, 개업일 2026-12-04) |
| 통신판매업 | 간이과세자 신고 면제(푸터에 문구로 표기) |
| 주소 | 경기도 김포시 고촌읍 상미1로 7, 214동 604호(힐스테이트 리버시티 2단지) |
| 고객센터 | sylostudio.official@gmail.com · 010-7475-5393 (평일 10:00~18:00) |
| 호스팅 표기 | Cloudflare, Inc. |

- 전부 `src/legal.js`의 `BIZ`에서 나와요(푸터·약관 페이지·앱 시트).
- **푸터는 모든 화면 하단에 그대로 보여야 해요.** 상호·대표·사업자번호·통신판매업·주소·고객센터·호스팅·"결제 즉시 제공, 이용 1년, 7일 청약철회" 줄은 디자인을 바꿔도 빠지면 안 돼요(토스·카드사 심사 요건). 토스 가맹 신청서와 글자까지 같아야 해요.
- 참고 앱(woonpick, 사주아이, 운세위키, 홍연당 등)은 **구조만 참고**하고, 그림·캐릭터·이름은 따라 하지 않아요. ('홍연 도령' → '적사도령'으로 바꾼 이유)

---

## 4. 저장소 구조

```
├─ AGENTS.md               Codex 입구(이 문서를 가리킴)
├─ api/                    ★서버 API (Vercel식 (req,res) 핸들러, Cloudflare에서도 그대로)
│  ├─ _lib/srv.js          DB·세션·결제 켜짐 판단(CONF.pay)
│  ├─ _lib/shop.js         ★모든 가격·상품·적립 규칙의 서버 기준값
│  ├─ _lib/saju-ai.js      Claude 호출·원국 정리·출력 검증
│  ├─ _lib/og-tree.js      공유 카드 모양
│  ├─ _lib/engine.gen.js   빌드가 자동 생성(손대지 말 것)
│  ├─ auth.js me.js coins.js   로그인·회원·엽전(예전 앱)
│  ├─ pay.js               ★결제(주문·승인·웹훅·개편판 비회원 주문·보관 코드)
│  ├─ report.js            개편판 유료 리포트 본문(AI)
│  ├─ chat.js              물어보기 AI(캐릭터별 말투 정의 포함)
│  ├─ dream.js             꿈해몽 AI
│  └─ share.js og.js       공유 링크·OG 그림
├─ worker/index.js og.js   ★Cloudflare Worker(라우팅·OG)
├─ wrangler.jsonc vercel.json public/_headers   ★서버 설정(두 곳 이중 관리)
├─ supabase/               DB 스키마
├─ src/
│  ├─ v2/app.js            ◆개편판 화면·흐름 전부(약 2,800줄) — 디자인 작업 주 대상
│  ├─ v2/style.css         ◆개편판 스타일(약 2,900줄, 끝으로 갈수록 최신 층)
│  ├─ v2/score.js rank.json   점수·순위 계산
│  ├─ engine.js            ★만세력 엔진(건드리지 말 것)
│  ├─ content*.js daily.js lens.js story.js reveal.js taekil.js dream.js   해설 사전(서버 AI도 씀)
│  ├─ legal.js             ★사업자 정보·약관 전문
│  ├─ textcheck.js         막치기 글 검사(앱+서버 공용)
│  ├─ app.js app.src.html  예전 앱(/old/)
│  └─ img/                 ◆그림·영상 원본 → 빌드 때 public/img로 복사
├─ scripts/build.js        src → public 빌드(GA4·카카오 채널·PC 옆 패널 HTML 포함)
├─ public/                 빌드 결과물(커밋 대상, 손으로 고치지 말 것)
└─ docs/                   HANDOFF.md(이 문서), ACCOUNTS-SETUP.md, CLOUDFLARE.md, DESIGN.md(예전 앱 디자인 기록)
```
★ = 디자인 작업에서 건드리지 않음 · ◆ = 디자인 작업 대상

빌드·확인:
```bash
npm ci
npm run build:site   # 반드시 실행 후 public까지 커밋
npm run dev          # http://localhost:3000 (정적 화면 확인. 결제·AI는 서버 키가 있어야 동작)
npm run cf:dev       # 로컬 Cloudflare(키는 .dev.vars, 깃에 안 올라감)
```

---

## 5. 개편판 기능 지도

### 5-1. 캐릭터(이름은 화면·서버 모두 이걸로)
| id | 이름 | 맡는 주제 | 말투 |
|---|---|---|---|
| reader | 천계신녀 | 평생 사주·고민 하나·자녀운 | 차분하고 신비로운 해요체 |
| dory | 적사도령 | 연애·궁합·재회 | 하오체("~하오"), 상대를 "그대" |
| neuru | 느루 | 재물·커리어·2027 | 반말, 직설 |
| yahwa | 야화 | 꿈해몽(타로는 따로 `#/tarot`, 천계신녀·우니조아 담당) | 나른한 구미호 해요체, "당신", "…", 가끔 "후후" |
| unijoa | 우니·조아 | 매일 무료(편지·복주머니·행운 숫자) | 귀엽고 다정 |
| (이벤트) | 마고할매 | **살풀이 할매 + 부적**(2026-12-13 소율 결정): `#/sal` 살풀이, 토정비결 설명, 토정·평생 사주 인트로, 홈 '오늘의 이벤트' 카드 → `#/sal` | 거칠고 센 말투, 단정 대신 '이렇게 눌러 쓴다' 처방(거짓 기한·협박 없음). 그림 오기 전엔 麻姑 엠블럼(`MG_IMG=false`) |
| (안내) | 미리내 | 별자리(은하수 까치, 이름 제안) | 그림 적용됨(`MR_IMG=true`, `v2-mirinae`·`v2-face-mirinae`, 별자리 배경 `v2-star-bg`) |

- 물어보기 AI 말투는 `api/chat.js`의 캐릭터 정의에 있어요. 화면 말투를 바꾸면 여기와 맞는지 확인해요(서버 파일이라 PR 설명에 따로 적기).
- 캐릭터 화면 말투 규칙: 처음 온 사람을 민망하게 하는 말 금지(예: "또 왔구나"), 반말·하오체는 위 표의 캐릭터만.

### 5-2. 하단 메뉴(2026-12-13 소율 결정)
홈 · 사주 · **물어보기(가운데 점괘 구슬)** · 타로 · 별자리. 마이페이지는 오른쪽 위 아이콘(`#/my`). 물어보기 화면에선 하단 메뉴를 숨기고 입력창을 맨 아래 고정.

### 5-3. 해시 주소
| 주소 | 화면 |
|---|---|
| `#/` | 홈(12-15 개편 home4: 한 줄 소개 → 주제 그림 카드 4장(평생 사주·연애 궁합·재물 일·꿈해몽 = 캐릭터 따라가기) → 우니·조아의 오늘(편지·복주머니) → 매일 무료 그림 칸 8개 → 새로 나온 풀이 → 많이 보는 풀이 → 마고할매 → 더 알아보기) |
| `#/birth` (`?fresh=1` 새 사람) | 생일 입력 |
| `#/r/<key>?s=0..` | 리포트 흐름(질문 → 무료 결과 → 결제). key = y2027·money·love·duo·life·one·dream 등 |
| `#/rep/<key>` (`?o=주문번호`, `?new=1`) | 결제한 리포트 본문 |
| `#/my` | 마이페이지(내 정보·리포트·보관 코드·구매 내역·이용권·데이터 초기화) |
| `#/chat/<0~4>` | 캐릭터별 물어보기 |
| `#/lucky` `#/charm` `#/rit` `#/draw` | 행운 숫자 · 오늘 부적 · 개운법 · 오늘의 뽑기(부채) |
| `#/day` | 중요한 날 잡기(무료) |
| `#/tj` | 2027 토정비결(무료 + 상세 4,900원) |
| `#/sal` | 마고할매 살풀이(PR #136): 공망·이별살·형살·백호·괴강·역마·도화·홍염을 센 순서로, 가장 센 살 하나 무료 + 상세 4,900원(`salp`), 살막이 부적 이미지 저장 |
| `#/star` `#/rank` `#/sal/<id>` | 별자리 · 2027 운 순위 · 살·귀인 개별 상세 |
| `#/past` | 전생 체험(무료, 숙제만 평생 사주로 연결) |
| `#/people` | 저장한 사주 |
| `#/tarot` | 타로 메뉴(PR 타로): 오늘의 한 장·세 장 질문 타로 4주제 |
| `#/tarot/one` | 우니·조아 오늘의 카드 한 장(무료, 하루 1번 고정) |
| `#/tarot/three?t=love·money·work·now` | 세 장 질문 타로(생일 없이, 무료 = 카드별 한 줄 + 이어 읽기, 같은 주제 하루 1번 고정) |
| `#/tarot/rep?o=주문번호` | 깊은 풀이 2,900원 본문(그림자 카드·조언 카드 공개) |
| `#/gallery` | 일러스트 다시보기 |
| `#/cat/<n>` | 분류 목록 |

복귀 쿼리: 결제 성공 `/?v2paid=주문번호`, 실패 `/?v2pay=fail`. `?login=`·`?pay=`·`?owner=`는 예전 앱 복귀라 `/old/`로 넘어가요.

### 5-4. 무료와 유료의 선
- 무료는 **'지금' 정보**(오늘 일진, 현재 대운, 올해 흐름, 순위 1위). 리포트가 파는 "가장 크게 열리는 때", 순위 2·3위, 달별 상세는 무료에 쓰지 않아요.
- 결제 시트: 로그인 없이 결제 → **보관 코드**(`WJ-XXXX-XXXX`) 발급 → 다른 기기에서 마이페이지에 코드 입력해 다시 열기.
- 물어보기: 캐릭터마다 하루 1번 무료(기기 기준). 그다음은 잠긴 답 카드 → 고민 하나 2,900원 또는 대화 이용권.
- 리포트 본문은 결제 확인 뒤 서버가 Claude로 써서 주문에 보관(다시 열어도 같은 내용). 9장짜리는 3묶음으로 나눠 동시에 써요(묶음당 75초, 화면은 170초 기다림 + 자동 재시도 1번).

---

## 6. 디자인 시스템(지금 운영 중인 것)

### 6-1. 테마: '자개 밤'(2026-12-11 소율 선택) + 한지 결
- 바탕 옻칠 자두빛 먹, 카드 테두리 자개 무지갯빛(약하게, 어지러움 주의), 주 버튼 진금, 배경에 한지 결 + 앤틱 골드 별빛 + 달빛 산수.
- 리포트 본문은 한지색 종이(어두운 표지 → 종이 본문).

### 6-2. 토큰(마지막 층 기준, `src/v2/style.css` 1647행 이후)
| 토큰 | 값 | 쓰임 |
|---|---|---|
| `--bg` / `--deep` | `#0E0817` / `#09050F` | 바탕 |
| `--card` | `#1B1226` | 카드 |
| `--tx` `--head` `--sub` `--mute` | `#F8F0E8` `#FFF8EF` `#CABDCB` `#A89BAF` | 글자 |
| `--gold` `--gold3` `--gold-d` | `#F3CB72` `#FFE6A8` `#B8873A` | 금(버튼·강조) |
| `--gold-grad` | 위→아래 `#FFEBB3 → #C8913A` | 주 버튼 |
| `--n1~n5`, `--nacre` | 분홍 `#F7C6DA` 하늘 `#C4E9F2` 라벤더 `#D9CBF8` 살구 `#FBE5BF` 민트 `#BDE8D4` | 자개 |
| `--paper` `--paper-tx` `--seal` | `#EFE6D6` `#2A2140` `#B8423A` | 한지·도장 |
| 캐릭터 색 | reader `#D9CBF8` · dory `#F08C98` · neuru `#8FDCC1` · yahwa `#C9B8F5` · unijoa `#D8B8F0` · joa `#F7B9C9` | 말풍선·배너 |
| `*-rgb` 변수 | `--gold-rgb` `--bg-rgb` 등 | 투명도 섞을 때 |
| `--ease` `--spring` | `cubic-bezier(.22,1,.36,1)` 등 | 모션 |

- 글꼴: 제목 **고운바탕**(`--serif`), 본문 **SUIT Variable**(`--sans`, 대체 Pretendard). 본문 글씨는 얇지 않게(12-13 굵게 조정).
- 크기·간격: 앱 폭 최대 480px, 좌우 여백 16~20px, 누를 곳 48px 이상, 입력칸 글자 16px 이상(iOS 확대 방지), 13px 미만 글자는 쓰지 않기.
- PC(1100px 이상): 가운데 앱 480px + 왼쪽 캐릭터 무대 + 오른쪽 QR(이 HTML은 `scripts/build.js` 안에 있음).

### 6-3. CSS 구조(중요)
`style.css`는 **위에서 아래로 날짜별 층을 덮어쓰는 구조**예요. 같은 선택자가 여러 번 나오면 **맨 아래가 이겨요**. 앞쪽 규칙을 고쳐도 아래 층에 덮여 안 바뀔 수 있으니, 고칠 땐 파일 끝에서 위로 찾아 올라가요. 전면 재디자인이라면 새 층을 끝에 추가하거나, 정리 PR을 따로 하나 만들어 층을 합쳐요(정리 PR은 다른 작업과 겹치지 않게 소율에게 먼저 알리기).

### 6-4. 모션 규칙(소율 피드백으로 정해진 것)
- 화면 전환·등장은 **투명도 페이드만**(위아래로 튀는 이동, 흐림(blur), 눌림 반동, 기울기(tilt) 효과는 12-12~13에 전부 뺐음. 어지럽다는 피드백).
- 움직임은 `transform`·`opacity`만. 움직이는 배경 위에 `backdrop-filter`를 새로 얹지 않기(끊김).
- 화면 밖·스크롤 중엔 효과 멈춤, 느린 기기는 `lite`로 자동 전환(`perf_lite` 이벤트), `prefers-reduced-motion`이면 움직임 없이 결과만.
- 글자 효과: 캐릭터 말은 한 글자씩 켜짐(`MO.type` / `MO.typeX`), 번짐 없이.
- iOS 사파리: 둥근 모서리 안의 blur·blend가 밖으로 새는 문제가 있었어요(점괘 구슬은 안쪽 `.gl` 래퍼에서 mask로 자름).
- 전역 클래스 이름 충돌 주의: `.burst`(복주머니 효과)가 다른 요소에 걸려 위치가 튄 적 있어요. `.ring`은 캐릭터 효과 전용, 궁합 점수 링은 `.dring`.

### 6-5. 확인 기준
320 · 390 · 430px에서 가로 넘침 0, 전체 화면 순회 시 JS 오류 0(마지막 확인 59개 화면), 캡처를 PR에 첨부.

---

## 7. 그림 규칙

- **모델: GPT-Image-2.6 Sunburst.** 그림 한 장마다 새 대화로 만들기.
- **공통 스타일 문장·캐릭터 고정 문장·크기 표·화면별 요청 목록**은 `GPT-일러스트-요청서-화면별.md`(프로젝트 파일 `design/gpt-1213/`)를 그대로 써요. 핵심만:
  - 한국 신화 판타지, 손그림 2D, 한지 결, 앤틱 골드 별빛, 자개 빛. 치비·3D·사진·애니 셀 금지. 중국·일본 복식 금지.
  - **그림 안에 글자·한자·로고·워터마크·테두리 절대 금지.**
  - 얼굴과 주인공 물건은 가운데 60% 안, 아래 30%는 어둡고 차분하게(제목 글자 자리).
  - 캐릭터 그림을 만들 땐 지금 앱 그림을 참고로 첨부(얼굴·옷 고정).
- 크기: 세로 장면·표지 3:4(1536×2048) · 화면 배경 9:19.5(1290×2796) · 얼굴 1:1(1024×1024, 얼굴이 가운데 원 안) · 오려 쓰는 물건은 투명 PNG.
- 앱에 넣기:
  1. 웹용으로 줄여 **webp**(긴 변 약 720px)로 `src/img/<이름>.webp`. 이미 있는 슬롯은 **같은 이름으로 덮어쓰기**(예: `v2-life`, `v2-face-dory`).
  2. 같은 이름으로 바꿨으면 **`IMGV` 숫자를 올려요**: `src/v2/app.js`의 `var IMGV = '?v=…'`와 `scripts/build.js` PC 옆 패널의 `?v=…` 두 곳(지금 `1213e` / `1213e`).
  3. 그림을 기다리는 스위치: 마고할매 `MG_IMG`(파일 `v2-mago`, `v2-face-mago`), 미리내 `MR_IMG`(`v2-face-mirinae`), 전생 배경 `PAST_IMG`(`v2-past-bg`). 그림이 들어오면 `true`로.
  4. 영상: `src/img/<이름>.mp4` + 같은 이름 포스터 webp, `CAST[].vid`.
- 지금 슬롯: 캐릭터 대표 `v2-reader·dory·neuru·yahwa·uni·joa` · 얼굴 `v2-face-*` · 표지 `v2-life·one·love·duo·money·2027·dream` · 부채 `v2-fan-jade·nacre·red·trio` · 부적 `charm-envelope`·`charm-talisman` · 천계신녀 장면 `v2-reader-scroll`(평생 사주 스토리)·`v2-reader-letter`(고민 하나 스토리)·`v2-reader-tarot`·`v2-reader-spread`(타로 화면)·`v2-reader-coins`·`v2-reader-kite`(다시 보기)·`v2-star-ld`(별자리 로딩) · 영상 `v2-hero`(`v2-tarot`는 이제 안 씀).
- 원본 PNG·프롬프트 기록: 프로젝트 파일 `design/gpt-1211/`(README에 슬롯 대응표), `design/gpt-1213/`.
- 앱 아이콘·OG 그림 원본은 `scripts/assets/og-source.png`(소율 제공, `scripts/og.js`로 덮어쓰지 말 것).
- 12-15 브랜드 교체(2차, 예전 토끼 그림으로 되돌림): 앱 아이콘 원본 `docs/brand/woonijoa-app-icon-v4.png`(보라 망토 우니·편지), 파비콘 원본 `docs/brand/woonijoa-favicon-v4.png`(우니 얼굴), OG = `scripts/assets/og-source.png` = `public/og.jpg`(1200×630, 우니·조아 둘이 복주머니, 제목은 그림 밖에서 고운바탕으로 얹음). 그림 원본·다른 안은 프로젝트 파일 design/brand-1215-v3/. 아이콘을 바꾸면 PIL로 `public/icons/`(icon-512·192·apple-touch-icon 180·favicon-32·64)를 직접 만들고 빌드. 아이콘·OG 주소에 `?v=해시`가 자동으로 붙음(`scripts/build.js` FAV·ICV).

---

## 8. 글·말투 규칙

- 본문(리포트)은 다정한 해요체. 결론 먼저 → 사주 근거 → 해 볼 행동 하나.
- "반드시·무조건·100%", 겁주는 말, 이혼·죽음·사고를 단정하는 말 금지. "~하기 쉬워요", "~하면 좋아요".
- 숫자는 "재미로 보는 행운 숫자"로만, **늘 무료 화면에만**(유료 리포트·이용권 대화·결제 시트 안에 넣지 않음). 복권·투자 권유 금지.
- 할인·기한은 **실제 기한만**: 출시가 2027-01-31까지(그 뒤 12,900원), 마고 이벤트는 닫으면 2~6일 뒤 다시 나옴(그래서 "언제 다시 만날지 몰라요"가 거짓이 아님).
- 화면 브랜드명은 '우니조아' 한글만.

---

## 9. 이름을 바꾸면 안 되는 것(데이터 약속)

**API 호출(`src/v2/app.js`)**
- `POST /api/pay?a=v2order` `{ key, plan, vault, who?, q?, cat?, tc? }` (타로는 `tc:{t, c:[[카드0~21, 거꾸로]×3], b}` · 조언 카드는 서버가 고름) → `{ orderId, amount, orderName, customerKey, vault, provider }`
- `GET /api/pay?a=vault&code=WJ-…` → 그 코드로 산 것 목록(이용권은 `plan` 포함)
- `POST /api/report` `{ code, key, birth, name, partner?, oid? }` → 장별 본문 (타로는 `key:'tarot', oid` 필수, 생일 없이, `raw.rep.tarot`에 보관)
- `POST /api/chat` · `GET /api/me`(결제 켜짐 `cfg.pay`, 토스 클라이언트 키)

**상품 키·플랜**: `y2027` `money` `love` `duo` `life` `one` `tj` `salp` `tarot` `chat`(+ who = reader·dory·neuru·yahwa·unijoa). 플랜 `one` `two` `all`(숨김) `d1` `d7`.

**localStorage 키(바꾸면 산 리포트·이용권이 안 보임)**
`v2_vault` `v2_owned` `v2_orders` `v2_pend` `v2_me` `v2_people` `v2_duo` `v2_chat` `v2_last` `v2_money` `v2_f_*` `v2_x_*` `v2_charm` `v2_rit` `v2_draw` `v2_letter` `v2_pouch` `v2_story`(키 = `주제|내 사주 pKey`, 궁합은 `duo|나|상대`, 값 = 본 날짜) `v2_mago` `v2_mgev` `v2_tarot`(오늘의 한 장·주제별 세 장) `v2_tsnd`(타로 소리 켬) (+ 예전 앱 연동 `unsu_me` `unsu_list`)

**GA4 이벤트 이름(바꾸면 분석이 끊김)**
`birth_complete` `select_report` `view_paywall` `begin_checkout` `purchase` `report_open` `report_fail` `report_retry` `share_result` `kakao_channel` `return_visit` `click_lucky` `draw_charm` `draw_fan` `select_day_purpose` `select_dream_cat` `view_past_life` `past_life_unlock` `story_play` `mago_intro` `mago_event` `mago_event_pay` `mago_buy` `tarot_draw` `perf_lite` (+ `data-tv` 속성)

**리포트 목차**: 화면 `FL[].toc` ↔ 서버 `api/report.js`의 `TOC` 장 수·순서가 같아야 해요.

**빌드가 넣는 meta**: `meta[name=wj-ga4]`, `meta[name=wj-kch]` 지우지 않기.

---

## 10. 가격(두 곳에 똑같이)

| 무엇 | 화면 | 서버(실제 결제 금액) |
|---|---|---|
| 개편판 | `src/v2/app.js` `V2P` | `api/_lib/shop.js` `v2Price()` · `v2Plan()` |
| 예전 앱 | `src/app.js` `WON` `COST` `PKG` `COIN_PACKS` | `api/_lib/shop.js` `WON` `PRICES` `PKGS` `PACKS` |

### 개편판 가격(지금)
| 상품 | 가격 | 비고 |
|---|---|---|
| 2027 신년운세 · 재물운 · 인연 · 우리 둘 궁합 리포트 | **9,900원**(출시가, 2027-01-31까지) → 12,900원 | 7장 |
| 두 개 같이 | 19,900원 | 따로보다 쌀 때만 보임 → 출시가 기간엔 숨김 |
| 전부 열기 | 숨김(가격 미정) | |
| 평생 사주 | 19,900원 | 9장 |
| 고민 하나 | 2,900원 | 질문마다 결제. 꿈 풀이 잠금도 이걸로 |
| 2027 토정비결 상세 | 4,900원 | 2026-12-13 결정 |
| 마고할매 살풀이 상세(`salp`) | 4,900원 | 나머지 살 상세·조심할 해·처방·살막이 부적(PR #136) |
| 세 장 타로 깊은 풀이(`tarot`) | 2,900원 | 5장, 고민마다 결제(재결제 허용), 2026-12-13 결정 |
| 캐릭터 대화 이용권 | 하루 3,900원 · 7일 9,900원 | 캐릭터별, 하루 30번, 연장하면 이어 붙음. 30일권은 토스 '선결제' 확인 뒤 |

- 이미 산 리포트는 서버가 재결제를 막아요(409 `owned`). 고민 하나·이용권은 예외.
- 예전 앱(/old/)은 원화 단건(990~4,900), 패키지(9,900 / 출시가 29,900→44,000 / 69,000), 엽전(무료 포인트), 첫 결제 50%(12/31까지)가 그대로 있어요. 상세는 `shop.js` 주석.

---

## 11. 결제

- 토스 **결제창(API 개별 연동)**. 키는 `test_ck_`/`test_sk_`(지금) 또는 `live_…`. **결제위젯 키(`gck`) 아님.**
- 서버가 금액을 정해 주문 생성(브라우저 금액은 안 믿음) → 결제창 → `/pay/success`에서 금액 대조 → 토스 승인 → 기록.
- 결제 켜짐 판단은 `api/_lib/srv.js` `CONF.pay` 한 곳: 키 있음 + `PAY_OFF≠1` + (테스트 키, 또는 라이브 키 + `PAY_LIVE=1` + 2026-12-04 이후).
- 예전 앱(/old/) 결제(`a=order`)는 `CONF.oldSale`: 테스트 결제일 때만 열리고, 실결제로 바뀌면 자동으로 닫힘(화면엔 "예전 화면에서는 새 결제를 받지 않아요"). 다시 열려면 `OLD_SALE=1`. 개편판(`a=v2order`)은 영향 없음.
- 화면 AI 고지(AI 기본법 2026-01-22): 개편판 하단 foot()·물어보기·리포트 본문 위 `.ainote` 한 줄. 새 AI 화면을 만들면 같은 줄을 넣을 것.
- 로그인(2026-12-15): 새 우니조아 마이 › 계정에 카카오·네이버·구글 버튼(`/auth/<provider>?r=v2` → 돌아올 때 `/?v2login=…`, 쿠키 `wj_ret=v2`, `api/auth.js` LP()). 로그인 없이 결제·열람은 그대로. 로그인하면 `api/pay.js a=link`가 이 기기의 보관 코드로 결제한 주문을 계정(user_id)에 묶고 대표 코드로 맞춤(다른 회원 주문은 안 건드림). 로그인한 회원의 새 결제는 계정 대표 코드를 이어 씀(`userVault`). 네이버 버튼은 검수 승인 뒤 환경변수 `NAVER_OPEN=1`을 넣어야 보임(`cfg.login.naverOpen`).
- 웹훅 `https://woonijoa.com/api/pay?a=webhook`(이벤트 `PAYMENT_STATUS_CHANGED`): 토스에 다시 조회해 취소된 건만 주문을 `refunded`로.
- 주문 번호: 예전 앱 `wj…`, 개편판 `wjv…`(pack `v2:<plan>:<items>`, `raw.vault` = 보관 코드).
- 결제사 경과: 토스 퀵오픈 1차 거절(사유 "로또 등 번호 추천") → 번호 기능 제거·원화 단건으로 재설계 → 2026-11-28 퀵오픈 적용 완료. 포트원 코드(`PORTONE_*`)도 남아 있지만 지금은 안 씀.
- **실결제 전환**(소율이 "전환해줘"라고 할 때만): Cloudflare 환경변수에 라이브 `TOSS_CLIENT_KEY`·`TOSS_SECRET_KEY` + `PAY_LIVE=1` → 재배포 → 소액 실결제 1건 → 상점관리자에서 취소까지 확인. 문제 생기면 `PAY_OFF=1`.
- 환불은 당분간 수동(토스 상점관리자에서 취소 → 웹훅이 기록 맞춤). 정책: 7일 청약철회, 이용 기간 1년, 배송 없음.
- 테스트 결제 점검표: 프로젝트 파일 `plans/v2-결제-점검표-1210.md`(토정 상세·대화 이용권은 이후 추가된 상품이라 같이 확인 필요).

---

## 12. 로그인

- **개편판은 로그인이 없어요**(보관 코드 방식). 마이페이지의 로그인 줄은 "준비 중" 안내.
- 예전 앱: 구글 동작, 카카오 코드 있음, 네이버는 운영에 키가 있어 버튼이 보이지만 **검수 전**(숨기려면 `NAVER_*` 삭제), 이메일은 `RESEND_API_KEY`가 없어 꺼짐.
- 콘솔 Redirect URI: `https://woonijoa.com/auth/<kakao|google|naver>/callback`.

---

## 13. 환경변수(이름만 · 값은 Cloudflare › Workers › woonijoa › Settings › Variables and Secrets)

| 분류 | 이름 |
|---|---|
| 필수 | `SUPABASE_URL` `SUPABASE_SERVICE_KEY` `SESSION_SECRET` |
| 로그인 | `KAKAO_REST_KEY` `KAKAO_CLIENT_SECRET` `KAKAO_ADMIN_KEY` `KAKAO_JS_KEY` `GOOGLE_CLIENT_ID` `GOOGLE_CLIENT_SECRET` `NAVER_CLIENT_ID` `NAVER_CLIENT_SECRET` `RESEND_API_KEY` `MAIL_FROM` `EMAIL_LOGIN` |
| 결제 | `TOSS_CLIENT_KEY` `TOSS_SECRET_KEY` `PAY_LIVE` `PAY_OFF` `PAY_PROVIDER` `PORTONE_STORE_ID` `PORTONE_CHANNEL_KEY` `PORTONE_API_SECRET` `PORTONE_KAKAOPAY_CHANNEL_KEY` `PORTONE_TEST` |
| AI | `ANTHROPIC_API_KEY` `AI_MODEL` |
| 운영 | `OWNER_KEY` (운영자 모드: 로그인 후 `woonijoa.com/#/owner` 에서 열쇠 입력 → 결제 버튼이 0원 주문(method=owner)으로 바로 열림. 예전 `/?owner=` 는 열쇠를 지우고 `#/owner` 로 보냄) |
| 판매 스위치(예전 앱) | `WON_SALE` `PKG_SALE` `PASS_SALE` `COIN_SALE` `AD_COIN_ON` `LAUNCH_PRICE` `COUPON_OFF` `EVENT_FROM` `EVENT_TO` `LUCKY_NUMS` |
| 빌드 때만 | `GA4_ID`(기본값 build.js에 있음) `KAKAO_CHANNEL_URL`(없으면 홈 채널 줄 숨김) |

`keep_vars: true`라 git 배포 때 대시보드 값이 지워지지 않아요. 롤백용 Vercel에도 같은 이름으로 있어요.

---

## 14. 배포·롤백·도메인

- 배포: `main` 머지 → Cloudflare 자동 빌드·배포(§1-2). `run_worker_first`로 `/api/*` `/auth/*` `/pay/*` `/s/*` `/i/*`만 Worker가 받고 나머지는 정적 파일.
- 시험 주소: `https://woonijoa.lalalapanda910.workers.dev`.
- **코드 롤백**: GitHub에서 문제 PR의 "Revert" 버튼 → 되돌리는 PR 머지 → 자동 재배포. (브랜치 `old` = 개편판 전 main, `backup/prod-2026-11-21` = 로또 제거 직전)
- **서버 롤백**(Cloudflare 자체 문제): Worker Custom Domain `woonijoa.com`·`www` 삭제 → Cloudflare DNS의 `@`·`www` CNAME을 예전 Vercel 값으로 복구(DNS only). 자세한 건 `docs/CLOUDFLARE.md`.
- 라우팅·헤더를 바꾸면 `worker/index.js`+`public/_headers`와 `vercel.json` 둘 다.
- 도메인 woonijoa.com, DNS는 Cloudflare. 카카오 JS SDK 도메인에 `https://woonijoa.com` 등록 필요. 카톡 미리보기가 안 뜨면 Cloudflare 봇 차단 설정 의심.

## 15. AI
- 모델 Claude Haiku(`AI_MODEL`). GPT는 서비스 AI로 쓰지 않음(2026-11-23 결정).
- 서버가 원국을 직접 계산 → 해설 사전에서 해당 항목만 넣음 → 시스템 프롬프트 + 예시 → **출력 검증**(일간·오행·용신 틀림, 숫자·복권·투자, 마크다운) → 1번 고쳐 쓰기 → 규칙 답.
- 쓰는 곳: `api/report.js`, `api/chat.js`, `api/dream.js`. 키가 없으면 리포트는 `ai_off`, 채팅·꿈은 규칙 답.
- Anthropic 크레딧 잔액 확인 필요(12-09에 $10 충전).

## 16. 분석·공유·약관
- GA4 `G-EX8GBFH6TZ`, 이벤트는 §9.
- 개편판 공유는 `navigator.share`(링크). 서버 OG 카드(`/s/`, `/i/`)는 예전 앱 것.
- 약관 `src/legal.js`: 제8조 제공 방법·기간, 제9조 7일 청약철회, 환불 정책 '1-2 리포트 상품', 개인정보처리방침의 보관 코드·비회원 결제. **새 상품(토정 상세·대화 이용권)의 이용 기간 문구가 약관·상품 시트에 맞는지 출시 전 확인 필요.**

---

## 5-5. 타로(2026-12-13)
- 파일: `src/v2/tarot.js`(덱 22장·이어 읽기 문장·타로 테이블 `WJT.table`·진동·소리) + `src/v2/tarot.css`. 빌드가 app.js 앞에 붙여요. 화면은 app.js `V.tarot`.
- 덱 = 메이저 22장 한국 신화 재해석(0 길 떠나는 나그네 … 21 사방신의 원). 서버 사본 `api/_lib/tarot-deck.js`.
- 손맛: 꾹 눌러 섞기(게이지) → 옆으로 밀어 세 묶음 → 묶음 고르기 → 부채 훑기(틱 진동) → 고르기 → 꾹 눌렀다 떼서 뒤집기. 타로 테이블 안만 모션 예외(소율 승인), 기울기 없음, 움직임 줄이기 설정이면 바로 부채로.
- 그림: `src/img/tarot-00~21.webp`·`tarot-back.webp`, `TAROT_IMG` 스위치, 바꾸면 `?v=` 올리기.
- CSS 주의: 전역 `.rv`(스크롤 등장)가 transform을 덮어써서 거꾸로 카드는 `.trv`를 써요.

## 17. 결정 이력

| 날짜 | 결정 |
|---|---|
| 11-13 | 웹 전용 |
| 11-21 | 로또·번호 뽑기·엽전 판매 폐기 → 원화 단건, 엽전은 무료 포인트 |
| 11-23 | 서비스 AI = Claude Haiku + 서버 계산·검증 |
| 12-04 | 같은 맥락의 화면·기능은 하나만 고치지 말고 다 같이 수정 |
| 12-07 | Vercel → Cloudflare, 결제 중심 개편판 |
| 12-08 | 출시일 12/21, '홍연 도령' → 적사도령 |
| 12-09 | 루트 = 개편판, /old/ = 예전 앱, 개편판에서 /old/로 가는 링크 금지. 비회원 결제 + 보관 코드, 가격 인하 |
| 12-10 | 행운 숫자 3개, 평생 사주·고민 하나 오픈 |
| 12-11 | 달빛 서고 → **자개 밤** 테마, 이름 천계신녀·적사도령·느루·야화·우니·조아 |
| 12-12 | 모션은 페이드만, 기울기·반동·흐림 제거. 적사도령 하오체, 느루 반말. 토정비결 무료 공개 |
| 12-13 | 마고할매 = 살풀이 할매 + 부적(살풀이 상세 4,900). 토정 상세 4,900, 대화 이용권 3,900/9,900, 하단 메뉴 홈·사주·물어보기·타로·별자리(→ 같은 날 마이로 바뀜), 마이페이지 아이콘, 그림 모델 GPT-Image-2.6 Sunburst |
| 12-13 | 타로 출시: 오늘의 한 장(무료)·세 장 질문 타로(생일 없이 무료) + 깊은 풀이 2,900원, 덱 22장 한국 신화 재해석, 그림 23장 |
| 12-13 | 천계신녀 새 그림(금빛 한복·별가루 그릇)으로 교체. 하단 메뉴 별자리 → 마이(별자리는 홈 가볍게 즐기기 타일). 홈 별자리·다섯 수호자 영역 삭제, 부채 뽑기 생일 없이. 정적 안내 페이지 /guide/ + sitemap·llms.txt(SEO·AEO·GEO) |
| 12-13 | UI/UX 피드백: 홈 5섹션(부름·우니조아의 오늘·서가·마고할매의 방·더 알아보기), 생년월일 폼 빈 값+시진, 카운트다운 시계 삭제, 한자 아이콘→그림(ICO), 풀이 샘플 #/sample(가상 인물), 마고할매 = 유료 담당(살풀이에 삼재·2027 위험한 달 포함, 거짓 기한 금지) |
| 12-13 | Sunburst 장면 그림 적용: 스토리 연출 캐릭터별 장면(`STORY_SCENE`, 첫 장면 배경 + '그런데…'부터 반전 장면 `.tw2`), 로딩 `load-*`(`LIMG`), 마고 이벤트 배경 `scene-mago-event`, 마고·미리내·전생·별자리 배경, 마이 빈 화면 `empty-vault`·`empty-orders`, 갤러리 '캐릭터 장면'·'읽는 중'. 하단 메뉴 마이 → 별자리로 되돌림(마이페이지는 오른쪽 위 사람 아이콘 `MYIC`), 홈 별자리 타일 삭제 |
| 12-13 | 쉬운 말 다듬기(덱→카드 더미, 대운→10년 운, 일진→오늘 날의 기운 등, AI 프롬프트에도 용어 금지), 결제 아래 문구 '한 번 결제하면 보관 코드로 언제든 다시 보기', 캐릭터 얼굴 늘 동그랗게. 살풀이 보충: 형충파해+원진(`HC_PAIRS`·`hcSec`), 십이신살(`SS12`·`ss12Sec`), 삼재 쉽게 보기·복/악삼재(`samjaeMore`) — 첫 항목 무료, 나머지는 살풀이 4,900 안. '프리미엄 2027 신년운세' 이름 + 비교표(`y27Why`). 띠별 운세 `#/tti`(생일·로그인 없이, 일진 관계). 폰 스크롤 덜컥임: 글자 효과 span 다 써진 뒤 풀기(`chDone`), 스크롤마다 html.scrl 붙이던 것 삭제. 타로 그림 꾹 누르기 저장 메뉴 막음 |
| 12-14 | 소율 피드백 11건: 첫 혜택 금테 다시 회전, 띠 12칸 새 디자인(클래스 `.tg` — `.tt`는 타로 전역 규칙과 겹치니 쓰지 말 것), 장면 연출·마고·로딩 중엔 결제 줄 숨김, 타로 그림 두 장 움직임(`.tmo`), 전생 배경 그림 보이게(SVG가 가리던 것), 헤더 '우니조아' 글자(그림 뺌), 사파리 아치 잘림 수정, 물어보기 배너 = 장면 그림(`CHAT_IMG`), '리포트 서가' → '많이 보는 사주 풀이', 홈 아이콘 줄(`QICO`)·분야 탭(`HCAT`)·생일 전 무료 사주 카드(`freeSajuCard`)·새로 나온 풀이(`NEWS`, 14일 NEW). AI 풀이 규칙에 '읽는 원칙'(오행 많은 쪽 균형·12단계·합·형충·삼재, 우리 말로) 추가 |
| 12-14 | 소율 피드백 4건: 타로 카드 그림 꾹 누르기 저장 메뉴(카카오 인앱 iOS는 touch-callout 무시) → 타로 그림 `pointer-events:none`+`draggable=false`. 타로 22장 긴 풀이 `LONG`(그림 이야기 s · 바로 m · 거꾸로 mr · 조심할 점 c, `DECK[i].L`) — 오늘의 카드 `tLong`, 세 장 타로 '카드 한 장씩 자세히'. 콘텐츠 간격 넓힘. 살풀이에 귀인 12가지(`GW2`: 천을·문창·천덕·월덕·학당·금여·암록·건록·태극·천주·홍란·천희)·살 8가지(`SL2`: 양인·귀문관·현침·고란·음양차착·천라지망·급각·탕화) 판정 `sal2Has`·`sal2Sec` — 귀인 풀이는 무료, 살은 첫 번째 무료·나머지 쓰는 법은 살풀이 4,900 안(새 가격 없음) |

| 12-15 | 소율: 번호를 만들어 '행운 숫자'로 보여 주는 건 **전부 무료**(토스 약관상 번호 생성 서비스 유료 판매 금지). 꿈 대화 카드(두 번째부터 이용권)와 예전 앱 꿈 리포트(유료)에서 숫자 뺌 → 무료 `#/lucky`로 연결. 유료 상품·이용권·결제 줄에 숫자를 넣지 말 것. 홈 첫 화면 재설계(`home4`): 맨 위 아이콘 줄(QICO)·분야 탭(HCAT)·캐릭터 얼굴 탭+큰 넘김 카드 삭제, 고르는 단계 하나(주제 카드 4장 `TOPIC`), 매일 무료는 그림+이름(`FREEG`). 사주 탭(`#/cat`)도 큰 아치 → 낮은 그림 띠(`.catban`), 캐릭터 이야기는 맨 아래 |
| 12-15 | 소율: 마고할매 화면은 **반말로 통일**. 살풀이 `#/sal`(살 하위 화면 `salOld`, `SAL`·`SALX`·`HC_PAIRS`·`SS12`·`GW2`·`SL2`·삼재 설명 포함)과 토정비결 `#/tj`(`TJ_SANG`·`TJ_JUNG`·`TJ_HA`·`TJ_MON`·`TJ_DET`)의 본문까지 할매 말투(~다/~해라). 결제 안내(보관 코드·환불)·사용자가 누르는 버튼·친구에게 보내는 공유 문구만 존댓말. 새 문구도 이 규칙으로 |
---

## 18. 남은 일

**소율**
- [ ] GPT 연결(§2): Codex Connector 설치, Codex 환경 만들기, (선택) main 보호 규칙
- [ ] 테스트 결제 점검(리포트 6종 + 토정 상세 + 대화 이용권)
- [ ] 실결제 전환 시점(12/21 출시 전후)
- [ ] PR #136(마고할매 살풀이) 확인·머지, 할매·미리내·전생 배경 그림
- [ ] 카카오 채널 주소(`KAKAO_CHANNEL_URL`), 네이버 키 정리, Anthropic 잔액
- [ ] '전부 열기' 묶음 가격, 출시가 기간 '두 개 같이' 가격

**개발**
- [x] 그림 들어오면 `MG_IMG`·`MR_IMG`·`PAST_IMG` 켜기 + `IMGV` 올리기 (12-13 Sunburst 장면, 모두 true)
- [ ] 30일 이용권(토스 확인 후)
- [ ] 타로: 실기기에서 진동(iOS 18 스위치 꼼수)·손맛 확인, 테스트 결제 1건, 카드 이름 바꾸면 `api/_lib/tarot-deck.js`도 같이
- [ ] 새 상품의 약관·상품 시트 이용 기간 문구 점검
- [ ] `style.css` 층 정리(전면 재디자인 때)
- [ ] 오래된 열린 PR #93·#94·#96 정리

---

## 19. 콘텐츠 참고 메모(소율이 본 자료, 2026-12-13)

소율이 "참고해서 쓰면 좋겠다"고 준 해석이에요. 쓸 때는 §8 말투 규칙에 맞게 **단정하지 않고 피하는 법까지** 같이 써요.
- **공망**: 사주에서 어떤 기운이 비어 있어 일이 뜻대로 안 풀리기 쉬운 상태.
- **이별살**: 가까운 사람과 멀어지거나 돌아서기 쉬운 살. 공망과 함께 있으면 이른 결혼에서 굴곡이 생기기 쉽다고 봄. 다만 그 기운을 일로 쓰는 경우(예: 이혼 변호사처럼 매일 남의 이별을 다루는 직업)는 사주를 "눌러 준다"고 봄.
  - 쓰는 법: "이혼할 수밖에 없다"가 아니라 "서두른 결혼에서 굴곡이 생기기 쉬우니 이렇게 해 보세요".
- **형살**: 뒤통수·사기·법적인 일에 휘말리기 쉽고, 돈이 쓰기도 전에 나가기 쉬움. 개띠·양띠·소띠 해에 조심. 작게는 구설·시비로 넘어가지만 나쁜 해에는 사기나 건강 문제로 커질 수 있다고 봄.
- 이 메모는 PR #136 마고할매 살풀이(`#/sal`)에 반영됐어요: 공망(일주 순 기준)·이별살(고신·과숙)·형살(삼형·상형·자형) 판정, 가장 센 살 하나 무료, 나머지는 4,900원 상세, 오늘 부적 결과에서 '살이 낀 사주' 줄로 살풀이 연결, 살막이 부적 이미지 저장.

---

## 20. 참고 문서

| 무엇 | 위치 |
|---|---|
| 계정·결제 켜는 법 | `docs/ACCOUNTS-SETUP.md` |
| Cloudflare 이전·롤백 | `docs/CLOUDFLARE.md` |
| 예전 앱 디자인 기록 | `docs/DESIGN.md`(개편판 기준 아님) |
| GPT 일러스트 요청서 | 프로젝트 파일 `design/gpt-1213/GPT-일러스트-요청서-화면별.md` |
| 그림 원본·슬롯 대응표 | 프로젝트 파일 `design/gpt-1211/README.md` |
| PR별 캡처 | 프로젝트 파일 `previews/`(moon-1211, fix19-1213, followup-1213 등) |
| 결제 점검표 | 프로젝트 파일 `plans/v2-결제-점검표-1210.md` |
| 서버 이전·출시 체크리스트(구글 시트) | https://docs.google.com/spreadsheets/d/1uY88gmXNwXDKESFGph3lR-gyo723NwgCELLewZDndyQ/edit |
| PM 리뷰 대조 계획 | https://claude.ai/artifact/Ep2cY4rvFREkUut6sEqLVg |
| Codex 공식 안내 | https://developers.openai.com/codex/cloud · https://developers.openai.com/codex/cloud/environments |

---

## 2026-12-17 인트로 · 뒤로가기 규칙 (PR: 궁합·다른 사주 인트로와 뒤로가기)
- 운명 극장 인트로(`storyPlay`)는 **사람마다 하루 한 번**(`storyId`). 궁합(`#/r/duo?s=2`)에도 적사도령 인트로가 나와요(그래프 = 두 사람 2027~2034 여덟 해 `duoYears`).
- 결과 화면 오른쪽 위 `인트로` 아이콘(`replayBtn` → `data-replay`)으로 언제든 다시 재생.
- 잠긴 그래프(`storyGraph(pts, true)`)는 월·나이 눈금과 작은 점을 그리지 않아요. 잠금 카드(`STORY_KEY`)엔 그래프로 짐작할 수 없고 결과 화면에서도 진짜 잠긴 값만 둬요.
- 뒤로가기: 화면 가득 덮는 인트로는 `ovPush`로 같은 주소 한 칸을 쌓아, 브라우저·폰 뒤로 = 전 장면(첫 장면이면 인트로를 닫고 전 화면). 버튼으로 닫을 땐 `ovDone`. 왼쪽 위 화살표(`data-hback`)는 앱 안에서 온 길이 있으면 `history.back()`.

---

## 2026-12-20 소율 슬라이드 수정사항 (PR: 슬라이드 수정사항 반영)
- **유료 글 끊김 규칙**: AI 글은 `api/_lib/saju-ai.js`의 `askFull`(max_tokens에서 끊기면 최대 2번 이어 쓰기) → `cutToSentence`(마지막 문장 끝에서 자르기)로 마무리. 화면·서버 어디서도 글자 수로 문장 중간을 자르지 않아요(`slice` 뒤엔 꼭 `cutToSentence`). 예전에 끊긴 채 저장된 리포트는 `api/report.js`가 다시 써요.
- **결과 전에 결과가 보이지 않기**: 로딩(`.ld`)·인트로(`.stov`)·마고(`.mgov`)가 떠 있으면 `#app`·탭·결제 바를 CSS로 숨김. 로딩 끝엔 꾹 눌러 여는 봉인(`.ldseal`, 8초 뒤 자동).
- **채팅 타자**: `playTurn`이 rAF 시간 기준으로 쳐요. 답이 다 끝난 뒤에만 '계속 대화하기' 잠금 바(`chatLock`).
- **인트로 7장면 그림**: `ST7_IMG[cid]`가 true면 `st-<cid>-1..7.webp`를 씀(지금은 전부 false, 임시로 `ST7_NOW` 매핑). 그림 프롬프트 = 프로젝트 파일 `prompts/인트로-7장면-GPT-프롬프트-1220.md`. 그림 넣으면 해당 캐릭터만 true로.
- **움직이는 그림**: `alive(root)`가 `ALIVE_SEL` 그림에 바람 필터(`#wjwind`) 복제본을 얹어 가장자리(머리·옷·꼬리)만 흔들림. lite·reduced-motion에선 꺼짐.
- **친구 초대**: `api/invite.js` + `supabase/003_invites.sql`(SQL 편집기에서 한 번 실행해야 켜짐, 없으면 `err:'off'`로 조용히 꺼짐). 공유 링크 `/?ref=코드`, 친구가 생년월일 입력을 마치면 1명. 2명이면 토정비결 상세 무료(`invOK`). 키 `v2_iref·v2_dev·v2_from·v2_inv`.
- **말투**: '결제해'·'값을 치러' 같은 직접 표현 금지(PUSH·마고 대사 다 바꿈).
- 새 그림: `ic-charm`·`ic-fan`·`ic-past`(매일 무료 아이콘), `v2-reader-home`(홈 평생 사주 카드 천계신녀).
- **사람마다 따로 결제(소율 결정 12-20)**: 사람에 묶이는 상품 = `V2_PER`(shop.js) = 화면 `PER`(app.js): y2027·money·love·duo·life·tj·salp·dayp. 주문 `raw.pid` = 생년월일 지문(`pidOf`, 서버 saju-ai.js와 화면 app.js가 같은 FNV-1a 규칙, 한쪽 바꾸면 둘 다). 궁합은 `나~상대`. `/api/report`는 pid가 맞아야 열고(아니면 `err:'other'`), pid 없는 예전 주문은 이미 써 둔 사람 + 아직 아무도 안 썼으면 처음 여는 사람에 묶음. 화면은 예전 주문을 `v2_lpid`(처음 본 그때의 지금 보는 사주)에 묶음. 결제 시트엔 `forWho` '누구 풀이인가요' 줄, 저장한 사주 화면엔 사람별 열린 풀이. 설계 Doc https://claude.ai/artifact/AZHSAiKvxCidUw5y4y1ccQ
- **토끼 화풍(소율 12-20)**: 우니·조아 그림은 전부 수채화·색연필 동화풍(`v2-uni` 우니 편지, `v2-joa` 조아 복주머니 기준). 3D 스티커풍(`u-*`, `uj-*`, `joa-*`, `wooni-joa`, `rep-uni`, `charm-arch`)은 새 화면에서 쓰지 않아요(예전 앱 /old/ 전용). 친구 초대 그림은 임시로 `inv-unijoa`(scene-unijoa-letter 자른 것), GPT 그림이 오면 같은 이름으로 바꾸고 IMGV 올리기.
- **12-20 후속**: 타로 결과 '카드 그림 저장하기'(`tSaveImg`, 캔버스로 PNG, 고민 글은 안 넣음, GA4 `tarot_save`). 친구 초대는 ✕로 닫는 모달(`invModal`, `a[href="#/invite"]` 클릭을 가로챔, #/invite 직접 진입도 홈 위 모달). 결과 전 '풀이 중' 로딩(`showLD`)을 홈 메뉴(고민 하나·궁합·좋은 날·운 순위·행운 숫자)와 주제 풀이에도 — 인트로가 안 나올 때만, 주제·사람마다 하루 한 번(`v2_ldday`).

- 2026-12-20 캐릭터 반복 영상 자리: `MV`(src/v2/app.js) + `pic(name)`. 그림과 같은 이름의 mp4를 src/img/에 넣고 `MV['이름']=true`로 적으면 홈 주제 카드(.h4t)·풀이 중 로딩(.ld)이 영상으로 바뀜. 동작 줄이기·lite·실패 땐 그림. 영상 규칙: 3~5초, 소리 없음, 처음=끝 프레임, 카메라 고정, 글자 없음, 720px 이하·1MB 안팎. 프롬프트 /mnt/project-files/prompts/캐릭터-반복영상-프롬프트-1220.md

- 2026-12-20 링크 미리보기(og.jpg): scripts/og.js가 og-source.png 위에 고운바탕(scripts/assets/fonts)으로 문구를 얹어 만든다("2027년, 나에게 먼저 오는 건 돈일까, 사람일까"). 문구 바꾸면 `node scripts/og.js` 후 public/icons 변경은 되돌리고 build:site.
- 2026-12-20 꿈 풀이 숫자: 행운 숫자와 별개인 '꿈속 단어에 숨은 숫자'(dreamNums, 최대 5개, 단어 짝, 1~99). 무료 대화(t.free = 이용권 아닐 때)에서만 보임 — 유료 안에 숫자 금지(12-15 규칙). 메뉴 '전생 체험' → '구미호 거울'(ic-mirror, 야화).

## 2026-12-22 소율 요청 (꾹 누르기 · 타로판 · 물어보기)
- **꾹 누르는 버튼을 새로 만들면 `noHold(el)`을 꼭 불러요**(app.js). 폰 브라우저의 이미지 저장 메뉴를 막아요. `touchstart`를 막아 `click`이 안 오니 누르기는 pointer 이벤트로 처리하고, 뒤에 깔린 그림은 CSS로 `pointer-events:none`.
- **타로판**: 카드만 손 입력을 잡고 판 빈 곳·뒤집은 카드는 화면 스크롤(`touch-action:pan-y`). 뒤집기 단계에서 판이 낮아지고(`RH`), 다 뒤집으면 '풀이 보기' 버튼(`.ttgo`, `opts.go`)으로 내려가요. 자동 스크롤은 없앴어요.
- **물어보기**: '…' 1.3~1.5초, 글자당 65ms, 커서 없음. `markAns(t)`가 결론 한 문장엔 형광펜(`.mkh`), 때·기운과 해 볼 일엔 밑줄(`.mku`)을 그어요. 서버 답은 그대로(표시는 화면에서만).

## 2026-12-22 소율 요청 2 (자세히 바로 열기 · 그림 저장 · 프로필)
- **'자세히' = 이 화면에서 바로 연다**: `rkRow`에 링크를 넣지 않아요. 자녀운·커리어·재회(`V.xq`)의 2·3순위는 `xqSheet(key)`로 바로 결제 시트가 뜨고(`V2P.one`), 결제하면 `#/rep/one` 맨 위에 흐렸던 순위(`xqOpened`)가 먼저, 그 아래 상세 풀이 4장이 나와요. 새 상품 키는 없고 `one` 주문에 q = `자녀운 · 질문 · 해 2028, 2031` + `pid`. 화면 `XQT`/`xqParse` ↔ 서버 `api/report.js XQ_RE` 짝.
- **결제 기록 버그 수정**: `settle()`이 결제 뒤 `raw`에 보관 코드만 남겨 고민 글(q)·타로 카드·사람(pid)이 지워졌어요(운영자 0원 주문은 이 길을 안 타서 안 보였음). 이제 주문 때 `raw`를 통째로 합쳐요.
- **그림 저장 메뉴**: 전역 CSS로 모든 `img·video`가 `pointer-events:none`, `html`에 `-webkit-touch-callout:none`. 그림 자체에 클릭을 걸지 말고 부모 버튼에 거세요. 예전 앱은 공유 카드 미리보기(`#shImg`)만 예외.
- **포커스 테두리**: 키보드로 움직일 때(`html[data-kb]`)만 보여요. 코드가 `focus()`를 불러도 네모 금테가 안 떠요.
- **프로필 아이콘**: 로그인하면 `MYIC`가 프로필 사진 + 초록 불빛(`acctSet`). 사진 주소는 DB가 아니라 기기 쿠키 `wj_pic`(srv.js `setPic/getPic`, 허용 도메인만). 카카오는 콘솔 동의항목에서 프로필 사진을 켠 뒤 `KAKAO_PIC=1`(순서 바뀌면 로그인 막힘), 네이버는 개발자센터 제공 정보에 프로필 사진 추가.
