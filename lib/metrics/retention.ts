/**
 * 게임 기록으로 보는 리텐션 (#373). 규칙과 이유는 docs/admin-ui.md "리텐션".
 *
 * 경도는 매일 켜는 앱이 아니라 친구가 모일 때 하는 놀이다. 앱을 딱 그날 다시 열었나(GA4 D1, D7)는 늘 낮게 나오고
 * 무엇을 할지 알려 주지 않는다. 그래서 "첫 판 뒤 N일 안에 다른 날 또 뛰었나"(rolling retention)로 잰다.
 *
 * - 코호트: 첫 판을 한 주(월~일, 한국 날짜)가 같은 사람
 * - 재플레이: 첫 판 다음 날부터 N일 안에 한 판이라도 더 한 사람. 같은 날 다시하기는 같은 자리라 세지 않는다
 * - 다 지난 사람만 분모에 넣는다. 첫 판 + N일이 어제를 넘으면 0 이 아니라 "아직 모름"이다
 * - 거르는 판: 운영진만 한 판, 3분 미만 판(테스트, 연습), 참가자 기록 전(2026-08-17) 판.
 *   행사 판(이벤트 게임, 행사 화면에서 고른 판)은 빼고 센 값과 넣고 센 값을 다 만들어 화면이 토글로 고른다
 * - 고른 기간을 따른다(#376): 기간 안에 첫 판을 한 사람(방장 리텐션은 처음 방을 연 사람)만 센다.
 *   요일별 판 수와 주간 플레이어는 기간 안의 판으로 센다
 *
 * 화면으로는 합계와 비율만 내보낸다. 사람 id 는 이 파일 밖으로 나가지 않는다.
 * 이 파일은 node --test 로 바로 돌리므로 타입 말고는 다른 모듈의 값을 부르지 않는다.
 */

import type { GameRow } from "./gameServer.ts";

/** 이보다 짧은 판은 거른다(초) */
export const MIN_SECONDS = 180;
/** 재플레이를 보는 창(일) */
export const WINDOWS = [7, 14, 30] as const;
export type WindowDays = (typeof WINDOWS)[number];
/** 참가자 명단이 남기 시작한 날. gameServer.ts PARTICIPANTS_SINCE 와 같은 값 */
export const ROSTER_SINCE = "2026-08-17";
/** 방장 기록이 남기 시작한 날 */
export const HOST_SINCE = "2026-10-20";
/** 방장 리텐션과 방장 전환을 보는 창(일) */
export const HOST_WINDOW = 30;
/** 저장할 코호트: 어제로 끝나는 최근 주 수. 화면에 안 띄운 주도 다 지나면 저장한다 */
export const COHORT_WEEKS = 12;
/** 코호트 표에 한 번에 띄우는 주 수의 끝 */
export const MAX_COHORT_WEEKS = 26;
/** 다시 오기까지 걸린 날 묶음. [처음, 끝] 일 */
export const GAP_BUCKETS: readonly (readonly [number, number])[] = [
  [1, 1],
  [2, 2],
  [3, 5],
  [6, 7],
  [8, 14],
  [15, 30],
];

export type Ratio = { num: number; den: number };
/** 재플레이 곡선의 점: 첫 판 후 d 일 안에 다시 뛴 비율. d 일이 다 지난 사람만. 0 이면 점이 없다 */
export type CurvePoint = { d: number; num: number; den: number };
/** 곡선을 그리는 날 수 */
export const CURVE_DAYS = 30;
export type Range = { start: string; end: string };

export type Cohort = {
  /** 주의 월요일 */
  week: string;
  /** 그 주에 첫 판을 한 사람 */
  size: number;
  /** 창마다. den 이 size 보다 작으면 아직 다 안 지난 사람이 있다. 아무도 안 지났으면 null */
  cells: Record<WindowDays, Ratio | null>;
  /** 저장해 둔 값으로 채운 창(탈퇴로 줄지 않게) */
  saved: WindowDays[];
};

