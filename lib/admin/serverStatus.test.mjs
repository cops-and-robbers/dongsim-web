// 서버 화면 판정 규칙 테스트. 실행: pnpm test
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  alertEventsOf,
  alertValueOf,
  isRangeKey,
  isIt,
  dailyOf,
  extremesOf,
  heatmapOf,
  weekOverWeek,
  bucketLabel,
  clockLabel,
  countsOf,
  headroomOf,
  pathLabel,
  resourcesOf,
  tightestOf,
  daysOf,
  durationLabel,
  eventStateOf,
  headlineOf,
  healthOf,
  historyOf,
  kstDayStart,
  pctLabel,
  RULE_IDS,
  RULES,
  ruleIdOf,
  SWAP_RULE_FROM,
  ruleStateOf,
  serverTaskOf,
  whenLabel,
} from "./serverStatus.ts";

const MIN = 60_000;
const DAY = 86_400_000;
// 2026-11-30 17:00 한국 시간
const NOW = Date.parse("2026-11-30T08:00:00Z");

const okRules = () => ["api-down", "host-swap", "voice-overload"].map((rule) => ({ rule, uid: null, state: "ok", since: null, value: null }));
const metrics = (patch = {}) => ({
  prod: { slotsUp: 1, rpm: 1, req1h: 60, err1h: 0, avgMs: 40, heap: 0.4, cpu: 0.03, mem: 0.95, swap: 0.45, disk: 0.23, oom24h: 0, ...patch.prod },
  voice: { up: true, cpu: 0.01, rooms: 0, people: 0, ...patch.voice },
  dev: { up: true, cpu: 0.02, mem: 0.7, disk: 0.2, ...patch.dev },
});
const base = (patch = {}) => ({ connected: true, rules: okRules(), metrics: metrics(), events: [], ...patch });

test("그라파나 uid 와 제목 모두로 규칙을 찾고, 모르는 규칙은 null", () => {
  assert.equal(ruleIdOf("prod-host-mem"), "host-swap");
  assert.equal(ruleIdOf("운영 호스트 메모리"), "host-swap");
  assert.equal(ruleIdOf("새 규칙"), null);
  assert.equal(ruleIdOf(undefined), null);
});

test("상태 이름을 셋으로 줄인다. Recovering 은 아직 울리는 중이다", () => {
  assert.equal(eventStateOf("Alerting"), "firing");
  assert.equal(eventStateOf("Recovering"), "firing");
  assert.equal(eventStateOf("Pending"), "pending");
  assert.equal(eventStateOf("Normal (NoData)"), "normal");
  assert.equal(eventStateOf("Unknown"), null);
  assert.equal(ruleStateOf("inactive"), "ok");
  assert.equal(ruleStateOf("firing"), "firing");
  assert.equal(ruleStateOf(undefined), "ok");
});

test("조건 A 의 값을 알림 기록과 규칙 상태 두 모양에서 꺼낸다", () => {
  assert.equal(alertValueOf("운영 호스트 메모리 {alertname=운영 호스트 메모리} - A=0.959494, C=1.000000"), 0.959494);
  assert.equal(alertValueOf("[ var='A' labels={} value=0.95 ], [ var='C' labels={} value=1 ]"), 0.95);
  assert.equal(alertValueOf("A=NaN"), null);
  assert.equal(alertValueOf(""), null);
});

test("기준을 넘었다 내려오면 잠깐 넘은 것, 그사이 울렸으면 울린 알림(울리기 시작한 때부터)", () => {
  const ev = [
    { rule: "host-mem", at: 0, state: "pending", value: 0.951 },
    { rule: "host-mem", at: 3 * MIN, state: "normal", value: 0.9 },
    { rule: "host-mem", at: 10 * MIN, state: "pending", value: 0.955 },
    { rule: "host-mem", at: 20 * MIN, state: "firing", value: 0.962 },
    { rule: "host-mem", at: 43 * MIN, state: "normal", value: 0.88 },
  ];
  const h = historyOf(ev);
  assert.deepEqual(h.incidents, [{ rule: "host-mem", start: 20 * MIN, end: 43 * MIN, peak: 0.962 }]);
  assert.deepEqual(h.nearMisses, [{ rule: "host-mem", start: 0, end: 3 * MIN, peak: 0.951 }]);
});

