// 어드민 "서버" 화면이 쓰는 타입과 판정 규칙. 서버 경로, 화면, 개요가 함께 쓰고 시험(serverStatus.test.mjs)이 직접 부른다.
// 그래서 "@/" 경로를 쓰지 않는다. 근거는 docs/admin-ui.md "서버"
//
// 값은 그라파나가 모은다. 알림 규칙의 정본은 백엔드 저장소 infra/monitoring/grafana/provisioning/alerting/rules.yml 이고,
// 아래 RULES 의 기준값은 그 사본이다. 규칙을 바꾸면 여기도 같이 고친다(화면의 기준선과 알림이 같은 선이어야 한다)

export type ComponentKey = "prod" | "voice" | "dev";
export type RuleId = "api-down" | "api-5xx" | "api-heap" | "host-cpu" | "host-swap" | "host-mem" | "host-disk" | "host-oom" | "voice-down" | "voice-overload";
export type RuleState = "ok" | "pending" | "firing";

export type RuleDef = {
  /** 그라파나 규칙 uid 와 제목. 상태 API 는 uid 로, 알림 기록은 제목으로 찾는다 */
  uid: string;
  title: string;
  component: ComponentKey;
  /** 기록과 툴팁에 쓰는 짧은 이름 */
  name: string;
  /** 알림이 울릴 때 맨 위 한 줄 */
  firing: string;
  /** 기준을 넘었지만 아직 경고 전일 때 맨 위 한 줄. 대부분 firing 과 같고 아래 줄(pendingNote)이 다르다 */
  pending: string;
  /** 기준을 넘었을 때 아래 줄. 없으면 "아직 경고 전이에요." */
  pendingNote?: string;
  /** 경고 때 맨 위 줄에 잰 것의 이름이 없으면 아래 줄 값 앞에 붙인다("무전 서버 CPU는 지금 86%예요") */
  valueLabel?: string;
  /** 알림 기준. 비율은 0~1, 없으면 null */
  threshold: number | null;
  unit: "pct" | "count" | "none";
  severity: "critical" | "warning";
  /** 지금은 쓰지 않는 규칙. 지난 경고 기록의 이름과 단위로만 남긴다 */
  retired?: boolean;
};

export const RULES: Record<RuleId, RuleDef> = {
  "api-down": { uid: "prod-be-down", title: "운영 BE 다운", component: "prod", name: "운영 서버 응답 없음", firing: "운영 서버가 응답하지 않아요", pending: "운영 서버가 응답하지 않아요", threshold: null, unit: "none", severity: "critical" },
  "api-5xx": { uid: "prod-be-5xx", title: "운영 BE 5xx 비율", component: "prod", name: "운영 서버 오류율", firing: "운영 서버 오류율이 5%를 넘었어요", pending: "운영 서버 오류율이 5%를 넘었어요", threshold: 0.05, unit: "pct", severity: "critical" },
  "api-heap": { uid: "prod-be-heap", title: "운영 BE 힙", component: "prod", name: "운영 서버 자바 메모리", firing: "운영 서버 자바 메모리 사용률이 85%를 넘었어요", pending: "운영 서버 자바 메모리 사용률이 85%를 넘었어요", threshold: 0.85, unit: "pct", severity: "critical" },
  "host-cpu": { uid: "prod-host-cpu", title: "운영 호스트 CPU", component: "prod", name: "운영 서버 CPU", firing: "운영 서버 CPU 사용률이 85%를 넘었어요", pending: "운영 서버 CPU 사용률이 85%를 넘었어요", threshold: 0.85, unit: "pct", severity: "critical" },
  // 메모리(RAM)는 평소에도 95% 안팎이라 2027-01 에 스왑으로 바꿨다. 그라파나 uid 와 제목은 그대로다(BE #301)
  "host-swap": { uid: "prod-host-mem", title: "운영 호스트 메모리", component: "prod", name: "운영 서버 스왑 메모리", firing: "운영 서버 스왑 메모리 사용률이 70%를 넘었어요", pending: "운영 서버 스왑 메모리 사용률이 70%를 넘었어요", threshold: 0.7, unit: "pct", severity: "critical" },
  "host-mem": { retired: true, uid: "prod-host-mem", title: "운영 호스트 메모리", component: "prod", name: "운영 서버 메모리", firing: "운영 서버 메모리 사용률이 95%를 넘었어요", pending: "운영 서버 메모리 사용률이 95%를 넘었어요", threshold: 0.95, unit: "pct", severity: "critical" },
  "host-disk": { uid: "prod-host-disk", title: "운영 호스트 디스크", component: "prod", name: "운영 서버 저장 공간", firing: "운영 서버 저장 공간 사용률이 85%를 넘었어요", pending: "운영 서버 저장 공간 사용률이 85%를 넘었어요", threshold: 0.85, unit: "pct", severity: "critical" },
  "host-oom": { uid: "prod-host-oom", title: "운영 호스트 OOM kill", component: "prod", name: "운영 서버 강제 종료", firing: "운영 서버에서 메모리가 모자라 프로그램이 강제로 꺼졌어요", pending: "운영 서버에서 메모리가 모자라 프로그램이 강제로 꺼졌어요", threshold: 0, unit: "count", severity: "critical" },
  "voice-down": { uid: "voice-down", title: "무전 서버 다운", component: "voice", name: "무전 서버 응답 없음", firing: "무전 서버가 응답하지 않아요", pending: "무전 서버가 응답하지 않아요", threshold: null, unit: "none", severity: "critical" },
  "voice-overload": { uid: "voice-overload", title: "무전 서버 과부하", component: "voice", name: "무전 서버 CPU", firing: "지금은 새로 무전에 참여할 수 없어요", pending: "무전 서버 CPU 사용률이 80%를 넘었어요", pendingNote: "2분 넘게 이어지면 새 참여를 막아요.", valueLabel: "무전 서버 CPU는", threshold: 0.8, unit: "pct", severity: "warning" },
};

