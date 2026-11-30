<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes - APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# dongsim-web

GPS 술래잡기 게임 **경찰과 도둑**의 공식 웹사이트 (팀 동심지키미).
Next.js 16 App Router + React 19 + Tailwind CSS v4 + pnpm, Vercel 배포.

```bash
pnpm install && pnpm dev   # 개발 (localhost:3000)
pnpm build                 # 검증 기준은 이 빌드의 "Compiled successfully"
```

## 절대 규칙 (항상 적용)

- 커밋: **한 줄 한국어** + `feat:`/`fix:`/`docs:`/`chore:`/`style:` 접두, **논리 작업 단위로 분리**, 트레일러 금지
- 테마 색은 쌍으로: `text-brand-blue dark:text-brand-green` (라이트=경찰=파랑, 다크=도둑=초록)
- **경찰·도둑 두 진영은 대등** - 한쪽을 기본값/주인공으로 두지 않는다
- 긴 대시(—·–) 금지, 하이픈(-) 사용
- UI를 새로 만들기 전에 `components/ui/` 프리미티브 먼저 확인
- 새 페이지는 언어 묶음 안에 만든다: 한국어(어드민 포함)는 `app/(ko)/`, 영어·일본어는 `app/(en)/en/`·`app/(ja)/ja/`. `app/` 바로 아래에 두면 루트 레이아웃 밖이라 열리지 않는다(#301)
- 사용자에게 보이는 문구를 쓰거나 고칠 땐 `docs/copy-guide.md`의 말투를 따른다

## 상황별로 읽는 문서

| 이런 작업을 한다면 | 먼저 읽기 |
| --- | --- |
| 코드 구조 파악, 새 페이지/기능 추가 | `docs/architecture.md` |
| 커밋·코드 스타일·테마 상세 규칙 | `docs/conventions.md` |
| 사용자에게 보이는 문구(카피) 작성·수정 | `docs/copy-guide.md` |
| 다국어(영어·일본어) 번역·페이지 추가 | `docs/i18n.md` |
| 블로그(노션 CMS) 관련 개발 | `docs/blog-system.md` |
| 인스타 성과 수집, 디스코드 리포트 | `docs/instagram-report.md` |
| App Store, GA4, AdMob 지표 수집 | `docs/metrics-collection.md` |
| 구글 검색 색인, 사이트맵 제출, IndexNow, 지표 검색 탭 | `docs/search-indexing.md` |
| 어드민 지표 챗봇(물어보기 패널), 치즈 펫 | `docs/metrics-chat.md` |
| 일정(달력) 성격, 운영진 거르기, 행사 성적표 | `docs/metrics-events.md` |
| 회사 소개 이력, 수상, 고마운 분들, 앱 크레딧 명단 | `docs/admin-ui.md` "동심지키미 소개" |
| 행사 링크 짧은 주소 /q/, QR, 링크별 결과 | `docs/metrics-links.md` |
| QR 인쇄물(어드민 "QR 인쇄물", 디자이너 틀, PDF) | `docs/qr-print.md` |
| 빌드·배포·환경 문제가 생겼을 때 | `docs/gotchas.md` |
| Vercel 사용량 경고, `proxy.ts` 매처나 `revalidate` 주기를 바꿀 때 | `docs/gotchas.md` "Vercel 무료 사용량" |
| 어드민 웹 애플 로그인 설정·문제 해결 | `docs/apple-signin-web.md` |
| 온라인 게임 입구(`/online`)와 어드민 "온라인 게임" | `docs/online-game.md` |
| 어드민 "서버"(그라파나 서버 상태, 알림 기록), `GRAFANA_TOKEN` | `docs/admin-ui.md` "서버" |
| 팀원에게 블로그 글쓰기를 안내할 때 | `docs/blog-writing-guide.md` |
| 이용약관·개인정보 처리방침 등 법적 문서 | `docs/legal-documents.md` |
| 행사 값(포토부스, 홈 팝업, /event, 홈 미니게임), 어드민 화면 원칙 | `docs/admin-ui.md` |
| 어드민 변경 기록(누가 무엇을 바꿨나), 새 저장 화면에 기록 남기기 | `docs/admin-ui.md` "변경 기록" |
| 어드민 유저, 게임 목록 보기(두 칸, 표) 고르기 | `docs/admin-ui.md` "목록 보기 고르기" |
