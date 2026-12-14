-- 행사 링크가 보낼 곳에 사이트 메뉴 페이지를 더한다.
-- Supabase 대시보드 SQL Editor 에서 한 번 실행한다. 다시 실행해도 안전하다.
--
-- 0033 은 다운로드, 홈, 온라인 게임만 받았다. 사이트 위쪽 메뉴의 게임 소개, 체험하기, 이야기, 팀 소개로도
-- 보낼 수 있게 검사를 넓힌다. 세 언어 모두 같은 주소에 있다(/game, /en/game, /ja/game).
--
-- target: download | home | game | demo | online | blog | team (lib/download/links.ts TARGETS 와 같다)

alter table metrics_links drop constraint if exists metrics_links_target_check;
alter table metrics_links add constraint metrics_links_target_check
  check (target in ('download', 'home', 'game', 'demo', 'online', 'blog', 'team'));