/** 지금 쓰는 규칙만 */
export const RULE_IDS = (Object.keys(RULES) as RuleId[]).filter((id) => !RULES[id].retired);

/**
 * 모니터링 서버에 스왑 규칙을 올린 때. 같은 제목의 경고 기록을 이 앞은 메모리, 뒤는 스왑으로 읽는다.
 * 지금 값은 백엔드 PR 을 머지한 때다. 웹을 머지하기 전에 실제로 올린 때로 바꾼다
 */
export const SWAP_RULE_FROM = Date.parse("2027-01-02T00:34:00+09:00");

/** 무전 과부하는 80% 에서 막고 60% 아래로 내려와야 푼다(rules.yml unloadEvaluator) */
export const VOICE_RELEASE = 0.6;

export const COMPONENTS: Record<ComponentKey, { name: string; about: string }> = {
  prod: { name: "운영 서버", about: "앱과 어드민이 쓰는 서버예요." },
  voice: { name: "무전 서버", about: "게임 중 무전을 이어 주는 서버예요." },
  dev: { name: "개발 서버", about: "새 기능을 먼저 시험하는 서버예요. 알림은 보내지 않아요." },
};

/** 그라파나 uid 나 제목으로 우리 규칙을 찾는다. 모르는 규칙이면 null */
export function ruleIdOf(uidOrTitle: string | null | undefined): RuleId | null {
  if (!uidOrTitle) return null;
  return RULE_IDS.find((id) => RULES[id].uid === uidOrTitle || RULES[id].title === uidOrTitle) ?? null;
}

// ---------- 서버 경로가 돌려주는 값 ----------

export type RuleNow = {
  /** 우리 규칙이면 RuleId, 그라파나에 새로 생긴 규칙이면 그라파나 제목 */
  rule: string;
  uid: string | null;
  state: RuleState;
  /** pending 이나 firing 이 시작된 때 */
  since: number | null;
  /** 지금 잰 값(조건 A). 못 읽으면 null */
  value: number | null;
  /** 판정이 실패하고 있다(값을 못 읽음). 정상이 아니라 "확인 못 함"이다. 없으면 false */
  broken?: boolean;
};

export type Metrics = {
  prod: {
    /** 블루, 그린 중 켜진 칸 수. 배포 사이에는 한 칸만 켜 두는 게 평소 모습이다 */
    slotsUp: number | null;
    /** 분당 요청(최근 5분 평균) */
    rpm: number | null;
    /** 최근 1시간 요청과 그중 5xx 오류 */
    req1h: number | null;
    err1h: number | null;
    /** 평균 응답 시간(ms, 최근 5분). 요청이 없으면 null */
    avgMs: number | null;
    heap: number | null;
    cpu: number | null;
    mem: number | null;
    /** 스왑(메모리가 모자랄 때 쓰는 디스크 공간) 사용률 */
    swap: number | null;
    disk: number | null;
    oom24h: number | null;
    /** DB 연결 풀(HikariCP). 쓰는 중, 최대, 기다리는 요청 */
    db: { active: number | null; max: number | null; pending: number | null };
  };
  voice: { up: boolean | null; cpu: number | null; mem: number | null; disk: number | null; rooms: number | null; people: number | null };
  dev: { up: boolean | null; cpu: number | null; mem: number | null; disk: number | null };
};

/** 일정 간격 값. values[i] 는 start + i*step 의 값 */
export type Series = { start: number; step: number; values: (number | null)[] };

// ---------- 기간 ----------

export type RangeKey = "1h" | "6h" | "24h" | "7d";

/**
 * 그래프 기간. step 은 선 그래프 점 간격, bucket 은 요청 막대 한 칸.
 * 점은 60~170개, 막대는 12~28칸이 되게 골랐다(폰 폭에서도 막대가 너무 가늘지 않게)
 */
