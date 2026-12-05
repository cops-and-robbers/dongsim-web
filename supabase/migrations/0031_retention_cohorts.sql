-- 리텐션 코호트 칸 저장 (#373).
-- Supabase 대시보드 SQL Editor 에서 한 번 실행한다. 다시 실행해도 안전하다.
--
-- 리텐션은 백엔드 게임 기록으로 지표 화면을 열 때마다 센다(lib/metrics/retention.ts).
-- 그런데 탈퇴하면 그 사람 기록이 지워져서, 지난 코호트를 나중에 다시 세면 분모와 분자가 같이 줄어
-- 리텐션이 실제보다 높게 나온다. 그래서 창이 다 지난 칸은 처음 센 값을 여기 한 번 넣고, 그 뒤로는 이 값을 쓴다.
-- 표가 없으면 화면은 매번 다시 센 값을 쓰고 그렇다고 적는다.
-- 사람 단위 기록은 넣지 않는다. 주마다 합계만.

create table if not exists metrics_retention_cohorts (
  variant      text not null check (variant in ('base', 'events')), -- base: 이벤트 게임 뺌, events: 넣음
  cohort_week  date not null,                                         -- 첫 판을 한 주의 월요일(한국 날짜)
  window_days  smallint not null check (window_days in (7, 14, 30)),
  size         integer not null,                                      -- 코호트 크기
  num          integer not null,                                      -- 창 안에 다시 뛴 사람
  den          integer not null,                                      -- 창이 다 지난 사람(= size)
  saved_at     timestamptz not null default now(),
  primary key (variant, cohort_week, window_days)
);

grant all on metrics_retention_cohorts to service_role;
alter table metrics_retention_cohorts enable row level security;