test("아직 울리는 알림은 끝이 없고, 기록이 사건 한가운데서 시작하면 그 앞은 뺀다", () => {
  const h = historyOf([
    { rule: "host-mem", at: 0, state: "normal", value: 0.9 },
    { rule: "voice-overload", at: 5 * MIN, state: "firing", value: 0.86 },
  ]);
  assert.deepEqual(h.incidents, [{ rule: "voice-overload", start: 5 * MIN, end: null, peak: 0.86 }]);
  assert.equal(h.nearMisses.length, 0);
});

test("규칙마다 따로 묶고 최근 것부터", () => {
  const h = historyOf([
    { rule: "host-mem", at: 0, state: "pending", value: 0.96 },
    { rule: "host-cpu", at: 1 * MIN, state: "pending", value: 0.9 },
    { rule: "host-mem", at: 2 * MIN, state: "normal", value: 0.9 },
    { rule: "host-cpu", at: 4 * MIN, state: "normal", value: 0.5 },
  ]);
  assert.deepEqual(h.nearMisses.map((x) => x.rule), ["host-cpu", "host-mem"]);
});

test("메모리 경고가 스왑으로 바뀐 때: 같은 제목이라도 앞은 메모리, 뒤는 스왑으로 읽는다", () => {
  const at = (ms, newState, a) => ({ time: SWAP_RULE_FROM + ms, alertName: "운영 호스트 메모리", newState, text: `운영 호스트 메모리 - A=${a}, C=1` });
  const list = [
    at(20 * MIN, "Pending", 0.71),
    at(30 * MIN, "Alerting", 0.74),
    at(50 * MIN, "Normal", 0.6),
    at(-60 * MIN, "Pending", 0.955),
    at(-58 * MIN, "Normal", 0.93),
    // 바뀌는 순간 울리고 있던 메모리 경고. 끝이 따로 오지 않는다
    at(-30 * MIN, "Pending", 0.96),
    at(-20 * MIN, "Alerting", 0.97),
  ];
  const h = historyOf(alertEventsOf(list, SWAP_RULE_FROM + DAY));
  assert.deepEqual(h.incidents, [
    { rule: "host-swap", start: SWAP_RULE_FROM + 30 * MIN, end: SWAP_RULE_FROM + 50 * MIN, peak: 0.74 },
    { rule: "host-mem", start: SWAP_RULE_FROM - 20 * MIN, end: SWAP_RULE_FROM, peak: 0.97 },
  ]);
  assert.deepEqual(h.nearMisses, [{ rule: "host-mem", start: SWAP_RULE_FROM - 60 * MIN, end: SWAP_RULE_FROM - 58 * MIN, peak: 0.955 }]);
  // 바뀌기 전에는 이어지는 메모리 경고를 끝내지 않는다
  assert.equal(historyOf(alertEventsOf(list.slice(-2), SWAP_RULE_FROM - MIN)).incidents[0].end, null);
});

test("지난 규칙은 이름만 남고 지금 규칙 목록에는 없다. 다른 규칙과 새 규칙은 그대로 읽는다", () => {
  assert.equal(RULE_IDS.includes("host-mem"), false);
  assert.equal(RULE_IDS.includes("host-swap"), true);
  assert.equal(RULES["host-mem"].name, "운영 서버 메모리");
  const ev = alertEventsOf([{ time: 1, alertName: "운영 호스트 CPU", newState: "Pending", text: "A=0.9" }, { time: 2, alertName: "새 규칙", newState: "Pending" }, { time: 3, newState: "Pending" }, { time: 4, alertName: "새 규칙", newState: "이상한 값" }], NOW);
  assert.deepEqual(ev, [{ rule: "host-cpu", at: 1, state: "pending", value: 0.9 }, { rule: "새 규칙", at: 2, state: "pending", value: null }]);
});