export const RANGES: Record<RangeKey, { label: string; ms: number; step: number; bucket: number; buckets: number }> = {
  "1h": { label: "1시간", ms: 3_600_000, step: 60_000, bucket: 300_000, buckets: 12 },
  "6h": { label: "6시간", ms: 21_600_000, step: 300_000, bucket: 1_800_000, buckets: 12 },
  "24h": { label: "24시간", ms: 86_400_000, step: 600_000, bucket: 3_600_000, buckets: 24 },
  "7d": { label: "7일", ms: 604_800_000, step: 3_600_000, bucket: 21_600_000, buckets: 28 },
};
export const RANGE_KEYS = Object.keys(RANGES) as RangeKey[];
// "toString" 같은 객체 속성 이름이 통과하지 않게 목록으로 확인한다
export const isRangeKey = (v: string | null | undefined): v is RangeKey => !!v && (RANGE_KEYS as string[]).includes(v);

export type HostKey = "prod" | "voice" | "dev";
export type HostTrends = { cpu: Series; mem: Series; disk: Series };

export type Trends = {
  range: RangeKey;
  hosts: Record<HostKey, HostTrends>;
  /** 운영 서버 자바 메모리(Old Gen) */
  heap: Series;
  /** 운영 서버 스왑 */
  swap: Series;
  /** 막대 칸 단위. values[i] 는 [start + i*step, start + (i+1)*step) 동안의 수, 마지막 칸은 지금까지 */
  requests: Series;
  errors: Series;
  /** 응답 시간(ms). 평균과 가장 느린 요청 */
  latencyAvg: Series;
  latencyMax: Series;
  dbActive: Series;
  rooms: Series;
  people: Series;
};

/** 경로나 GraphQL 작업 한 줄. 기간 안 요청 수, 그중 오류, 평균과 가장 느린 응답(ms) */
export type BreakdownRow = { name: string; method: string | null; count: number; errors: number; avgMs: number | null; maxMs: number | null };
export type Breakdown = { range: RangeKey; endpoints: BreakdownRow[]; graphql: BreakdownRow[] };

export type AlertEventState = "pending" | "firing" | "normal";
export type AlertEvent = { rule: string; at: number; state: AlertEventState; value: number | null };

export type ServerStatus = {
  /** 그라파나 토큰이 연결됐는지. 아니면 화면은 연결 안내만 띄운다 */
  connected: boolean;
  readAt: number;
  rules: RuleNow[] | null;
  metrics: Metrics | null;
  trends: Trends | null;
  /** 경로별, GraphQL 작업별 요청 */
  breakdown: Breakdown | null;
  /** 최근 4주 한 시간 단위 이용(요일, 시간대 표와 하루 합계 추이) */
  usage: Usage | null;
  /** 최근 30일 상태 변화, 오래된 것부터 */
  events: AlertEvent[] | null;
  /** 모니터링이 값을 모으기 시작한 때. 그 앞 날은 "기록 없음" */
  historyFrom: number | null;
  /** 그라파나 주소. 화면의 "그라파나에서 보기" 바로가기에 쓴다 */
  grafanaUrl: string;
  /** 칸마다 따로 실패할 수 있다. 하나가 실패해도 나머지는 보인다 */
  errors: Partial<Record<"rules" | "metrics" | "trends" | "breakdown" | "usage" | "events", string>>;
};

export const HISTORY_DAYS = 30;

// ---------- 그라파나 값 읽기 ----------

/** 알림 기록 상태 이름(Normal, Pending, Alerting, Recovering, Normal (NoData) 등)을 셋으로 줄인다 */
export function eventStateOf(name: string): AlertEventState | null {
  const s = name.toLowerCase();
  // Recovering 은 기준 아래로 내려왔지만 keepFiringFor 동안 알림을 이어 가는 중이라 울리는 쪽으로 본다
  if (s.startsWith("alerting") || s.startsWith("recovering")) return "firing";
  if (s.startsWith("pending")) return "pending";
  // 값이 없거나(NoData) 조회가 실패하면(Error) 그 사건은 거기서 끝난 것으로 본다. 그냥 버리면 울린 알림이 끝나지 않은 채 남는다
  if (s.startsWith("normal") || s.startsWith("nodata") || s.startsWith("error")) return "normal";
  return null;
}

/** 규칙 상태 API 의 state(inactive, pending, firing, recovering)를 셋으로 */
export function ruleStateOf(name: string | undefined): RuleState {
  const s = (name ?? "").toLowerCase();
  if (s === "firing" || s === "recovering") return "firing";
  if (s === "pending") return "pending";
  return "ok";
}

/**
 * 조건 A 의 값을 꺼낸다. 알림 기록은 "... - A=0.834128, C=0.000000",
 * 규칙 상태 API 는 "[ var='A' labels={} value=0.95 ], [ var='C' ... ]" 모양이다
 */
export function alertValueOf(text: string | null | undefined): number | null {
  if (!text) return null;
  const m = text.match(/\bA=([-+0-9.eE]+)/) ?? text.match(/var='A'[^\]]*?value=([-+0-9.eE]+)/);
  if (!m) return null;
  const v = Number(m[1]);
  return Number.isFinite(v) ? v : null;
}

// ---------- 알림 기록 ----------

export type AlertAnnotation = { time: number; alertName?: string; newState?: string; text?: string };

