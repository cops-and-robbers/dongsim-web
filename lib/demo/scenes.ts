// 데모 장면·코스의 구조 정의. 화면·안내·여정이 같은 데이터에서 나와서
// 서로 어긋날 수 없다 (#77). 문구는 로케일별로 lib/demo/copy.ts에 있다.
export type DemoTab = "home" | "community" | "my";
export type DemoSceneId =
  | "home"
  | "join"
  | "waiting"
  | "ingame"
  | "victory"
  | "community"
  | "my"
  // 방 만들기 코스 (#80)
  | "homeCreate"
  | "createMode"
  | "createZone"
  | "createJail"
  | "createBasic"
  | "createConfirm"
  | "hostWaiting"
  // 커뮤니티 코스 (#86)
  | "homeCommunity"
  | "communityDetail"
  | "communityChat"
  // 도둑 코스 (#88)
  | "waitingRobber"
  | "ingameRobber"
  | "victoryRobber"
  // 술래잡기 - 방 만들기에서 고른 판 (쫓는 쪽은 Tag, 숨는 쪽은 Hider)
  | "ingameTag"
  | "ingameHider"
  | "victoryTag"
  | "victoryHider"
  // 좀비 모드
  | "waitingZombie"
  | "ingameZombie"
  | "ingameSurvivor"
  | "victoryZombie"
  | "victorySurvivor";

// 앱의 게임 모드 (game_mode.dart). 앱과 서버는 어느 모드든 쫓는 쪽을 POLICE, 달아나는 쪽을
// ROBBER 로 부른다. 데모도 팀 값은 그대로 두고 문구, 그림, 밝기만 모드에 따라 바꾼다.
export type DemoMode = "classic" | "tag" | "zombie";
export type DemoTeam = "police" | "robber";

/** 이 편의 화면이 다크인지 (isDarkFor). 좀비 모드만 쫓는 쪽이 어둡다 */
export const isDarkTeam = (mode: DemoMode, team: DemoTeam) =>
  mode === "zombie" ? team === "police" : team === "robber";

/** 캐릭터 그림 이름 (characterTeamKey). 술래잡기는 경찰과 도둑 그림을 그대로 쓴다 */
export const characterKey = (mode: DemoMode, team: DemoTeam) =>
  mode === "zombie" ? (team === "police" ? "zombie" : "survivor") : team;

/** 역할 아이콘 (AppIcons.role). 좀비 모드는 밝은 그림 한 벌만 있다 */
export const roleIcon = (mode: DemoMode, team: DemoTeam, dark: boolean) =>
  `/demo/icon_role_${characterKey(mode, team)}_${dark && mode !== "zombie" ? "darkmode" : "lightmode"}.svg`;

export type DemoCourseId =
  | "police"
  | "robber"
  | "survivor"
  | "zombie"
  | "create"
  | "community";

export type DemoTask = { id: string; label: string };

export type DemoScene = {
  id: DemoSceneId;
  title: string;
  intro: string;
  tasks: DemoTask[];
};

// 데모 코스의 한 단계 - 여정 목록의 한 줄이다.
export type DemoCourseStep = {
  /** 여정 목록에 보이는 문장 */
  label: string;
  /** 가로(모바일) 여정에 보이는 짧은 이름 */
  short: string;
  /** 이 단계에 속하는 장면들 */
  scenes: readonly DemoSceneId[];
};

// 코스 = 장면들을 하나의 경험으로 묶은 것. 무대에서 골라 여정과 폰 흐름을
// 갈아끼운다. 새 경험이 생기면 copy.ts에 하나 더 정의한다.
export type DemoCourse = {
  id: DemoCourseId;
  /** 무대의 코스 선택 칩에 보이는 이름 */
  title: string;
  /** 무대 헤드라인 - 코스를 고르면 무대의 h1·리드가 이 문구로 바뀐다 (#88) */
  stage: { h1: readonly [string, string]; lead: string };
  steps: readonly DemoCourseStep[];
  /** 이 장면에 닿으면 코스 완주 - 여정이 전부 체크된다. 고른 모드에 따라 여럿일 수 있다 */
  finish: DemoSceneId | readonly DemoSceneId[];
};

