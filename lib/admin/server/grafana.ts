/**
 * 그라파나에서 서버 상태를 읽는다 (docs/admin-ui.md "서버"). 서버 전용이다. 브라우저 코드에서 부르지 않는다.
 *
 * - 토큰은 그라파나 서비스 계정(Viewer) 토큰이고 이 파일에서만 쓴다. 화면으로 내려보내지 않는다.
 *   무료판 그라파나는 Viewer 토큰으로도 어떤 조회든 돌릴 수 있어서, 조회문은 여기 고정하고 화면이 보내지 않게 한다.
 * - Prometheus 는 모니터링 서버 안에서만 열려 있어 그라파나의 데이터 소스 프록시로 묻는다.
 * - 값의 라벨에는 서버 IP 가 들어 있다. 필요한 숫자만 꺼내 우리 모양(ServerStatus)으로 바꿔 보낸다.
 * - 어드민 여러 명이 동시에 보거나 개요를 열어도 같은 값은 한 번만 묻는다(unstable_cache). 경고 상태와 지금 값은 30초,
 *   추이와 기록은 2분, 모으기 시작한 날은 하루 동안 나눠 쓴다. 새로고침 버튼(fresh)만 캐시를 건너뛴다.
 */
import { unstable_cache } from "next/cache";
import { db, selectAll } from "@/lib/metrics/db";
import {
  alertValueOf,
  eventStateOf,
  HISTORY_DAYS,
  ruleIdOf,
  ruleStateOf,
  type AlertEvent,
  type Metrics,
  type RuleNow,
  type Series,
  type ServerStatus,
  type Trends,
  RANGES,
  type Breakdown,
  type BreakdownRow,
  type HostKey,
  type HostTrends,
  type RangeKey,
  type Usage,
  USAGE_WEEKS,
} from "@/lib/admin/serverStatus";

