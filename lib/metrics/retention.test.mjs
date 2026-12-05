// 리텐션 계산 시험 (#373). 실행: pnpm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { applySaved, cellsToSave, cohortsOf, eligible, firstTouchOf, mondayOf, retentionBlock, retentionView, weekdayOf } from "./retention.ts";

// 한국 정오에 시작한 판. 기본은 사용자만, 10분
const g = (id, day, ids, o = {}) => ({
  id,
  startedAt: `${day}T03:00:00Z`,
  center: null,
  kind: "users",
  visitors: ids.length,
  staff: 0,
  minutes: 10,
  seconds: 600,
  isEvent: false,
  hostId: null,
  visitorIds: ids,
  ...o,
});

test("요일과 주의 월요일", () => {
  assert.equal(weekdayOf("2026-11-02"), 0); // 월
  assert.equal(weekdayOf("2026-11-08"), 6); // 일
  assert.equal(mondayOf("2026-11-08"), "2026-11-02");
  assert.equal(mondayOf("2026-11-02"), "2026-11-02");
});

test("거르는 판: 운영진만, 3분 미만, 명단 전, 이벤트 게임은 고른 대로", () => {
  const games = [
    g("a", "2026-11-02", ["1"]),
    g("s", "2026-11-02", [], { kind: "staff" }),
    g("short", "2026-11-02", ["1"], { seconds: 170 }),
    g("old", "2026-08-10", ["1"]),
    g("ev", "2026-11-02", ["2"], { isEvent: true }),
  ];
  assert.deepEqual(eligible(games, { events: false }).map((p) => p.day), ["2026-11-02"]);
  assert.equal(eligible(games, { events: true }).length, 2);
});

test("재플레이는 다른 날만, 창이 다 지난 사람만 분모", () => {
  const played = eligible(
    [
      g("a1", "2026-11-02", ["1", "2", "3"]),
      g("a2", "2026-11-02", ["1"]), // 같은 날 다시하기: 재플레이 아님
      g("b", "2026-11-04", ["2"]), // 2일 뒤
      g("c", "2026-11-20", ["3"]), // 18일 뒤
      g("d", "2026-11-28", ["4"]), // 7일이 아직 안 지남
    ],
    { events: false },
  );
  const v = retentionView(played, { start: "2026-11-01", end: "2026-11-30" }, { start: "2026-10-01", end: "2026-10-31" }, "2026-11-30");
  assert.deepEqual(v.replay7.current, { num: 1, den: 3 });
  // 곡선은 한 묶음(28일이 다 지난 1, 2, 3)으로: 2일째부터 1명, 18일째부터 2명, 29일째부터는 비움
  assert.deepEqual(v.curve.current[0], { d: 1, num: 0, den: 3 });
  assert.deepEqual(v.curve.current[1], { d: 2, num: 1, den: 3 });
  assert.deepEqual(v.curve.current[17], { d: 18, num: 2, den: 3 });
  assert.deepEqual(v.curve.current[28], { d: 29, num: 0, den: 0 });
  assert.equal(v.curve.current.length, 30);
  for (let i = 1; i < 28; i++) assert.ok(v.curve.current[i].num >= v.curve.current[i - 1].num);
  const nov2 = v.cohorts.find((c) => c.week === "2026-11-02");
  assert.equal(nov2.size, 3);
  assert.deepEqual(nov2.cells[7], { num: 1, den: 3 });
  assert.deepEqual(nov2.cells[30], null); // 30일이 아무도 안 지남
  assert.deepEqual(v.cohorts.find((c) => c.week === "2026-11-23").cells[7], null);
  // 다음 판까지: 2일 1명, 18일(15~30일) 1명
  assert.deepEqual(v.gaps, [0, 1, 0, 0, 0, 1]);
  // 판은 월 4개(a1, a2, ...): 11/2 월 2판, 11/4 수, 11/20 금, 11/28 토
  assert.deepEqual(v.weekdays, [2, 0, 1, 0, 1, 1, 0]);
});

test("주간 플레이어는 기간 끝으로 끝나는 7일 묶음, 사람은 한 번만", () => {
  const played = eligible([g("a", "2026-11-28", ["1", "2"]), g("b", "2026-11-29", ["1"])], { events: false });
  const v = retentionView(played, { start: "2026-11-01", end: "2026-11-30" }, { start: "2026-10-01", end: "2026-10-31" }, "2026-11-30");
  assert.equal(v.weeklyPlayers.length, 12);
  assert.deepEqual(v.weeklyPlayers.at(-1), { start: "2026-11-24", end: "2026-11-30", players: 2 });
});