// 데모에서 쓰는 방 코드. 참여 다이얼로그에 미리 채워져 있고
// 대기실 앱바에도 그대로 보이며, 커뮤니티 채팅의 게임 초대 카드도 같은
// 코드를 준다 - 어느 길로 와도 같은 방에 닿는 것처럼 보이게.
export const DEMO_ROOM_CODE = "K9X2QP";

// 데모 방문자의 닉네임. 홈 프로필 카드와 커뮤니티 채팅(참여 알림·내 말풍선)이
// 같은 사람이어야 하므로 한 곳에서 정한다. 앱이 실제로 만들어 주는 형식이다.
export const DEMO_NICKNAME = "민첩한괴도5308";

// 커뮤니티 채팅 각본의 타이밍(ms). 인사를 보내면 [답장 지연] 뒤 방장이 답하고,
// 답장에서 다시 [초대 지연] 뒤 게임 초대 카드가 도착한다.
export const COMMUNITY_REPLY_DELAY_MS = 1600;
export const COMMUNITY_INVITE_DELAY_MS = 1800;

// 장면이 코스의 몇 번째 단계인지. 코스 밖 장면(커뮤니티·마이 탭)은 -1 이라
// 무대가 직전 진행을 그대로 들고 있으면 된다. finish 장면에 닿으면 완주다.
export function courseProgress(course: DemoCourse, sceneId: DemoSceneId) {
  return {
    step: course.steps.findIndex((s) => s.scenes.includes(sceneId)),
    finished: [course.finish].flat().includes(sceneId),
  };
}

// 방 만들기 설정 항목 (game_setting_values_editor.dart의
// GameSettingField 실측: 최소·최대와 키패드 빠른 추가 3개).
// initial 은 최종 확인에 처음 채워 두는 추천값(recommended*)이다.
// 시작 좀비 수는 좀비 모드에서만 쓰고, 상한은 참여 인원보다 한 명 적은 수다.
export type DemoSettingFieldId =
  | "participants"
  | "startZombies"
  | "roundDuration"
  | "locationShare"
  | "policeWait";

export const DEMO_SETTING_FIELDS: readonly {
  id: DemoSettingFieldId;
  min: number;
  max: number;
  initial: number;
  quickAmounts: readonly [number, number, number];
}[] = [
  { id: "participants", min: 2, max: 50, initial: 10, quickAmounts: [5, 10, 20] },
  { id: "startZombies", min: 1, max: 49, initial: 1, quickAmounts: [1, 3, 5] },
  { id: "roundDuration", min: 10, max: 180, initial: 30, quickAmounts: [5, 10, 30] },
  { id: "locationShare", min: 0, max: 30, initial: 5, quickAmounts: [3, 5, 10] },
  { id: "policeWait", min: 1, max: 10, initial: 5, quickAmounts: [1, 3, 5] },
];

// 인게임 각본 - 발자국이 찍히는 위치와 간격(ms). 구역 원 안쪽 경로다.
export const FOOTPRINT_SCRIPT = [
  { left: "30%", top: "36%", rotate: -18 },
  { left: "44%", top: "46%", rotate: 8 },
  { left: "56%", top: "56%", rotate: -4 },
  { left: "62%", top: "66%", rotate: 14 },
] as const;
export const FOOTPRINT_INTERVAL_MS = 2200;

// 도둑 인게임 각본 (#88). 내가 지나는 경로 - 위치가 공개될 때마다 지나온
// 자리에 초록 발자국이 남고, 내 점은 다음 지점으로 옮겨 간다.
export const ROBBER_PATH = [
  { left: "34%", top: "62%", rotate: -12 },
  { left: "42%", top: "48%", rotate: 10 },
  { left: "56%", top: "42%", rotate: 22 },
  { left: "66%", top: "54%", rotate: -6 },
] as const;

// 경찰 추격 각본 - 시작 카운트다운이 끝나면 이 경로로 다가온다.
// 마지막 지점이 내 발자국 근처라 아슬아슬하게 스치는 그림이 된다.
export const POLICE_CHASE_PATH = [
  { left: "82%", top: "16%" },
  { left: "70%", top: "26%" },
  { left: "58%", top: "34%" },
  { left: "48%", top: "44%" },
] as const;

