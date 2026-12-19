# 구조 지도

어디에 뭐가 있고, 새 코드를 어디에 두어야 하는지.

## 페이지 (`app/`)

| 경로 | 역할 | 비고 |
| --- | --- | --- |
| `/` | 홈 - 게임 첫인상, 다운로드 유도 | |
| `/game` | 게임 소개 - 규칙·기능·FAQ | 카피는 `lib/i18n/messages.ts`, `/en`·`/ja` 지원. 기능 블록의 폰 화면 순서는 `lib/constants.ts` 의 `GAME_FEATURE_MOCKUPS` 가 카피 순서와 짝을 이룬다 |
| `/demo` | 체험하기 - 설치 없이 한 판(경찰·도둑, 생존자·좀비, 방장, 모임) | 장면 순서와 할 일은 `lib/demo/scenes.ts`, 문구는 `lib/demo/copy.ts`(앱 arb 와 같은 글자). 모드마다 다른 문구는 `modes` 가 덮어쓴다. 앱이 바뀌면 `DEMO_APP_VERSION` 과 함께 맞춘다 |
| 홈 새 소식 팝업 | 앱 큰 업데이트 안내 | 다음 업데이트 때 `home.updateNotice` 문구, `UpdateAnnouncementModal` 의 `SEEN_KEY`, `lib/app-version.ts` 의 `UPDATE_NOTICE_VERSION` 을 함께 올린다. App Store 에 그 버전이 나와야 뜬다 |
| `/blog`, `/blog/[slug]` | 팀 블로그 "이야기" | 노션 CMS, `docs/blog-system.md` |
| `/team` | 회사 소개 - 소개·연혁·수상·QA·구성원 미리보기 | 연혁·수상은 어드민 "동심지키미 소개"(`lib/company/`), 나머지 카피는 `lib/i18n/messages.ts`, `/en`·`/ja` 지원(구성원 미리보기는 ko 전용) |
| `/team/members` | 구성원 상세 - 경찰차가 지나가는 마을의 멤버 사진(`MembersHero`) + 도와주신 분들(`ThanksCredits`) | 멤버 데이터는 `lib/constants.ts`(이름을 바꾸거나 더하면 `SCDream7-subset.woff2` 도 다시 뽑는다), 도와주신 분들은 어드민 "동심지키미 소개" |
| `/design` | UI 스타일가이드 | 내부용, 내비·sitemap 미노출 |
| `/download` | 기기 인식 스토어 리다이렉트 | 부스 QR이 가리키는 곳 |
| `/join/[code]` | 게임 방 초대 딥링크 | `.well-known` 설정은 `next.config.ts` |
| `/event` | 행사 스토리 페이지 | 어드민 "행사"가 정한 공개 시각 (`lib/event/server.ts`) |
| `/photobooth` | 네컷 포토부스 키오스크 | 어드민 "행사"가 정한 운영 시간 (`lib/event/server.ts`, `components/photobooth/schedule.ts`) |
| `/p` | 발급된 네컷 사진 받기 | 게이트 없음 (행사 후에도 접근 가능해야 함) |
| `/photobooth/preview` | 어드민 행사 화면이 iframe 으로 띄우는 부스 화면 미리보기 | 같은 주소에서 온 postMessage 로만 그림, 검색 제외 |
| `/photobooth/asset/...` | 그림 보관함 그림을 사이트 주소로 내려줌(합성 canvas CORS) | 키 모양 검사, 오래 캐시 |
| `/play` | 부스 미니게임 + 리더보드 | Upstash Redis |
| `/online` | 경찰과 도둑 온라인 게임 입구 | 게임 서버의 `/status` 로 버튼을 바꿈, 기본 판 → 구역 축소 → 좀비 모드 세 장, `docs/online-game.md` |
| `/terms` `/privacy` `/location` `/marketing` | 약관류 | `components/policy/` |

## API (`app/api/`)

