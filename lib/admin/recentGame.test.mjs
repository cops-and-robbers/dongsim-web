// 최근 판 칸 글자 테스트 (#406). 실행: pnpm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { otherRecentText, recentText } from "./recentGame.ts";

const now = Date.parse("2026-12-20T03:00:00Z"); // KST 12월 20일 12:00

test("끝난 판이 없으면 기록 없음", () => {
  assert.equal(recentText(null, { now }).text, "기록 없음");
  assert.equal(recentText(null, { now }).label, "기록 없음");
  assert.equal(recentText(null, { now }).kind, "none");
});

test("총 판수를 받으면 날짜 뒤에 붙이고, 없으면 날짜만 쓴다", () => {
  const game = { gameResultId: "8", endedAt: "2026-12-17T03:00:00Z" };
  assert.equal(recentText(game, { games: 5, now }).label, "12월 17일 · 5판");
  assert.equal(recentText(game, { games: 5, now }).text, "12월 17일");
  assert.equal(recentText(game, { now }).label, "12월 17일");
  assert.equal(recentText(null, { games: 0, now }).label, "기록 없음");
});

test("참가자 줄은 이 판을 뺀 최근 판을 쓴다", () => {
  const none = otherRecentText(null, 1, now);
  assert.equal(none.text, "없음");
  assert.equal(none.label, "다른 게임 없음");
  assert.equal(none.kind, "none");
  const at = (endedAt) => otherRecentText({ gameResultId: "8", endedAt }, 2, now);
  assert.equal(at("2026-12-17T03:00:00Z").text, "12월 17일");
  assert.equal(at("2026-12-17T03:00:00Z").label, "12월 17일에도 함 · 총 2판");
  assert.equal(at("2026-12-20T02:30:00Z").label, "오늘도 함 · 총 2판");
  assert.equal(at("2026-12-19T03:00:00Z").label, "어제도 함 · 총 2판");
  assert.equal(at(null).label, "총 2판");
});

test("판의 날짜는 한국 시각으로 읽는다", () => {
  assert.equal(recentText({ gameResultId: "8", endedAt: "2026-12-17T03:00:00Z" }, { now }).text, "12월 17일");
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
