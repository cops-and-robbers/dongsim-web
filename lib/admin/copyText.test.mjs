// 링크 복사 테스트. 실행: pnpm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { copyLater, copyText } from "./copyText.ts";

const ok = () => Promise.resolve();
const no = () => Promise.reject(new Error("막힘"));

test("클립보드가 되면 그대로 복사한다", async () => {
  const got = [];
  const done = await copyText("https://x/q/abc", { clipboard: { writeText: async (t) => void got.push(t) }, legacyCopy: () => assert.fail("예전 방법을 쓰면 안 됨") });
  assert.equal(done, true);
  assert.deepEqual(got, ["https://x/q/abc"]);
});

test("클립보드가 막히면 숨긴 입력칸으로 한 번 더 시도한다", async () => {
  const got = [];
  const done = await copyText("u", { clipboard: { writeText: no }, legacyCopy: (t) => (got.push(t), true) });
  assert.equal(done, true);
  assert.deepEqual(got, ["u"]);
});

test("클립보드가 없고 예전 방법도 안 되면 false", async () => {
  assert.equal(await copyText("u", { legacyCopy: () => false }), false);
  assert.equal(await copyText("u", {}), false);
});

test("누른 순간 자리를 잡고, 글자는 저장 뒤에 채운다", async () => {
  let resolve;
  const text = new Promise((r) => (resolve = r));
  let item;
  const result = copyLater(text, {
    clipboard: { write: async ([i]) => void (item = i), writeText: () => assert.fail("자리를 잡았으면 다시 쓰지 않음") },
    makeItem: (blob) => ({ blob }),
  });
  assert.ok(item, "write 는 기다리지 않고 바로 불려야 한다");
  resolve("https://x/q/new");
  assert.equal(await result, true);
  assert.equal(await (await item.blob).text(), "https://x/q/new");
});

test("자리 잡기가 안 되는 브라우저는 글자가 정해진 뒤 복사한다", async () => {
  const got = [];
  const done = await copyLater(Promise.resolve("u"), { clipboard: { writeText: async (t) => void got.push(t) } });
  assert.equal(done, true);
  assert.deepEqual(got, ["u"]);
});

test("자리 잡기가 실패하면 글자가 정해진 뒤 다시 복사한다", async () => {
  const got = [];
  const done = await copyLater(Promise.resolve("u"), { clipboard: { write: no, writeText: async (t) => void got.push(t) }, makeItem: (b) => b });
  assert.equal(done, true);
  assert.deepEqual(got, ["u"]);
});

test("저장이 실패해 글자가 없으면 false", async () => {
  const failed = Promise.reject(new Error("저장 실패"));
  assert.equal(await copyLater(failed, { clipboard: { write: (items) => items[0].then(ok), writeText: ok }, makeItem: (b) => b }), false);
  assert.equal(await copyLater(Promise.reject(new Error("x")), { clipboard: { writeText: ok } }), false);
});
