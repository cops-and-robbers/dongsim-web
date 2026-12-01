// 변환기를 고치면 옛 글도 다시 변환되도록 시각을 같이 올렸는지 (#367). 실행: pnpm test
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { CONVERTER_CHANGED_AT, CONVERTER_HASH } from "./converter-stamp.ts";

test("변환기를 고쳤으면 converter-stamp.ts 의 해시와 시각을 같이 올린다", () => {
  const source = readFileSync(new URL("./html-to-markdown.ts", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  const hash = createHash("sha256").update(source).digest("hex").slice(0, 12);
  assert.equal(
    hash,
    CONVERTER_HASH,
    `html-to-markdown.ts 가 바뀌었어요. converter-stamp.ts 의 CONVERTER_HASH 를 "${hash}" 로, CONVERTER_CHANGED_AT 을 지금 시각으로 바꿔 주세요`,
  );
});

test("시각은 읽을 수 있는 ISO 시각이다", () => {
  assert.ok(!Number.isNaN(Date.parse(CONVERTER_CHANGED_AT)), CONVERTER_CHANGED_AT);
});