test("날짜 막대: 오늘을 끝으로 30일, 가장 나빴던 것 하나, 기록 앞은 회색", () => {
  const today = kstDayStart(NOW);
  const history = {
    incidents: [{ rule: "host-mem", start: today + 60 * MIN, end: today + 80 * MIN, peak: 0.96 }],
    nearMisses: [
      { rule: "host-mem", start: today - DAY + 60 * MIN, end: today - DAY + 63 * MIN, peak: 0.95 },
      { rule: "host-mem", start: today + 10 * MIN, end: today + 12 * MIN, peak: 0.95 },
      { rule: "voice-overload", start: today - 2 * DAY, end: today - 2 * DAY + MIN, peak: 0.81 },
    ],
  };
  const days = daysOf(history, "prod", NOW, today - 5 * DAY);
  assert.equal(days.length, 30);
  assert.equal(days.at(-1).start, today);
  assert.deepEqual(days.at(-1), { start: today, alerts: 1, nearMisses: 1, mark: "alert" });
  assert.equal(days.at(-2).mark, "near");
  // 무전 일은 운영 서버 막대에 들어가지 않는다
  assert.equal(days.at(-3).mark, "ok");
  assert.equal(days.at(-7).mark, "none");
});

test("날짜 막대: 날을 넘겨 이어진 알림은 걸친 날 모두에 칠한다", () => {
  const today = kstDayStart(NOW);
  const days = daysOf({ incidents: [{ rule: "host-mem", start: today - 30 * MIN, end: null, peak: null }], nearMisses: [] }, "prod", NOW, 0);
  assert.equal(days.at(-1).mark, "alert");
  assert.equal(days.at(-2).mark, "alert");
});

test("서버 상태: 규칙이 정하고, 블루 그린 한 칸만 켜진 건 평소 모습이다", () => {
  assert.equal(healthOf(base(), "prod"), "ok");
  assert.equal(healthOf(base({ metrics: metrics({ prod: { slotsUp: 0 } }) }), "prod"), "down");
  const rules = okRules();
  rules[1].state = "pending";
  assert.equal(healthOf(base({ rules }), "prod"), "pending");
  rules[0].state = "firing";
  assert.equal(healthOf(base({ rules }), "prod"), "firing");
  assert.equal(healthOf(base({ rules }), "voice"), "ok");
  assert.equal(healthOf(base({ metrics: metrics({ dev: { up: false } }) }), "dev"), "down");
  assert.equal(healthOf({ rules: null, metrics: null }, "prod"), "unknown");
});

test("한 줄 답: 울리는 알림 → 기준 넘음 → 괜찮음 순서, 무전 과부하는 노랑", () => {
  const firing = okRules();
  firing[1] = { rule: "host-swap", uid: null, state: "firing", since: NOW - 14 * MIN, value: 0.726 };
  assert.deepEqual(headlineOf(base({ rules: firing }), NOW), { tone: "bad", title: "운영 서버 스왑 메모리 사용률이 70%를 넘었어요", detail: "지금 73%예요. 기준을 넘은 지 14분째예요." });

  const pending = okRules();
  pending[1] = { rule: "host-swap", uid: null, state: "pending", since: NOW - 4 * MIN, value: 0.708 };
  assert.deepEqual(headlineOf(base({ rules: pending }), NOW), { tone: "warn", title: "운영 서버 스왑 메모리 사용률이 70%를 넘었어요", detail: "지금 71%예요. 아직 경고 전이에요." });

  const voice = okRules();
  voice[2] = { rule: "voice-overload", uid: null, state: "firing", since: NOW - 7 * MIN, value: 0.86 };
  assert.deepEqual(headlineOf(base({ rules: voice }), NOW), { tone: "warn", title: "지금은 새로 무전에 참여할 수 없어요", detail: "무전 서버 CPU는 지금 86%예요. 기준을 넘은 지 7분째예요." });
  // 무전은 기준만 넘었을 때 아직 막지 않았다고 따로 말한다
  voice[2] = { rule: "voice-overload", uid: null, state: "pending", since: NOW - MIN, value: 0.82 };
  assert.equal(headlineOf(base({ rules: voice }), NOW).detail, "지금 82%예요. 2분 넘게 이어지면 새 참여를 막아요.");

  // 둘이 함께 울리면 다운 같은 심각한 것을 앞에 둔다
  const both = okRules();
  both[2] = { rule: "voice-overload", uid: null, state: "firing", since: NOW, value: 0.9 };
  both[0] = { rule: "api-down", uid: null, state: "firing", since: NOW - 6 * MIN, value: 0 };
  assert.deepEqual(headlineOf(base({ rules: both }), NOW), { tone: "bad", title: "운영 서버가 응답하지 않아요", detail: "6분째 이어지고 있어요. 다른 경고도 1개 있어요." });
});