/**
 * 그라파나 상태 기록을 우리 사건으로 바꾼다. 서버 화면과 매일 수집(lib/metrics/server/run.ts)이 같이 쓴다.
 * 메모리 경고는 제목이 그대로인 채 재는 값만 스왑으로 바뀌어서 시각으로 나눈다. 바뀔 때 이어지던 메모리 경고는
 * 그때 끝난 것으로 본다(그냥 두면 끝을 만나지 못해 계속 울리는 것으로 남는다)
 */
export function alertEventsOf(list: readonly AlertAnnotation[], now: number): AlertEvent[] {
  const out: AlertEvent[] = [];
  for (const a of list) {
    const state = eventStateOf(a.newState ?? "");
    if (!state || !a.alertName) continue;
    const id = ruleIdOf(a.alertName);
    out.push({ rule: id === "host-swap" && a.time < SWAP_RULE_FROM ? "host-mem" : (id ?? a.alertName), at: a.time, state, value: alertValueOf(a.text) });
  }
  if (now >= SWAP_RULE_FROM && out.some((e) => e.rule === "host-mem")) out.push({ rule: "host-mem", at: SWAP_RULE_FROM, state: "normal", value: null });
  return out.sort((a, b) => a.at - b.at);
}

/** 울린 알림. end 가 null 이면 아직 울리는 중 */
export type Incident = { rule: string; start: number; end: number | null; peak: number | null };
/** 기준을 넘었다가 알림이 울리기 전에 내려온 것 */
export type NearMiss = { rule: string; start: number; end: number; peak: number | null };

const higher = (a: number | null, b: number | null) => (a === null ? b : b === null ? a : Math.max(a, b));

/**
 * 상태 변화를 사건으로 묶는다. 규칙마다 기준을 넘은 때(pending)부터 내려온 때(normal)까지를 하나로 보고,
 * 그사이에 울렸으면(firing) 울린 알림, 아니면 잠깐 넘은 것이다. 울린 알림은 울리기 시작한 때부터 센다.
 * 기록 창이 사건 한가운데서 시작하면(첫 기록이 normal) 그 앞 사건은 알 수 없어 뺀다
 */
export function historyOf(events: readonly AlertEvent[]): { incidents: Incident[]; nearMisses: NearMiss[] } {
  const incidents: Incident[] = [];
  const nearMisses: NearMiss[] = [];
  const open = new Map<string, { start: number; firedAt: number | null; peak: number | null }>();
  for (const e of [...events].sort((a, b) => a.at - b.at)) {
    const cur = open.get(e.rule);
    if (e.state === "normal") {
      if (!cur) continue;
      if (cur.firedAt !== null) incidents.push({ rule: e.rule, start: cur.firedAt, end: e.at, peak: cur.peak });
      else nearMisses.push({ rule: e.rule, start: cur.start, end: e.at, peak: cur.peak });
      open.delete(e.rule);
      continue;
    }
    if (!cur) {
      open.set(e.rule, { start: e.at, firedAt: e.state === "firing" ? e.at : null, peak: e.value });
      continue;
    }
    cur.peak = higher(cur.peak, e.value);
    if (e.state === "firing" && cur.firedAt === null) cur.firedAt = e.at;
  }
  for (const [rule, cur] of open) if (cur.firedAt !== null) incidents.push({ rule, start: cur.firedAt, end: null, peak: cur.peak });
  const newest = <T extends { start: number }>(a: T, b: T) => b.start - a.start;
  return { incidents: incidents.sort(newest), nearMisses: nearMisses.sort(newest) };
}

export const componentOfRule = (rule: string): ComponentKey | null => (rule in RULES ? RULES[rule as RuleId].component : null);
export const ruleName = (rule: string) => (rule in RULES ? RULES[rule as RuleId].name : rule);

// ---------- 날짜 막대 ----------

const DAY = 86_400_000;
const KST = 9 * 3_600_000;
/** 한국 날짜가 시작하는 때(UTC 밀리초) */
export const kstDayStart = (t: number) => Math.floor((t + KST) / DAY) * DAY - KST;

export type DayMark = "none" | "ok" | "near" | "alert";
export type Day = { start: number; mark: DayMark; alerts: number; nearMisses: number };

/**
 * 상태 페이지의 날짜 막대(Statuspage, GitHub Status). 오늘을 끝으로 days 일, 날마다 가장 나빴던 것 하나로 칠한다.
 * 울린 알림이 그날에 걸쳐 있으면 alert, 잠깐 넘은 게 있으면 near, 값을 모으던 날이면 ok, 그 앞은 none
 */
export function daysOf(
  history: { incidents: readonly Incident[]; nearMisses: readonly NearMiss[] },
  component: ComponentKey,
  now: number,
  historyFrom: number | null,
  days = HISTORY_DAYS,
): Day[] {
  const mine = (r: string) => componentOfRule(r) === component;
  const incidents = history.incidents.filter((i) => mine(i.rule));
  const near = history.nearMisses.filter((n) => mine(n.rule));
  const today = kstDayStart(now);
  const out: Day[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const start = today - i * DAY;
    const end = start + DAY;
    // 그날과 겹치면 센다. 끝난 때가 정확히 0시면 다음 날은 아니다
    const alerts = incidents.filter((x) => x.start < end && (x.end ?? now) > start).length;
    const nearMisses = near.filter((x) => x.start < end && x.end > start).length;
    // 언제부터 모았는지 모르면 모은 것으로 본다(막대가 전부 회색인데 글은 "경고가 없었어요"라고 하지 않게)
    const recorded = historyFrom === null || end > historyFrom;
    out.push({ start, alerts, nearMisses, mark: alerts ? "alert" : nearMisses ? "near" : recorded ? "ok" : "none" });
  }
  return out;
}