export type RetentionView = {
  /** 기간과 겹치는 주(오래된 주부터) */
  cohorts: Cohort[];
  /** 기간 안에 첫 판을 한 사람의 7일 재플레이. 다 지난 사람만 */
  replay7: { current: Ratio; previous: Ratio };
  /** 재플레이 곡선. 기간 안 첫 판과 비교 기간 첫 판. 한 기간이 짧으면 사람이 적어 흔들려 화면이 흐리게 그린다 */
  curve: { current: CurvePoint[]; previous: CurvePoint[] };
  /** 주간 플레이어(WAP): 7일마다 한 판이라도 한 사람 수. 기간 마지막 날로 끝나는 12묶음, 마지막이 기간 마지막 7일 */
  weeklyPlayers: { start: string; end: string; players: number }[];
  /** 기간 안에 첫 판을 하고 30일 안에 다시 온 사람이 다음 판까지 걸린 날. GAP_BUCKETS 순서 */
  gaps: number[];
  /** 기간 판 수를 요일별로. 월요일부터 */
  weekdays: number[];
  /** 기간 안에 처음 방을 연 방장 중 30일 안에 다른 날 또 연 비율. 다 지난 사람만 */
  hostRetention: Ratio;
  /** 기간 안에 참가자로 첫 판을 한 사람 중 30일 안에 방장이 된 비율. 다 지난 사람만 */
  hostConversion: Ratio;
};

export type RetentionBlock = {
  /** 행사 판을 뺀 계산(기본) */
  base: RetentionView;
  /** 행사 판을 넣은 계산 */
  withEvents: RetentionView;
  /** 어제(한국 날짜). 이 날까지 지난 칸만 숫자가 있다 */
  asOf: string;
  /** 비교 기간이 참가자 기록(ROSTER_SINCE) 뒤에 있어 견줄 수 있나. 아니면 화면이 비교를 숨긴다 */
  compareOk: boolean;
  /** 저장 표가 없어 지난 코호트를 매번 다시 셌다 */
  unsaved: boolean;
  error: string | null;
};

/* ---------- 날짜 ---------- */

const DAY = 86_400_000;
const toMs = (ymd: string) => Date.parse(`${ymd}T00:00:00Z`);
const toYmd = (ms: number) => new Date(ms).toISOString().slice(0, 10);
export const plusDays = (ymd: string, n: number) => toYmd(toMs(ymd) + n * DAY);
export const daysBetween = (a: string, b: string) => Math.round((toMs(b) - toMs(a)) / DAY);
/** 월요일 0 ~ 일요일 6 */
export const weekdayOf = (ymd: string) => (new Date(toMs(ymd)).getUTCDay() + 6) % 7;
export const mondayOf = (ymd: string) => plusDays(ymd, -weekdayOf(ymd));

/** 시각(ISO)의 한국 날짜 */
export function seoulYmd(iso: string): string {
  return toYmd(Date.parse(iso) + 9 * 3_600_000);
}

/* ---------- 계산 ---------- */

type Played = { day: string; ids: string[]; host: string | null };

/** 리텐션에 넣는 판만 남겨 날짜를 붙인다. events 가 false 면 행사 판(이벤트 게임, 행사 화면에서 고른 판)을 뺀다 */
export function eligible(games: GameRow[], opts: { events: boolean; picked?: Set<string> }): Played[] {
  const out: Played[] = [];
  for (const g of games) {
    if (g.kind === "staff" || g.kind === "unknown") continue;
    if (g.seconds < MIN_SECONDS) continue;
    if (!opts.events && (g.isEvent || opts.picked?.has(g.id))) continue;
    const day = seoulYmd(g.startedAt);
    if (day < ROSTER_SINCE) continue;
    out.push({ day, ids: g.visitorIds, host: g.hostId });
  }
  return out;
}

/** 사람마다 뛴 날(중복 없이 오름차순) */
function playDays(played: Played[]): Map<string, string[]> {
  const sets = new Map<string, Set<string>>();
  for (const p of played) for (const id of p.ids) (sets.get(id) ?? sets.set(id, new Set()).get(id)!).add(p.day);
  return new Map([...sets].map(([id, s]) => [id, [...s].sort()]));
}

/** 첫 날 뒤 n 일 안에 다른 날이 있나 */
const within = (days: string[], n: number) => days.length > 1 && daysBetween(days[0], days[1]) <= n;

/** 다 지난 사람 중 n 일 안에 다시 온 비율 */
function replayOf(people: string[][], n: number, asOf: string): Ratio {
  const done = people.filter((d) => plusDays(d[0], n) <= asOf);
  return { num: done.filter((d) => within(d, n)).length, den: done.length };
}

/**
 * 1~CURVE_DAYS 일마다 재플레이 비율. 날마다 분모가 바뀌면 곡선이 내려갈 수 있어서
 * 한 사람 묶음으로 그린다: 1일째 사람의 절반 이상이 남는 가장 먼 날까지 다 지난 사람만 쓰고, 그 뒤 날은 비운다(den 0)
 */
