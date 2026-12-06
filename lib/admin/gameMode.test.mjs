// 게임 모드별 이름과 계산 테스트 (#379). 실행: pnpm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { catchSummary, catchText, catchWords, endReasonLabel, modeLabel, modeOf, modeShare, showModeTag, startSide, supportsEventGame, teamName, teamsText } from "./gameMode.ts";

test("모드가 없는 옛 기록은 경찰과 도둑, 모르는 새 모드는 null", () => {
  assert.equal(modeOf(null), "COPS_AND_ROBBERS");
  assert.equal(modeOf("ZOMBIE"), "ZOMBIE");
  assert.equal(modeOf("FREEZE"), null);
  assert.equal(modeLabel("FREEZE"), "FREEZE");
  assert.equal(modeLabel("TAG"), "술래잡기");
});

test("팀 이름은 앱과 같다", () => {
  assert.equal(teamName("COPS_AND_ROBBERS", "POLICE"), "경찰");
  assert.equal(teamName("TAG", "ROBBER"), "도망자");
  assert.equal(teamName("ZOMBIE", "POLICE"), "좀비");
  assert.equal(teamName("ZOMBIE", "ROBBER"), "생존자");
  assert.equal(teamName("FREEZE", "POLICE"), "쫓는 팀");
  assert.equal(teamsText("ZOMBIE", 1, 5), "좀비 1 · 생존자 5");
});

test("끝난 이유는 모드마다, 모드를 모르면 모드와 상관없는 말", () => {
  assert.equal(endReasonLabel("COPS_AND_ROBBERS", "ALL_ARRESTED"), "전원 체포");
  assert.equal(endReasonLabel("ZOMBIE", "ALL_ARRESTED"), "모두 감염");
  assert.equal(endReasonLabel("TAG", "POLICE_FORFEITED"), "술래 기권");
  assert.equal(endReasonLabel(undefined, "ALL_ARRESTED"), "모두 잡힘");
  assert.equal(endReasonLabel(undefined, "ROBBER_FORFEITED"), "쫓기는 팀 기권");
  assert.equal(endReasonLabel("ZOMBIE", null), "-");
});

test("기본 모드에는 꼬리표를 달지 않고, 이벤트 게임은 경찰과 도둑만", () => {
  assert.equal(showModeTag("COPS_AND_ROBBERS"), false);
  assert.equal(showModeTag("TAG"), true);
  assert.equal(supportsEventGame("TAG"), false);
  assert.equal(supportsEventGame("COPS_AND_ROBBERS"), true);
  assert.deepEqual(catchWords("ZOMBIE"), { did: "감염시킴", got: "감염" });
});

test("좀비 판은 감염 시각으로 처음 편과 감염 수를 센다", () => {
  const participants = [
    { team: "POLICE", infectedAt: null },
    { team: "POLICE", infectedAt: "2026-12-01T10:03:00" },
    { team: "POLICE", infectedAt: "2026-12-01T10:05:00" },
    { team: "ROBBER", infectedAt: null },
  ];
  assert.equal(startSide(participants[1]), "ROBBER");
  assert.equal(startSide(participants[0]), "POLICE");
  const s = catchSummary({ gameMode: "ZOMBIE", arrestedRobberCount: 0, totalRobberCount: 1, totalArrestCount: 2, participants });
  assert.deepEqual(s, { label: "감염", value: 2, total: 3 });
  assert.equal(catchText(s), "감염 2/3");
  assert.equal(catchText(catchSummary({ gameMode: "ZOMBIE", arrestedRobberCount: 0, totalRobberCount: 0, totalArrestCount: 4, participants: [] })), "감염 4명");
  assert.equal(catchText(catchSummary({ gameMode: "TAG", arrestedRobberCount: 2, totalRobberCount: 5, participants: [] })), "잡힘 2/5");
});

test("모드별 판 수는 늘 같은 순서, 이벤트 게임은 승률에서 뺀다", () => {
  const share = modeShare([
    { gameMode: "ZOMBIE", winnerTeam: "POLICE" },
    { gameMode: "COPS_AND_ROBBERS", winnerTeam: "POLICE", isEventGame: true },
    { gameMode: "COPS_AND_ROBBERS", winnerTeam: "ROBBER", isEventGame: false },
  ]);
  assert.deepEqual(share.map((s) => s.mode), ["COPS_AND_ROBBERS", "TAG", "ZOMBIE"]);
  assert.deepEqual(share[0], { mode: "COPS_AND_ROBBERS", count: 2, rated: 1, chaserWins: 0 });
  assert.equal(share[1].count, 0);
  assert.equal(share[2].chaserWins, 1);
});
