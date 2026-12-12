-- 행사 링크가 보낼 페이지와 언어 (#386).
-- Supabase 대시보드 SQL Editor 에서 한 번 실행한다. 다시 실행해도 안전하다.
--
-- /q/<코드> 는 언제나 /download(기기를 보고 바로 스토어)로 보냈다(#171). 스레드처럼 사이트를 먼저 보여 줄 글에는
-- 영어 홈 같은 다른 페이지를 걸어야 해서, 링크마다 보낼 곳과 언어를 고른다.
-- 기존 링크는 기본값(download, ko)이라 지금처럼 다운로드로 간다.
--
-- target: download(바로 스토어) | home(홈) | online(온라인 게임 소개)
-- locale: ko | en | ja. download 는 언어별 페이지가 없어 보지 않는다

alter table metrics_links add column if not exists target text not null default 'download';
alter table metrics_links add column if not exists locale text not null default 'ko';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'metrics_links_target_check') then
    alter table metrics_links add constraint metrics_links_target_check check (target in ('download', 'home', 'online'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'metrics_links_locale_check') then
    alter table metrics_links add constraint metrics_links_locale_check check (locale in ('ko', 'en', 'ja'));
  end if;
end $$;