export function curveOf(people: string[][], asOf: string): CurvePoint[] {
  const matured = (n: number) => people.filter((d) => plusDays(d[0], n) <= asOf);
  const need = Math.max(1, Math.ceil(matured(1).length / 2));
  let end = 0;
  for (let n = CURVE_DAYS; n >= 1; n--) {
    if (matured(n).length >= need) {
      end = n;
      break;
    }
  }
  const fixed = end ? matured(end) : [];
  return Array.from({ length: CURVE_DAYS }, (_, i) => {
    const d = i + 1;
    if (d > end) return { d, num: 0, den: 0 };
    return { d, num: fixed.filter((x) => within(x, d)).length, den: fixed.length };
  });
}

/** 월요일 from 부터 to 까지(둘 다 포함). 참가자 기록 전 주는 뺀다 */
function mondays(from: string, to: string): string[] {
  const out: string[] = [];
  for (let w = mondayOf(from); w <= to; w = plusDays(w, 7)) if (plusDays(w, 6) >= ROSTER_SINCE) out.push(w);
  return out;
}

/** 코호트 표에 띄울 주: 기간과 겹치는 주. 어제 뒤 주는 빼고, 많으면 최근 MAX_COHORT_WEEKS 주만 */
export function weeksIn(range: Range, asOf: string): string[] {
  return mondays(range.start, range.end < asOf ? range.end : asOf).slice(-MAX_COHORT_WEEKS);
}

/** 저장할 주: 어제로 끝나는 최근 COHORT_WEEKS 주 */
export function recentWeeks(asOf: string): string[] {
  return mondays(plusDays(mondayOf(asOf), -7 * (COHORT_WEEKS - 1)), asOf);
}

export function cohortsOf(days: Map<string, string[]>, weeks: string[], asOf: string): Cohort[] {
  const byWeek = new Map<string, string[][]>();
  for (const d of days.values()) {
    const w = mondayOf(d[0]);
    (byWeek.get(w) ?? byWeek.set(w, []).get(w)!).push(d);
  }
  const out: Cohort[] = [];
  for (const week of weeks) {
    const people = byWeek.get(week) ?? [];
    const cells = {} as Record<WindowDays, Ratio | null>;
    for (const n of WINDOWS) {
      const r = replayOf(people, n, asOf);
      cells[n] = r.den > 0 ? r : null;
    }
    out.push({ week, size: people.length, cells, saved: [] });
  }
  return out;
}

export function retentionView(played: Played[], range: Range, previous: Range, asOf: string): RetentionView {
  const days = playDays(played);
  const people = [...days.values()];
  const inRange = (day: string, r: Range) => day >= r.start && day <= r.end;
  const firstIn = (r: Range) => people.filter((d) => inRange(d[0], r));
  const mine = firstIn(range);

  const weeklyPlayers = Array.from({ length: COHORT_WEEKS }, (_, i) => {
    const last = plusDays(range.end, -7 * (COHORT_WEEKS - 1 - i));
    const start = plusDays(last, -6);
    const ids = new Set<string>();
    for (const p of played) if (p.day >= start && p.day <= last) for (const id of p.ids) ids.add(id);
    return { start, end: last, players: ids.size };
  });

  const gaps = GAP_BUCKETS.map(() => 0);
  for (const d of mine) {
    if (d.length < 2) continue;
    const gap = daysBetween(d[0], d[1]);
    const i = GAP_BUCKETS.findIndex(([a, b]) => gap >= a && gap <= b);
    if (i >= 0) gaps[i]++;
  }

  const weekdays = [0, 0, 0, 0, 0, 0, 0];
  for (const p of played) if (inRange(p.day, range)) weekdays[weekdayOf(p.day)]++;

  // 방장: 방장 기록 시작 뒤 판만 본다. 기간 안에 처음 방을 연 사람
  const hostDays = new Map<string, Set<string>>();
  for (const p of played) if (p.host && p.day >= HOST_SINCE) (hostDays.get(p.host) ?? hostDays.set(p.host, new Set()).get(p.host)!).add(p.day);
  const hosts = [...hostDays.values()].map((s) => [...s].sort());
  const hostRetention = replayOf(
    hosts.filter((d) => inRange(d[0], range)),
    HOST_WINDOW,
    asOf,
  );

  // 참가자 → 방장: 방장 기록 시작 뒤, 기간 안에 첫 판을 방장 아닌 참가자로 한 사람
  const firstHosted = new Map([...hostDays].map(([id, s]) => [id, [...s].sort()[0]]));
  let num = 0;
  let den = 0;
  for (const [id, d] of days) {
    const first = d[0];
    if (first < HOST_SINCE || !inRange(first, range) || plusDays(first, HOST_WINDOW) > asOf) continue;
    const hostedOn = firstHosted.get(id);
    if (hostedOn === first) continue; // 첫날 이미 방장이었다
    den++;
    if (hostedOn && daysBetween(first, hostedOn) <= HOST_WINDOW) num++;
  }

  return {
    cohorts: cohortsOf(days, weeksIn(range, asOf), asOf),
    replay7: { current: replayOf(mine, 7, asOf), previous: replayOf(firstIn(previous), 7, asOf) },
    curve: { current: curveOf(mine, asOf), previous: curveOf(firstIn(previous), asOf) },
    weeklyPlayers,
    gaps,
    weekdays,
    hostRetention,
    hostConversion: { num, den },
  };
}