test("한 줄 답: 괜찮으면 마지막 알림을, 없으면 30일 동안 없었다고", () => {
  const ev = [
    { rule: "host-mem", at: NOW - 3 * 3_600_000, state: "firing", value: 0.96 },
    { rule: "host-mem", at: NOW - 3 * 3_600_000 + 23 * MIN, state: "normal", value: 0.88 },
  ];
  assert.deepEqual(headlineOf(base({ events: ev }), NOW), { tone: "good", title: "모든 서버가 정상이에요", detail: "가장 최근 경고는 오늘 14:00에 온 운영 서버 메모리 경고예요." });
  assert.equal(headlineOf(base(), NOW).detail, "최근 30일 동안 경고가 없었어요.");
  // 기록이 30일보다 짧으면 없던 기록까지 없었다고 말하지 않는다
  assert.equal(headlineOf(base({ historyFrom: NOW - 10 * DAY }), NOW).detail, "11월 20일부터 경고가 없었어요.");
  assert.equal(headlineOf(base({ rules: null, metrics: null }), NOW).title, "그라파나에서 값을 불러오지 못했어요");
  assert.equal(headlineOf(base({ connected: false }), NOW).tone, "idle");
});

test("지금 할 일: 울리는 알림과 닿지 않을 때만, 잠깐 넘는 것은 띄우지 않는다", () => {
  const firing = okRules();
  firing[1] = { rule: "host-swap", uid: null, state: "firing", since: NOW - MIN, value: 0.72 };
  assert.equal(serverTaskOf(base({ rules: firing }), NOW).tone, "urgent");
  const pending = okRules();
  pending[1] = { rule: "host-swap", uid: null, state: "pending", since: NOW, value: 0.72 };
  assert.equal(serverTaskOf(base({ rules: pending }), NOW), null);
  const voice = okRules();
  voice[2] = { rule: "voice-overload", uid: null, state: "firing", since: NOW, value: 0.86 };
  assert.equal(serverTaskOf(base({ rules: voice }), NOW).tone, "soon");
  assert.equal(serverTaskOf(base({ rules: null, metrics: null }), NOW).tone, "soon");
  assert.equal(serverTaskOf(base(), NOW), null);
  assert.equal(serverTaskOf(base({ connected: false }), NOW), null);
});

test("말로 쓴 시각과 걸린 시간, 비율", () => {
  assert.equal(whenLabel(NOW - 30 * MIN, NOW), "오늘 16:30");
  assert.equal(whenLabel(NOW - DAY, NOW), "어제 17:00");
  assert.equal(whenLabel(Date.parse("2026-11-05T03:00:00Z"), NOW), "11.05 12:00");
  assert.equal(durationLabel(30_000), "1분 안");
  assert.equal(durationLabel(23 * MIN), "23분");
  assert.equal(durationLabel(65 * MIN), "1시간 5분");
  assert.equal(durationLabel(26 * 60 * MIN), "1일 2시간");
  assert.equal(pctLabel(0.886), "89%");
  assert.equal(pctLabel(0.004), "0.4%");
  assert.equal(pctLabel(0.0123, 1), "1.2%");
  assert.equal(pctLabel(null), "-");
});

test("값이 없거나(NoData) 조회가 실패하면(Error) 그 사건은 거기서 끝난다", () => {
  assert.equal(eventStateOf("NoData"), "normal");
  assert.equal(eventStateOf("Error"), "normal");
  assert.equal(eventStateOf("Alerting (Error)"), "firing");
  const h = historyOf([
    { rule: "host-mem", at: 0, state: "firing", value: 0.96 },
    { rule: "host-mem", at: 10 * MIN, state: "normal", value: null },
    { rule: "host-mem", at: 4 * 60 * MIN, state: "pending", value: 0.95 },
    { rule: "host-mem", at: 4 * 60 * MIN + 2 * MIN, state: "normal", value: 0.9 },
  ]);
  assert.equal(h.incidents.length, 1);
  assert.equal(h.incidents[0].end, 10 * MIN);
  assert.equal(h.nearMisses.length, 1);
});

