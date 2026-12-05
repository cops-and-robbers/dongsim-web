// 나라별 다운로드 비중 테스트. 실행: pnpm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { countryCounts, countryShare, weeksEndingAt } from "./countryShare.ts";

const sale = (day, country, units, product_type = "1") => ({ day, country, units, product_type });
const play = (day, key, value, extra = {}) => ({ report: "installs", dim: "country", metric: "user_installs", day, key, value, ...extra });

test("최초 다운로드만 세고, Play 는 하루 뒤 날짜로, ZZ 는 나라 미상으로", () => {
  const r = { start: "2026-11-02", end: "2026-11-08" };
  const list = countryCounts(
    [sale("2026-11-02", "KR", 5), sale("2026-11-03", "KR", 4, "3"), sale("2026-11-09", "KR", 9), sale("2026-11-04", "AU", 2, "1F")],
    [play("2026-11-01", "KR", 3), play("2026-11-08", "KR", 7), play("2026-11-05", "ZZ", 1), play("2026-11-05", "JP", 6, { metric: "user_uninstalls" })],
    r,
  );
  // KR: App Store 5 (다시 받기 3 과 기간 밖 9 는 빠짐), Play 3 (11/1 PT → 11/2), 11/8 PT 는 11/9 라 빠짐
  assert.deepEqual(list, [
    { country: "KR", appStore: 5, play: 3 },
    { country: "AU", appStore: 2, play: 0 },
    { country: "", appStore: 0, play: 1 },
  ]);
});

test("주 묶음은 끝날을 마지막 날로 7일씩, 오래된 주부터", () => {
  const w = weeksEndingAt("2026-11-30", 3);
  assert.deepEqual(w, [
    { start: "2026-11-10", end: "2026-11-16" },
    { start: "2026-11-17", end: "2026-11-23" },
    { start: "2026-11-24", end: "2026-11-30" },
  ]);
});

test("Play 가 늦으면 지금 기간과 비교 기간을 같은 길이로 자른다", () => {
  const range = { start: "2026-11-24", end: "2026-11-30" };
  const previous = { start: "2026-11-17", end: "2026-11-23" };
  const s = countryShare([sale("2026-11-29", "KR", 10), sale("2026-11-25", "JP", 2)], [play("2026-11-24", "KR", 4)], range, previous, "2026-11-27");
  assert.equal(s.cut, true);
  assert.equal(s.playMissing, false);
  assert.deepEqual(s.window.current, { start: "2026-11-24", end: "2026-11-27" });
  assert.deepEqual(s.window.previous, { start: "2026-11-17", end: "2026-11-20" });
  // 11/29 App Store 는 잘린 날 밖이라 빠진다
  assert.deepEqual(s.current, [
    { country: "KR", appStore: 0, play: 4 },
    { country: "JP", appStore: 2, play: 0 },
  ]);
  assert.equal(s.weeks.length, 12);
  assert.equal(s.weeks.at(-1).end, "2026-11-27");
});

test("Play 숫자가 아직 없으면 자르지 않고 App Store 만 센다", () => {
  const range = { start: "2026-11-24", end: "2026-11-30" };
  const previous = { start: "2026-11-17", end: "2026-11-23" };
  const s = countryShare([sale("2026-11-30", "US", 1)], [], range, previous, null);
  assert.equal(s.playMissing, true);
  assert.equal(s.cut, false);
  assert.deepEqual(s.window.current, range);
  assert.deepEqual(s.current, [{ country: "US", appStore: 1, play: 0 }]);
});