// ---------- 판정 ----------

export type Health = "ok" | "pending" | "firing" | "down" | "unknown";

export const HEALTH_LABEL: Record<Health, string> = {
  ok: "정상",
  pending: "기준 넘음",
  firing: "경고",
  down: "응답 없음",
  unknown: "확인 못 함",
};

/** 서버 한 대의 상태. 운영과 무전은 알림 규칙이 정하고, 규칙이 없는 개발 서버는 켜져 있는지만 본다 */
export function healthOf(s: Pick<ServerStatus, "rules" | "metrics">, key: ComponentKey): Health {
  const m = s.metrics;
  if (key === "dev") return m?.dev.up === null || !m ? "unknown" : m.dev.up ? "ok" : "down";
  const rules = (s.rules ?? []).filter((r) => componentOfRule(r.rule) === key);
  if (rules.some((r) => r.state === "firing")) return "firing";
  // 꺼진 건 규칙이 판정을 기다리는 동안에도 꺼졌다고 말한다
  if (key === "prod" && m?.prod.slotsUp === 0) return "down";
  if (key === "voice" && m?.voice.up === false) return "down";
  if (rules.some((r) => r.state === "pending")) return "pending";
  // 경고 상태를 못 읽거나 판정이 실패하고 있으면 정상이라고 하지 않는다
  if (!s.rules || rules.some((r) => r.broken)) return "unknown";
  return "ok";
}

/** 기간 안에 겹친 경고와 기준 잠깐 넘음 수. 날짜 막대를 더하면 자정을 넘긴 경고를 두 번 센다 */
export function countsOf(history: { incidents: readonly Incident[]; nearMisses: readonly NearMiss[] }, component: ComponentKey, from: number, now: number) {
  const mine = (r: string) => componentOfRule(r) === component;
  return {
    alerts: history.incidents.filter((x) => mine(x.rule) && (x.end ?? now) > from).length,
    nearMisses: history.nearMisses.filter((x) => mine(x.rule) && x.end > from).length,
  };
}

/** 0.834 → "83%". 1% 아래는 "1% 미만" 대신 소수 한 자리로 */
export function pctLabel(v: number | null, digits = 0): string {
  if (v === null || !Number.isFinite(v)) return "-";
  const p = v * 100;
  if (digits === 0 && p > 0 && p < 1) return `${p.toFixed(1)}%`;
  return `${p.toFixed(digits)}%`;
}

/** 걸린 시간을 말로. 1분이 안 되면 "1분 안" */
export function durationLabel(ms: number): string {
  const min = Math.floor(ms / 60_000);
  if (min < 1) return "1분 안";
  if (min < 60) return `${min}분`;
  const h = Math.floor(min / 60);
  if (h < 24) return min % 60 ? `${h}시간 ${min % 60}분` : `${h}시간`;
  const d = Math.floor(h / 24);
  return h % 24 ? `${d}일 ${h % 24}시간` : `${d}일`;
}

/** "오늘 14:22", "어제 16:40", 그 전은 "11.05 12:00" (한국 시간) */
export function whenLabel(t: number, now: number): string {
  const day = Math.round((kstDayStart(now) - kstDayStart(t)) / DAY);
  const hm = new Date(t + KST).toISOString().slice(11, 16);
  if (day === 0) return `오늘 ${hm}`;
  if (day === 1) return `어제 ${hm}`;
  const md = new Date(t + KST).toISOString().slice(5, 10).replace("-", ".");
  return `${md} ${hm}`;
}