test("날짜 막대와 요약: 자정을 넘긴 경고는 두 날에 칠하되 요약에서는 한 번, 0시 정각에 끝난 건 다음 날이 아니다", () => {
  const today = kstDayStart(NOW);
  const history = { incidents: [{ rule: "host-mem", start: today - 10 * MIN, end: today + 20 * MIN, peak: 0.96 }], nearMisses: [] };
  assert.deepEqual(countsOf(history, "prod", NOW - 30 * DAY, NOW), { alerts: 1, nearMisses: 0 });
  const exact = { incidents: [{ rule: "host-mem", start: today - 10 * MIN, end: today, peak: null }], nearMisses: [] };
  const days = daysOf(exact, "prod", NOW, 0);
  assert.equal(days.at(-1).mark, "ok");
  assert.equal(days.at(-2).mark, "alert");
  // 언제부터 모았는지 모르면 회색으로 두지 않는다
  assert.equal(daysOf({ incidents: [], nearMisses: [] }, "prod", NOW, null).at(0).mark, "ok");
});

test("경고 상태를 못 읽으면 정상이라고 하지 않는다", () => {
  const h = headlineOf(base({ rules: null }), NOW);
  assert.equal(h.tone, "idle");
  assert.equal(h.title, "경고 상태를 불러오지 못했어요");
  assert.equal(healthOf(base({ rules: null }), "prod"), "unknown");
  assert.equal(healthOf(base({ rules: null }), "dev"), "ok");
});

test("꺼진 서버: 운영은 규칙 판정 전에도 빨강, 무전과 개발은 노랑으로 맨 위에 말한다", () => {
  const pending = okRules();
  pending[1] = { rule: "host-swap", uid: null, state: "pending", since: NOW, value: 0.72 };
  const down = base({ rules: pending, metrics: metrics({ prod: { slotsUp: 0 } }) });
  assert.equal(healthOf(down, "prod"), "down");
  assert.equal(headlineOf(down, NOW).title, "운영 서버가 응답하지 않아요");
  assert.deepEqual(headlineOf(base({ metrics: metrics({ dev: { up: false } }) }), NOW), { tone: "warn", title: "개발 서버가 응답하지 않아요", detail: "운영 서버와 무전 서버는 정상이에요." });
  assert.equal(headlineOf(base({ metrics: metrics({ voice: { up: false } }) }), NOW).title, "무전 서버가 응답하지 않아요");
  // 개발 서버가 꺼진 건 개요 할 일로 띄우지 않는다
  assert.equal(serverTaskOf(base({ metrics: metrics({ dev: { up: false } }) }), NOW), null);
});

test("한눈 타일: 기준이 있으면 여유가 가장 적은 자원, 없으면 가장 많이 쓰는 자원", () => {
  const m = metrics();
  const prod = tightestOf(resourcesOf(m, "prod"));
  // 메모리는 95% 여도 기준이 없어 고르지 않는다. 스왑이 가장 빠듯하다
  assert.equal(prod.label, "스왑 메모리");
  assert.equal(Math.round(headroomOf(prod.value, prod.threshold)), 25);
  // CPU 가 기준에 더 가까우면 CPU 를 고른다(사용률이 낮아도 기준까지 남은 양으로)
  assert.equal(tightestOf(resourcesOf(metrics({ prod: { cpu: 0.84 } }), "prod")).label, "CPU");
  // 개발 서버는 기준이 없어 가장 많이 쓰는 것
  assert.equal(tightestOf(resourcesOf(m, "dev")).label, "메모리");
  assert.equal(tightestOf(resourcesOf(null, "prod")), null);
  assert.equal(headroomOf(null, 0.95), null);
});