/** 도둑 라운드의 남은 시간(초). 0이 되면 생존 승리다 */
export const ROBBER_ROUND_SECONDS = 40;
/** 내 위치가 공개되는 간격(ms) - 발자국이 찍히고 내 점이 옮겨 가는 주기 */
export const ROBBER_REVEAL_INTERVAL_MS = 7000;
/** 경찰이 한 걸음 다가오는 간격(ms) */
export const POLICE_STEP_INTERVAL_MS = 6000;

// 마이페이지의 앱 버전 표기 (#88). 데모가 맞춘 앱 버전이다.
export const DEMO_APP_VERSION = "4.3.8";

// 구역 축소 (#668, shrink_schedule.dart). 최종 반경 = floor(max(감옥 + 100, min(시작 x 40%, 200))).
// 원형 플레이그라운드에서만 켤 수 있고, 시작 반경이 감옥 + 100 이하이면 잠긴다.
export const SHRINK_JAIL_MARGIN_M = 100;
export const SHRINK_STAGES = 4;
export function shrinkFinalRadius(startRadius: number, jailRadius: number) {
  return Math.floor(Math.max(jailRadius + SHRINK_JAIL_MARGIN_M, Math.min(startRadius * 0.4, 200)));
}
/** 데모 인게임에서 구역이 한 단계 줄어드는 간격(초). 앱은 (게임 시간 - 경찰 대기) / 5 분이다 */
export const DEMO_SHRINK_INTERVAL_SECONDS = 9;

// 방문자의 닉네임. 대기실, 참가자, MVP 공개가 같은 사람을 가리킨다
export const DEMO_MY_NAME = "민첩한괴도5308";

// 게임 시작 장면 (start/*.dart). 앱은 경찰 대기가 방 설정 시간(최소 1분)이라
// 데모에서 그대로 두면 체험이 멈춘다. 역할 배너가 끝난 뒤 출동까지를 몇 초로 줄인다.
// 출동 6초 전부터는 출동 카운팅(5~1, "출동!")이 화면을 덮는다.
export const DEMO_POLICE_WAIT_SECONDS = 14;
/** 도둑 코스의 출동 시각 - 설명 장면을 읽고 지도로 간 뒤에도 몇 초 남게 한다 */
export const DEMO_ROBBER_RELEASE_SECONDS = 18;
/** 게임 안내 카드가 바뀌는 간격(ms). 앱과 같다 */
export const DEMO_RULE_INTERVAL_MS = 5000;
/** 규칙 문구에 들어가는 위치 공개 주기(분). 방 설정의 기본값이다 */
export const DEMO_REVEAL_MINUTES = 5;

// 좀비 모드 각본. 좀비는 첫 감염 전까지 구역 전체가 보이다가 감염이 시작되면 시야가 좁아지고,
// 생존자는 좁은 시야로 시작해 감염된 사람이 늘수록 넓어진다 (서버 VisionRadius).
// 값은 지도 위 px 이고, 구역 원의 반지름은 215 다.
/** 구역 전체를 덮어 안개가 없는 상태 */
export const VISION_ALL_PX = 460;
/** 감염이 시작된 뒤 좀비의 시야 / 시작할 때 생존자의 시야 */
export const VISION_NARROW_PX = 92;

/**
 * 좀비가 쫓는 생존자 두 명. reveal 은 위치가 공개될 때 얼굴이 뜨는 자리,
 * left/top 은 잡을 수 있게 나타나는 자리다. 두 번째는 좁아진 시야 안에 있다
 */
export const ZOMBIE_TARGETS = [
  { name: "잽싼그림자7215", left: "68%", top: "70%", reveal: { left: "60%", top: "50%" } },
  { name: "든든한보안관3402", left: "40%", top: "68%", reveal: { left: "30%", top: "34%" } },
] as const;

/** 생존자 시점. 함께 달아나는 팀원과 처음 좀비의 자리 */
export const SURVIVOR_MATE = { left: "70%", top: "34%" } as const;
export const FIRST_ZOMBIE = { left: "26%", top: "30%" } as const;