| 경로 | 역할 |
| --- | --- |
| `/api/photobooth/upload` | Vercel Blob 업로드 토큰 발급 (운영 시간 게이트 포함) |
| `/api/booth/scores` | 미니게임 리더보드 (Redis 정렬 집합, 닉네임별 최고점) |
| `/api/admin/webgame` | 어드민 "온라인 게임": 게임 서버의 운영 상태를 비밀값으로 대신 읽고 바꿈 |
| `/api/admin/release` | 어드민 "출시": 두 스토어의 출시 단계와 다음 할 일(읽기만, 1분 캐시). 판단은 `lib/release/board.ts`, 읽기는 `lib/release/stores.ts` |
| `/api/admin/company`, `/api/admin/company/records`, `/people`, `/skips` | 어드민 "동심지키미 소개": 이력과 명단을 읽고 고침. 저장은 운영 배포에서만 |
| `/api/admin/release/actions` | 어드민 출시 조작: 다시 읽고 확인한 뒤 스토어에 보냄, `release_actions` 에 기록. 고르기는 `lib/release/options.ts`, 보내기는 `lib/release/actions.ts` |
| `/api/admin/store-page` | 어드민 "스토어 페이지": 두 스토어의 문구 읽기(1분 캐시)와 초안 저장. 칸과 점검은 `lib/store-page/fields.ts`, 스토어에는 쓰지 않음 |
| `/api/admin/changes` | 어드민 "변경 기록": 공통 기록(`admin_changes`)과 행사 저장본, 출시 조작, 회사 소개 기록을 모아 읽음. 남기기는 저장 라우트가 `lib/changes/server.ts` 의 `recordChange` 로 |
| `/api/admin/search`, `/api/admin/search/requested` | 지표 "검색" 탭: 구글 판정, 새 페이지 진행, 검색 실적을 읽고, 서치 콘솔에서 색인을 요청했다는 기록을 남김. `docs/search-indexing.md` |
| `/api/metrics/gsc` | 매일 05:43 수집(크론 시크릿). 구글 URL 검사, 검색 실적, 사이트맵 상태, 새 주소 알림 |

