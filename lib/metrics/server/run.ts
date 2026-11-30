/**
 * 서버 이용과 상태 수집 한 번 (docs/metrics-collection.md "서버"). 매일 GitHub Actions(metrics-collect.yml)가 부른다.
 *
 * 그라파나 서비스 계정(Viewer) 토큰으로 데이터 소스 프록시를 거쳐 Prometheus 에 묻고, 끝난 시간과 날을
 * server_hourly, server_daily 에 넣는다. 지금 값과 최근 그래프는 서버 화면이 그라파나에서 바로 읽는다.
 *
 * - 기본은 최근 3일을 다시 받아 덮어쓴다(수집이 하루 빠져도 메워진다)
 * - from 이면 그날부터, all 이면 Prometheus 가 가진 가장 오래된 날부터
 * - 시간 칸과 날 칸은 한국 시각 경계로 나눈다. 아직 끝나지 않은 시간과 오늘은 넣지 않는다
 *
 * 서버 화면 코드(lib/admin/server/grafana.ts)는 Next 캐시를 쓰고 이 파일은 크론과 손으로 돌리는 채우기에서 쓴다.
 * 그래서 "@/" 경로 없이 상대 경로만 쓴다(node 로 바로 돌릴 수 있게)
 */

import { alertValueOf, eventStateOf, historyOf, kstDayStart, ruleIdOf, type AlertEvent } from "../../admin/serverStatus.ts";
import { db } from "../db.ts";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const KST = 9 * HOUR;
const REFETCH_DAYS = 3;
const PROD = 'env="prod"';
// 앱이 보낸 요청만 센다. /graphql 은 어드민, /actuator 는 수집기다(lib/admin/server/grafana.ts 의 APP 과 같다, #363)
const APP = `${PROD},uri!~"/graphql|/actuator.*"`;

type Matrix = { status: string; data: { result: { metric: Record<string, string>; values: [number, string][] }[] } };
type Vector = { status: string; data: { result: { value: [number, string] }[] } };

export type HourRow = { hour: string; requests: number | null; errors: number | null; latency_avg_ms: number | null; voice_people: number | null; voice_rooms: number | null };
export type DayRow = {
  day: string;
  hours: number;
  requests: number | null;
  errors: number | null;
  latency_avg_ms: number | null;
  latency_max_ms: number | null;
  cpu_max: number | null;
  mem_max: number | null;
  disk_max: number | null;
  heap_max: number | null;
  voice_people_max: number | null;
  voice_rooms_max: number | null;
  voice_cpu_max: number | null;
  alerts: number | null;
  near_misses: number | null;
};

function grafana() {
  const base = (process.env.GRAFANA_URL || "https://monitor.copsandrobbers.app").replace(/\/+$/, "");
  const token = process.env.GRAFANA_TOKEN;
  if (!token) throw new Error("GRAFANA_TOKEN 이 없어요");
  return async <T>(path: string): Promise<T> => {
    const res = await fetch(`${base}${path}`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(30_000) });
    if (!res.ok) throw new Error(`그라파나 ${res.status} ${path.split("?")[0]}`);
    return (await res.json()) as T;
  };
}

const num = (s: string | undefined) => {
  const v = Number(s);
  return s === undefined || !Number.isFinite(v) ? null : v;
};

/**
 * 경계마다 "지난 한 칸"을 찍는 조회. values 의 열쇠는 그 칸이 시작한 때(밀리초)다.
 * Prometheus 는 한 번에 11,000점까지라 180일 시간 칸(4,320점)도 한 번에 된다
 */
async function stepped(get: ReturnType<typeof grafana>, query: string, from: number, to: number, step: number): Promise<Map<number, number>> {
  const out = new Map<number, number>();
  if (to <= from) return out;
  const r = await get<Matrix>(`/api/datasources/proxy/uid/prometheus/api/v1/query_range?query=${encodeURIComponent(query)}&start=${(from + step) / 1000}&end=${to / 1000}&step=${step / 1000}`);
  for (const [t, v] of r.data.result[0]?.values ?? []) {
    const n = num(v);
    if (n !== null) out.set(t * 1000 - step, n);
  }
  return out;
}

