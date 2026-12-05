-- 리텐션 저장 칸의 "행사 판 뺌" 기준을 바꾼다 (#376).
-- Supabase 대시보드 SQL Editor 에서 한 번 실행한다. 다시 실행해도 안전하다.
--
-- #373 의 base 는 이벤트 게임만 빼고, 행사 화면에서 고른 판(축제 부스 등)은 넣고 셌다.
-- #376 부터 기본 값은 둘 다 뺀다(no_event). 기준이 다른 옛 base 칸은 지우고, 다음에 화면을 열 때 새 기준으로 다시 저장한다.
-- events(전부 넣음) 칸은 기준이 같아 그대로 둔다.
-- 이 SQL 을 돌리기 전에는 새 칸 저장이 실패하고(로그만 남음) 화면은 매번 다시 센 값을 쓴다.

alter table metrics_retention_cohorts drop constraint if exists metrics_retention_cohorts_variant_check;
delete from metrics_retention_cohorts where variant = 'base';
alter table metrics_retention_cohorts add constraint metrics_retention_cohorts_variant_check check (variant in ('no_event', 'events'));
