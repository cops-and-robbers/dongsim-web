// 지금 방 목록이 방 상세를 언제 다시 읽나. 실행: pnpm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { IDLE_DETAIL_MS, LIVE_DETAIL_MS, needsDetail, needsPlace, PLACE_TRIES, sigOf } from "./liveRoomsPlan.ts";

const room = (patch = {}) => ({ id: "1", status: "WAITING", participantCount: 3, roundNumber: 1, ...patch });

test("처음 보는 방과 요약이 바뀐 방은 다시 읽는다", () => {
  assert.equal(needsDetail(room(), undefined, 0), true);
  const memo = { sig: sigOf(room()), at: 0 };
  assert.equal(needsDetail(room({ participantCount: 4 }), memo, 1_000), true);
  assert.equal(needsDetail(room({ status: "IN_PROGRESS" }), memo, 1_000), true);
  assert.equal(needsDetail(room({ roundNumber: 2 }), memo, 1_000), true);
});

test("바뀐 게 없는 대기 방은 10분에 한 번만, 진행 중인 방은 30초마다", () => {
  const idle = { sig: sigOf(room()), at: 0 };
  assert.equal(needsDetail(room(), idle, 30_000), false);
  assert.equal(needsDetail(room(), idle, IDLE_DETAIL_MS), true);
  const live = room({ status: "IN_PROGRESS" });
  const liveMemo = { sig: sigOf(live), at: 0 };
  assert.equal(needsDetail(live, liveMemo, 10_000), false);
  // 30초 주기 타이머가 조금 일찍 돌아도 건너뛰지 않는다
  assert.equal(needsDetail(live, liveMemo, LIVE_DETAIL_MS - 500), true);
});

test("동네 이름은 찾을 때까지 몇 번만 더 묻는다", () => {
  assert.equal(needsPlace(undefined), true);
  assert.equal(needsPlace({ name: null, country: null, tries: 1 }), true);
  assert.equal(needsPlace({ name: null, country: null, tries: PLACE_TRIES }), false);
  assert.equal(needsPlace({ name: "역삼동", country: "KR", tries: 1 }), false);
  // 나라만 알아도 그만 묻는다(해외 일부는 동네 이름이 없다)
  assert.equal(needsPlace({ name: null, country: "JP", tries: 1 }), false);
});
