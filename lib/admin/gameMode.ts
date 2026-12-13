/**
 * 게임 모드(경찰과 도둑, 술래잡기, 좀비)마다 다른 이름과 계산 (#379). 설계는 docs/admin-ui.md "게임 모드".
 *
 * 서버는 모드와 상관없이 쫓는 팀을 CHASER, 쫓기는 팀을 RUNNER 로 준다. 예전에는 POLICE, ROBBER 로 줬다(BE #271 에서 바뀜, 웹 #388).
 * 화면 이름은 앱과 같게 모드를 보고 정한다(앱 lib/core/constants/game_mode.dart, l10n gameTeam*, gameMode*).
 * node --test 로 바로 돌리므로 다른 모듈을 부르지 않는다.
 */

export const GAME_MODES = ["COPS_AND_ROBBERS", "TAG", "ZOMBIE"] as const;
export type GameModeKey = (typeof GAME_MODES)[number];

/** 서버 값을 모드로 읽는다. 값이 없으면(모드가 생기기 전 기록) 경찰과 도둑, 이 웹이 모르는 새 모드면 null */
export function modeOf(value: string | null | undefined): GameModeKey | null {
  if (value == null) return "COPS_AND_ROBBERS";
  return (GAME_MODES as readonly string[]).includes(value) ? (value as GameModeKey) : null;
}

/** 앱 방 만들기 화면의 모드 이름과 같다 */
export const MODE_LABEL: Record<GameModeKey, string> = {
  COPS_AND_ROBBERS: "경찰과 도둑",
  TAG: "술래잡기",
  ZOMBIE: "좀비",
};

export function modeLabel(value: string | null | undefined): string {
  const mode = modeOf(value);
  return mode ? MODE_LABEL[mode] : (value ?? "-");
}

/**
 * 목록 줄에 모드 꼬리표를 달까. 경찰과 도둑은 기본 모드라 달지 않는다.
 * 다른 꼬리표(이벤트, 해외 국기)처럼 예외만 달아야 눈에 걸리고, 결과 글자("좀비 승")도 모드를 같이 말해 준다
 */
export const showModeTag = (value: string | null | undefined): boolean => modeOf(value) !== "COPS_AND_ROBBERS";

type Side = "CHASER" | "RUNNER";

const TEAM: Record<GameModeKey, Record<Side, string>> = {
  COPS_AND_ROBBERS: { CHASER: "경찰", RUNNER: "도둑" },
  TAG: { CHASER: "술래", RUNNER: "도망자" },
  ZOMBIE: { CHASER: "좀비", RUNNER: "생존자" },
};

/** 모드를 모를 때(여러 모드를 합친 값, 새 모드) 쓰는 이름 */
const ANY_TEAM: Record<Side, string> = { CHASER: "쫓는 팀", RUNNER: "쫓기는 팀" };

/** 팀 이름. 경찰/도둑, 술래/도망자, 좀비/생존자 */
export function teamName(mode: string | null | undefined, team: string | null | undefined): string {
  if (team !== "CHASER" && team !== "RUNNER") return team ?? "-";
  const m = modeOf(mode);
  return m ? TEAM[m][team] : ANY_TEAM[team];
}

/**
 * 잡은 쪽과 잡힌 쪽의 말. 기록 칸 제목과 줄 설명에 쓴다.
 * 좀비는 잡히면 감옥 대신 감염돼 좀비 팀으로 옮긴다
 */
export function catchWords(mode: string | null | undefined): { did: string; got: string } {
  switch (modeOf(mode)) {
    case "TAG":
      return { did: "잡음", got: "잡힘" };
    case "ZOMBIE":
      return { did: "감염시킴", got: "감염" };
    default:
      return { did: "체포", got: "잡힘" };
  }
}

/**
 * 끝난 이유. 모드를 모르면(개요처럼 모든 모드를 합친 값) 모드와 상관없는 말로 쓴다.
 * 기권: 쫓는 팀이 다 나가면 쫓기는 팀 승, 쫓기던 사람이 다 나가면 쫓는 팀 승(docs/admin-ui.md "게임 종료 사유 라벨")
 */
export function endReasonLabel(mode: string | null | undefined, reason: string | null | undefined): string {
  if (!reason) return "-";
  const m = mode === undefined ? null : modeOf(mode);
  switch (reason) {
    case "ALL_ARRESTED":
      return m === "COPS_AND_ROBBERS" ? "전원 체포" : m === "ZOMBIE" ? "모두 감염" : "모두 잡힘";
    case "TIME_OVER":
      return "시간 종료";
    case "CHASER_FORFEITED":
      return `${m ? TEAM[m].CHASER : ANY_TEAM.CHASER} 기권`;
    case "RUNNER_FORFEITED":
      return `${m ? TEAM[m].RUNNER : ANY_TEAM.RUNNER} 기권`;
    default:
      return reason;
  }
}

