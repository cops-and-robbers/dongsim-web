-- 서버 이용과 상태 기록 (docs/admin-ui.md "서버", docs/metrics-collection.md "서버").
-- Supabase 대시보드 SQL Editor 에서 한 번 실행한다. 다시 실행해도 안전하다.
--
-- 그라파나(Prometheus)는 180일까지만 보관하고, 지난 값을 매번 다시 묻으면 작은 모니터링 서버와 Vercel 사용량을 쓴다.
-- 매일 지표 수집(metrics-collect.yml)이 끝난 시간과 날을 여기 쌓는다. 지금 값과 최근 그래프는 그대로 그라파나에서 읽는다.
-- 다른 지표 표(GA4, 광고, 행사)와 같은 곳에 있어 "행사 날 서버 부하", "게시물 뒤 요청" 같은 것을 SQL 하나로 엮는다.

-- 한 시간 단위. hour 는 그 한 시간이 시작한 때(한국 정시와 같다). 끝난 시간만 넣는다
create table if not exists server_hourly (
  hour           timestamptz primary key,
  requests       integer,          -- 운영 서버가 받은 요청
  errors         integer,          -- 그중 5xx
  latency_avg_ms double precision, -- 평균 응답 시간
  voice_people   double precision, -- 평균 무전 참여자
  voice_rooms    double precision, -- 평균 열린 무전방
  updated_at     timestamptz not null default now()
);

-- 하루 단위. day 는 한국 날짜. hours 가 24 면 온전한 날이다(모으기 시작한 날, 수집이 끊긴 날은 적다)
create table if not exists server_daily (
  day              date primary key,
  hours            integer not null default 0,
  requests         integer,
  errors           integer,
  latency_avg_ms   double precision,
  latency_max_ms   double precision, -- 가장 느린 요청
  cpu_max          double precision, -- 운영 서버 컴퓨터, 0~1
  mem_max          double precision,
  disk_max         double precision,
  heap_max         double precision, -- 자바 메모리(Old Gen)
  voice_people_max double precision, -- 무전 동시 참여자 최고
  voice_rooms_max  double precision,
  voice_cpu_max    double precision,
  alerts           integer,          -- 그날 시작한 경고(디스코드로 간 것)
  near_misses      integer,          -- 기준을 잠깐 넘었다 경고 전에 내려온 것
  updated_at       timestamptz not null default now()
);

grant all on server_hourly, server_daily to service_role;
alter table server_hourly enable row level security;
alter table server_daily enable row level security;
