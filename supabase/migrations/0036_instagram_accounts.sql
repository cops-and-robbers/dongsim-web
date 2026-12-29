-- 인스타 계정 둘을 나눠 모은다. ko = dongsim_protector, en = cops_and_ro66ers.
-- Supabase 대시보드 SQL Editor 에서 한 번 실행한다. 다시 실행해도 안전하다.
--
-- 지금까지 쌓인 줄은 모두 ko 계정 것이라 기본값 'ko' 로 채워진다.
-- 계정 하루 지표와 팔로워 수는 날짜 하나에 한 줄이었다. 계정마다 한 줄이 되도록 기본 키를 (계정, 날짜) 로 바꾼다.
-- 게시물 숫자(instagram_media_daily)는 게시물 ID 로 이어져 있어 고칠 것이 없다.

begin;

alter table instagram_media add column if not exists account text not null default 'ko';
alter table instagram_account_daily add column if not exists account text not null default 'ko';
alter table instagram_followers add column if not exists account text not null default 'ko';

alter table instagram_media drop constraint if exists instagram_media_account_check;
alter table instagram_media add constraint instagram_media_account_check check (account in ('ko', 'en'));
alter table instagram_account_daily drop constraint if exists instagram_account_daily_account_check;
alter table instagram_account_daily add constraint instagram_account_daily_account_check check (account in ('ko', 'en'));
alter table instagram_followers drop constraint if exists instagram_followers_account_check;
alter table instagram_followers add constraint instagram_followers_account_check check (account in ('ko', 'en'));

alter table instagram_account_daily drop constraint if exists instagram_account_daily_pkey;
alter table instagram_account_daily add constraint instagram_account_daily_pkey primary key (account, day);
alter table instagram_followers drop constraint if exists instagram_followers_pkey;
alter table instagram_followers add constraint instagram_followers_pkey primary key (account, captured_on);

create index if not exists instagram_media_account_posted_at_idx on instagram_media (account, posted_at desc);

commit;