/** 이벤트 게임(부스 운영)을 켤 수 있는 모드. 백엔드 GameMode.supportsEventGame 과 같다 */
export const supportsEventGame = (mode: string | null | undefined): boolean => modeOf(mode) === "COPS_AND_ROBBERS";

/** 시작할 때 서버가 팀을 뽑는 모드. 대기실에서는 팀이 정해지지 않아 팀별 인원을 세지 않는다 */
export const assignsTeamsAtStart = (mode: string | null | undefined): boolean => modeOf(mode) === "ZOMBIE";

/** 잡히면 감옥에 가는 모드. 좀비는 감염돼 팀을 옮기고, 술래잡기는 감옥 없이 바로 빠진다 */
export const usesJail = (mode: string | null | undefined): boolean => modeOf(mode) === "COPS_AND_ROBBERS";

/** 잡힌 사람의 상태 이름. 경찰과 도둑은 감옥에 들어가서 "수감", 술래잡기는 "잡힘" */
export function caughtLabel(mode: string | null | undefined): string {
  return usesJail(mode) ? "수감" : "잡힘";
}

type HistoryPerson = { readonly team: string; readonly infectedAt?: string | null };

/**
 * 처음 편. 좀비 판은 감염되면 팀이 CHASER 로 바뀌어 끝난 뒤의 팀으로는 처음 편을 알 수 없다.
 * 감염 시각이 있으면 처음엔 생존자(RUNNER)였다. 다른 모드는 팀이 바뀌지 않는다
 */
export function startSide(p: HistoryPerson): string {
  return p.infectedAt ? "RUNNER" : p.team;
}

/**
 * 끝난 판 줄의 잡기 요약. 칸 이름과 "잡힌 수 / 쫓기던 수".
 * - 경찰과 도둑, 술래잡기: 서버 값(끝날 때 갇혀 있거나 잡힌 수 / 끝날 때 쫓기는 팀 수)
 * - 좀비: 서버의 "끝날 때 수감 인원"이 늘 0이라 명단의 감염 시각으로 센다. 명단이 비면(옛 기권 기록) 감염 수만
 */
export function catchSummary(h: {
  readonly gameMode?: string | null;
  readonly arrestedRunnerCount: number;
  readonly totalRunnerCount: number;
  readonly totalArrestCount?: number | null;
  readonly participants: readonly HistoryPerson[];
}): { label: string; value: number; total: number | null } {
  const mode = modeOf(h.gameMode);
  if (mode === "ZOMBIE") {
    if (h.participants.length === 0) return { label: "감염", value: h.totalArrestCount ?? 0, total: null };
    const runners = h.participants.filter((p) => startSide(p) === "RUNNER");
    return { label: "감염", value: runners.filter((p) => p.infectedAt).length, total: runners.length };
  }
  return { label: mode === "TAG" ? "잡힘" : "체포", value: h.arrestedRunnerCount, total: h.totalRunnerCount };
}

/** "체포 2/5", "감염 3/6" */
export function catchText(s: { label: string; value: number; total: number | null }): string {
  return s.total == null ? `${s.label} ${s.value}명` : `${s.label} ${s.value}/${s.total}`;
}

/** "경찰 2 · 도둑 5", "좀비 1 · 생존자 6" */
export function teamsText(mode: string | null | undefined, police: number, robber: number): string {
  return `${teamName(mode, "CHASER")} ${police} · ${teamName(mode, "RUNNER")} ${robber}`;
}

/**
 * 모드별 판 수와 쫓는 팀 승률 (개요 "게임 모드" 카드). 끝난 판 목록 한 쪽으로 센다.
 * 이벤트 게임은 승패가 행사 운영에 달려 승률에서 뺀다(판 수에는 넣는다).
 * 모드는 늘 같은 순서(경찰과 도둑, 술래잡기, 좀비)로 둔다. 많은 순으로 바꾸면 색과 자리가 판마다 바뀐다
 */
export function modeShare(
  games: readonly { readonly gameMode?: string | null; readonly winnerTeam: string; readonly isEventGame?: boolean | null }[],
): { mode: GameModeKey; count: number; rated: number; chaserWins: number }[] {
  return GAME_MODES.map((mode) => {
    const mine = games.filter((g) => modeOf(g.gameMode) === mode);
    const rated = mine.filter((g) => g.isEventGame !== true);
    return { mode, count: mine.length, rated: rated.length, chaserWins: rated.filter((g) => g.winnerTeam === "CHASER").length };
  });
}
