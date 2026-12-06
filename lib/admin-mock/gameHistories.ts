// 지난 게임 기록 목(MSW GraphQL 핸들러가 사용). BE PR #151·#156 계약을 따른다.

import type { MockArea, MockLatLng } from "./data";

export type GameEndReason =
  | "ALL_ARRESTED"
  | "TIME_OVER"
  | "POLICE_FORFEITED"
  | "ROBBER_FORFEITED";
type Team = "POLICE" | "ROBBER";
type ParticipantStatus = "WAITING" | "ALIVE" | "JAILED" | "POLICE_WAITING";

export interface MockHistoryParticipant {
  // 탈퇴한 참가자는 null, 닉네임은 "알수없음" (BE #223)
  userId: string | null;
  nickname: string;
  team: Team;
  status: ParticipantStatus;
  leftAt: string | null;
  arrestCount: number;
  arrestedCount: number;
  // 이 라운드에서 쓴 무전 시간(초, BE #239). 무전은 경찰만 써서 도둑은 0
  radioSeconds: number;
  // 좀비 판에서 감염된 시각(BE v4.6.0). 감염되면 팀이 POLICE 로 바뀌고 상태는 ALIVE 그대로다
  infectedAt: string | null;
}

export interface MockGameHistory {
  id: string;
  gameId: string;
  winnerTeam: Team;
  endReason: GameEndReason;
  totalPoliceCount: number;
  totalRobberCount: number;
  arrestedRobberCount: number;
  totalArrestCount: number;
  durationSeconds: number;
  areaType: "CIRCLE" | "POLYGON";
  area: MockArea | null;
  // 게임을 시작할 때 만들어져 시작 시각에 가깝다(BE V260905)
  createdAt: string;
  endedAt: string | null;
  participants: MockHistoryParticipant[];
  // 운영에 이미 있는 값(BE #192, #214, #226). 옛 기록처럼 비어 있는 판도 섞는다
  roundNumber: number | null;
  startedAt: string | null;
  locationRevealIntervalMinutes: number | null;
  shrinkFinalRadiusInMeters: number | null;
  isEventGame: boolean | null;
  hostUserId: string | null;
  gameMode: "COPS_AND_ROBBERS" | "TAG" | "ZOMBIE";
}

// 종료 스냅샷의 구역. 실제 데이터가 세 갈래로 섞여 있어 그대로 재현한다.
//  - area 자체가 없음: 좌표를 남기지 않던 시절의 기록
//  - 놀이터만 있음: 감옥 좌표 저장(2026-08-15 배포) 이전 기록
//  - 놀이터 + 감옥: 그 이후 기록
const PARKS = [
  { lat: 37.5445, lng: 127.0374, placeName: "서울특별시 성동구 성수동1가", countryCode: "KR" },
  { lat: 37.5202, lng: 127.1216, placeName: "서울특별시 송파구 방이동", countryCode: "KR" },
  { lat: 37.5301, lng: 127.0668, placeName: "서울특별시 광진구 자양동", countryCode: "KR" },
  // 해외 판(#319). 동네 이름은 그 나라 말로 온다
  { lat: 35.658, lng: 139.7016, placeName: "東京都 渋谷区 道玄坂", countryCode: "JP" },
];
const M_PER_LAT = 111_320;