`/rss.xml`(route)과 `sitemap.ts`, `robots.ts`, 메인 도메인의 `/admin` 숨기기와 어드민 서브도메인 루트를 맡는 `proxy.ts`(그 요청에만 돈다, #335, #337. 옛 도메인 리다이렉트는 지금 Vercel 도메인 설정이 먼저 한다, `docs/domain-migration-checklist.md`)도 `app/` 루트(또는 프로젝트 루트)에 있다. 영어·일본어는 `app/(en)/en/*`·`app/(ja)/ja/*` 얇은 라우트가 공용 `*Sections` 래퍼를 렌더한다.

페이지는 언어별 묶음 `app/(ko)`·`app/(en)`·`app/(ja)` 아래에 있고, 묶음마다 루트 레이아웃이 있다(#301). 묶음 폴더는 주소에 들어가지 않는다. 루트 레이아웃이 하나면 서버가 언어를 몰라 `<html lang>` 을 `ko` 로만 보내서 나눴다. 세 레이아웃은 `app/_root/RootDocument.tsx` 를 `lang` 만 바꿔 쓰고 메타데이터도 같다. 다른 묶음의 페이지로 가면 페이지를 한 번 새로 읽는다. `notFound()` 404는 묶음마다 있는 `not-found.tsx` 가, 어떤 라우트에도 없는 주소는 `app/global-not-found.tsx` 가 그린다.

사이트맵에는 검색으로 찾아올 주소만 넣는다(#299). 법적 문서, 체험(`/demo`), 마감된 모집글은 빼고, 마감된 모집글 상세는 `noindex, follow`다. `lastModified` 는 블로그 글 날짜, 모집글 `updatedAt` 처럼 정확히 아는 값만 넣고 고정 페이지에는 넣지 않는다.

## 컴포넌트 (`components/`)

| 폴더 | 내용 |
| --- | --- |
| `ui/` | **재사용 프리미티브** - Button, Badge, SectionHeading, Section, CharacterDuo, EmptyState, Modal, Input, CaptionedFigure, Container, ScrollReveal, DownloadButtons. 새 UI는 여기부터. 전시장은 `/design` |
| `blog/` | 노션 블록 → 사이트 마크업 렌더러 |
| `layout/` | Header, Footer, MobileMenu, LanguageSwitcher - 로케일 인식(내비·문구는 `lib/i18n/chrome.ts`) |
| `i18n/` | LocaleProvider(`useLocale`), SkipLink |
| `home/`, `game/`, `team/`, `event/` | 각 페이지 전용 섹션 |
| `photobooth/` | 키오스크 단계별 화면 + `schedule.ts`(운영 시간 게이트) + `frames.ts`(프레임 좌표). 흐름과 문구는 `KioskContext`, 행사 값은 `lib/event/` |
| `booth/` | 부스 미니게임 |
| `characters/`, `icons/` | 캐릭터·아이콘 컴포넌트 |
| `seo/` | JSON-LD (Breadcrumb, Article) |

## 데이터·설정

- `lib/constants.ts` - 사이트 전역 상수: 브랜드, 팀원(블로그 작성자 매핑에도 사용), 앱 링크, 게임 기능 목업 순서. 사용자에게 보이는 카피는 여기 두지 않는다
- `lib/i18n/` - 다국어: 로케일 설정·경로 헬퍼(`config.ts`), 페이지 카피 단일 출처(`messages.ts`), 공통 UI 문구(`chrome.ts`). 상세는 `docs/i18n.md`
- `lib/company/` - 회사 소개 이력과 고마운 분들: 계산과 검사(`model.ts`), 저장소(`server.ts`), 빌드와 로컬용 값(`fallback.ts`). 앱 크레딧 명단도 여기서 읽는다. 상세는 `docs/admin-ui.md` "회사 소개"
- `lib/blog/` - 노션 데이터 레이어 (`notion.ts`), 작성자 매핑(`authors.ts`), 날짜 포맷(`format.ts`)
- `lib/store-page/` - 어드민 "스토어 페이지": 칸, 한도, 자동 점검(`fields.ts`), 이미지 규격(`specs.ts`), 스토어 읽기(`read.ts`), 초안 저장(`server.ts`)
- `lib/release/` - 어드민 "출시": 스토어 읽기(`stores.ts`), 단계와 할 수 있는 일 판단(`board.ts`), 조작 고르기(`options.ts`)와 요청 모양(`requests.ts`), 보내기(`actions.ts`), 기록(`audit.ts`), 콘솔 바로가기(`links.ts`). 상세는 `docs/admin-ui.md` "출시", "출시 조작"
- `public/` - 정적 에셋: `brand/`(로고), `characters/`, `event/`, `photobooth/`, `team/`(프로필 사진)
- `next.config.ts` - 이미지 설정, `.well-known` 헤더, OG 라우트 파일 트레이싱

## 반복되는 패턴

- **날짜 게이트**: 행사 페이지는 운영 창(KST)으로 열고 닫되, 개발 모드는 항상 열림
  (`process.env.NODE_ENV !== "production"` 오버라이드 - 제거 금지). 미리보기는 `forceClosed: true`
- **OG 이미지**: 페이지 폴더의 `opengraph-image.tsx` (next/og + Pretendard).
  요청 시점에 생성되는 라우트는 `next.config.ts` 트레이싱 등록 필수 (`docs/gotchas.md`)
- **ISR**: 외부 데이터 페이지는 `export const revalidate = N` + 실패 시 빈 값 폴백 (빌드 불사).
  바뀌는 시점을 아는 데이터(어드민 저장, 블로그 동기화)는 그때 캐시를 버리고(`revalidateTag`·`revalidatePath`) 시간 주기는 길게 둔다.
  안에서 읽는 `fetch`·`unstable_cache` 주기가 더 짧으면 그게 페이지 주기가 되니 같이 본다(#335, `docs/gotchas.md`)

## 프리미티브 미적용 영역 (의도적)

- **포토부스 키오스크의 버튼들** - 키오스크 전용 스케일(px-12 py-4 등)이고 다크 모드에서도
  브랜드 파랑을 유지하는 현장 특화 UI라 공용 Button을 쓰지 않는다
- **OG 이미지(`opengraph-image.tsx`)** - satori 렌더러라 Tailwind 컴포넌트를 쓸 수 없다 (인라인 스타일)