/* ---------- 저장 ---------- */

/**
 * 저장 표 한 줄(metrics_retention_cohorts). no_event: 행사 판을 뺀 값, events: 넣은 값.
 * 옛 base(이벤트 게임만 뺀 값, #373)는 기준이 달라 읽지 않는다(0032)
 */
export type SavedCell = { variant: "no_event" | "events"; cohort_week: string; window_days: number; size: number; num: number; den: number };

/** 코호트 칸이 다 지났나: 그 주 마지막 날(일요일) + n 일이 어제까지 */
export const cellDone = (week: string, n: number, asOf: string) => plusDays(week, 6 + n) <= asOf;

/** 저장해 둔 칸으로 덮는다. 다 지난 칸은 처음 센 값을 계속 쓴다(나중에 탈퇴한 사람이 빠져 값이 바뀌지 않게) */
export function applySaved(cohorts: Cohort[], variant: SavedCell["variant"], saved: SavedCell[]): Cohort[] {
  const map = new Map(saved.filter((s) => s.variant === variant).map((s) => [`${s.cohort_week}|${s.window_days}`, s]));
  return cohorts.map((c) => {
      const cells = { ...c.cells };
      const used: WindowDays[] = [];
      let size = c.size;
      for (const n of WINDOWS) {
        const s = map.get(`${c.week}|${n}`);
        if (!s) continue;
        cells[n] = { num: s.num, den: s.den };
        size = Math.max(size, s.size);
        used.push(n);
      }
      return { ...c, size, cells, saved: used };
  });
}

/** 이번에 새로 저장할 칸: 다 지났고 아직 저장 안 한 칸 */
export function cellsToSave(cohorts: Cohort[], variant: SavedCell["variant"], asOf: string): SavedCell[] {
  const out: SavedCell[] = [];
  for (const c of cohorts) {
    for (const n of WINDOWS) {
      const cell = c.cells[n];
      if (!cell || c.saved.includes(n) || !cellDone(c.week, n, asOf)) continue;
      out.push({ variant, cohort_week: c.week, window_days: n, size: c.size, num: cell.num, den: cell.den });
    }
  }
  return out;
}

/** 화면에 내릴 묶음. saved 가 null 이면 저장 표가 없다(마이그레이션 전) */
export function retentionBlock(
  games: GameRow[],
  range: Range,
  previous: Range,
  asOf: string,
  picked: Set<string>,
  saved: SavedCell[] | null,
  error: string | null,
): { block: RetentionBlock; toSave: SavedCell[] } {
  const toSave: SavedCell[] = [];
  const build = (variant: SavedCell["variant"], played: Played[]): RetentionView => {
    const view = retentionView(played, range, previous, asOf);
    if (saved === null) return view;
    // 화면에 띄우지 않은 최근 주도 다 지나면 저장한다(기간을 짧게 봐도 빠지지 않게)
    const shown = new Set(view.cohorts.map((c) => c.week));
    const extra = recentWeeks(asOf).filter((w) => !shown.has(w));
    const cohorts = applySaved(view.cohorts, variant, saved);
    const others = applySaved(cohortsOf(playDays(played), extra, asOf), variant, saved);
    toSave.push(...cellsToSave(cohorts, variant, asOf), ...cellsToSave(others, variant, asOf));
    return { ...view, cohorts };
  };
  const base = build("no_event", eligible(games, { events: false, picked }));
  const withEvents = build("events", eligible(games, { events: true, picked }));
  return {
    block: { base, withEvents, asOf, compareOk: previous.start >= ROSTER_SINCE, unsaved: saved === null, error },
    toSave,
  };
}