function buildArea(
  i: number,
  areaType: "CIRCLE" | "POLYGON",
  withJail: boolean
): MockArea {
  const park = PARKS[i % PARKS.length];
  const lat = +(park.lat + (i % 5) * 0.0006).toFixed(6);
  const lng = +(park.lng + (i % 4) * 0.0006).toFixed(6);
  const mPerLng = M_PER_LAT * Math.cos((lat * Math.PI) / 180);
  const radius = 40 + (i % 5) * 12;
  // 다섯 판에 하나는 동네 이름을 못 찾은 곳으로 둔다
  const placeName = i % 5 === 3 ? null : park.placeName;
  const countryCode = placeName ? park.countryCode : null;
  const at = (angle: number, meters: number): MockLatLng => ({
    latitude: +(lat + (meters * Math.cos(angle)) / M_PER_LAT).toFixed(6),
    longitude: +(lng + (meters * Math.sin(angle)) / mPerLng).toFixed(6),
  });

  if (areaType === "POLYGON") {
    const sides = 5 + (i % 3);
    return {
      areaType: "POLYGON",
      playgroundCenterLat: null,
      playgroundCenterLng: null,
      playgroundRadiusInMeters: null,
      jailCenterLat: null,
      jailCenterLng: null,
      jailRadiusInMeters: null,
      playgroundPolygon: Array.from({ length: sides }, (_, k) =>
        at((k / sides) * Math.PI * 2, radius)
      ),
      jailPolygon: withJail
        ? [0.25, 0.75, 1.25, 1.75].map((t) => at(Math.PI * t, 10))
        : null,
      placeName,
      countryCode,
    };
  }

  const jail = at(Math.PI * ((i % 8) / 4), radius * 0.5);
  return {
    areaType: "CIRCLE",
    playgroundCenterLat: lat,
    playgroundCenterLng: lng,
    playgroundRadiusInMeters: radius,
    jailCenterLat: withJail ? jail.latitude : null,
    jailCenterLng: withJail ? jail.longitude : null,
    jailRadiusInMeters: withJail ? 8 + (i % 4) : null,
    playgroundPolygon: null,
    jailPolygon: null,
    placeName,
    countryCode,
  };
}

const NICKS = [
  "집요한수사관4512",
  "날쌘도둑",
  "은밀한냥파",
  "잽싼여우",
  "명랑한삵",
  "수상한수달",
  "대담한고양이",
  "조용한토끼",
  "느긋한너구리",
  "성실한오소리",
];

// 종료 사유별 승리팀은 백엔드 로직과 동일하게 맞춘다.
const WINNER_BY_REASON: Record<GameEndReason, Team> = {
  ALL_ARRESTED: "POLICE",
  TIME_OVER: "ROBBER",
  POLICE_FORFEITED: "ROBBER",
  ROBBER_FORFEITED: "POLICE",
};

const REASONS: GameEndReason[] = [
  "ALL_ARRESTED",
  "TIME_OVER",
  "ALL_ARRESTED",
  "ROBBER_FORFEITED",
  "TIME_OVER",
  "ALL_ARRESTED",
  "POLICE_FORFEITED",
  "TIME_OVER",
  "ALL_ARRESTED",
  "TIME_OVER",
  "ROBBER_FORFEITED",
  "ALL_ARRESTED",
];

function buildParticipants(
  seq: number,
  policeCount: number,
  robberCount: number,
  arrestedCount: number,
  extraArrests: number,
  leftPoliceAt: string | null
): MockHistoryParticipant[] {
  const out: MockHistoryParticipant[] = [];
  // 총 체포 횟수(잡힌 도둑 + 재체포)를 경찰들에게 라운드로빈으로 나눠 준다.
  // 첫 경찰이 최다가 되어 MVP 표시를, 나눠떨어지면 동률 MVP를 확인할 수 있다.
  const totalArrests = arrestedCount + extraArrests;
  for (let i = 0; i < policeCount; i += 1) {
    const share =
      Math.floor(totalArrests / policeCount) + (i < totalArrests % policeCount ? 1 : 0);
    out.push({
      userId: String(100 + seq * 10 + i),
      nickname: NICKS[(seq + i) % NICKS.length],
      team: "POLICE",
      status: "ALIVE",
      // 중도 퇴장자는 마지막 경찰 한 명 - 인원 집계(잔존)와 명단 수가 어긋나는
      // 화면을 목에서도 볼 수 있게 한다.
      leftAt: i === policeCount - 1 ? leftPoliceAt : null,
      arrestCount: share,
      arrestedCount: 0,
      // 판마다 한 명쯤은 무전을 안 쓰고, 나머지는 몇 분씩 쓴다
      radioSeconds: (seq + i) % 4 === 0 ? 0 : 40 + ((seq * 37 + i * 211) % 900),
      infectedAt: null,
    });
  }
  for (let i = 0; i < robberCount; i += 1) {
    const jailed = i < arrestedCount;
    // 재체포분은 첫 도둑에게 몰아 잡힌 수가 2 이상인 케이스를 만든다.
    // 세 판에 한 번은 마지막 도둑을 탈퇴한 사람으로 둔다. 기록 상세에서 링크 없이 보이는지 확인하는 용도
    const withdrawn = seq % 3 === 0 && i === robberCount - 1;
    out.push({
      userId: withdrawn ? null : String(200 + seq * 10 + i),
      nickname: withdrawn ? "알수없음" : NICKS[(seq + i + 3) % NICKS.length],
      team: "ROBBER",
      status: jailed ? "JAILED" : "ALIVE",
      leftAt: null,
      arrestCount: 0,
      arrestedCount: (jailed ? 1 : 0) + (i === 0 && arrestedCount > 0 ? extraArrests : 0),
      radioSeconds: 0,
      infectedAt: null,
    });
  }
  return out;
}