test("방장 리텐션과 참가자 → 방장 전환", () => {
  const played = eligible(
    [
      g("a", "2026-10-24", ["1", "2", "3"], { hostId: "1" }),
      g("b", "2026-10-31", ["1", "2"], { hostId: "1" }), // 방장 1 이 다른 날 또
      g("c", "2026-11-07", ["2", "5"], { hostId: "2" }), // 참가자 2 가 14일 뒤 방장
      g("d", "2026-11-25", ["9"], { hostId: "9" }), // 30일 안 지남
    ],
    { events: false },
  );
  const v = retentionView(played, { start: "2026-11-01", end: "2026-11-30" }, { start: "2026-10-01", end: "2026-10-31" }, "2026-12-01");
  // 30일이 지난 방장: 1(다시 엶), 2(11/7 + 30 = 12/7, 안 지남) → 1명 중 1명
  assert.deepEqual(v.hostRetention, { num: 1, den: 1 });
  // 첫 판이 10/24 인 참가자 2, 3 (1 은 첫날 방장). 2 만 방장이 됨
  assert.deepEqual(v.hostConversion, { num: 1, den: 2 });
});

test("첫 판이 행사였던 사람과 아닌 사람", () => {
  const played = eligible(
    [
      g("ev", "2026-10-03", ["1", "2"], { isEvent: true }),
      g("pick", "2026-10-04", ["3"]),
      g("app", "2026-10-05", ["4"]),
      g("x", "2026-10-06", ["1", "4"]),
    ],
    { events: true, picked: new Set(["pick"]) },
  );
  const t = firstTouchOf(played, "2026-11-30");
  assert.deepEqual(t.event, { num: 1, den: 3 });
  assert.deepEqual(t.app, { num: 1, den: 1 });
  assert.equal(t.eventCurve.length, 30);
});

test("다 지난 칸은 저장하고, 저장한 값이 나중 계산보다 앞선다", () => {
  const played = eligible([g("a", "2026-10-05", ["1", "2"]), g("b", "2026-10-07", ["1"])], { events: false });
  const days = new Map([["1", ["2026-10-05", "2026-10-07"]], ["2", ["2026-10-05"]]]);
  assert.equal(cohortsOf(days, "2026-11-30", "2026-11-30").length, 12);
  const v = retentionView(played, { start: "2026-11-01", end: "2026-11-30" }, { start: "2026-10-01", end: "2026-10-31" }, "2026-11-30");
  const save = cellsToSave(v, "base", "2026-11-30");
  // 10/5 주(월요일 첫 판): 7, 14, 30일 다 지남
  assert.deepEqual(save.filter((s) => s.cohort_week === "2026-10-05").map((s) => [s.window_days, s.num, s.den]), [[7, 1, 2], [14, 1, 2], [30, 1, 2]]);
  // 나중에 2 가 탈퇴해 기록이 빠져도 저장한 값을 쓴다
  const later = retentionView(eligible([g("a", "2026-10-05", ["1"]), g("b", "2026-10-07", ["1"])], { events: false }), { start: "2026-11-01", end: "2026-11-30" }, { start: "2026-10-01", end: "2026-10-31" }, "2026-11-30");
  const fixed = applySaved(later, "base", save);
  const row = fixed.cohorts.find((c) => c.week === "2026-10-05");
  assert.deepEqual(row.cells[7], { num: 1, den: 2 });
  assert.equal(row.size, 2);
  assert.deepEqual(row.saved, [7, 14, 30]);
  assert.equal(cellsToSave(fixed, "base", "2026-11-30").filter((s) => s.cohort_week === "2026-10-05").length, 0);
});

test("저장 표가 없으면 다시 센 값을 쓰고 저장하지 않는다", () => {
  const { block, toSave } = retentionBlock([g("a", "2026-10-05", ["1"])], { start: "2026-11-01", end: "2026-11-30" }, { start: "2026-10-01", end: "2026-10-31" }, "2026-11-30", new Set(), null, null);
  assert.equal(block.unsaved, true);
  assert.equal(toSave.length, 0);
});
