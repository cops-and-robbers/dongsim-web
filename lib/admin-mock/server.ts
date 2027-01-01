// 로컬에서 서버 화면을 만져 보는 가짜 그라파나. dev 에서는 MSW 가 이 값으로 답해 실제 그라파나에 닿지 않는다.
// 2027-01 모습을 본떴다: 운영 서버 메모리는 90% 안팎이고 스왑은 40%대다. 이틀 전까지는 메모리 95% 기준이라 하루에도 여러 번 잠깐 넘었다.
// 요청은 하루 6천 건 남짓이고 가장 많은 건 /graphql 이다(2026-11-30 실제 24시간 값). 경로는 일부만 둔다
// 주소에 ?예시=기준넘음 처럼 붙이면 다른 상황도 볼 수 있다(아래 SCENARIOS)
import type { AlertEvent, Breakdown, HostKey, Metrics, RangeKey, RuleNow, Series, ServerStatus, Trends, Usage } from "@/lib/admin/serverStatus";
import { EXAMPLE_SCENARIOS as SCENARIOS, isRangeKey, RANGES, RULE_IDS, USAGE_WEEKS } from "@/lib/admin/serverStatus";

type Scenario = (typeof SCENARIOS)[number];

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const KST = 9 * HOUR;

/** 같은 값이 나오는 흔들림. 새로 고칠 때마다 그래프가 바뀌면 확인하기 어렵다 */
const wobble = (i: number, seed: number) => {
  const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** 하루 중 사람이 많이 노는 때(한국 오후, 저녁)에 요청이 몰린다 */
const busy = (t: number) => {
  const h = new Date(t + KST).getUTCHours();
  return h >= 12 && h <= 22 ? 1 : h >= 9 ? 0.55 : h <= 2 ? 0.35 : 0.12;
};

/** 실제와 같은 점 간격. 시각으로 흔들림을 정해 기간을 바꿔도 같은 때는 같은 값이다 */
function line(range: RangeKey, now: number, at: (t: number) => number | null, last?: number | null): Series {
  const r = RANGES[range];
  const count = Math.round(r.ms / r.step) + 1;
  const start = Math.floor((now - r.ms) / r.step) * r.step;
  const values = Array.from({ length: count }, (_, i) => at(start + i * r.step));
  if (last !== undefined) values[count - 1] = last;
  return { start, step: r.step, values };
}

function bars(range: RangeKey, now: number, perHour: (t: number) => number): Series {
  const r = RANGES[range];
  const current = Math.floor((now + KST) / r.bucket) * r.bucket - KST;
  const start = current - (r.buckets - 1) * r.bucket;
  return {
    start,
    step: r.bucket,
    values: Array.from({ length: r.buckets }, (_, i) => {
      const t = start + i * r.bucket;
      const span = i === r.buckets - 1 ? now - current : r.bucket;
      return Math.round(perHour(t) * (span / HOUR));
    }),
  };
}

const slot = (t: number, size: number) => Math.floor(t / size);

function trendsOf(range: RangeKey, now: number, m: Metrics, scenario: Scenario): Trends {
  const memAt = (t: number) => {
    const i = slot(t, 10 * MIN);
    return Math.min(0.99, 0.9 + Math.sin(i / 9) * 0.025 + wobble(i, 1) * 0.04 + (wobble(i, 21) > 0.97 ? 0.06 : 0));
  };
  const host = (h: HostKey, base: { cpu: number; mem: number; disk: number }) => ({
    cpu: line(range, now, (t) => base.cpu * 0.4 + busy(t) * base.cpu + wobble(slot(t, 5 * MIN), h.length) * 0.01, m[h].cpu),
    mem: line(range, now, h === "prod" ? memAt : (t) => base.mem + Math.sin(slot(t, HOUR) / 5) * 0.01, m[h].mem),
    disk: line(range, now, (t) => base.disk - ((now - t) / (7 * DAY)) * 0.004, m[h].disk),
  });
  const down = scenario === "운영꺼짐";
  const gone = (t: number) => down && now - t < 10 * MIN;
  const reqPerHour = (t: number) => (gone(t) ? 0 : busy(t) * 400 + wobble(slot(t, HOUR), 4) * 90);
  return {
    range,
    hosts: {
      prod: host("prod", { cpu: 0.03, mem: 0.88, disk: 0.231 }),
      voice: host("voice", { cpu: scenario === "무전차단" ? 0.6 : 0.012, mem: 0.335, disk: 0.118 }),
      dev: host("dev", { cpu: 0.02, mem: 0.743, disk: 0.177 }),
    },
    swap: line(range, now, (t) => (m.prod.swap! > 0.7 && now - t < 50 * MIN ? 0.7 + (1 - (now - t) / (50 * MIN)) * 0.03 : 0.41 + Math.sin(slot(t, HOUR) / 7) * 0.04 + wobble(slot(t, 10 * MIN), 22) * 0.015), m.prod.swap),
    heap: line(range, now, (t) => 0.33 + ((t / (3 * HOUR)) % 1) * 0.1, m.prod.heap),
    requests: bars(range, now, reqPerHour),
    errors: bars(range, now, (t) => (wobble(slot(t, HOUR), 9) > 0.86 ? 2 + wobble(slot(t, HOUR), 10) * 3 : 0)),
    latencyAvg: line(range, now, (t) => (gone(t) ? null : 30 + busy(t) * 12 + wobble(slot(t, 5 * MIN), 6) * 15), m.prod.avgMs),
    latencyMax: line(range, now, (t) => (gone(t) ? null : 120 + wobble(slot(t, 5 * MIN), 7) * 260 + (wobble(slot(t, HOUR), 8) > 0.9 ? 900 : 0))),
    dbActive: line(range, now, (t) => (gone(t) ? null : Math.round(busy(t) * 2 * wobble(slot(t, 5 * MIN), 11)))),
    rooms: line(range, now, (t) => (scenario === "무전차단" && now - t < 20 * MIN ? 46 : Math.round(busy(t) * 4 * wobble(slot(t, 10 * MIN), 12))), m.voice.rooms),
    people: line(range, now, (t) => (scenario === "무전차단" && now - t < 20 * MIN ? 212 : Math.round(busy(t) * 14 * wobble(slot(t, 10 * MIN), 12))), m.voice.people),
  };
}

/** 최근 4주 한 시간 단위. 주말 오후에 더 몰리고, 모으기 전(historyFrom 앞)은 비운다 */
function usageOf(now: number, from: number): Usage {
  const count = USAGE_WEEKS * 7 * 24;
  const start = Math.floor(now / HOUR) * HOUR - (count - 1) * HOUR;
  const weekend = (t: number) => {
    const d = new Date(t + KST).getUTCDay();
    return d === 0 || d === 6 ? 1.5 : d === 5 ? 1.15 : 1;
  };
  const at = (k: number, f: (t: number, i: number) => number) =>
    Array.from({ length: count }, (_, i) => {
      const t = start + i * HOUR;
      return t < from ? null : Math.round(f(t, i) * k) / k;
    });
  return {
    requests: { start, step: HOUR, values: at(1, (t, i) => busy(t) * weekend(t) * 380 + wobble(i, 31) * 70) },
    people: { start, step: HOUR, values: at(10, (t, i) => busy(t) * weekend(t) * 9 * wobble(i, 32)) },
  };
}

function breakdownOf(range: RangeKey): Breakdown {
  const k = RANGES[range].ms / DAY;
  const row = (name: string, method: string | null, perDay: number, errorsPerDay: number, avgMs: number, maxMs: number | null) => ({
    name,
    method,
    count: Math.max(1, Math.round(perDay * k)),
    errors: Math.round(errorsPerDay * k),
    avgMs,
    maxMs,
  });
  return {
    range,
    endpoints: [
      row("/graphql", "POST", 2384, 2, 41, 820),
      row("/api/user/me/game", "GET", 730, 0, 18, 210),
      row("/connection", "GET", 559, 0, 5, 40),
      row("/api/games/{gameId}", "GET", 349, 1, 35, 640),
      row("/**", "GET", 252, 0, 3, 25),
      row("/api/notices", "GET", 182, 0, 12, 95),
      row("/api/user/me", "GET", 128, 0, 15, 180),
    ],
    graphql: [
      row("adminDashboard", null, 640, 0, 120, null),
      row("adminGames", null, 410, 0, 64, null),
      row("adminUsers", null, 380, 1, 58, null),
      row("gameHistories", null, 290, 0, 44, null),
      row("adminUser", null, 160, 0, 37, null),
      row("adminAllReports", null, 120, 0, 29, null),
      row("adminBugReports", null, 95, 0, 26, null),
    ],
  };
}

function events(now: number, from: number, scenario: Scenario): AlertEvent[] {
  const out: AlertEvent[] = [];
  // 규칙을 스왑으로 바꾸기 전, 메모리가 기준을 잠깐 넘었다 내려온 것. 날마다 몇 번씩
  const switched = now - 2 * DAY;
  for (let t = from + 3 * HOUR, i = 0; t < switched - 40 * MIN; t += (35 + wobble(i, 3) * 160) * MIN, i++) {
    if (wobble(i, 7) < 0.45) continue;
    const peak = 0.951 + wobble(i, 11) * 0.012;
    out.push({ rule: "host-mem", at: t, state: "pending", value: peak });
    out.push({ rule: "host-mem", at: t + (1 + Math.floor(wobble(i, 5) * 6)) * MIN, state: "normal", value: 0.83 + wobble(i, 13) * 0.08 });
  }
  // 사흘 전 메모리 경고(23분)와 엿새 전 무전 과부하(12분)
  const mem = now - 3 * DAY;
  out.push({ rule: "host-mem", at: mem - 10 * MIN, state: "pending", value: 0.953 }, { rule: "host-mem", at: mem, state: "firing", value: 0.962 }, { rule: "host-mem", at: mem + 23 * MIN, state: "normal", value: 0.88 });
  const voice = now - 6 * DAY - 5 * HOUR;
  out.push({ rule: "voice-overload", at: voice - 2 * MIN, state: "pending", value: 0.82 }, { rule: "voice-overload", at: voice, state: "firing", value: 0.87 }, { rule: "voice-overload", at: voice + 12 * MIN, state: "normal", value: 0.55 });
  if (scenario === "기준넘음") out.push({ rule: "host-swap", at: now - 4 * MIN, state: "pending", value: 0.708 });
  if (scenario === "알림") out.push({ rule: "host-swap", at: now - 24 * MIN, state: "pending", value: 0.704 }, { rule: "host-swap", at: now - 14 * MIN, state: "firing", value: 0.726 });
  if (scenario === "무전차단") out.push({ rule: "voice-overload", at: now - 9 * MIN, state: "pending", value: 0.83 }, { rule: "voice-overload", at: now - 7 * MIN, state: "firing", value: 0.86 });
  if (scenario === "운영꺼짐") out.push({ rule: "api-down", at: now - 8 * MIN, state: "pending", value: 0 }, { rule: "api-down", at: now - 6 * MIN, state: "firing", value: 0 });
  return out.filter((e) => e.at >= now - 30 * DAY && e.at <= now).sort((a, b) => a.at - b.at);
}

export function mockServerStatus(url: string): ServerStatus {
  const params = new URL(url).searchParams;
  const raw = params.get("scenario") ?? "평소";
  const scenario: Scenario = (SCENARIOS as readonly string[]).includes(raw) ? (raw as Scenario) : "평소";
  const rangeRaw = params.get("range");
  const range: RangeKey = isRangeKey(rangeRaw) ? rangeRaw : "24h";
  const now = Date.now();
  const historyFrom = now - 11 * DAY;
  const grafanaUrl = "https://monitor.copsandrobbers.app";
  const empty = { rules: null, metrics: null, trends: null, breakdown: null, usage: null, events: null, historyFrom: null, grafanaUrl };
  const again = "불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.";
  if (scenario === "연결전") return { connected: false, readAt: now, ...empty, errors: {} };
  if (scenario === "닿지않음") return { connected: true, readAt: now, ...empty, errors: { rules: again, metrics: again, trends: again, breakdown: again, events: again } };

  const swapNow = scenario === "알림" ? 0.726 : scenario === "기준넘음" ? 0.708 : 0.432;
  const voiceCpu = scenario === "무전차단" ? 0.86 : 0.012;
  const rules: RuleNow[] = RULE_IDS.map((rule) => ({ rule, uid: null, state: "ok", since: null, value: null }));
  const set = (rule: string, patch: Partial<RuleNow>) => Object.assign(rules.find((r) => r.rule === rule)!, patch);
  if (scenario === "기준넘음") set("host-swap", { state: "pending", since: now - 4 * MIN, value: swapNow });
  if (scenario === "알림") set("host-swap", { state: "firing", since: now - 24 * MIN, value: swapNow });
  if (scenario === "무전차단") set("voice-overload", { state: "firing", since: now - 7 * MIN, value: voiceCpu });
  if (scenario === "운영꺼짐") set("api-down", { state: "firing", since: now - 6 * MIN, value: 0 });

  const down = scenario === "운영꺼짐";
  const metrics: Metrics = {
    prod: {
      slotsUp: down ? 0 : 1,
      rpm: down ? null : 4.6,
      req1h: down ? 0 : 276,
      err1h: down ? 0 : 1,
      avgMs: down ? null : 38,
      heap: 0.41,
      oom24h: 0,
      cpu: 0.031,
      mem: 0.946,
      swap: swapNow,
      disk: 0.231,
      db: { active: down ? null : 1, max: down ? null : 10, pending: down ? null : 0 },
    },
    voice: { up: true, cpu: voiceCpu, mem: 0.335, disk: 0.118, rooms: scenario === "무전차단" ? 46 : 2, people: scenario === "무전차단" ? 212 : 7 },
    dev: { up: true, cpu: 0.02, mem: 0.743, disk: 0.177 },
  };

  const partial = scenario === "일부실패";
  return {
    connected: true,
    readAt: now,
    rules,
    metrics,
    trends: partial ? null : trendsOf(range, now, metrics, scenario),
    breakdown: partial ? null : breakdownOf(range),
    usage: partial ? null : usageOf(now, historyFrom),
    events: events(now, historyFrom, scenario),
    historyFrom,
    grafanaUrl,
    errors: partial ? { trends: again, breakdown: again, usage: again } : {},
  };
}