const DEFAULT_URL = "https://monitor.copsandrobbers.app";
export const grafanaUrl = () => (process.env.GRAFANA_URL || DEFAULT_URL).replace(/\/+$/, "");
export const isGrafanaConnected = () => Boolean(process.env.GRAFANA_TOKEN);

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${grafanaUrl()}${path}`, {
    headers: { Authorization: `Bearer ${process.env.GRAFANA_TOKEN}`, Accept: "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(8_000),
  });
  // 경로만 남긴다. 조회문에는 비밀이 없지만 로그가 길어진다
  if (!res.ok) throw new Error(`그라파나 ${res.status} ${path.split("?")[0]}`);
  return (await res.json()) as T;
}

// ---------- Prometheus ----------

type PromVector = { status: string; data: { resultType: "vector"; result: { metric: Record<string, string>; value: [number, string] }[] } };
type PromMatrix = { status: string; data: { resultType: "matrix"; result: { metric: Record<string, string>; values: [number, string][] }[] } };

const PROXY = "/api/datasources/proxy/uid/prometheus/api/v1";
const num = (s: string | undefined) => {
  const v = Number(s);
  return s === undefined || !Number.isFinite(v) ? null : v;
};

/** 값 하나. 결과가 없으면 null */
async function one(query: string): Promise<number | null> {
  const r = await get<PromVector>(`${PROXY}/query?query=${encodeURIComponent(query)}`);
  return num(r.data.result[0]?.value[1]);
}

/** host 라벨(prod, dev, voice)별 값 */
async function byHost(query: string): Promise<Record<string, number | null>> {
  const r = await get<PromVector>(`${PROXY}/query?query=${encodeURIComponent(query)}`);
  return Object.fromEntries(r.data.result.map((x) => [x.metric.host ?? "", num(x.value[1])]));
}

/** start 부터 step 간격으로 count 개. 값이 빠진 칸은 null 로 채운다 */
async function series(query: string, start: number, step: number, count: number): Promise<Series> {
  const s = Math.floor(start / 1000);
  const e = s + (step / 1000) * (count - 1);
  const r = await get<PromMatrix>(`${PROXY}/query_range?query=${encodeURIComponent(query)}&start=${s}&end=${e}&step=${step / 1000}`);
  const values: (number | null)[] = Array.from({ length: count }, () => null);
  for (const [t, v] of r.data.result[0]?.values ?? []) {
    const i = Math.round((t * 1000 - start) / step);
    if (i >= 0 && i < count) values[i] = num(v);
  }
  return { start, step, values };
}

// 알림 규칙과 같은 식이다(백엔드 저장소 infra/monitoring/grafana/provisioning/alerting/rules.yml)
const PROD = 'env="prod"';
// 앱이 보낸 요청. /graphql 은 어드민만 쓰고(2026-11 운영 요청의 74%), /actuator 는 수집기가 부른다.
// 요청, 오류, 응답 시간과 이용 흐름은 사용자 기준이어야 해서 둘을 뺀다. 경로별 표에는 그대로 둔다(#363)
const APP = `${PROD},uri!~"/graphql|/actuator.*"`;
const Q = {
  slotsUp: `sum(up{job="be",${PROD}})`,
  rpm: `sum(rate(http_server_requests_seconds_count{${APP}}[5m])) * 60`,
  // 5xx 시계열은 배포 뒤 첫 오류 전까지 없어서 비면 0 으로 본다(값은 "-"인데 오류율은 0% 로 나오지 않게)
  req1h: `sum(increase(http_server_requests_seconds_count{${APP}}[1h])) or vector(0)`,
  err1h: `sum(increase(http_server_requests_seconds_count{${APP},status=~"5.."}[1h])) or vector(0)`,
  avgMs: `1000 * sum(rate(http_server_requests_seconds_sum{${APP}}[5m])) / sum(rate(http_server_requests_seconds_count{${APP}}[5m]))`,
  heap: `max(jvm_memory_used_bytes{${PROD},id="G1 Old Gen"} / jvm_memory_max_bytes{${PROD},id="G1 Old Gen"})`,
  oom24h: `sum(increase(node_vmstat_oom_kill{${PROD}}[24h]))`,
  cpu: `1 - avg by (host) (rate(node_cpu_seconds_total{mode="idle"}[5m]))`,
  mem: `max by (host) (1 - node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes)`,
  disk: `max by (host) (1 - node_filesystem_avail_bytes{mountpoint="/"} / node_filesystem_size_bytes{mountpoint="/"})`,
  voiceUp: `max(up{job="livekit"})`,
  rooms: `sum(livekit_room_total)`,
  people: `sum(livekit_participant_total)`,
  devUp: `max(up{job="be",env="dev"})`,
  dbActive: `sum(hikaricp_connections_active{${PROD}})`,
  dbMax: `max(hikaricp_connections_max{${PROD}})`,
  dbPending: `sum(hikaricp_connections_pending{${PROD}})`,
  from: `min(prometheus_tsdb_lowest_timestamp_seconds)`,
};

async function readMetrics(): Promise<Metrics> {
  const [slotsUp, rpm, req1h, err1h, avgMs, heap, oom24h, cpu, mem, disk, voiceUp, rooms, people, devUp, dbActive, dbMax, dbPending] = await Promise.all([
    one(Q.slotsUp),
    one(Q.rpm),
    one(Q.req1h),
    one(Q.err1h),
    one(Q.avgMs),
    one(Q.heap),
    one(Q.oom24h),
    byHost(Q.cpu),
    byHost(Q.mem),
    byHost(Q.disk),
    one(Q.voiceUp),
    one(Q.rooms),
    one(Q.people),
    one(Q.devUp),
    one(Q.dbActive),
    one(Q.dbMax),
    one(Q.dbPending),
  ]);
  const up = (v: number | null) => (v === null ? null : v >= 1);
  return {
    prod: { slotsUp, rpm, req1h, err1h, avgMs, heap, oom24h, cpu: cpu.prod ?? null, mem: mem.prod ?? null, disk: disk.prod ?? null, db: { active: dbActive, max: dbMax, pending: dbPending } },
    voice: { up: up(voiceUp), cpu: cpu.voice ?? null, mem: mem.voice ?? null, disk: disk.voice ?? null, rooms, people },
    dev: { up: up(devUp), cpu: cpu.dev ?? null, mem: mem.dev ?? null, disk: disk.dev ?? null },
  };
}

/** 모니터링이 값을 모으기 시작한 때. 실패하면 모른다(null)고 둔다 */
async function readHistoryFrom(): Promise<number | null> {
  const from = await one(Q.from);
  return from === null ? null : from * 1000;
}

const KST = 9 * 3_600_000;
/** PromQL 기간 글자. 60000 → "60s" */
const dur = (ms: number) => `${Math.max(1, Math.round(ms / 1000))}s`;

/**
 * 막대 칸. 칸은 한국 시각 기준으로 나뉘고(1시간 칸이면 정시, 6시간 칸이면 0, 6, 12, 18시) 마지막 칸은 그 칸 시작부터 지금까지다.
 * 지난 칸들은 경계마다 "지난 한 칸 증가"를 찍은 값이라 한 칸 앞으로 당겨 시작하는 때로 읽고, 마지막 칸은 따로 묻는다
 */
async function buckets(query: (window: string) => string, now: number, step: number, count: number): Promise<Series> {
  const current = Math.floor((now + KST) / step) * step - KST;
  const [past, last] = await Promise.all([series(query(dur(step)), current - (count - 2) * step, step, count - 1), one(query(dur(Math.max(60_000, now - current))))]);
  return { start: current - (count - 1) * step, step, values: [...past.values, last] };
}

const HOSTS: HostKey[] = ["prod", "voice", "dev"];

async function readTrends(range: RangeKey, now: number): Promise<Trends> {
  const r = RANGES[range];
  const count = Math.round(r.ms / r.step) + 1;
  const start = Math.floor((now - r.ms) / r.step) * r.step;
  // rate 는 수집 간격(30초)의 두 배보다 넓은 창이 있어야 값이 나온다
  const w = dur(Math.max(r.step, 120_000));
  const line = (q: string) => series(q, start, r.step, count);
  const hostSeries = (h: HostKey) =>
    Promise.all([
      line(`1 - avg(rate(node_cpu_seconds_total{host="${h}",mode="idle"}[${w}]))`),
      line(`max(1 - node_memory_MemAvailable_bytes{host="${h}"} / node_memory_MemTotal_bytes{host="${h}"})`),
      line(`max(1 - node_filesystem_avail_bytes{host="${h}",mountpoint="/"} / node_filesystem_size_bytes{host="${h}",mountpoint="/"})`),
    ]).then(([cpu, mem, disk]) => ({ cpu, mem, disk }));
  const reqs = (win: string) => `sum(increase(http_server_requests_seconds_count{${APP}}[${win}])) or vector(0)`;
  const errs = (win: string) => `sum(increase(http_server_requests_seconds_count{${APP},status=~"5.."}[${win}])) or vector(0)`;
  const [hosts, heap, requests, errors, latencyAvg, latencyMax, dbActive, rooms, people] = await Promise.all([
    Promise.all(HOSTS.map(hostSeries)).then((list) => Object.fromEntries(HOSTS.map((h, i) => [h, list[i]])) as Record<HostKey, HostTrends>),
    line(Q.heap),
    buckets(reqs, now, r.bucket, r.buckets),
    buckets(errs, now, r.bucket, r.buckets),
    line(`1000 * sum(rate(http_server_requests_seconds_sum{${APP}}[${w}])) / sum(rate(http_server_requests_seconds_count{${APP}}[${w}]))`),
    line(`1000 * max(max_over_time(http_server_requests_seconds_max{${APP}}[${w}]))`),
    line(Q.dbActive),
    line(Q.rooms),
    line(Q.people),
  ]);
  return { range, hosts, heap, requests, errors, latencyAvg, latencyMax, dbActive, rooms, people };
}

/** 라벨 몇 개로 묶은 값. 라벨 값을 이어 붙인 열쇠로 찾는다 */
async function grouped(query: string, labels: string[]): Promise<Map<string, number>> {
  const r = await get<PromVector>(`${PROXY}/query?query=${encodeURIComponent(query)}`);
  const out = new Map<string, number>();
  for (const x of r.data.result) {
    const v = num(x.value[1]);
    if (v !== null) out.set(labels.map((l) => x.metric[l] ?? "").join(" "), v);
  }
  return out;
}

/** 최근 4주 한 시간 단위 이용. 요일, 시간대 표와 하루 합계에 쓴다. 칸은 한국 정시에 나뉜다 */
async function readUsage(now: number): Promise<Usage> {
  const HOUR = 3_600_000;
  const lastHour = Math.floor(now / HOUR) * HOUR;
  const count = USAGE_WEEKS * 7 * 24;
  const start = lastHour - (count - 1) * HOUR;
  // 지난 시간은 매일 수집이 쌓은 Supabase(server_hourly)에서, 최근 48시간과 아직 안 쌓인 시간만 그라파나에서 읽는다.
  // 표가 없거나(SQL 실행 전) 읽기가 실패하면 4주를 전부 그라파나에서 읽는다
  const stored = new Map<number, { requests: number | null; people: number | null }>();
  try {
    type Row = { hour: string; requests: number | null; voice_people: number | null };
    const rows = await selectAll<Row>(
      (a, b) => db().from("server_hourly").select("hour, requests, voice_people").gte("hour", new Date(start).toISOString()).order("hour").range(a, b),
      "server_hourly 읽기",
    );
    for (const r of rows) stored.set(Date.parse(r.hour), { requests: r.requests, people: r.voice_people });
  } catch (e) {
    console.error("[server-status] 지난 이용 기록 읽기 실패, 그라파나로 대신 읽어요", e instanceof Error ? e.message : e);
  }
  const latest = stored.size ? Math.max(...stored.keys()) : null;
  const liveFrom = latest === null ? start : Math.max(start, Math.min(latest + HOUR, lastHour - 47 * HOUR));
  const liveCount = Math.round((lastHour - liveFrom) / HOUR) + 1;
  const [requests, people] = await Promise.all([
    // 정시마다 "지난 1시간"을 찍으니 한 칸 당겨 시작하는 때로 읽는다
    series(`sum(increase(http_server_requests_seconds_count{${APP}}[1h]))`, liveFrom + HOUR, HOUR, liveCount),
    series(`sum(avg_over_time(livekit_participant_total[1h]))`, liveFrom + HOUR, HOUR, liveCount),
  ]);
  const merged = (live: Series, pick: "requests" | "people"): Series => ({
    start,
    step: HOUR,
    values: Array.from({ length: count }, (_, i) => {
      const t = start + i * HOUR;
      return t >= liveFrom ? (live.values[Math.round((t - liveFrom) / HOUR)] ?? null) : (stored.get(t)?.[pick] ?? null);
    }),
  });
  return { requests: merged(requests, "requests"), people: merged(people, "people") };
}

const TOP = 12;

/** 경로별, GraphQL 작업별 요청. 기간 안 요청이 많은 순으로 12개씩. 상태 확인 경로(/actuator)는 뺀다 */
async function readBreakdown(range: RangeKey): Promise<Breakdown> {
  const win = dur(RANGES[range].ms);
  const http = (m: string, extra = "") => `http_server_requests_seconds_${m}{${PROD},uri!~"/actuator.*"${extra}}`;
  const gql = (m: string, extra = "") => `graphql_datafetcher_seconds_${m}{${PROD}${extra}}`;
  const [hc, he, hs, hm, gc, ge, gs] = await Promise.all([
    grouped(`topk(${TOP}, sum by (uri, method) (increase(${http("count")}[${win}])))`, ["method", "uri"]),
    grouped(`sum by (uri, method) (increase(${http("count", ',status=~"5.."')}[${win}]))`, ["method", "uri"]),
    grouped(`sum by (uri, method) (increase(${http("sum")}[${win}]))`, ["method", "uri"]),
    grouped(`max by (uri, method) (max_over_time(${http("max")}[${win}]))`, ["method", "uri"]),
    grouped(`topk(${TOP}, sum by (graphql_field_name) (increase(${gql("count")}[${win}])))`, ["graphql_field_name"]),
    grouped(`sum by (graphql_field_name) (increase(${gql("count", ',graphql_outcome!="SUCCESS"')}[${win}]))`, ["graphql_field_name"]),
    grouped(`sum by (graphql_field_name) (increase(${gql("sum")}[${win}]))`, ["graphql_field_name"]),
  ]);
  const rows = (count: Map<string, number>, errors: Map<string, number>, sum: Map<string, number>, max: Map<string, number> | null, split: boolean): BreakdownRow[] =>
    [...count]
      .filter(([, c]) => c >= 0.5)
      .map(([k, c]) => {
        const [method, ...rest] = split ? k.split(" ") : [null, k];
        const s = sum.get(k);
        return {
          name: split ? rest.join(" ") : k,
          method,
          count: Math.round(c),
          errors: Math.round(errors.get(k) ?? 0),
          avgMs: s === undefined ? null : (s / c) * 1000,
          maxMs: max?.get(k) === undefined ? null : max.get(k)! * 1000,
        };
      })
      .sort((a, b) => b.count - a.count);
  return { range, endpoints: rows(hc, he, hs, hm, true), graphql: rows(gc, ge, gs, null, false) };
}

// ---------- 알림 ----------

type RulesResponse = {
  data: {
    groups: {
      rules: {
        name: string;
        uid?: string;
        state?: string;
        /** ok, error, nodata. 조회가 실패하면 state 는 inactive 인 채 여기만 error 가 된다 */
        health?: string;
        alerts?: { state?: string; activeAt?: string; value?: string }[];
      }[];
    }[];
  };
};

async function readRules(): Promise<RuleNow[]> {
  const r = await get<RulesResponse>("/api/prometheus/grafana/api/v1/rules");
  return r.data.groups.flatMap((g) =>
    g.rules.map((rule): RuleNow => {
      const state = ruleStateOf(rule.state);
      // 규칙 안 알림의 상태는 Alerting, Pending, Normal 처럼 알림 기록과 같은 이름이다
      const alert = rule.alerts?.find((a) => (eventStateOf(a.state ?? "") ?? "normal") === (state === "ok" ? "normal" : state)) ?? rule.alerts?.[0];
      const since = state !== "ok" && alert?.activeAt ? Date.parse(alert.activeAt) : null;
      return {
        rule: ruleIdOf(rule.uid) ?? ruleIdOf(rule.name) ?? rule.name,
        uid: rule.uid ?? null,
        state,
        since: since !== null && Number.isFinite(since) ? since : null,
        value: alertValueOf(alert?.value),
        // Prometheus 가 꺼지면 규칙은 "울리지 않음"으로 남고 판정만 실패한다. 이걸 정상으로 읽으면 가장 위험한 때 화면이 틀린다
        broken: (rule.health ?? "ok").toLowerCase() !== "ok" || (rule.alerts ?? []).some((a) => /^(error|nodata)/i.test(a.state ?? "")),
      };
    }),
  );
}

type Annotation = { time: number; alertName?: string; newState?: string; text?: string };

async function readEvents(now: number): Promise<AlertEvent[]> {
  const from = now - HISTORY_DAYS * 86_400_000;
  const list = await get<Annotation[]>(`/api/annotations?type=alert&from=${from}&to=${now}&limit=5000`);
  const out: AlertEvent[] = [];
  for (const a of list) {
    const state = eventStateOf(a.newState ?? "");
    if (!state || !a.alertName) continue;
    out.push({ rule: ruleIdOf(a.alertName) ?? a.alertName, at: a.time, state, value: alertValueOf(a.text) });
  }
  return out.sort((a, b) => a.at - b.at);
}

// ---------- 한 번에 ----------

const fail = (part: string, e: unknown) => {
  console.error(`[server-status] ${part} 실패`, e instanceof Error ? e.message : e);
  return "불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.";
};

/**
 * 캐시한 값에 받은 시각을 붙인다. Next 의 unstable_cache 는 기간이 지나도 옛 값을 먼저 돌려주고 뒤에서 다시 받는데,
 * 그때 실패하면 옛 값을 계속 쓴다. 그러면 그라파나가 꺼져도 몇 시간 전 "정상"이 지금 값처럼 보인다.
 * 그래서 받은 시각이 너무 오래됐으면 캐시를 믿지 않고 바로 다시 읽는다. 다시 읽기가 실패하면 그 칸은 실패로 보인다
 */
type Stamped<T> = { at: number; value: T };
const stamp =
  <A extends unknown[], T>(fn: (...args: A) => Promise<T>) =>
  async (...args: A): Promise<Stamped<T>> => ({ at: Date.now(), value: await fn(...args) });

function cachedFresh<A extends unknown[], T>(fn: (...args: A) => Promise<T>, key: string, revalidate: number) {
  const c = unstable_cache(stamp(fn), [key], { revalidate });
  // 정상이면 캐시 나이는 revalidate 남짓이다. 세 배를 넘으면 뒤에서 다시 받기가 실패하고 있는 것이다
  const maxAge = revalidate * 3 * 1000;
  return async (...args: A): Promise<T> => {
    const hit = await c(...args);
    return Date.now() - hit.at <= maxAge ? hit.value : fn(...args);
  };
}

const trendsShort = cachedFresh((range: RangeKey) => readTrends(range, Date.now()), "server-trends-short-v3", 30);
const trendsLong = cachedFresh((range: RangeKey) => readTrends(range, Date.now()), "server-trends-long-v3", 120);
const breakdownShort = cachedFresh(readBreakdown, "server-breakdown-short-v2", 30);
const breakdownLong = cachedFresh(readBreakdown, "server-breakdown-long-v2", 120);

// 부분마다 캐시를 따로 둬서 서버 화면과 개요가 같은 값을 나눠 쓴다. 던지면 저장하지 않아 실패는 캐시되지 않는다
const cached = {
  rules: cachedFresh(readRules, "server-rules-v2", 30),
  metrics: cachedFresh(readMetrics, "server-metrics-v2", 30),
  // 기간이 인자라 기간마다 따로 저장된다. 짧은 기간일수록 자주 바뀌어 1시간은 30초, 나머지는 2분
  trends: (range: RangeKey) => (range === "1h" ? trendsShort : trendsLong)(range),
  breakdown: (range: RangeKey) => (range === "1h" ? breakdownShort : breakdownLong)(range),
  events: cachedFresh(() => readEvents(Date.now()), "server-events-v2", 120),
  // 실패는 던져서 캐시하지 않는다. null 을 하루 동안 들고 있으면 기록이 없던 날까지 "경고 없음"으로 칠한다
  from: cachedFresh(readHistoryFrom, "server-history-from-v2", 86_400),
  // 4주 표는 한 시간에 한 칸씩 바뀌어 30분이면 충분하다. 조회가 가장 무거운 부분이라 자주 묻지 않는다
  usage: cachedFresh(() => readUsage(Date.now()), "server-usage-v2", 1800),
};
const direct = { rules: readRules, metrics: readMetrics, trends: (range: RangeKey) => readTrends(range, Date.now()), breakdown: readBreakdown, events: () => readEvents(Date.now()), from: readHistoryFrom, usage: () => readUsage(Date.now()) };

const notConnected = (): ServerStatus => ({ connected: false, readAt: Date.now(), rules: null, metrics: null, trends: null, breakdown: null, usage: null, events: null, historyFrom: null, grafanaUrl: grafanaUrl(), errors: {} });

/** fresh 면 캐시를 건너뛴다. 화면의 새로고침 버튼만 쓴다 */
export async function readServerStatus(range: RangeKey = "24h", fresh = false): Promise<ServerStatus> {
  if (!isGrafanaConnected()) return notConnected();
  const read = fresh ? direct : cached;
  // 새로고침 버튼이어도 4주 표는 캐시를 쓴다(한 시간에 한 칸씩만 바뀐다)
  const [rules, metrics, trends, breakdown, events, from, usage] = await Promise.allSettled([read.rules(), read.metrics(), read.trends(range), read.breakdown(range), read.events(), read.from(), cached.usage()]);
  const errors: ServerStatus["errors"] = {};
  if (rules.status === "rejected") errors.rules = fail("경고 상태", rules.reason);
  if (metrics.status === "rejected") errors.metrics = fail("지금 값", metrics.reason);
  if (trends.status === "rejected") errors.trends = fail("추이", trends.reason);
  if (breakdown.status === "rejected") errors.breakdown = fail("경로별 요청", breakdown.reason);
  if (usage.status === "rejected") errors.usage = fail("이용 흐름", usage.reason);
  if (events.status === "rejected") errors.events = fail("경고 기록", events.reason);
  return {
    connected: true,
    readAt: Date.now(),
    rules: rules.status === "fulfilled" ? rules.value : null,
    metrics: metrics.status === "fulfilled" ? metrics.value : null,
    trends: trends.status === "fulfilled" ? trends.value : null,
    breakdown: breakdown.status === "fulfilled" ? breakdown.value : null,
    usage: usage.status === "fulfilled" ? usage.value : null,
    events: events.status === "fulfilled" ? events.value : null,
    historyFrom: from.status === "fulfilled" ? from.value : null,
    grafanaUrl: grafanaUrl(),
    errors,
  };
}

/** 개요는 경고 상태와 기록만 쓴다. 서버 화면과 같은 캐시를 나눠 쓴다 */
export async function readServerAlerts(): Promise<Pick<ServerStatus, "connected" | "rules" | "metrics" | "events" | "historyFrom">> {
  if (!isGrafanaConnected()) return { connected: false, rules: null, metrics: null, events: null, historyFrom: null };
  const [rules, events, from] = await Promise.allSettled([cached.rules(), cached.events(), cached.from()]);
  if (rules.status === "rejected") fail("경고 상태", rules.reason);
  return {
    connected: true,
    rules: rules.status === "fulfilled" ? rules.value : null,
    metrics: null,
    events: events.status === "fulfilled" ? events.value : null,
    historyFrom: from.status === "fulfilled" ? from.value : null,
  };
}