/** "11월 30일" */
export const dayLabel = (t: number) => {
  const d = new Date(t + KST);
  return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일`;
};

function valueText(r: RuleNow, labeled = false): string | null {
  if (!(r.rule in RULES) || r.value === null) return null;
  const def = RULES[r.rule as RuleId];
  if (def.unit === "pct") return `${labeled && def.valueLabel ? `${def.valueLabel} ` : ""}지금 ${pctLabel(r.value, def.threshold !== null && def.threshold < 0.1 ? 1 : 0)}예요.`;
  if (def.unit === "count") return `최근 5분 동안 ${Math.round(r.value)}번이에요.`;
  return null;
}

/** 경고가 없었다는 말. 기록이 30일보다 짧으면 그날부터라고 말한다(없던 기록까지 없었다고 단정하지 않는다) */
export function quietSince(historyFrom: number | null, now: number, what = "경고가 없었어요"): string {
  return historyFrom !== null && historyFrom > now - HISTORY_DAYS * DAY ? `${dayLabel(historyFrom)}부터 ${what}.` : `최근 ${HISTORY_DAYS}일 동안 ${what}.`;
}

export type Headline = { tone: "good" | "warn" | "bad" | "idle"; title: string; detail: string | null };

const severityRank = (r: RuleNow) => (r.rule in RULES && RULES[r.rule as RuleId].severity === "warning" ? 1 : 0);

/**
 * 화면 맨 위 한 줄 답(docs/admin-ui.md "서버"). 울리는 알림이 있으면 그것부터, 기준을 넘은 게 있으면 그다음,
 * 모두 괜찮으면 마지막 알림이 언제였는지 덧붙인다. 그라파나에 닿지 않으면 그렇다고만 말한다
 */
export function headlineOf(s: Pick<ServerStatus, "connected" | "rules" | "metrics" | "events"> & { historyFrom?: number | null }, now: number): Headline {
  if (!s.connected) return { tone: "idle", title: "그라파나를 연결하면 서버 상태를 볼 수 있어요", detail: null };
  if (!s.rules && !s.metrics) return { tone: "idle", title: "그라파나에서 값을 불러오지 못했어요", detail: "잠시 뒤에도 그대로면 개발 담당자에게 알려 주세요." };
  const rules = s.rules ?? [];
  const join = (...parts: (string | null)[]) => {
    const p = parts.filter(Boolean) as string[];
    return p.length ? p.join(" ") : null;
  };
  // 횟수로 재는 규칙(강제 종료)은 이어지는 시간이 뜻이 없다
  // since 는 기준을 넘은 때(그라파나 activeAt)라 그때부터 센다고 밝힌다
  const lasting = (r: RuleNow) => {
    const unit = r.rule in RULES ? RULES[r.rule as RuleId].unit : "none";
    if (!r.since || unit === "count") return null;
    const d = durationLabel(now - r.since);
    return unit === "pct" ? `기준을 넘은 지 ${d}째예요.` : `${d}째 이어지고 있어요.`;
  };
  const firing = rules.filter((r) => r.state === "firing").sort((a, b) => severityRank(a) - severityRank(b));
  if (firing.length) {
    const top = firing[0];
    const title = top.rule in RULES ? RULES[top.rule as RuleId].firing : `${top.rule} 경고가 이어지고 있어요`;
    const more = firing.length > 1 ? `다른 경고도 ${firing.length - 1}개 있어요.` : null;
    return { tone: severityRank(top) ? "warn" : "bad", title, detail: join(valueText(top, true), lasting(top), more) };
  }
  const pending = rules.filter((r) => r.state === "pending").sort((a, b) => severityRank(a) - severityRank(b));
  if (healthOf(s, "prod") === "down") return { tone: "bad", title: "운영 서버가 응답하지 않아요", detail: null };
  if (pending.length) {
    const top = pending[0];
    const def = top.rule in RULES ? RULES[top.rule as RuleId] : null;
    const more = pending.length > 1 ? `기준을 넘은 것이 ${pending.length - 1}개 더 있어요.` : null;
    return { tone: "warn", title: def?.pending ?? `${top.rule} 기준을 넘었어요`, detail: join(valueText(top), def?.pendingNote ?? "아직 경고 전이에요.", more) };
  }
  if (!s.rules) return { tone: "idle", title: "경고 상태를 불러오지 못했어요", detail: "잠시 뒤 다시 확인해 주세요." };
  if (rules.some((r) => r.broken)) return { tone: "idle", title: "서버 값을 읽지 못해 경고를 판단하지 못하고 있어요", detail: "잠시 뒤에도 그대로면 개발 담당자에게 알려 주세요." };
  if (healthOf(s, "voice") === "down") return { tone: "warn", title: "무전 서버가 응답하지 않아요", detail: null };
  if (healthOf(s, "dev") === "down") return { tone: "warn", title: "개발 서버가 응답하지 않아요", detail: "운영 서버와 무전 서버는 정상이에요." };
  if (!s.events) return { tone: "good", title: "모든 서버가 정상이에요", detail: null };
  const last = historyOf(s.events).incidents[0];
  return {
    tone: "good",
    title: "모든 서버가 정상이에요",
    detail: last ? `가장 최근 경고는 ${whenLabel(last.start, now)}에 온 ${ruleName(last.rule)} 경고예요.` : quietSince(s.historyFrom ?? null, now),
  };
}

/** 개요 "지금 할 일"에 띄울 일. 이어지는 경고와 그라파나를 못 읽을 때만 띄운다(잠깐 넘는 일은 하루에도 여러 번이라 띄우지 않는다) */
export function serverTaskOf(s: Pick<ServerStatus, "connected" | "rules" | "metrics" | "events">, now: number): { title: string; detail: string; tone: "urgent" | "soon" } | null {
  if (!s.connected) return null;
  const h = headlineOf(s, now);
  if (h.tone === "bad") return { title: h.title, detail: h.detail ?? "서버 화면에서 확인해 주세요.", tone: "urgent" };
  if (h.tone === "warn" && (s.rules ?? []).some((r) => r.state === "firing")) return { title: h.title, detail: h.detail ?? "서버 화면에서 확인해 주세요.", tone: "soon" };
  if (h.tone === "idle") return { title: h.title, detail: h.detail ?? "", tone: "soon" };
  return null;
}

/** 로컬에서 서버 화면을 볼 때 고르는 예시 상황(lib/admin-mock/server.ts). 주소에 ?예시=알림 처럼 붙인다 */
export const EXAMPLE_SCENARIOS = ["평소", "기준넘음", "알림", "무전차단", "운영꺼짐", "닿지않음", "일부실패", "연결전"] as const;

/** 5xx 비율을 참고로만 볼 요청 수. 요청이 적으면 한두 건에 비율이 크게 흔들린다(개요 카드 LOW_DEN 과 같은 값) */
export const LOW_REQUESTS = 30;

// ---------- 한눈 타일과 여유 ----------

/** 기준까지 남은 여유(%p). 기준이 없으면 null */
export const headroomOf = (value: number | null, threshold: number | null) => (value === null || threshold === null ? null : (threshold - value) * 100);

export type Resource = { key: string; label: string; value: number | null; threshold: number | null; rule: RuleId | null };

/** 서버마다 사용량 자원. 운영과 무전은 경고 규칙의 기준을, 개발은 기준 없이 */
export function resourcesOf(m: Metrics | null, key: HostKey): Resource[] {
  if (key === "prod") {
    const p = m?.prod;
    return [
      { key: "cpu", label: "CPU", value: p?.cpu ?? null, threshold: RULES["host-cpu"].threshold, rule: "host-cpu" },
      { key: "disk", label: "저장 공간", value: p?.disk ?? null, threshold: RULES["host-disk"].threshold, rule: "host-disk" },
      // 메모리는 평소에도 95% 안팎이라 기준을 두지 않는다. 모자라는지는 스왑이 말해 준다
      { key: "mem", label: "메모리", value: p?.mem ?? null, threshold: null, rule: null },
      { key: "swap", label: "스왑 메모리", value: p?.swap ?? null, threshold: RULES["host-swap"].threshold, rule: "host-swap" },
      { key: "heap", label: "자바 메모리", value: p?.heap ?? null, threshold: RULES["api-heap"].threshold, rule: "api-heap" },
    ];
  }
  const h = key === "voice" ? m?.voice : m?.dev;
  return [
    { key: "cpu", label: "CPU", value: h?.cpu ?? null, threshold: key === "voice" ? RULES["voice-overload"].threshold : null, rule: key === "voice" ? "voice-overload" : null },
    { key: "mem", label: "메모리", value: h?.mem ?? null, threshold: null, rule: null },
    { key: "disk", label: "저장 공간", value: h?.disk ?? null, threshold: null, rule: null },
  ];
}

/**
 * 가장 빠듯한 자원. 기준이 있는 것 중 여유가 가장 적은 것, 기준이 없으면 가장 많이 쓰는 것.
 * 한눈 타일에 숫자 하나만 둘 때 "지금 무엇을 봐야 하나"에 답한다
 */
export function tightestOf(resources: Resource[]): Resource | null {
  const known = resources.filter((r) => r.value !== null);
  if (!known.length) return null;
  const withLine = known.filter((r) => r.threshold !== null);
  if (withLine.length) return withLine.reduce((a, b) => (headroomOf(b.value, b.threshold)! < headroomOf(a.value, a.threshold)! ? b : a));
  return known.reduce((a, b) => (b.value! > a.value! ? b : a));
}

// ---------- 시각 표시 ----------

/** 그래프 축과 말풍선의 시각. 7일은 날짜까지, 그 밖은 "오후 3:05" */
export function clockLabel(t: number, range: RangeKey, withDay = false): string {
  const d = new Date(t + KST);
  const h = d.getUTCHours();
  const m = String(d.getUTCMinutes()).padStart(2, "0");
  const clock = `${h < 12 ? "오전" : "오후"} ${h % 12 || 12}:${m}`;
  if (range === "7d" || withDay) return `${d.getUTCMonth() + 1}.${String(d.getUTCDate()).padStart(2, "0")} ${range === "7d" && !withDay ? "" : clock}`.trim();
  return clock;
}

/** 막대 한 칸의 구간. "오후 2:00~3:00", 7일이면 "11.28 오전 6:00~오후 12:00" */
export function bucketLabel(start: number, step: number, range: RangeKey): string {
  const a = clockLabel(start, range, range === "7d");
  const end = new Date(start + step + KST);
  const h = end.getUTCHours();
  const b = `${h < 12 ? "오전" : "오후"} ${h % 12 || 12}:${String(end.getUTCMinutes()).padStart(2, "0")}`;
  return `${a}~${b}`;
}

/** 경로를 사람이 읽게. 없는 주소로 온 요청은 스프링이 "/**" 로 묶고, /connection 은 게임 실시간 연결이다 */
export function pathLabel(uri: string): { path: string | null; note: string | null } {
  if (uri === "/**") return { path: null, note: "없는 주소로 온 요청" };
  if (uri === "/connection") return { path: uri, note: "게임 실시간 연결" };
  if (uri === "/graphql") return { path: uri, note: "어드민 요청" };
  return { path: uri, note: null };
}

// ---------- 언제 많이 쓰나 ----------

/** 최근 4주 한 시간 단위. values[i] 는 [start + i시간, start + i+1시간) 동안의 요청 수, 평균 무전 참여자 */
export type Usage = { requests: Series; people: Series };
export const USAGE_WEEKS = 4;

export const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"] as const;

/** 한국 시각의 요일(월=0)과 시 */
export function kstSlot(t: number): { day: number; hour: number } {
  const d = new Date(t + KST);
  return { day: (d.getUTCDay() + 6) % 7, hour: d.getUTCHours() };
}

export type Cell = { day: number; hour: number; avg: number | null; samples: number };

/**
 * 요일, 시간대 표. 같은 요일 같은 시각의 값을 평균한다(4주면 칸마다 4개).
 * 값이 없던 시간(모으기 전)은 세지 않아서, 기록이 짧아도 있는 날만으로 평균을 낸다
 */
export function heatmapOf(s: Series): Cell[][] {
  const sum = Array.from({ length: 7 }, () => Array.from({ length: 24 }, () => ({ total: 0, n: 0 })));
  s.values.forEach((v, i) => {
    if (v === null) return;
    const { day, hour } = kstSlot(s.start + i * s.step);
    sum[day][hour].total += v;
    sum[day][hour].n += 1;
  });
  return sum.map((row, day) => row.map((c, hour) => ({ day, hour, avg: c.n ? c.total / c.n : null, samples: c.n })));
}

/** 가장 바쁜 칸과 가장 한가한 칸. 값이 있는 칸 중에서 */
export function extremesOf(grid: Cell[][]): { peak: Cell | null; quiet: Cell | null } {
  const cells = grid.flat().filter((c) => c.avg !== null);
  if (!cells.length) return { peak: null, quiet: null };
  return {
    peak: cells.reduce((a, b) => (b.avg! > a.avg! ? b : a)),
    quiet: cells.reduce((a, b) => (b.avg! < a.avg! ? b : a)),
  };
}

/** 시간대를 말로. 15 → "오후 3시", 0 → "자정" */
export const hourLabel = (h: number) => (h === 0 ? "자정" : h === 12 ? "정오" : h < 12 ? `오전 ${h}시` : `오후 ${h - 12}시`);

/** partial 은 24시간이 다 차지 않은 날(오늘, 모으기 시작한 날, 수집이 끊긴 날) */
export type DayTotal = { start: number; total: number | null; partial: boolean };

/** 한국 날짜별 합계. 값이 하나도 없는 날은 null. 24시간이 다 차지 않은 날은 partial 로 표시해 합계를 견줄 때 뺀다 */
export function dailyOf(s: Series, now: number, kind: "sum" | "avg" = "sum"): DayTotal[] {
  const map = new Map<number, { total: number; n: number }>();
  s.values.forEach((v, i) => {
    if (v === null) return;
    const day = kstDayStart(s.start + i * s.step);
    const c = map.get(day) ?? { total: 0, n: 0 };
    c.total += v;
    c.n += 1;
    map.set(day, c);
  });
  const today = kstDayStart(now);
  const first = kstDayStart(s.start);
  const out: DayTotal[] = [];
  for (let d = first; d <= today; d += DAY) {
    const c = map.get(d);
    const hours = Math.round(DAY / s.step);
    out.push({ start: d, total: c ? (kind === "sum" ? c.total : c.total / c.n) : null, partial: d === today || (!!c && c.n < hours) });
  }
  return out;
}

/**
 * 이번 주(오늘 빼고 최근 7일)와 그 앞 7일. 오늘은 아직 끝나지 않아 빼고 견준다.
 * 앞 7일에 빈 날이 있으면 견주지 않는다(모으기 전 날을 0 으로 세면 늘어난 것처럼 보인다)
 */
export function weekOverWeek(days: DayTotal[]): { thisWeek: number | null; lastWeek: number | null; change: number | null } {
  // 달력 날짜로 자른다(다 차지 않은 날을 빼고 당기면 두 주가 겹치거나 벌어진다). 오늘이 마지막 칸이다
  const a = days.slice(-8, -1);
  const b = days.slice(-15, -8);
  const sum = (x: DayTotal[]) => (x.length === 7 && x.every((d) => d.total !== null && !d.partial) ? x.reduce((n, d) => n + d.total!, 0) : null);
  const thisWeek = sum(a);
  const lastWeek = sum(b);
  return { thisWeek, lastWeek, change: thisWeek !== null && lastWeek ? (thisWeek - lastWeek) / lastWeek : null };
}

/** "정오" → "정오예요", "자정" → "자정이에요". 받침이 있으면 "이에요" */
export function isIt(word: string): string {
  const c = word.charCodeAt(word.length - 1);
  const hangul = c >= 0xac00 && c <= 0xd7a3;
  return `${word}${hangul && (c - 0xac00) % 28 !== 0 ? "이에요" : "예요"}`;
}
