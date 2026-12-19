-- 어드민 문의함 (#400).
-- Supabase 대시보드 SQL Editor 에서 한 번 실행한다. 다시 실행해도 안전하다.
--
-- help@copsandrobbers.app 으로 온 메일을 Cloudflare Email Worker(workers/inbox)가 읽어 /api/inbox 로 보내면 여기에 쌓는다.
-- 메일 원본은 경도 Gmail 에도 그대로 간다. 첨부는 이름과 크기만 남긴다.

create table if not exists inbox_mails (
  id           bigint generated always as identity primary key,
  message_id   text not null unique,
  from_address text not null,
  from_name    text not null default '',
  to_address   text not null,
  subject      text not null default '',
  body         text not null default '',
  attachments  jsonb not null default '[]'::jsonb,
  received_at  timestamptz not null default now(),
  done_by      text,
  done_at      timestamptz
);

create index if not exists inbox_mails_received_at on inbox_mails (received_at desc);

grant all on inbox_mails to service_role;
alter table inbox_mails enable row level security;
