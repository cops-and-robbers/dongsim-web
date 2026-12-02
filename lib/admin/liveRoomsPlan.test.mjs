// 지금 방 목록이 동네 이름을 언제 다시 묻나. 실행: pnpm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { needsPlace, PLACE_TRIES } from "./liveRoomsPlan.ts";

test("동네 이름은 찾을 때까지 몇 번만 더 묻는다", () => {
  assert.equal(needsPlace(undefined), true);
  assert.equal(needsPlace({ name: null, country: null, tries: 1 }), true);
  assert.equal(needsPlace({ name: null, country: null, tries: PLACE_TRIES }), false);
  assert.equal(needsPlace({ name: "역삼동", country: "KR", tries: 1 }), false);
  // 나라만 알아도 그만 묻는다(해외 일부는 동네 이름이 없다)
  assert.equal(needsPlace({ name: null, country: "JP", tries: 1 }), false);
});