test("기간 시각: 7일은 날짜, 그 밖은 오전 오후 시각, 막대 칸은 구간", () => {
  const t = Date.parse("2026-11-30T05:05:00Z"); // 한국 14:05
  assert.equal(clockLabel(t, "24h"), "오후 2:05");
  assert.equal(clockLabel(t, "7d"), "11.30");
  assert.equal(clockLabel(Date.parse("2026-11-29T15:00:00Z"), "1h"), "오전 12:00");
  assert.equal(bucketLabel(Date.parse("2026-11-30T05:00:00Z"), 3_600_000, "24h"), "오후 2:00~오후 3:00");
  assert.equal(bucketLabel(Date.parse("2026-11-29T21:00:00Z"), 21_600_000, "7d"), "11.30 오전 6:00~오후 12:00");
});

test("경로 이름: 없는 주소와 실시간 연결은 말로", () => {
  assert.deepEqual(pathLabel("/**"), { path: null, note: "없는 주소로 온 요청" });
  assert.deepEqual(pathLabel("/connection"), { path: "/connection", note: "게임 실시간 연결" });
  assert.deepEqual(pathLabel("/api/notices"), { path: "/api/notices", note: null });
});

test("요일, 시간대 표: 같은 요일 같은 시각끼리 평균, 기록 없는 시간은 세지 않는다", () => {
  const HOUR = 3_600_000;
  // 2026-11-23(월) 0시 한국 시간부터 2주
  const start = Date.parse("2026-11-22T15:00:00Z");
  const values = Array.from({ length: 14 * 24 }, (_, i) => (i < 24 ? null : i % 24 === 15 ? 100 : 10));
  const grid = heatmapOf({ start, step: HOUR, values });
  assert.equal(grid[0][15].avg, 100);
  assert.equal(grid[0][15].samples, 1); // 첫 월요일은 기록 없음
  assert.equal(grid[1][15].samples, 2);
  const { peak, quiet } = extremesOf(grid);
  assert.equal(peak.hour, 15);
  assert.equal(quiet.avg, 10);
});

test("날마다 합계: 다 차지 않은 날은 표시하고, 주간 비교는 온전한 7일끼리만", () => {
  const HOUR = 3_600_000;
  const start = Date.parse("2026-11-15T15:00:00Z"); // 11/16(월) 0시
  const now = Date.parse("2026-11-30T05:00:00Z"); // 11/30 14시
  const n = Math.floor((now - start) / HOUR);
  const values = Array.from({ length: n }, (_, i) => (i < 12 ? null : 1));
  const days = dailyOf({ start, step: HOUR, values }, now);
  assert.equal(days[0].partial, true); // 반나절만 모은 첫날
  assert.equal(days.at(-1).partial, true); // 오늘
  assert.equal(days[1].total, 24);
  const wow = weekOverWeek(days);
  assert.equal(wow.thisWeek, 168);
  assert.equal(wow.change, null); // 그 앞 7일에 다 차지 않은 날이 있다
});

test("받침에 맞춘 \"예요/이에요\"", () => {
  assert.equal(isIt("일요일 정오"), "일요일 정오예요");
  assert.equal(isIt("목요일 자정"), "목요일 자정이에요");
  assert.equal(isIt("오후 7시"), "오후 7시예요");
});

test("판정이 실패하는 규칙(Prometheus 꺼짐)이 있으면 정상이라고 하지 않는다", () => {
  const rules = okRules();
  rules[1] = { ...rules[1], broken: true };
  assert.equal(healthOf(base({ rules }), "prod"), "unknown");
  assert.equal(headlineOf(base({ rules }), NOW).tone, "idle");
  assert.equal(serverTaskOf(base({ rules }), NOW).tone, "soon");
  // 경고가 울리면 그쪽이 먼저다
  rules[0] = { rule: "api-down", uid: null, state: "firing", since: NOW, value: 0 };
  assert.equal(headlineOf(base({ rules }), NOW).tone, "bad");
});

test("기간 값은 정해 둔 넷만", () => {
  assert.equal(isRangeKey("7d"), true);
  assert.equal(isRangeKey("toString"), false);
  assert.equal(isRangeKey("__proto__"), false);
  assert.equal(isRangeKey(null), false);
});
