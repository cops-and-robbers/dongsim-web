// 어드민이 값을 언제 다시 읽나 (#381). 실행: pnpm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { IDLE_AFTER_MS, SLOW_MS, areaKey, isIdle, mayHaveMissed, participationKey, roomInterval, roomsInterval, roundEnded, userInterval } from "./refreshPlan.ts";

test("입력이 없은 지 5분이 되면 자리를 비운 것으로 본다", () => {
  assert.equal(isIdle(0, IDLE_AFTER_MS - 1), false);
  assert.equal(isIdle(0, IDLE_AFTER_MS), true);
});

test("열린 방이 없으면 방 목록을 드물게 읽는다", () => {
  assert.equal(roomsInterval(0), SLOW_MS);
  assert.equal(roomsInterval(2), 30_000);
  // 처음 읽기 전에는 있는 것으로 본다
  assert.equal(roomsInterval(null), 30_000);
});

test("방 상세는 대기 중에 더 자주 읽는다", () => {
  assert.ok(roomInterval("WAITING") < roomInterval("IN_PROGRESS"));
  assert.equal(roomInterval(undefined), roomInterval("IN_PROGRESS"));
});

test("방에 없는 유저는 드물게 읽는다", () => {
  assert.equal(userInterval(true), 30_000);
  assert.equal(userInterval(false), SLOW_MS);
});

test("판이 끝난 것을 방 목록의 변화로 안다", () => {
  const room = (id, live, roundNumber = 1) => ({ id, live, roundNumber });
  // 게임 중이던 방이 대기로 돌아감
  assert.equal(roundEnded([room("1", true)], [room("1", false)]), true);
  // 게임 중이던 방이 사라짐(끝나고 모두 나감)
  assert.equal(roundEnded([room("1", true)], []), true);
  // 읽는 사이에 한 판을 끝내고 다음 판을 시작함
  assert.equal(roundEnded([room("1", true, 1)], [room("1", true, 2)]), true);
  // 대기 중이던 방이 사라지거나 시작한 것은 끝난 판이 아니다
  assert.equal(roundEnded([room("1", false)], []), false);
  assert.equal(roundEnded([room("1", false)], [room("1", true)]), false);
  // 새 방이 생김
  assert.equal(roundEnded([], [room("2", true)]), false);
  assert.equal(roundEnded([room("1", true)], [room("1", true), room("2", false)]), false);
});

test("오래 쉬었다 읽으면 놓친 판이 있을 수 있다", () => {
  assert.equal(mayHaveMissed(0, 30_000), false);
  assert.equal(mayHaveMissed(0, SLOW_MS), true);
});

test("구역과 참가 상태가 같으면 같은 값이다", () => {
  assert.equal(areaKey(null), "");
  assert.equal(areaKey({ r: 100 }), areaKey({ r: 100 }));
  assert.notEqual(areaKey({ r: 100 }), areaKey({ r: 120 }));
  assert.equal(participationKey(null), "");
  assert.notEqual(participationKey({ gameId: "7", status: "WAITING" }), participationKey({ gameId: "7", status: "IN_PROGRESS" }));
});
