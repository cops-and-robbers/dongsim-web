-- 두 계정에 함께 올린 게시물(공동 게시물) 표시.
-- 인스타는 공동 게시물을 올린 계정의 목록에만 준다. 상대 계정 화면에도 보이게 어드민에서 켠다.
-- Supabase 대시보드 SQL Editor 에서 한 번 실행한다. 다시 실행해도 안전하다.

alter table instagram_media add column if not exists collab boolean not null default false;
