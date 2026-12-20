// 최근 판 칸 글자 테스트 (#406). 실행: pnpm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { recentText } from "./recentGame.ts";

const now = Date.parse("2026-12-20T03:00:00Z"); // KST 12월 20일 12:00

test("끝난 판이 없으면 기록 없음", () => {
  assert.equal(recentText(null, { now }).text, "기록 없음");
  assert.equal(recentText(null, { now }).label, "기록 없음");
  assert.equal(recentText(null, { now }).kind, "none");
});

test("보고 있는 판이 마지막이면 이 판", () => {
  const r = recentText({ gameResultId: "7", endedAt: "2026-12-17T03:00:00Z" }, { viewingId: "7", now });
  assert.equal(r.text, "이 판");
  assert.equal(r.kind, "this");
  assert.equal(r.label, "이 판이 최근 게임");
});

test("다른 판이면 그 판의 날짜(한국 시각)", () => {
  assert.equal(recentText({ gameResultId: "8", endedAt: "2026-12-17T03:00:00Z" }, { viewingId: "7", now }).text, "12월 17일");
  assert.equal(recentText({ gameResultId: "8", endedAt: "2026-12-20T02:30:00Z" }, { now }).text, "오늘");
  assert.equal(recentText({ gameResultId: "8", endedAt: "2026-12-19T03:00:00Z" }, { now }).text, "어제");
  assert.equal(recentText({ gameResultId: "8", endedAt: "2026-12-17T03:00:00Z" }, { now }).label, "12월 17일");
  assert.equal(recentText({ gameResultId: "8", endedAt: "2026-12-17T03:00:00Z" }, { now }).title, "마지막 게임 12월 17일 오후 12:00");
});

test("해가 달라도 해를 빼서 칸을 넘지 않는다", () => {
  assert.equal(recentText({ gameResultId: "1", endedAt: "2026-09-03T03:00:00Z" }, { now }).text, "9월 3일");
  const old = recentText({ gameResultId: "1", endedAt: "2025-12-31T03:00:00Z" }, { now });
  assert.equal(old.text, "12월 31일");
  assert.match(old.title, /2025년 12월 31일/);
});

test("끝난 시각이 없는 옛 기록은 -", () => {
  assert.equal(recentText({ gameResultId: "1", endedAt: null }, { now }).text, "-");
});