/** 한국 정시와 자정. 한국은 서머타임이 없어 UTC 정시와 같고, 자정은 UTC 15시다 */
const hourStart = (t: number) => Math.floor(t / HOUR) * HOUR;
const kstYmd = (t: number) => new Date(t + KST).toISOString().slice(0, 10);

export async function collectServer({ from, now = Date.now() }: { from?: string; now?: number } = {}): Promise<{ hours: HourRow[]; days: DayRow[] }> {
  const get = grafana();
  const today = kstDayStart(now);
  // Prometheus 가 가진 가장 오래된 날. 그 앞을 물으면 한 번에 넘는 점이 많아 거절되고(11,000점) 값도 없다
  const r = await get<Vector>(`/api/datasources/proxy/uid/prometheus/api/v1/query?query=${encodeURIComponent("min(prometheus_tsdb_lowest_timestamp_seconds)")}`);
  const lowestSec = num(r.data.result[0]?.value[1]);
  const lowest = lowestSec === null ? today - 30 * DAY : kstDayStart(lowestSec * 1000);
  let start: number;
  if (from === "all") start = lowest;
  else if (from) start = Math.max(lowest, Date.parse(`${from}T00:00:00+09:00`));
  else start = today - REFETCH_DAYS * DAY;
  const lastHour = hourStart(now); // 이 시간은 아직 끝나지 않았다

  const sum = (m: string, extra = "") => `sum(increase(http_server_requests_seconds_${m}{${APP}${extra}}[1h]))`;
  const [req, err, lsum, people, rooms] = await Promise.all([
    stepped(get, sum("count"), start, lastHour, HOUR),
    stepped(get, `${sum("count", ',status=~"5.."')} or vector(0)`, start, lastHour, HOUR),
    stepped(get, sum("sum"), start, lastHour, HOUR),
    stepped(get, "sum(avg_over_time(livekit_participant_total[1h]))", start, lastHour, HOUR),
    stepped(get, "sum(avg_over_time(livekit_room_total[1h]))", start, lastHour, HOUR),
  ]);
  const hours: HourRow[] = [];
  for (let t = start; t < lastHour; t += HOUR) {
    const r = req.get(t) ?? null;
    // 요청도 무전도 없는 시간은 모니터링이 값을 못 모은 시간이다. 0 으로 넣으면 "아무도 안 썼다"로 읽힌다
    if (r === null && !people.has(t)) continue;
    const s = lsum.get(t);
    hours.push({
      hour: new Date(t).toISOString(),
      requests: r === null ? null : Math.round(r),
      errors: r === null ? null : Math.round(err.get(t) ?? 0),
      latency_avg_ms: r && s !== undefined ? (s / r) * 1000 : null,
      voice_people: people.get(t) ?? null,
      voice_rooms: rooms.get(t) ?? null,
    });
  }

  // 날 칸: 끝난 날만. 최고값은 5분 간격 하위 조회로 하루 동안의 가장 큰 값
  const lastDay = today;
  const maxDay = (q: string) => stepped(get, `max_over_time((${q})[1d:5m])`, start, lastDay, DAY);
  const host = (h: string) => ({
    cpu: `1 - avg(rate(node_cpu_seconds_total{host="${h}",mode="idle"}[5m]))`,
    mem: `max(1 - node_memory_MemAvailable_bytes{host="${h}"} / node_memory_MemTotal_bytes{host="${h}"})`,
    disk: `max(1 - node_filesystem_avail_bytes{host="${h}",mountpoint="/"} / node_filesystem_size_bytes{host="${h}",mountpoint="/"})`,
  });
  const [cpu, mem, disk, heap, latMax, vPeople, vRooms, vCpu] = await Promise.all([
    maxDay(host("prod").cpu),
    maxDay(host("prod").mem),
    maxDay(host("prod").disk),
    maxDay(`max(jvm_memory_used_bytes{${PROD},id="G1 Old Gen"} / jvm_memory_max_bytes{${PROD},id="G1 Old Gen"})`),
    stepped(get, `1000 * max(max_over_time(http_server_requests_seconds_max{${APP}}[1d]))`, start, lastDay, DAY),
    maxDay("sum(livekit_participant_total)"),
    maxDay("sum(livekit_room_total)"),
    maxDay(host("voice").cpu),
  ]);

  // 경고와 기준 잠깐 넘음. 그라파나가 남긴 상태 기록에서 센다(그라파나가 지운 날은 비운다)
  type Ann = { time: number; alertName?: string; newState?: string; text?: string };
  const anns = await get<Ann[]>(`/api/annotations?type=alert&from=${start - DAY}&to=${now}&limit=10000`);
  const events: AlertEvent[] = anns.flatMap((a) => {
    const state = eventStateOf(a.newState ?? "");
    return state && a.alertName ? [{ rule: ruleIdOf(a.alertName) ?? a.alertName, at: a.time, state, value: alertValueOf(a.text) }] : [];
  });
  const history = historyOf(events);
  const earliestAnn = anns.length ? Math.min(...anns.map((a) => a.time)) : null;

  const days: DayRow[] = [];
  for (let d = start; d < lastDay; d += DAY) {
    const inDay = hours.filter((h) => {
      const t = Date.parse(h.hour);
      return t >= d && t < d + DAY;
    });
    if (!inDay.length) continue;
    const total = (pick: (h: HourRow) => number | null) => {
      const v = inDay.map(pick).filter((x): x is number => x !== null);
      return v.length ? v.reduce((a, b) => a + b, 0) : null;
    };
    const requests = total((h) => h.requests);
    const latencyWeighted = total((h) => (h.latency_avg_ms !== null && h.requests ? h.latency_avg_ms * h.requests : null));
    const known = earliestAnn !== null && earliestAnn <= d;
    days.push({
      day: kstYmd(d),
      hours: inDay.length,
      requests,
      errors: total((h) => h.errors),
      latency_avg_ms: requests && latencyWeighted !== null ? latencyWeighted / requests : null,
      latency_max_ms: latMax.get(d) ?? null,
      cpu_max: cpu.get(d) ?? null,
      mem_max: mem.get(d) ?? null,
      disk_max: disk.get(d) ?? null,
      heap_max: heap.get(d) ?? null,
      voice_people_max: vPeople.get(d) ?? null,
      voice_rooms_max: vRooms.get(d) ?? null,
      voice_cpu_max: vCpu.get(d) ?? null,
      alerts: known ? history.incidents.filter((i) => i.start >= d && i.start < d + DAY).length : null,
      near_misses: known ? history.nearMisses.filter((x) => x.start >= d && x.start < d + DAY).length : null,
    });
  }
  return { hours, days };
}

export async function runServer({ dry = false, from }: { dry?: boolean; from?: string } = {}) {
  const { hours, days } = await collectServer({ from });
  if (!dry) {
    const client = db();
    const at = new Date().toISOString();
    for (let i = 0; i < hours.length; i += 1000) {
      const { error } = await client.from("server_hourly").upsert(hours.slice(i, i + 1000).map((h) => ({ ...h, updated_at: at })), { onConflict: "hour" });
      if (error) throw new Error(`server_hourly 저장 실패: ${error.message}`);
    }
    if (days.length) {
      const { error } = await client.from("server_daily").upsert(days.map((d) => ({ ...d, updated_at: at })), { onConflict: "day" });
      if (error) throw new Error(`server_daily 저장 실패: ${error.message}`);
    }
  }
  return {
    ok: true,
    dry,
    hours: hours.length,
    days: days.length,
    from: hours[0]?.hour ?? null,
    to: hours.at(-1)?.hour ?? null,
    fullDays: days.filter((d) => d.hours === 24).length,
  };
}