// 목 시각. 번호가 작을수록 최근이라, 체포 횟수가 쌓이기 전 판까지 유저 상세에서 볼 수 있다
const daysAgo = (i: number, hour: number, minute: number) =>
  new Date(Date.UTC(2026, 10, 3 - i, hour - 9, minute)).toISOString();

// 유저 상세의 100판 제한까지 볼 수 있게 넉넉히 만든다
const HISTORY_COUNT = 120;

const histories: MockGameHistory[] = Array.from({ length: HISTORY_COUNT }, (_, i) => {
  const endReason = REASONS[i % REASONS.length];
  const seq = i + 1;
  // 기권 게임은 마지막 이탈자가 이미 삭제된 뒤에 스냅샷이 찍혀 인원이 0이 된다.
  // 백엔드도 totalCount를 같은 시점에 세므로 스냅샷과 값이 일치한다.
  const policeCount = endReason === "POLICE_FORFEITED" ? 0 : 2 + (i % 3);
  const robberCount = endReason === "ROBBER_FORFEITED" ? 1 + (i % 2) : 2 + ((i + 1) % 3);
  const arrestedCount =
    endReason === "ALL_ARRESTED"
      ? robberCount
      : endReason === "ROBBER_FORFEITED"
        ? robberCount
        : i % 2;

  const areaType: "CIRCLE" | "POLYGON" = i % 3 === 0 ? "POLYGON" : "CIRCLE";

  // 세 번째마다 경찰 한 명이 중도 퇴장한 기록으로 둔다.
  // 인원 집계(totalPoliceCount)는 BE 처럼 종료 시점 잔존 인원만 센다.
  const leftPolice = policeCount > 1 && seq % 3 === 0 ? 1 : 0;
  const leftPoliceAt = leftPolice ? daysAgo(i, 13 + (i % 8), 25) : null;
  const durationSeconds = 420 + i * 63;
  const createdAt = daysAgo(i, 13 + (i % 8), 20);

  return {
    id: String(seq),
    gameId: String(1000 + seq),
    winnerTeam: WINNER_BY_REASON[endReason],
    endReason,
    totalPoliceCount: policeCount - leftPolice,
    totalRobberCount: robberCount,
    arrestedRobberCount: arrestedCount,
    totalArrestCount: arrestedCount + (i % 2),
    durationSeconds,
    areaType,
    // 7번째마다 좌표 없는 옛 기록, 그다음 두 건은 감옥 없는 기록으로 둔다.
    area: i % 7 === 6 ? null : buildArea(i, areaType, i % 7 < 4),
    createdAt,
    // 다섯 번째 판은 ended_at 컬럼이 생기기 전 기록처럼 비워 둔다. 그때는 createdAt 이 끝난 시각이다
    endedAt: i === 4 ? null : new Date(Date.parse(createdAt) + durationSeconds * 1000).toISOString(),
    participants: buildParticipants(seq, policeCount, robberCount, arrestedCount, i % 2, leftPoliceAt),
    // 열한 번째 판부터 열 판에 하나는 컬럼이 생기기 전 기록처럼 비운다
    roundNumber: i % 10 === 9 ? null : 1 + (i % 3),
    startedAt: i % 10 === 9 ? null : createdAt,
    locationRevealIntervalMinutes: i % 10 === 9 ? null : [3, 5, 5, 10][i % 4],
    shrinkFinalRadiusInMeters: i % 6 === 2 ? 30 : null,
    isEventGame: i % 10 === 9 ? null : i % 7 === 1,
    // 방장은 첫 경찰. 경찰이 없으면(경찰 기권) 첫 도둑
    hostUserId: i % 10 === 9 ? null : String(policeCount > 0 ? 100 + seq * 10 : 200 + seq * 10),
    gameMode: i % 6 === 2 ? "ZOMBIE" : i % 6 === 4 ? "TAG" : "COPS_AND_ROBBERS",
  };
});

// 술래잡기, 좀비 판을 서버가 남기는 모양으로 바꾼다(#379). 이벤트 게임은 경찰과 도둑만 켤 수 있다.
// 좀비는 잡힌 생존자가 감옥에 가지 않고 감염돼 좀비 팀(POLICE)으로 옮긴다. 끝날 때 인원은 옮긴 뒤로 세고, 수감 인원은 늘 0이다
for (const h of histories) {
  if (h.gameMode === "COPS_AND_ROBBERS") continue;
  if (h.isEventGame) h.isEventGame = false;
  if (h.gameMode !== "ZOMBIE") continue;
  let k = 0;
  for (const p of h.participants) {
    if (p.team !== "ROBBER" || p.status !== "JAILED") continue;
    k += 1;
    p.team = "POLICE";
    p.status = "ALIVE";
    p.infectedAt = new Date(Date.parse(h.createdAt) + k * 97_000).toISOString();
  }
  h.totalPoliceCount += k;
  h.totalRobberCount -= k;
  h.arrestedRobberCount = 0;
}

/**
 * 유저 상세의 끝난 게임(BE #227). 목 유저 번호로 화면의 경우를 골라 볼 수 있다.
 * 1번: 더 보기(45판), 2번: 100판 제한(120판), 3번: 빈 목록, 그 밖: 5판.
 * 4번과 5번은 핸들러가 운영 배포 전, 불러오기 실패로 답한다. 6번은 45판인데 펼치기만 실패한다.
 */
export function queryUserGameHistories(userId: string, limit: number) {
  const total = userId === "1" || userId === "6" ? 45 : userId === "2" ? HISTORY_COUNT : userId === "3" ? 0 : 5;
  return histories.slice(0, Math.min(total, limit)).map((h, i) => {
    const team: Team = i % 2 === 0 ? h.winnerTeam : h.winnerTeam === "POLICE" ? "ROBBER" : "POLICE";
    return {
      gameResultId: h.id,
      gameId: h.gameId,
      endedAt: h.endedAt,
      team,
      winnerTeam: h.winnerTeam,
      endReason: h.endReason,
      gameMode: h.gameMode,
      durationSeconds: h.durationSeconds,
      arrestCount: team === "POLICE" ? i % 4 : 0,
      arrestedCount: team === "ROBBER" ? i % 3 : 0,
      isMvp: i % 4 === 0,
      isHost: i % 6 === 1,
      isEventGame: h.gameMode === "COPS_AND_ROBBERS" && i % 7 === 1,
      // 세 번째 줄부터 다섯 판에 한 번은 중도 퇴장이다
      leftAt: i % 5 === 2 ? h.createdAt : null,
    };
  });
}

// 단건 조회. BE는 없는 id에 GAME_RESULT_NOT_FOUND 에러를 내므로 목도 null이 아닌 throw로 맞춘다.
export function queryGameHistory(id: string): MockGameHistory {
  const found = histories.find((h) => h.id === String(id));
  if (!found) throw new Error("GAME_RESULT_NOT_FOUND");
  return found;
}

export function queryGameHistories(args: {
  page?: number;
  size?: number;
  endReason?: GameEndReason;
  gameMode?: MockGameHistory["gameMode"];
  sortDirection?: "ASC" | "DESC";
}) {
  const page = args.page ?? 0;
  const size = args.size ?? 20;
  const items = histories.filter((h) => (!args.endReason || h.endReason === args.endReason) && (!args.gameMode || h.gameMode === args.gameMode));
  items.sort((a, b) =>
    args.sortDirection === "ASC"
      ? a.createdAt.localeCompare(b.createdAt)
      : b.createdAt.localeCompare(a.createdAt)
  );
  const totalElements = items.length;
  return {
    content: items.slice(page * size, page * size + size),
    totalElements,
    totalPages: Math.max(1, Math.ceil(totalElements / size)),
    page,
    size,
  };
}
