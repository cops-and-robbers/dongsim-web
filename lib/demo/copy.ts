import type { Locale } from "@/lib/i18n/config";
import type { DemoSceneId, DemoScene, DemoCourse, DemoMode } from "@/lib/demo/scenes";

// 데모 문구 단일 출처. 클라이언트 트리 전체가 쓰므로 messages.ts와 분리해
// 번들을 작게 유지한다 (chrome.ts와 같은 이유. 페이지 메타만 messages.ts).
//
// 두 층으로 나뉜다:
// - app: 폰 "안" 문구. 앱의 공식 번역(cops-and-robbers-FE lib/l10n/app_*.arb)을
//   그대로 옮긴다. 여기서 새로 번역하지 않는다.
// - 나머지(stage·scenes·course 등): 폰 "밖" 웹 문구. 사이트 로케일을 따른다.

// 앱 화면이 쓰는 문자열 (원본 arb 키를 주석으로 남긴다)
export type DemoAppStrings = {
  /** 홈 헤더 로고 에셋 (localizedAppLogo) */
  logo: string;
  /** homePageWelcomeMessage - 줄바꿈 포함 */
  welcome: string;
  /** buttonCreateRoom / buttonJoinRoom */
  createRoom: string;
  joinRoom: string;
  /** dialogJoinRoomTitle / fieldInviteCodeHint / buttonCancel / buttonJoin */
  joinTitle: string;
  joinHint: string;
  close: string;
  join: string;
  /** gameTeamCop / gameTeamRobber / unitPerson */
  teamPolice: string;
  teamRobber: string;
  personCount: (n: number) => string;
  /** dialogStartGameTitle / dialogStartGamePoliceCount / dialogStartGameRobberCount (#661, 준비 단계 제거) */
  startDialogTitle: string;
  startDialogPolice: (n: number) => string;
  startDialogRobber: (n: number) => string;
  /** shrinkTitle / shrinkDescOff / shrinkDescOn / shrinkLockTooSmall / shrinkLockNotCircle (#668) */
  shrinkTitle: string;
  shrinkDescOff: string;
  shrinkDescOn: (start: string, end: string) => string;
  shrinkLockTooSmall: string;
  shrinkLockNotCircle: string;
  /** gameShrinkNotice / gameShrinkFinalNotice / gameRevealShrinkCountdown (#668) */
  shrinkNotice: (stage: number) => string;
  shrinkFinalNotice: string;
  revealShrinkCountdown: (reveal: string, shrink: string) => string;
  /** gameMenuOpen / gameMenuClose / gameMenuGrid / gameMenuParticipants / gameMenuArrest / gameMenuMyQr */
  menuOpen: string;
  menuClose: string;
  menuGrid: string;
  menuParticipants: string;
  menuArrest: string;
  menuMyQr: string;
  /** dialogLeaveRoom* / gameLeaveConfirm* / buttonLeave */
  leaveRoomTitle: string;
  leaveRoomMessage: string;
  leaveGameTitle: string;
  leaveGameMessage: string;
  leave: string;
  /** bottomNavHome / bottomNavCommunity / bottomNavMyPage */
  navHome: string;
  navCommunity: string;
  navMy: string;
  /** gameLocationRevealCountdown */
  revealCountdown: (formatted: string) => string;
  /** gameChatTeamInputHint / gameChatAllInputHint */
  chatTeamHint: string;
  chatAllHint: string;
  /** chatScopeTeamTitle / chatScopeAllTitle */
  chatScopeTeam: string;
  chatScopeAll: string;
  /** chatPreviewTagTeam */
  chatPreviewTagTeam: string;
  /** gameChatBackToMap / gameGridToggle */
  chatBackToMap: string;
  gridToggle: string;
  /** startRoleLabel / gameRoleCopLabel / gameRoleRobberLabel / startTitle* (\n 으로 두 줄) / startRoleSentence */
  startRoleLabel: string;
  roleCop: string;
  roleRobber: string;
  startTitlePolice: string;
  startTitleRobber: string;
  startTitlePoliceAccent: string;
  startTitleRobberAccent: string;
  startRoleSentence: (role: string) => string;
  /** startMission*Label / startMission* */
  startMissionPoliceLabel: string;
  startMissionRobberLabel: string;
  startMissionPolice: string;
  startMissionRobber: string;
  /** startWaitCountdownLabel / startWaitPoliceTitle / startWaitRobberTitle */
  startWaitCountdownLabel: string;
  startWaitPoliceTitle: string;
  startWaitRobberTitle: string;
  /** startGuideLabel / startRulesCounter / startRule* / startExplainerTapHint */
  startGuideLabel: string;
  startRulesCounter: (current: number, total: number) => string;
  startRuleQrArrest: string;
  startRulePing: string;
  startRuleRobberReveal: (minutes: number) => string;
  startRuleZoneLock: string;
  startRuleQrCaught: string;
  startRuleMyReveal: (minutes: number) => string;
  startRuleJailbreak: string;
  startExplainerTapHint: string;
  /** dispatchCountdownGo */
  dispatchGo: string;
  /** gameOverBannerTitle / gameOverReasonAllArrested / gameOverReasonTimeUp */
  gameOverTitle: string;
  gameOverAllArrested: string;
  gameOverTimeUp: string;
  /** mvpRevealTease / labelPoliceTeamMvp / labelRobberTeamMvp / mvpRevealTapToContinue / mvpRevealTitle / mvpReveal*Subtitle */
  mvpTease: string;
  mvpPolice: string;
  mvpRobber: string;
  mvpTapContinue: string;
  mvpTitle: string;
  mvpPoliceSubtitle: string;
  mvpRobberSubtitle: string;
  labelMvp: string;
  /** tabResultTeam / tabResultMine */
  tabResultTeam: string;
  tabResultMine: string;
  /** labelNickname / labelMyArrestCount / labelTeamArrestShare / labelMyArrestedCount / labelFinalStatus / statusAlive */
  labelNickname: string;
  labelMyArrestCount: string;
  labelTeamArrestShare: string;
  labelMyArrestedCount: string;
  labelFinalStatus: string;
  statusAlive: string;
  /** zoneDrawHint / communityChatRoomsEmpty */
  zoneDrawHint: string;
  chatRoomsEmpty: string;
  /** settingsGuideAppIntro */
  appIntro: string;
  /** pingFound / pingSuspect */
  pingFound: string;
  pingSuspect: string;
  /** qrScannerWantedRobberTitle */
  qrScanTitle: string;
  /** gameParticipantOverlayCurrent / gameParticipantOverlayCount / gameRobberStatusEscaping */
  overlayCurrent: string;
  overlayCount: (n: number) => string;
  escaping: string;
  /** gameResultWin / fieldGamePlaytime / labelArrestCount / fieldRemainingRobbers */
  win: string;
  playtime: string;
  arrestCount: string;
  remainingRobbers: string;
  /** buttonGoHome / buttonPlayAgain */
  goHome: string;
  playAgain: string;
  /** zonePlayground / zoneJail */
  zonePlayground: string;
  zoneJail: string;
  /** areaTypeSetByDistance / areaTypeSetByPin */
  byDistance: string;
  byPin: string;
  /** setupPlayground(Pin)Description / setupPrison(Pin)Description */
  playgroundDesc: string;
  playgroundPinDesc: string;
  jailDesc: string;
  jailPinDesc: string;
  /** zoneRadiusLabel / zoneRadiusValue / zoneAreaLabel / zoneAreaValue / zoneClearAllPins */
  radiusLabel: string;
  radiusValue: (value: string) => string;
  areaLabel: string;
  areaValue: (value: string) => string;
  clearAllPins: string;
  /** buttonDone / buttonNext / buttonConfirm */
  done: string;
  next: string;
  confirm: string;
  /** sessionCreationStep* */
  basicTitle: string;
  basicHint: string;
  reviewTitle: string;
  reviewHint: string;
  participantsHint: string;
  /** gameSettingNoLocationShareWarning / gameSettingPoliceStart* */
  noShareWarning: string;
  policePrefix: string;
  policeSuffix: string;
  /** unitMinutes / unitPerson */
  unitMinutes: string;
  unitPerson: string;
  /** sectionTitleZone / sectionTitleSettings */
  sectionZone: string;
  sectionSettings: string;
  /** labelParticipantCount / fieldRoundTimeLimit / fieldLocationShareInterval / fieldPoliceDispatchTime */
  fieldParticipants: string;
  fieldRound: string;
  fieldShare: string;
  fieldPolice: string;
  /** gameSettingMaxPlayers / gameSettingRoundMinutes */
  maxPlayers: (n: number) => string;
  minutesValue: (n: number) => string;
  /** buttonStartGame */
  startGame: string;
  /** errorJailOutsidePlayground */
  jailOutside: string;
  /** pageCommunityTitle / communityScope* / communitySortLatest */
  communityTitle: string;
  scopeAll: string;
  scopeNearby: string;
  scopeMine: string;
  sortLatest: string;
  /** communityCreatePost / comingSoonMessage */
  createPost: string;
  comingSoon: string;
  /** communityStatusRecruiting / communityStatusCompleted / communityHeadcount */
  statusRecruiting: string;
  statusCompleted: string;
  headcount: (current: number, max: number) => string;
  /** pageCommunityDetailTitle / communityDetailJoinChat / communityDetailShare */
  detailTitle: string;
  joinChat: string;
  share: string;
  /** communityDetailCommentCount / communityCommentHint */
  commentCount: (n: number) => string;
  commentHint: string;
  /** communityChatInputHint / communityChatSystemJoined */
  communityChatHint: string;
  systemJoined: (nickname: string) => string;
  /** communityChatViewLocation / communityChatMeetingMembers */
  viewLocation: string;
  meetingMembers: (current: number, max: number) => string;
  /** communityChatInvite* (카드) */
  inviteOpened: string;
  inviteTitle: (nickname: string, roomTitle: string) => string;
  inviteCodeLine: (code: string) => string;
  inviteJoin: string;
  /** communityChatInviteDialog* (초대장 다이얼로그) */
  inviteDialogTitle: string;
  inviteDialogBody: (nickname: string) => string;
  inviteDialogCodeLabel: string;
  inviteDialogDecline: string;
  inviteDialogEnter: string;
  /** gameQrDisplayTitle / gameQrDisplayMessage - 도둑의 수배 QR 다이얼로그 */
  qrDisplayTitle: string;
  qrDisplayMessage: string;
  /** gamePoliceStartCountdown */
  policeStartCountdown: (formatted: string) => string;
  /** gameEventArrestNotice - @icon_police·@icon_robber 자리에 진영 아이콘이 들어간다 */
  arrestNotice: (policeNickname: string, robberNickname: string) => string;
  /** pageSettingsTitle / mypageProfileIconLabel */
  settingsTitle: string;
  profileIconLabel: string;
  /** settingsSection* */
  sectionAccount: string;
  sectionApp: string;
  sectionGuide: string;
  sectionEtc: string;
  /** settingsAccountChangeNickname / settingsAccountMyScraps */
  changeNickname: string;
  myScraps: string;
  /** settingsApp*Notification* */
  gameNotification: string;
  gameNotificationDesc: string;
  communityNotification: string;
  communityNotificationDesc: string;
  generalNotification: string;
  generalNotificationHighlight: string;
  generalNotificationDetail: string;
  /** settingsLanguageLabel / settingsLanguageOptionSystem */
  languageLabel: string;
  languageSystem: string;
  /** settingsAppLocationPermission* */
  locationPermission: string;
  locationPermissionDesc: string;
  /** settingsAppVersionLabel / settingsGuide* */
  appVersionLabel: string;
  bugReport: string;
  openSourceLicenses: string;
  agreements: string;
  /** buttonLogout / settingsEtcDeleteAccount */
  logout: string;
  deleteAccount: string;
  /** settingsSnsPrompt - 공식 SNS 채널 안내 */
  snsPrompt: string;
  /** modeSelectTitle / modeSelectHint / gameMode* / modeCard*Description / confirmRowMode */
  modeTitle: string;
  modeHint: string;
  modeNameClassic: string;
  modeNameTag: string;
  modeNameZombie: string;
  modeDescClassic: string;
  modeDescTag: string;
  modeDescZombie: string;
  rowMode: string;
  /** sessionCreateConfirm* - 방을 만들기 전 마지막 확인 */
  createConfirmTitle: string;
  createConfirmMessage: string;
  createConfirmAction: string;
  /** fieldStartZombieCount / warnStartZombieRange */
  fieldStartZombies: string;
  startZombieRange: (max: number) => string;
  /** lobbyZombieTitle / lobbyZombieRandomCount / lobbyZombieWhoLabel / lobbyParticipantsTitle */
  lobbyZombieTitle: string;
  lobbyZombieRandom: (n: number) => string;
  lobbyZombieWho: string;
  lobbyParticipants: string;
  /** startAlarmTapeTopZombie / startAlarmTapeBottomZombie */
  tapeTop: string;
  tapeBottom: string;
  /** radioPttLabel / radioBetaChip / radioCardDesc / radioSpeaking / gameChatTitle */
  radio: string;
  radioBeta: string;
  radioDesc: string;
  radioSpeaking: (nickname: string) => string;
  menuChat: string;
};

// 커뮤니티 코스의 목데이터 (#86). 폰 안에 보이는 내용이라 로케일마다 배경
// 도시를 옮긴다 (#67 목업과 같은 관례 - en 뉴욕, ja 도쿄).
export type DemoCommunityPost = {
  /** 모집중 첫 글만 눌린다. 마감 글은 앱처럼 흐려진다 */
  status: "recruiting" | "completed";
  title: string;
  location: string;
  /** 모임 일시 - 앱의 communityMeetingAt 형식으로 미리 조립해 둔다 */
  meetingAt: string;
  headcount: readonly [number, number];
  likes: number;
  scraps: number;
};

export type DemoCommunityData = {
  posts: readonly DemoCommunityPost[];
  /** 첫 모집글의 상세 - 본문과 댓글 */
  detail: {
    content: string;
    comments: readonly {
      name: string;
      text: string;
      time: string;
      profile: 1 | 2;
    }[];
  };
  /** 채팅 각본 - 방장 인사, 미리 든 내 인사, 방장 답장 순서다 */
  chat: {
    /** 모집글 작성자 = 채팅 방장 */
    host: string;
    opener: string;
    /** 입력창에 미리 들어 있는 내 인사 */
    draft: string;
    reply: string;
  };
};

export type DemoCopy = {
  app: DemoAppStrings;
  /**
   * 술래잡기와 좀비에서 달라지는 앱 문구. arb 에 *Tag / *Zombie 로 따로 있는 키만 옮긴다.
   * demo-copy.tsx 가 고른 모드의 값을 app 위에 덮어써서 장면은 app 만 보면 된다.
   */
  modes: Record<Exclude<DemoMode, "classic">, Partial<DemoAppStrings>>;
  /** 진영 칩 옆 안내 - 테마가 곧 진영이라는 힌트 (#88) */
  themeHint: string;
  /** 모바일 전체 화면 모드 열기/닫기 (#95) */
  fullscreenCta: string;
  fullscreenExit: string;
  scenes: Record<DemoSceneId, DemoScene>;
  courses: readonly DemoCourse[];
  /** 각본 채팅 - 팀원 첫 메시지와 답장 (경찰 시점) */
  chatScript: { opener: string; reply: string };
  /** 각본 채팅 - 도둑 시점. 경찰이 안 보이는 도둑에게는 팀 채팅이 눈이다 (#88) */
  robberChatScript: { opener: string; reply: string };
  /** 지도 왼쪽 아래 버튼을 읽어 주는 이름 */
  myLocation: string;
  /** QR 을 읽은 직후의 연출 문구 (데모 전용) */
  caught: Record<DemoMode, string>;
  /** 커뮤니티 코스 목데이터 (#86) */
  community: DemoCommunityData;
};

export const DEMO_COPY: Record<Locale, DemoCopy> = {
  ko: {
    app: {
      logo: "/demo/app_logo_ko.svg",
      welcome: "누가 내 치즈\n훔쳐갔어!!!!🧀",
      createRoom: "방 생성하기",
      joinRoom: "방 참여하기",
      joinTitle: "방 참여하기",
      joinHint: "참여코드를 입력하세요",
      close: "닫기",
      join: "참여하기",
      teamPolice: "경찰팀",
      teamRobber: "도둑팀",
      personCount: (n) => `${n}명`,
      startDialogTitle: "게임을 시작할까요?",
      startDialogPolice: (n) => `경찰 ${n}명`,
      startDialogRobber: (n) => `도둑 ${n}명`,
      shrinkTitle: "구역 축소",
      shrinkDescOff: "구역이 점점 줄어들어요",
      shrinkDescOn: (a, b) => `${a} → ${b}까지 줄어요`,
      shrinkLockTooSmall: "구역이 작아서 쓸 수 없어요",
      shrinkLockNotCircle: "원형 구역에서만 쓸 수 있어요",
      shrinkNotice: (n) => `구역이 줄었어요 (${n}/4)`,
      shrinkFinalNotice: "마지막 구역이에요. 더 줄어들지 않아요",
      revealShrinkCountdown: (r, k) => `위치 공개 ${r} | 구역 축소 ${k}`,
      menuOpen: "메뉴 열기",
      menuClose: "메뉴 닫기",
      menuGrid: "좌표",
      menuParticipants: "참가자",
      menuArrest: "체포",
      menuMyQr: "내 QR",
      leaveRoomTitle: "방을 나갈까요?",
      leaveRoomMessage: "나가면 다시 초대코드를 입력해야 해요",
      leaveGameTitle: "게임에서 나갈까요?",
      leaveGameMessage: "진행 중인 게임에서 나가게 돼요",
      leave: "나가기",
      navHome: "홈",
      navCommunity: "커뮤니티",
      navMy: "마이페이지",
      revealCountdown: (t) => `다음 도둑 위치 공개까지 ${t}`,
      chatTeamHint: "팀원에게 메시지 보내기",
      chatAllHint: "모두에게 메시지 보내기",
      chatScopeTeam: "팀 채팅",
      chatScopeAll: "전체 채팅",
      chatPreviewTagTeam: "팀",
      chatBackToMap: "지도 보기",
      gridToggle: "좌표 격자",
      startRoleLabel: "내 역할",
      roleCop: "경찰",
      roleRobber: "도둑",
      startTitlePolice: "도둑을 찾아\n모두 체포해요!",
      startTitleRobber: "경찰을 피해\n끝까지 도망쳐요!",
      startTitlePoliceAccent: "체포해요!",
      startTitleRobberAccent: "도망쳐요!",
      startRoleSentence: (role) => `이번 판은 ${role}이에요`,
      startMissionPoliceLabel: "경찰 팀 미션",
      startMissionRobberLabel: "도둑 팀 미션",
      startMissionPolice: "도둑을 찾아 QR로 모두 체포하세요",
      startMissionRobber: "게임이 끝날 때까지 잡히지 말고 도망치세요",
      startWaitCountdownLabel: "경찰 출동까지",
      startWaitPoliceTitle: "도둑이 도망치는 중이에요!",
      startWaitRobberTitle: "경찰에게서 멀어지세요!",
      startGuideLabel: "게임 안내",
      startRulesCounter: (current, total) => `게임 안내 ${current}/${total}`,
      startRuleQrArrest: "도둑의 QR을 스캔하면 체포돼요",
      startRulePing: "지도를 길게 누르면 핑을 찍어 우리 팀에 알릴 수 있어요",
      startRuleRobberReveal: (minutes) => `도둑 위치는 ${minutes}분마다 경찰에게 공개돼요`,
      startRuleZoneLock: "구역 밖으로 나가면 화면이 잠겨요",
      startRuleQrCaught: "경찰이 내 QR을 스캔하면 잡혀요",
      startRuleMyReveal: (minutes) => `내 위치는 ${minutes}분마다 경찰에게 공개돼요`,
      startRuleJailbreak: "잡히면 감옥에 들어갔다가 밖으로 나가 3초가 지나면 탈옥돼요",
      startExplainerTapHint: "화면을 누르면 지도로 가요",
      dispatchGo: "출동!",
      gameOverTitle: "게임 종료!",
      gameOverAllArrested: "도둑이 모두 체포됐어요!",
      gameOverTimeUp: "제한 시간이 끝났어요!",
      mvpTease: "MVP는 누굴까?!",
      mvpPolice: "경찰 팀 MVP",
      mvpRobber: "도둑 팀 MVP",
      mvpTapContinue: "화면을 누르면 다음 결과로 넘어가요",
      mvpTitle: "게임 결과",
      mvpPoliceSubtitle: "경찰 팀 최고의 활약",
      mvpRobberSubtitle: "도둑 팀 최고의 활약",
      labelMvp: "MVP",
      tabResultTeam: "전체",
      tabResultMine: "개인",
      labelNickname: "닉네임",
      labelMyArrestCount: "내 체포 횟수",
      labelTeamArrestShare: "팀 체포 기여도",
      labelMyArrestedCount: "잡힌 횟수",
      labelFinalStatus: "종료 시점 상태",
      statusAlive: "생존",
      zoneDrawHint: "지도를 꾹 누른 채 그려 주세요",
      chatRoomsEmpty: "참여 중인 채팅방이 없어요",
      appIntro: "앱 소개 다시 보기",
      pingFound: "발견",
      pingSuspect: "의심",
      qrScanTitle: "도둑의 수배 QR을 스캔하세요",
      overlayCurrent: "현재",
      overlayCount: (n) => `${n}명`,
      escaping: "도주 중!",
      win: "승리",
      playtime: "게임 진행 시간",
      arrestCount: "체포 횟수",
      remainingRobbers: "남은 도둑",
      goHome: "홈으로",
      playAgain: "한 번 더",
      zonePlayground: "플레이그라운드",
      zoneJail: "감옥",
      byDistance: "거리로 설정",
      byPin: "핀으로 설정",
      playgroundDesc: "게임이 진행될 전체 구역의 크기를 설정해요",
      playgroundPinDesc: "게임이 진행될 전체 구역을 선택해요",
      jailDesc: "도둑을 잡아둘 감옥의 위치와 크기를 설정해요",
      jailPinDesc: "도둑을 잡아둘 감옥 구역을 선택해요",
      radiusLabel: "반경",
      radiusValue: (v) => `반경 ${v}`,
      areaLabel: "면적",
      areaValue: (v) => `면적 ${v}`,
      clearAllPins: "전체 해제",
      done: "완료",
      next: "다음",
      confirm: "확인",
      basicTitle: "기본 정보를 설정해요",
      basicHint: "게임을 진행할 때, 꼭 필요한 정보들이에요",
      reviewTitle: "최종 설정을 확인해요",
      reviewHint: "추천 설정을 적용했어요. 원하는 대로 변경할 수 있어요",
      participantsHint: "최소 2명부터 게임 진행이 가능해요",
      noShareWarning: "도둑의 위치가 공유되지 않아요!",
      policePrefix: "도둑 시작 후",
      policeSuffix: "뒤",
      unitMinutes: "분",
      unitPerson: "명",
      sectionZone: "구역",
      sectionSettings: "설정",
      fieldParticipants: "참여 인원",
      fieldRound: "게임 시간",
      fieldShare: "도둑 위치 공유 간격",
      fieldPolice: "경찰 시작 시간",
      maxPlayers: (n) => `${n}명`,
      minutesValue: (n) => `${n}분`,
      startGame: "게임 시작",
      jailOutside: "감옥이 플레이그라운드 범위를 벗어났어요",
      communityTitle: "커뮤니티",
      scopeAll: "전체",
      scopeNearby: "우리 동네",
      scopeMine: "내 모임",
      sortLatest: "최신순",
      createPost: "모집글 작성",
      comingSoon: "준비 중이에요",
      statusRecruiting: "모집중",
      statusCompleted: "마감",
      headcount: (c, m) => `${c}/${m}명`,
      detailTitle: "모집글",
      joinChat: "채팅 참여하기",
      share: "공유",
      commentCount: (n) => `댓글 ${n}`,
      commentHint: "댓글을 남겨보세요",
      communityChatHint: "메시지 보내기",
      systemJoined: (n) => `${n}님이 참여했어요`,
      viewLocation: "장소 보기",
      meetingMembers: (c, m) => `현재 인원 ${c}/${m}명`,
      inviteOpened: "게임이 열렸어요!",
      inviteTitle: (n, r) => `${n}님이 [${r}] 방에 초대했어요`,
      inviteCodeLine: (c) => `초대코드 ${c}`,
      inviteJoin: "게임 참여",
      inviteDialogTitle: "게임 초대장",
      inviteDialogBody: (n) => `${n}님이\n게임에 초대했어요`,
      inviteDialogCodeLabel: "방 코드",
      inviteDialogDecline: "거절",
      inviteDialogEnter: "입장",
      qrDisplayTitle: "수배 QR",
      qrDisplayMessage: "경찰에게 QR을 보여주세요",
      policeStartCountdown: (t) => `경찰 시작까지 ${t}`,
      arrestNotice: (p, r) => `@icon_police [${p}]님이 @icon_robber [${r}]님을 체포했어요!`,
      settingsTitle: "설정",
      profileIconLabel: "프로필 아이콘",
      sectionAccount: "계정",
      sectionApp: "앱 설정",
      sectionGuide: "이용 안내",
      sectionEtc: "기타",
      changeNickname: "닉네임 변경",
      myScraps: "내 스크랩",
      gameNotification: "게임 알림",
      gameNotificationDesc: "게임 진행 중 발생하는 이벤트 알림을 설정해요",
      communityNotification: "커뮤니티 알림",
      communityNotificationDesc: "댓글·대댓글·채팅 푸시를 받아요. 꺼도 알림함에는 쌓여요",
      generalNotification: "알림",
      generalNotificationHighlight: "게임 중 알림",
      generalNotificationDetail: "을 포함한 앱에서 보내는 모든 알림을 설정해요",
      languageLabel: "언어",
      languageSystem: "시스템",
      locationPermission: "위치 권한 관리",
      locationPermissionDesc: "기기 설정에서 위치 권한을 변경할 수 있어요",
      appVersionLabel: "앱 버전",
      bugReport: "버그 제보",
      openSourceLicenses: "오픈소스 라이선스",
      agreements: "이용약관 및 정책",
      logout: "로그아웃",
      deleteAccount: "회원 탈퇴",
      snsPrompt: "더 많은 소식이 궁금하다면 👀",
      modeTitle: "어떤 모드로 할까요?",
      modeHint: "모드마다 규칙이 달라요",
      modeNameClassic: "경찰과 도둑",
      modeNameTag: "술래잡기",
      modeNameZombie: "좀비",
      modeDescClassic: "잡히면 감옥에 갇혀요",
      modeDescTag: "감옥 없이 잡히면 바로 끝나요",
      modeDescZombie: "잡히면 좀비가 되어 함께 쫓아요",
      rowMode: "모드",
      createConfirmTitle: "이대로 방을 만들까요?",
      createConfirmMessage: "게임 모드와 세부 설정을 확인했나요?\n지금 설정 그대로 방을 만들어요",
      createConfirmAction: "만들기",
      fieldStartZombies: "시작 좀비 수",
      startZombieRange: (max) => `시작 좀비 수는 1명부터 ${max}명까지 설정할 수 있어요`,
      lobbyZombieTitle: "좀비",
      lobbyZombieRandom: (n) => `시작할 때 무작위 ${n}명`,
      lobbyZombieWho: "누가 될까요?",
      lobbyParticipants: "참가자",
      tapeTop: "감염자가 생겼어요",
      tapeBottom: "모두 대피해요",
      radio: "무전",
      radioBeta: "Beta",
      radioDesc: "버튼을 길게 누르는 동안 말해요",
      radioSpeaking: (nickname) => `${nickname} 무전 중`,
      menuChat: "채팅",
    },
    modes: {
      tag: {
        teamPolice: "술래팀",
        teamRobber: "도망자팀",
        roleCop: "술래",
        roleRobber: "도망자",
        startDialogPolice: (n) => `술래 ${n}명`,
        startDialogRobber: (n) => `도망자 ${n}명`,
        revealCountdown: (formatted) => `다음 도망자 위치 공개까지 ${formatted}`,
        menuArrest: "잡기",
        startTitlePolice: "도망자를 찾아\n모두 잡아요!",
        startTitleRobber: "술래를 피해\n끝까지 숨어요!",
        startTitlePoliceAccent: "잡아요!",
        startMissionPoliceLabel: "술래 팀 미션",
        startMissionRobberLabel: "도망자 팀 미션",
        startMissionPolice: "도망자를 찾아 QR로 모두 잡아요",
        startWaitCountdownLabel: "술래 출동까지",
        startWaitPoliceTitle: "도망자가 숨는 중이에요!",
        startWaitRobberTitle: "술래에게서 멀어지세요!",
        startRuleQrArrest: "도망자의 QR을 스캔하면 잡아요",
        startRuleRobberReveal: (minutes) => `도망자 위치는 ${minutes}분마다 술래에게 공개돼요`,
        startRuleQrCaught: "술래가 내 QR을 스캔하면 잡혀요",
        startRuleMyReveal: (minutes) => `내 위치는 ${minutes}분마다 술래에게 공개돼요`,
        gameOverAllArrested: "도망자가 모두 잡혔어요!",
        mvpPolice: "술래 팀 MVP",
        mvpRobber: "도망자 팀 MVP",
        mvpPoliceSubtitle: "술래 팀 최고의 활약",
        mvpRobberSubtitle: "도망자 팀 최고의 활약",
        labelMyArrestCount: "내가 잡은 횟수",
        labelTeamArrestShare: "팀 잡기 기여도",
        qrScanTitle: "도망자의 QR을 스캔하세요",
        arrestCount: "잡은 횟수",
        remainingRobbers: "남은 도망자",
        noShareWarning: "도망자의 위치가 공유되지 않아요!",
        policePrefix: "도망자 시작 후",
        fieldShare: "도망자 위치 공유 간격",
        fieldPolice: "술래 시작 시간",
        qrDisplayMessage: "술래에게 QR을 보여주세요",
        policeStartCountdown: (formatted) => `술래 시작까지 ${formatted}`,
        arrestNotice: (policeNickname, robberNickname) => `@icon_police [${policeNickname}]님이 @icon_robber [${robberNickname}]님을 잡았어요!`,
      },
      zombie: {
        teamPolice: "좀비팀",
        teamRobber: "생존자팀",
        roleCop: "좀비",
        roleRobber: "생존자",
        startDialogPolice: (n) => `좀비 ${n}명`,
        startDialogRobber: (n) => `생존자 ${n}명`,
        revealCountdown: (formatted) => `다음 위치 공개까지 ${formatted}`,
        menuArrest: "감염",
        startTitlePolice: "생존자를 찾아\n모두 감염시켜요!",
        startTitleRobber: "좀비를 피해\n끝까지 생존해요!",
        startTitlePoliceAccent: "감염시켜요!",
        startTitleRobberAccent: "생존해요!",
        startRoleSentence: (role) => `이번 판은 ${role}예요`,
        startMissionPoliceLabel: "좀비 팀 미션",
        startMissionRobberLabel: "생존자 팀 미션",
        startMissionPolice: "생존자를 찾아 QR로 모두 감염시켜요",
        startMissionRobber: "게임이 끝날 때까지 좀비를 피해 살아남아요",
        startWaitCountdownLabel: "좀비 출동까지",
        startWaitPoliceTitle: "생존자가 달아나는 중이에요!",
        startWaitRobberTitle: "좀비에게서 멀리 도망가요!",
        startRuleQrArrest: "생존자의 QR을 스캔하면 감염시켜요",
        startRuleRobberReveal: (minutes) => `위치는 ${minutes}분마다 공개되고, 생존자는 내 시야에 들어와야 보여요`,
        startRuleQrCaught: "좀비가 내 QR을 스캔하면 감염돼요",
        startRuleMyReveal: (minutes) => `위치는 ${minutes}분마다 공개되고, 좀비는 내 시야에 들어와야 보여요`,
        gameOverAllArrested: "생존자가 모두 감염됐어요!",
        mvpPolice: "좀비 팀 MVP",
        mvpRobber: "생존자 팀 MVP",
        mvpPoliceSubtitle: "좀비 팀 최고의 활약",
        mvpRobberSubtitle: "생존자 팀 최고의 활약",
        labelMyArrestCount: "내가 감염시킨 횟수",
        labelTeamArrestShare: "팀 감염 기여도",
        qrScanTitle: "생존자의 QR을 스캔해요",
        arrestCount: "감염 횟수",
        remainingRobbers: "남은 생존자",
        noShareWarning: "위치를 공유하지 않아요!",
        policePrefix: "생존자 시작 후",
        fieldShare: "위치 공유 간격",
        fieldPolice: "좀비 시작 시간",
        qrDisplayMessage: "좀비에게 QR을 보여줘요",
        policeStartCountdown: (formatted) => `좀비 시작까지 ${formatted}`,
        arrestNotice: (policeNickname, robberNickname) => `@icon_police [${policeNickname}]님이 @icon_robber [${robberNickname}]님을 감염시켰어요!`,
      },
    },
    themeHint: "테마를 바꾸면 반대 진영으로 뛰어요",
    fullscreenCta: "전체 화면으로",
    fullscreenExit: "전체 화면 닫기",
    scenes: {
      home: {
        id: "home",
        title: "홈",
        intro: "여기가 첫 화면이에요. 친구가 기다리고 있으니 방부터 들어가 볼까요?",
        tasks: [{ id: "home-join", label: "방 참여하기를 눌러 보세요" }],
      },
      join: {
        id: "join",
        title: "방 참여하기",
        intro: "친구가 보낸 코드가 미리 들어 있어요.",
        tasks: [{ id: "join-code", label: "참여하기를 눌러 보세요" }],
      },
      waiting: {
        id: "waiting",
        title: "대기실",
        intro: "시작 전에 모이는 방이고, 방장이 시작하기 전까지 팀을 바꿀 수 있어요.",
        tasks: [
          { id: "waiting-team", label: "경찰팀의 교체 칸을 눌러 팀을 옮겨 보세요" },
        ],
      },
      ingame: {
        id: "ingame",
        title: "추격전",
        intro: "도둑 위치가 주기마다 발자국으로 찍혀요. 이제 쫓으면 돼요.",
        tasks: [
          { id: "ingame-footprint", label: "발자국을 눌러 보세요" },
          { id: "ingame-ping", label: "지도를 길게 눌러 핑을 남겨 보세요" },
          { id: "ingame-chat", label: "팀 채팅으로 작전을 알려 보세요" },
          { id: "ingame-radio", label: "무전 버튼을 꾹 누르고 말해 보세요" },
          { id: "ingame-arrest", label: "도둑이 보이면 눌러서 체포하세요" },
        ],
      },
      victory: {
        id: "victory",
        title: "체포 성공",
        intro: "실제 게임에서는 이 순간을 발로 뛰어서 만들어요.",
        tasks: [],
      },
      community: {
        id: "community",
        title: "커뮤니티",
        intro: "동네 모임이 모이는 곳이에요. 마음에 드는 글을 골라 보세요.",
        tasks: [{ id: "community-open", label: "맨 위 모집글을 눌러 보세요" }],
      },
      my: {
        id: "my",
        title: "마이페이지",
        intro: "프로필과 설정이 모여 있어요. 구석에 숨은 것도 있어요.",
        tasks: [
          { id: "my-icon", label: "프로필 아이콘을 바꿔 보세요" },
          { id: "my-version", label: "앱 버전을 다섯 번 눌러 보세요" },
        ],
      },
      homeCreate: {
        id: "homeCreate",
        title: "홈",
        intro: "이번엔 내가 방장이 되어 볼 차례예요.",
        tasks: [{ id: "create-start", label: "방 생성하기를 눌러 보세요" }],
      },
      createMode: {
        id: "createMode",
        title: "모드 고르기",
        intro: "술래잡기와 좀비도 있어요. 고른 모드대로 게임이 달라져요.",
        tasks: [
          { id: "create-mode", label: "모드를 고르고 다음을 눌러 보세요" },
        ],
      },
      createZone: {
        id: "createZone",
        title: "플레이그라운드",
        intro: "게임이 벌어질 구역을 정해요. 핀으로 직접 그릴 수도 있어요.",
        tasks: [{ id: "create-zone", label: "반경을 조절하고 완료를 눌러 보세요" }],
      },
      createJail: {
        id: "createJail",
        title: "감옥",
        intro: "잡힌 도둑이 갇힐 자리예요. 플레이그라운드 안에 있어야 해요.",
        tasks: [{ id: "create-jail", label: "감옥을 정하고 완료를 눌러 보세요" }],
      },
      createBasic: {
        id: "createBasic",
        title: "설정 고치기",
        intro: "키패드로 숫자를 바꾸고, 위의 칩으로 빠르게 더할 수도 있어요.",
        tasks: [],
      },
      createConfirm: {
        id: "createConfirm",
        title: "최종 확인",
        intro: "추천값이 이미 들어 있으니 바꾸고 싶은 줄만 누르면 돼요.",
        tasks: [
          { id: "create-shrink", label: "구역 축소를 켜 보세요" },
          { id: "create-radio", label: "무전도 켜 보세요" },
          { id: "create-confirm", label: "방 생성하기를 눌러 보세요" },
        ],
      },
      hostWaiting: {
        id: "hostWaiting",
        title: "방장 대기실",
        intro: "친구들이 들어오고 있어요. 다 모이면 바로 시작할 수 있어요.",
        tasks: [{ id: "host-start", label: "게임 시작을 누르고 두 팀 인원을 확인해 보세요" }],
      },
      homeCommunity: {
        id: "homeCommunity",
        title: "홈",
        intro: "이번엔 같이 뛸 사람부터 찾아볼까요?",
        tasks: [{ id: "community-tab", label: "아래 커뮤니티 탭을 눌러 보세요" }],
      },
      communityDetail: {
        id: "communityDetail",
        title: "모집글",
        intro: "모임 정보가 한눈에 보여요.",
        tasks: [
          { id: "detail-like", label: "좋아요로 마음을 표현해 보세요" },
          { id: "detail-join", label: "채팅 참여하기를 눌러 보세요" },
        ],
      },
      communityChat: {
        id: "communityChat",
        title: "모임 채팅",
        intro: "방장이 기다리고 있어요.",
        tasks: [
          { id: "chat-send", label: "전송 버튼으로 인사를 보내 보세요" },
          { id: "chat-invite", label: "초대 카드의 게임 참여를 눌러 보세요" },
        ],
      },
      waitingRobber: {
        id: "waitingRobber",
        title: "대기실",
        intro: "이번 판은 도둑이에요. 방장이 곧 게임을 시작해요.",
        tasks: [],
      },
      ingameRobber: {
        id: "ingameRobber",
        title: "도주전",
        intro: "곧 경찰이 출발해요. 내 위치는 주기마다 발자국으로 공개돼요.",
        tasks: [
          { id: "robber-qr", label: "가운데 메뉴에서 내 QR을 열어 보세요" },
          { id: "robber-ping", label: "지도를 길게 눌러 경찰 위치에 핑을 남겨 보세요" },
          { id: "robber-chat", label: "팀 채팅으로 상황을 알려 보세요" },
        ],
      },
      victoryRobber: {
        id: "victoryRobber",
        title: "생존 승리",
        intro: "실제 게임에서는 이 순간을 발로 뛰어서 지켜내요.",
        tasks: [],
      },
      ingameTag: {
        id: "ingameTag",
        title: "술래잡기",
        intro: "도망자 위치가 주기마다 발자국으로 찍혀요. 이제 찾으면 돼요.",
        tasks: [
          { id: "ingame-footprint", label: "발자국을 눌러 보세요" },
          { id: "ingame-ping", label: "지도를 길게 눌러 핑을 남겨 보세요" },
          { id: "ingame-chat", label: "팀 채팅으로 작전을 알려 보세요" },
          { id: "ingame-radio", label: "무전 버튼을 꾹 누르고 말해 보세요" },
          { id: "ingame-arrest", label: "도망자를 눌러 잡아 보세요" },
        ],
      },
      ingameHider: {
        id: "ingameHider",
        title: "숨어서 버티기",
        intro: "곧 술래가 출발해요. 내 위치는 주기마다 발자국으로 공개돼요.",
        tasks: [
          { id: "robber-qr", label: "가운데 메뉴에서 내 QR을 열어 보세요" },
          { id: "robber-ping", label: "지도에서 술래가 있는 곳을 길게 눌러 핑을 남겨 보세요" },
          { id: "robber-chat", label: "팀 채팅으로 상황을 알려 보세요" },
        ],
      },
      victoryTag: {
        id: "victoryTag",
        title: "모두 잡았어요",
        intro: "실제 게임에서는 이 순간을 발로 뛰어서 만들어요.",
        tasks: [],
      },
      victoryHider: {
        id: "victoryHider",
        title: "끝까지 숨었어요",
        intro: "실제 게임에서는 이 순간을 발로 뛰어서 지켜내요.",
        tasks: [],
      },
      waitingZombie: {
        id: "waitingZombie",
        title: "대기실",
        intro: "좀비는 게임이 시작될 때 뽑아요. 누가 될지는 아무도 몰라요.",
        tasks: [],
      },
      ingameZombie: {
        id: "ingameZombie",
        title: "감염시키기",
        intro: "안개가 짙어졌어요. 가까이 있는 생존자를 찾아보세요.",
        tasks: [
          { id: "zombie-infect", label: "가까이 있는 생존자를 눌러 감염시켜 보세요" },
          { id: "zombie-last", label: "안개가 짙어졌어요. 남은 생존자도 찾아 감염시켜 보세요" },
        ],
      },
      ingameSurvivor: {
        id: "ingameSurvivor",
        title: "안개 속에서 버티기",
        intro: "팀원이 감염될수록 안개가 걷혀요. 끝까지 버티면 이겨요.",
        tasks: [
          { id: "robber-ping", label: "안개 때문에 가까운 곳만 보여요. 지도를 길게 눌러 핑을 남겨 보세요" },
          { id: "robber-qr", label: "가운데 메뉴에서 내 QR을 열어 보세요" },
        ],
      },
      victoryZombie: {
        id: "victoryZombie",
        title: "모두 감염됐어요",
        intro: "실제 게임에서는 이 순간을 발로 뛰어서 만들어요.",
        tasks: [],
      },
      victorySurvivor: {
        id: "victorySurvivor",
        title: "끝까지 버텼어요",
        intro: "실제 게임에서는 이 순간을 발로 뛰어서 지켜내요.",
        tasks: [],
      },
    },
    courses: [
      {
        id: "police",
        title: "경찰로 플레이",
        stage: {
          h1: ["도둑이 지금", "달아나고 있어요"],
          lead: "설치 없이 지금 바로 쫓아가 보세요. 말풍선만 따라가면 체포까지 금방이에요.",
        },
        steps: [
          { label: "친구 방에 들어가요", short: "방 입장", scenes: ["home", "join"] },
          { label: "경찰팀으로 옮겨요", short: "팀 고르기", scenes: ["waiting"] },
          { label: "발자국을 따라 도둑을 쫓아요", short: "추격", scenes: ["ingame"] },
          { label: "체포하고 기록 카드를 받아요", short: "체포", scenes: ["victory"] },
        ],
        finish: "victory",
      },
      {
        id: "robber",
        title: "도둑으로 플레이",
        stage: {
          h1: ["경찰이 바짝", "쫓아오고 있어요"],
          lead: "설치 없이 지금 바로 달아나 보세요. 끝까지 안 잡히면 그게 승리예요.",
        },
        steps: [
          { label: "친구 방에 들어가요", short: "방 입장", scenes: ["home", "join"] },
          { label: "도둑팀으로 시작을 기다려요", short: "대기실", scenes: ["waitingRobber"] },
          { label: "발자국을 숨기며 달아나요", short: "도주", scenes: ["ingameRobber"] },
          { label: "끝까지 살아남아 승리해요", short: "생존", scenes: ["victoryRobber"] },
        ],
        finish: "victoryRobber",
      },
      {
        id: "survivor",
        title: "생존자로 플레이",
        stage: {
          h1: ["안개 속에서", "좀비가 다가와요"],
          lead: "설치 없이 지금 바로 달아나 보세요. 한 명이라도 끝까지 버티면 생존자가 이겨요.",
        },
        steps: [
          { label: "친구 방에 들어가요", short: "방 입장", scenes: ["home", "join"] },
          { label: "앱이 좀비를 뽑을 때까지 기다려요", short: "대기실", scenes: ["waitingZombie"] },
          { label: "안개 속에서 좀비를 피해요", short: "도주", scenes: ["ingameSurvivor"] },
          { label: "끝까지 버텨 승리해요", short: "생존", scenes: ["victorySurvivor"] },
        ],
        finish: "victorySurvivor",
      },
      {
        id: "zombie",
        title: "좀비로 플레이",
        stage: {
          h1: ["이번 판 좀비는", "바로 나예요"],
          lead: "설치 없이 지금 바로 쫓아가 보세요. 감염된 사람은 우리 편이 돼요.",
        },
        steps: [
          { label: "친구 방에 들어가요", short: "방 입장", scenes: ["home", "join"] },
          { label: "앱이 좀비를 뽑을 때까지 기다려요", short: "대기실", scenes: ["waitingZombie"] },
          { label: "생존자를 찾아 감염시켜요", short: "추격", scenes: ["ingameZombie"] },
          { label: "모두 감염시켜 승리해요", short: "승리", scenes: ["victoryZombie"] },
        ],
        finish: "victoryZombie",
      },
      {
        id: "create",
        title: "방장으로 플레이",
        stage: {
          h1: ["오늘 판은", "내가 깔아요"],
          lead: "모드와 구역을 정하고 친구들을 초대해 보세요.",
        },
        steps: [
          { label: "어떤 모드로 놀지 골라요", short: "모드", scenes: ["homeCreate", "createMode"] },
          { label: "뛰어놀 구역을 그려요", short: "구역", scenes: ["createZone", "createJail"] },
          { label: "구역 축소와 무전을 켜요", short: "설정", scenes: ["createConfirm", "createBasic"] },
          { label: "친구들이 모이면 시작해요", short: "시작", scenes: ["hostWaiting"] },
        ],
        finish: [
          "ingame",
          "ingameRobber",
          "ingameTag",
          "ingameHider",
          "ingameZombie",
          "ingameSurvivor",
        ],
      },
      {
        id: "community",
        title: "모임 찾아 플레이",
        stage: {
          h1: ["같이 뛸 사람,", "여기 다 있어요"],
          lead: "마음에 드는 모집글에 인사만 남겨 보세요. 초대장이 오면 바로 게임이에요.",
        },
        steps: [
          {
            label: "커뮤니티에서 모집글을 골라요",
            short: "커뮤니티",
            scenes: ["homeCommunity", "community"],
          },
          { label: "모집글을 읽고 채팅에 들어가요", short: "모집글", scenes: ["communityDetail"] },
          { label: "인사하면 게임 초대가 와요", short: "채팅", scenes: ["communityChat"] },
          { label: "초대 코드로 대기실에 합류해요", short: "합류", scenes: ["waiting"] },
        ],
        finish: "waiting",
      },
    ],
    chatScript: {
      opener: "북문 쪽에서 발자국 봤어요!",
      reply: "오케이, 저는 동쪽을 막을게요!",
    },
    robberChatScript: {
      opener: "경찰 두 명이 북문 쪽으로 올라갔어요!",
      reply: "좋아요, 저는 공원 쪽으로 돌게요!",
    },
    myLocation: "내 위치",
    caught: { classic: "체포 성공!", tag: "잡았어요!", zombie: "감염 성공!" },
    community: {
      posts: [
        {
          status: "recruiting",
          title: "어린이대공원에서 4시에 뛰실 분",
          location: "광진구 능동",
          meetingAt: "9/5 (토) 16:00",
          headcount: [3, 8],
          likes: 12,
          scraps: 4,
        },
        {
          status: "recruiting",
          title: "한강공원 야간 술래잡기",
          location: "영등포구 여의도동",
          meetingAt: "9/6 (일) 19:30",
          headcount: [5, 10],
          likes: 8,
          scraps: 2,
        },
        {
          status: "completed",
          title: "퇴근 후 한 판, 초보 환영",
          location: "서초구 반포동",
          meetingAt: "9/3 (목) 19:00",
          headcount: [10, 10],
          likes: 21,
          scraps: 7,
        },
      ],
      detail: {
        content:
          "토요일 오후에 어린이대공원에서 경찰과 도둑 한 판 해요. 정문 분수대 앞에서 모여서 구역 정하고 바로 시작할 거예요. 앱만 설치하고 오시면 나머지는 다 알려드려요. 처음이어도 괜찮아요!",
        comments: [
          {
            name: "달리는치타22",
            text: "처음 해보는데 껴도 되나요?",
            time: "09/02 14:10",
            profile: 1,
          },
          {
            name: "동네보안관",
            text: "그럼요! 규칙은 만나서 알려드려요",
            time: "09/02 14:32",
            profile: 2,
          },
        ],
      },
      chat: {
        host: "동네보안관",
        opener: "어서 오세요! 토요일 4시, 정문 분수대 앞에서 만나요",
        draft: "안녕하세요! 저도 토요일에 갈게요",
        reply: "좋아요! 연습 삼아 미리 한 판 열게요",
      },
    },
  },
  en: {
    app: {
      logo: "/demo/app_logo_en.svg",
      welcome: "Who stole\nMy cheese!!!!🧀",
      createRoom: "Create room",
      joinRoom: "Join room",
      joinTitle: "Join waiting room",
      joinHint: "Enter invite code",
      close: "Close",
      join: "Join",
      teamPolice: "Cop team",
      teamRobber: "Robber team",
      personCount: (n) => `${n} people`,
      startDialogTitle: "Start the game?",
      startDialogPolice: (n) => `Cops: ${n}`,
      startDialogRobber: (n) => `Robbers: ${n}`,
      shrinkTitle: "Shrinking area",
      shrinkDescOff: "The area shrinks over time",
      shrinkDescOn: (a, b) => `Shrinks ${a} → ${b}`,
      shrinkLockTooSmall: "The area is too small",
      shrinkLockNotCircle: "Circle areas only",
      shrinkNotice: (n) => `The area got smaller (${n}/4)`,
      shrinkFinalNotice: "This is the final area. It won't shrink anymore",
      revealShrinkCountdown: (r, k) => `Reveal ${r} | Shrink ${k}`,
      menuOpen: "Open menu",
      menuClose: "Close menu",
      menuGrid: "Grid",
      menuParticipants: "Players",
      menuArrest: "Arrest",
      menuMyQr: "My QR",
      leaveRoomTitle: "Would you like to leave the room?",
      leaveRoomMessage: "You will need to enter the invite code again to rejoin",
      leaveGameTitle: "Leave the game?",
      leaveGameMessage: "You will leave the game in progress",
      leave: "Leave",
      navHome: "Home",
      navCommunity: "Community",
      navMy: "My Page",
      revealCountdown: (t) => `Until next Robber location reveal: ${t}`,
      chatTeamHint: "Message your team",
      chatAllHint: "Message everyone",
      chatScopeTeam: "Team chat",
      chatScopeAll: "Global chat",
      chatPreviewTagTeam: "Team",
      chatBackToMap: "View map",
      gridToggle: "Coordinate grid",
      startRoleLabel: "Your role",
      roleCop: "Cop",
      roleRobber: "Robber",
      startTitlePolice: "Find the Robbers,\narrest them all!",
      startTitleRobber: "Dodge the Cops,\nrun until the end!",
      startTitlePoliceAccent: "arrest them all!",
      startTitleRobberAccent: "run until the end!",
      startRoleSentence: (role) => `You're a ${role} this round`,
      startMissionPoliceLabel: "Cop team mission",
      startMissionRobberLabel: "Robber team mission",
      startMissionPolice: "Find the Robbers and arrest them all with QR",
      startMissionRobber: "Stay free and keep running until the game ends",
      startWaitCountdownLabel: "Cops move out in",
      startWaitPoliceTitle: "The Robbers are getting away!",
      startWaitRobberTitle: "Get away from the Cops!",
      startGuideLabel: "Game guide",
      startRulesCounter: (current, total) => `Game guide ${current}/${total}`,
      startRuleQrArrest: "Scan a Robber's QR to arrest them",
      startRulePing: "Long-press the map to drop a ping for your team",
      startRuleRobberReveal: (minutes) => `Robber locations are revealed to the Cops every ${minutes} min`,
      startRuleZoneLock: "Your screen locks if you leave the zone",
      startRuleQrCaught: "You're caught when the Cops scan your QR",
      startRuleMyReveal: (minutes) => `Your location is revealed to the Cops every ${minutes} min`,
      startRuleJailbreak: "If caught, you go to Jail. Step outside for 3 seconds to escape",
      startExplainerTapHint: "Tap anywhere to go to the map",
      dispatchGo: "Let's go!",
      gameOverTitle: "Game over!",
      gameOverAllArrested: "All Robbers have been arrested!",
      gameOverTimeUp: "The time limit has expired!",
      mvpTease: "Who's the MVP?!",
      mvpPolice: "Cops team MVP",
      mvpRobber: "Robber team MVP",
      mvpTapContinue: "Tap the screen to see the next result",
      mvpTitle: "Game results",
      mvpPoliceSubtitle: "Top player on the Cops team",
      mvpRobberSubtitle: "Top player on the Robber team",
      labelMvp: "MVP",
      tabResultTeam: "All",
      tabResultMine: "Mine",
      labelNickname: "Nickname",
      labelMyArrestCount: "My arrests",
      labelTeamArrestShare: "Team arrest share",
      labelMyArrestedCount: "Times caught",
      labelFinalStatus: "Final status",
      statusAlive: "Alive",
      zoneDrawHint: "Press and hold the map, then draw",
      chatRoomsEmpty: "No chat rooms yet",
      appIntro: "See the intro again",
      pingFound: "Found",
      pingSuspect: "Suspect",
      qrScanTitle: "Scan the Robber's wanted QR code",
      overlayCurrent: "Currently",
      overlayCount: (n) => `${n} people`,
      escaping: "running away!",
      win: "Win",
      playtime: "Game playtime",
      arrestCount: "Arrest count",
      remainingRobbers: "Remaining Robbers",
      goHome: "Go to home",
      playAgain: "One more time",
      zonePlayground: "Playground",
      zoneJail: "Jail",
      byDistance: "Set by distance",
      byPin: "Set by pins",
      playgroundDesc: "Set up the size of the total game area where the game will take place",
      playgroundPinDesc: "Select the whole area where the game will take place",
      jailDesc: "Set up the location and size of the jail to hold the Robbers",
      jailPinDesc: "Select the jail area to hold the thieves",
      radiusLabel: "Radius",
      radiusValue: (v) => `Radius ${v}`,
      areaLabel: "Area",
      areaValue: (v) => `Area ${v}`,
      clearAllPins: "Clear all",
      done: "Confirm",
      next: "Next",
      confirm: "Confirm",
      basicTitle: "Set up basic information",
      basicHint: "This information is essential for running the game",
      reviewTitle: "Verify final settings",
      reviewHint: "Recommended settings applied. Change anything you like",
      participantsHint: "A minimum of 2 players is required to play the game",
      noShareWarning: "The Robbers' locations will not be shared!",
      policePrefix: "After Robbers start,",
      policeSuffix: "later",
      unitMinutes: "min",
      unitPerson: "people",
      sectionZone: "Game area",
      sectionSettings: "Settings",
      fieldParticipants: "Player count",
      fieldRound: "Game time",
      fieldShare: "Robber location share interval",
      fieldPolice: "Cop start time",
      maxPlayers: (n) => `${n} players`,
      minutesValue: (n) => `${n} min`,
      startGame: "Game start",
      jailOutside: "The jail is out of the playground range",
      communityTitle: "Community",
      scopeAll: "All",
      scopeNearby: "Nearby",
      scopeMine: "My meetups",
      sortLatest: "Latest",
      createPost: "New post",
      comingSoon: "Coming soon",
      statusRecruiting: "Open",
      statusCompleted: "Closed",
      headcount: (c, m) => `${c}/${m}`,
      detailTitle: "Post",
      joinChat: "Join the chat",
      share: "Share",
      commentCount: (n) => `Comments ${n}`,
      commentHint: "Leave a comment",
      communityChatHint: "Send a message",
      systemJoined: (n) => `${n} joined`,
      viewLocation: "View location",
      meetingMembers: (c, m) => `${c}/${m} members`,
      inviteOpened: "The game has started!",
      inviteTitle: (n, r) => `${n} invited you to [${r}]`,
      inviteCodeLine: (c) => `Invite code ${c}`,
      inviteJoin: "Join game",
      inviteDialogTitle: "Game invitation",
      inviteDialogBody: (n) => `${n} invited you\nto a game`,
      inviteDialogCodeLabel: "Room code",
      inviteDialogDecline: "Decline",
      inviteDialogEnter: "Enter",
      qrDisplayTitle: "Wanted QR code",
      qrDisplayMessage: "Please show the QR code to the Cops",
      policeStartCountdown: (t) => `Until Cops start: ${t}`,
      arrestNotice: (p, r) => `@icon_police [${p}] arrested @icon_robber [${r}]!`,
      settingsTitle: "Settings",
      profileIconLabel: "Profile icon",
      sectionAccount: "Account",
      sectionApp: "App settings",
      sectionGuide: "Guide",
      sectionEtc: "Others",
      changeNickname: "Change nickname",
      myScraps: "My scraps",
      gameNotification: "Game notifications",
      gameNotificationDesc: "Configure notifications for events occurring during the game",
      communityNotification: "Community notifications",
      communityNotificationDesc:
        "Get push alerts for comments, replies, and chats. Your inbox keeps them even when this is off",
      generalNotification: "Notification",
      generalNotificationHighlight: "In-game notifications",
      generalNotificationDetail: "Configure all notifications sent by the app including",
      languageLabel: "Language",
      languageSystem: "System",
      locationPermission: "Manage location permissions",
      locationPermissionDesc: "You can change location permissions in device settings",
      appVersionLabel: "App version",
      bugReport: "Bug report",
      openSourceLicenses: "Open source licenses",
      agreements: "Terms and policies",
      logout: "Sign out",
      deleteAccount: "Delete account",
      snsPrompt: "Curious about more updates? 👀",
      modeTitle: "Which mode do you want to play?",
      modeHint: "Each mode has different rules",
      modeNameClassic: "Cops and Robbers",
      modeNameTag: "Hide and Seek",
      modeNameZombie: "Zombie",
      modeDescClassic: "Caught players are locked in jail",
      modeDescTag: "No jail, getting caught ends it right away",
      modeDescZombie: "Get caught and you join the Zombies",
      rowMode: "Mode",
      createConfirmTitle: "Create this room?",
      createConfirmMessage: "Did you check the mode and details?\nThe room will use the current settings",
      createConfirmAction: "Create",
      fieldStartZombies: "Starting zombies",
      startZombieRange: (max) => `Starting zombies can be set from 1 to ${max}`,
      lobbyZombieTitle: "Zombies",
      lobbyZombieRandom: (n) => `${n} picked at random at start`,
      lobbyZombieWho: "Who will it be?",
      lobbyParticipants: "Players",
      tapeTop: "Someone's infected",
      tapeBottom: "Everyone, take cover",
      radio: "Radio",
      radioBeta: "Beta",
      radioDesc: "Hold the button to talk",
      radioSpeaking: (nickname) => `${nickname} on radio`,
      menuChat: "Chat",
    },
    modes: {
      tag: {
        teamPolice: "Seeker team",
        teamRobber: "Hider team",
        roleCop: "Seeker",
        roleRobber: "Hider",
        startDialogPolice: (n) => `Seekers: ${n}`,
        startDialogRobber: (n) => `Hiders: ${n}`,
        revealCountdown: (formatted) => `Until next Hider location reveal: ${formatted}`,
        menuArrest: "Catch",
        startTitlePolice: "Find the Hiders,\ncatch them all!",
        startTitleRobber: "Dodge the Seekers,\nhide until the end!",
        startTitlePoliceAccent: "catch them all!",
        startMissionPoliceLabel: "Seeker team mission",
        startMissionRobberLabel: "Hider team mission",
        startMissionPolice: "Find the Hiders and catch them all with QR",
        startWaitCountdownLabel: "Seekers move out in",
        startWaitPoliceTitle: "The Hiders are hiding!",
        startWaitRobberTitle: "Get away from the Seekers!",
        startRuleQrArrest: "Scan a Hider's QR to catch them",
        startRuleRobberReveal: (minutes) => `Hider locations are revealed to the Seekers every ${minutes} min`,
        startRuleQrCaught: "You're caught when the Seekers scan your QR",
        startRuleMyReveal: (minutes) => `Your location is revealed to the Seekers every ${minutes} min`,
        gameOverAllArrested: "All Hiders have been caught!",
        mvpPolice: "Seeker team MVP",
        mvpRobber: "Hider team MVP",
        mvpPoliceSubtitle: "Top player on the Seeker team",
        mvpRobberSubtitle: "Top player on the Hider team",
        labelMyArrestCount: "My catches",
        labelTeamArrestShare: "Team catch contribution",
        qrScanTitle: "Scan the Hider's QR code",
        arrestCount: "Catch count",
        remainingRobbers: "Remaining Hiders",
        noShareWarning: "The Hiders' locations will not be shared!",
        policePrefix: "After Hiders start,",
        fieldShare: "Hider location share interval",
        fieldPolice: "Seeker start time",
        qrDisplayMessage: "Please show the QR code to the Seeker",
        policeStartCountdown: (formatted) => `Until Seekers start: ${formatted}`,
        arrestNotice: (policeNickname, robberNickname) => `@icon_police [${policeNickname}] caught @icon_robber [${robberNickname}]!`,
      },
      zombie: {
        teamPolice: "Zombie team",
        teamRobber: "Survivor team",
        roleCop: "Zombie",
        roleRobber: "Survivor",
        startDialogPolice: (n) => `Zombies: ${n}`,
        startDialogRobber: (n) => `Survivors: ${n}`,
        revealCountdown: (formatted) => `Until next location reveal: ${formatted}`,
        menuArrest: "Infect",
        startTitlePolice: "Find the Survivors,\ninfect them all!",
        startTitleRobber: "Dodge the Zombies,\nsurvive until the end!",
        startTitlePoliceAccent: "infect them all!",
        startTitleRobberAccent: "survive until the end!",
        startRoleSentence: (role) => `You're a ${role} this round`,
        startMissionPoliceLabel: "Zombie team mission",
        startMissionRobberLabel: "Survivor team mission",
        startMissionPolice: "Find the Survivors and infect them all with QR",
        startMissionRobber: "Dodge the Zombies and survive until the game ends",
        startWaitCountdownLabel: "Zombies move out in",
        startWaitPoliceTitle: "The Survivors are getting away!",
        startWaitRobberTitle: "Get away from the Zombies!",
        startRuleQrArrest: "Scan a Survivor's QR to infect them",
        startRuleRobberReveal: (minutes) => `Locations are revealed every ${minutes} min, and Survivors appear once they're in your vision`,
        startRuleQrCaught: "You're infected when a Zombie scans your QR",
        startRuleMyReveal: (minutes) => `Locations are revealed every ${minutes} min, and Zombies appear once they're in your vision`,
        gameOverAllArrested: "All Survivors have been infected!",
        mvpPolice: "Zombie team MVP",
        mvpRobber: "Survivor team MVP",
        mvpPoliceSubtitle: "Top player on the Zombie team",
        mvpRobberSubtitle: "Top player on the Survivor team",
        labelMyArrestCount: "My infections",
        labelTeamArrestShare: "Team infection contribution",
        qrScanTitle: "Scan the Survivor's QR code",
        arrestCount: "Infection count",
        remainingRobbers: "Remaining Survivors",
        noShareWarning: "Locations will not be shared!",
        policePrefix: "After Survivors start,",
        fieldShare: "Location share interval",
        fieldPolice: "Zombie start time",
        qrDisplayMessage: "Show your QR code to the Zombie",
        policeStartCountdown: (formatted) => `Until Zombies start: ${formatted}`,
        arrestNotice: (policeNickname, robberNickname) => `@icon_police [${policeNickname}] infected @icon_robber [${robberNickname}]!`,
      },
    },
    themeHint: "Switch the theme to play the other side",
    fullscreenCta: "Go fullscreen",
    fullscreenExit: "Exit fullscreen",
    scenes: {
      home: {
        id: "home",
        title: "Home",
        intro: "This is the app's first screen. A friend is waiting - let's join their room.",
        tasks: [{ id: "home-join", label: "Tap Join room" }],
      },
      join: {
        id: "join",
        title: "Join a room",
        intro: "The code from your friend is already filled in.",
        tasks: [{ id: "join-code", label: "Tap Join" }],
      },
      waiting: {
        id: "waiting",
        title: "Waiting room",
        intro: "This is where everyone gathers. Switch teams any time before the host starts.",
        tasks: [
          { id: "waiting-team", label: "Tap the swap slot on the cop team" },
        ],
      },
      ingame: {
        id: "ingame",
        title: "The chase",
        intro: "The robber's location drops as footprints. Time to hunt.",
        tasks: [
          { id: "ingame-footprint", label: "Tap a footprint to check the trail" },
          { id: "ingame-ping", label: "Long-press the map to drop a ping" },
          { id: "ingame-chat", label: "Share your plan in team chat" },
          { id: "ingame-radio", label: "Hold the radio button and talk" },
          { id: "ingame-arrest", label: "Tap the robber to make the arrest" },
        ],
      },
      victory: {
        id: "victory",
        title: "Arrested",
        intro: "In the real game, you earn this moment on foot.",
        tasks: [],
      },
      community: {
        id: "community",
        title: "Community",
        intro: "Where neighborhood meetups gather. Pick a post you like.",
        tasks: [{ id: "community-open", label: "Tap the first post" }],
      },
      my: {
        id: "my",
        title: "My Page",
        intro: "Your profile and settings live here. Something is hidden, too.",
        tasks: [
          { id: "my-icon", label: "Change your profile icon" },
          { id: "my-version", label: "Tap the app version five times" },
        ],
      },
      homeCreate: {
        id: "homeCreate",
        title: "Home",
        intro: "This time, you're the host.",
        tasks: [{ id: "create-start", label: "Tap Create room" }],
      },
      createMode: {
        id: "createMode",
        title: "Pick a mode",
        intro: "Hide and Seek and Zombie are here, too. Each one plays differently.",
        tasks: [
          { id: "create-mode", label: "Pick a mode, then tap Next" },
        ],
      },
      createZone: {
        id: "createZone",
        title: "Playground",
        intro: "Pick where the game happens. You can also draw it with pins.",
        tasks: [{ id: "create-zone", label: "Adjust the radius, then tap Confirm" }],
      },
      createJail: {
        id: "createJail",
        title: "Jail",
        intro: "Where caught robbers go. It has to fit inside the playground.",
        tasks: [{ id: "create-jail", label: "Place the jail, then tap Confirm" }],
      },
      createBasic: {
        id: "createBasic",
        title: "Edit a setting",
        intro: "Change the number on the keypad. The chips above add fast.",
        tasks: [],
      },
      createConfirm: {
        id: "createConfirm",
        title: "Final check",
        intro: "Recommended values are already in. Tap only the rows you want to change.",
        tasks: [
          { id: "create-shrink", label: "Turn on Shrinking area" },
          { id: "create-radio", label: "Turn on Radio, too" },
          { id: "create-confirm", label: "Tap Create room" },
        ],
      },
      hostWaiting: {
        id: "hostWaiting",
        title: "Host's room",
        intro: "Friends are joining. Start as soon as everyone's in.",
        tasks: [{ id: "host-start", label: "Tap Game start and check both teams" }],
      },
      homeCommunity: {
        id: "homeCommunity",
        title: "Home",
        intro: "This time, let's find people to run with.",
        tasks: [{ id: "community-tab", label: "Tap the Community tab below" }],
      },
      communityDetail: {
        id: "communityDetail",
        title: "Post",
        intro: "Everything about the meetup at a glance.",
        tasks: [
          { id: "detail-like", label: "Tap the like button" },
          { id: "detail-join", label: "Tap Join the chat" },
        ],
      },
      communityChat: {
        id: "communityChat",
        title: "Meetup chat",
        intro: "The host is waiting for you.",
        tasks: [
          { id: "chat-send", label: "Send your hello with the send button" },
          { id: "chat-invite", label: "Tap Join game on the invite card" },
        ],
      },
      waitingRobber: {
        id: "waitingRobber",
        title: "Waiting room",
        intro: "This round, you're a robber. The host is about to start.",
        tasks: [],
      },
      ingameRobber: {
        id: "ingameRobber",
        title: "The getaway",
        intro: "The cops start soon. Your location drops as footprints at intervals.",
        tasks: [
          { id: "robber-qr", label: "Open My QR from the center menu" },
          { id: "robber-ping", label: "Long-press the map to ping the cops" },
          { id: "robber-chat", label: "Tell your team what's happening in chat" },
        ],
      },
      victoryRobber: {
        id: "victoryRobber",
        title: "Survived",
        intro: "In the real game, you defend this moment on foot.",
        tasks: [],
      },
      ingameTag: {
        id: "ingameTag",
        title: "Hide and Seek",
        intro: "The Hiders' location drops as footprints. Time to find them.",
        tasks: [
          { id: "ingame-footprint", label: "Tap a footprint to check the trail" },
          { id: "ingame-ping", label: "Long-press the map to drop a ping" },
          { id: "ingame-chat", label: "Share your plan in team chat" },
          { id: "ingame-radio", label: "Hold the radio button and talk" },
          { id: "ingame-arrest", label: "Tap the Hider to catch them" },
        ],
      },
      ingameHider: {
        id: "ingameHider",
        title: "Stay hidden",
        intro: "The Seekers start soon. Your location drops as footprints at intervals.",
        tasks: [
          { id: "robber-qr", label: "Open My QR from the center menu" },
          { id: "robber-ping", label: "Press and hold a spot on the map to mark a Seeker's location" },
          { id: "robber-chat", label: "Tell your team what's happening in chat" },
        ],
      },
      victoryTag: {
        id: "victoryTag",
        title: "You caught all the Hiders",
        intro: "In the real game, you earn this moment on foot.",
        tasks: [],
      },
      victoryHider: {
        id: "victoryHider",
        title: "You stayed hidden",
        intro: "In the real game, you defend this moment on foot.",
        tasks: [],
      },
      waitingZombie: {
        id: "waitingZombie",
        title: "Waiting room",
        intro: "The Zombie is drawn when the game starts. It could be anyone.",
        tasks: [],
      },
      ingameZombie: {
        id: "ingameZombie",
        title: "Infect the Survivors",
        intro: "The fog has closed in. Look for a Survivor nearby.",
        tasks: [
          { id: "zombie-infect", label: "Tap a Survivor who gets close to infect them" },
          { id: "zombie-last", label: "The fog has closed in. Find and infect the last Survivor" },
        ],
      },
      ingameSurvivor: {
        id: "ingameSurvivor",
        title: "Hold out in the fog",
        intro: "The fog lifts as teammates get infected. Last to the end and you win.",
        tasks: [
          { id: "robber-ping", label: "The fog hides everything far away. Long-press the map to drop a ping" },
          { id: "robber-qr", label: "Open My QR from the center menu" },
        ],
      },
      victoryZombie: {
        id: "victoryZombie",
        title: "Everyone infected",
        intro: "In the real game, you earn this moment on foot.",
        tasks: [],
      },
      victorySurvivor: {
        id: "victorySurvivor",
        title: "You made it",
        intro: "In the real game, you defend this moment on foot.",
        tasks: [],
      },
    },
    courses: [
      {
        id: "police",
        title: "Play as Cop",
        stage: {
          h1: ["A robber is", "on the run"],
          lead: "Chase them down right here - no install needed. Follow the speech bubble and the arrest is minutes away.",
        },
        steps: [
          { label: "Join a friend's room", short: "Join", scenes: ["home", "join"] },
          { label: "Switch to the cop team", short: "Team", scenes: ["waiting"] },
          { label: "Follow footprints, chase the robber", short: "Chase", scenes: ["ingame"] },
          { label: "Make the arrest, get your record", short: "Arrest", scenes: ["victory"] },
        ],
        finish: "victory",
      },
      {
        id: "robber",
        title: "Play as Robber",
        stage: {
          h1: ["The cops are", "closing in"],
          lead: "Make your getaway right here - no install needed. Stay uncaught to the end and the win is yours.",
        },
        steps: [
          { label: "Join a friend's room", short: "Join", scenes: ["home", "join"] },
          { label: "Wait on the robber team", short: "Lobby", scenes: ["waitingRobber"] },
          { label: "Run while hiding your footprints", short: "Run", scenes: ["ingameRobber"] },
          { label: "Survive to the end and win", short: "Survive", scenes: ["victoryRobber"] },
        ],
        finish: "victoryRobber",
      },
      {
        id: "survivor",
        title: "Play as a Survivor",
        stage: {
          h1: ["Zombies are out", "there in the fog"],
          lead: "Try escaping the Zombies without downloading the app. If even one Survivor makes it to the end, the Survivors win.",
        },
        steps: [
          { label: "Join a friend's room", short: "Join", scenes: ["home", "join"] },
          { label: "Wait to see who starts out as a Zombie", short: "Lobby", scenes: ["waitingZombie"] },
          { label: "Dodge Zombies in the fog", short: "Run", scenes: ["ingameSurvivor"] },
          { label: "Survive until time runs out", short: "Survive", scenes: ["victorySurvivor"] },
        ],
        finish: "victorySurvivor",
      },
      {
        id: "zombie",
        title: "Play as a Zombie",
        stage: {
          h1: ["This round,", "you're the Zombie"],
          lead: "Try chasing Survivors without downloading the app. Everyone you infect joins your team.",
        },
        steps: [
          { label: "Join a friend's room", short: "Join", scenes: ["home", "join"] },
          { label: "Wait to see who starts out as a Zombie", short: "Lobby", scenes: ["waitingZombie"] },
          { label: "Find and infect Survivors", short: "Chase", scenes: ["ingameZombie"] },
          { label: "Infect everyone and win", short: "Win", scenes: ["victoryZombie"] },
        ],
        finish: "victoryZombie",
      },
      {
        id: "create",
        title: "Play as Host",
        stage: {
          h1: ["Tonight's game", "starts with you"],
          lead: "Choose a mode, set the play area, and invite your friends.",
        },
        steps: [
          { label: "Pick a game mode", short: "Mode", scenes: ["homeCreate", "createMode"] },
          { label: "Set the play area", short: "Zone", scenes: ["createZone", "createJail"] },
          { label: "Turn on the shrinking zone and the radio", short: "Rules", scenes: ["createConfirm", "createBasic"] },
          { label: "Start once everyone's in", short: "Start", scenes: ["hostWaiting"] },
        ],
        finish: [
          "ingame",
          "ingameRobber",
          "ingameTag",
          "ingameHider",
          "ingameZombie",
          "ingameSurvivor",
        ],
      },
      {
        id: "community",
        title: "Join a meetup",
        stage: {
          h1: ["Your next crew", "is right here"],
          lead: "Pick a post you like and just say hi. When the invite arrives, you're in.",
        },
        steps: [
          {
            label: "Pick a post in Community",
            short: "Browse",
            scenes: ["homeCommunity", "community"],
          },
          { label: "Read the post, join the chat", short: "Post", scenes: ["communityDetail"] },
          { label: "Say hi and get invited", short: "Chat", scenes: ["communityChat"] },
          { label: "Enter the room with the code", short: "Join", scenes: ["waiting"] },
        ],
        finish: "waiting",
      },
    ],
    chatScript: {
      opener: "Saw footprints near the north gate!",
      reply: "Copy that, I'll cover the east side!",
    },
    robberChatScript: {
      opener: "Two cops just headed for the north gate!",
      reply: "Got it, I'll loop around the park!",
    },
    myLocation: "My location",
    caught: { classic: "Arrested!", tag: "Caught!", zombie: "Infected!" },
    community: {
      posts: [
        {
          status: "recruiting",
          title: "Tag at Central Park, 4 PM",
          location: "Upper West Side",
          meetingAt: "9/5 (Sat) 16:00",
          headcount: [3, 8],
          likes: 12,
          scraps: 4,
        },
        {
          status: "recruiting",
          title: "Night tag at Brooklyn Bridge Park",
          location: "DUMBO, Brooklyn",
          meetingAt: "9/6 (Sun) 19:30",
          headcount: [5, 10],
          likes: 8,
          scraps: 2,
        },
        {
          status: "completed",
          title: "After-work round, beginners welcome",
          location: "Riverside Park",
          meetingAt: "9/3 (Thu) 19:00",
          headcount: [10, 10],
          likes: 21,
          scraps: 7,
        },
      ],
      detail: {
        content:
          "We're playing cops and robbers at Central Park on Saturday afternoon. Meet by the fountain at the main entrance - we'll set the zone and start right away. Just install the app and we'll walk you through the rest. First-timers welcome!",
        comments: [
          {
            name: "RunningCheetah22",
            text: "Is it okay if it's my first time?",
            time: "09/02 14:10",
            profile: 1,
          },
          {
            name: "TownSheriff",
            text: "Of course! We'll go over the rules when we meet",
            time: "09/02 14:32",
            profile: 2,
          },
        ],
      },
      chat: {
        host: "TownSheriff",
        opener: "Welcome! See you Saturday at 4 by the fountain",
        draft: "Hi! I'll be there on Saturday",
        reply: "Great! Let's open a practice round right now",
      },
    },
  },
  ja: {
    app: {
      logo: "/demo/app_logo_ja.svg",
      welcome: "誰がぼくのチーズを\n盗んだの!!!!🧀",
      createRoom: "ルーム作成",
      joinRoom: "待機室に参加する",
      joinTitle: "待機室に参加する",
      joinHint: "招待コードを入力してください",
      close: "閉じる",
      join: "参加する",
      teamPolice: "警察チーム",
      teamRobber: "泥棒チーム",
      personCount: (n) => `${n}人`,
      startDialogTitle: "ゲームを開始しますか？",
      startDialogPolice: (n) => `警察${n}人`,
      startDialogRobber: (n) => `泥棒${n}人`,
      shrinkTitle: "エリア縮小",
      shrinkDescOff: "エリアが少しずつ狭まります",
      shrinkDescOn: (a, b) => `${a} → ${b}まで縮小`,
      shrinkLockTooSmall: "エリアが小さくて使えません",
      shrinkLockNotCircle: "円形エリアのみ使えます",
      shrinkNotice: (n) => `エリアが狭くなりました (${n}/4)`,
      shrinkFinalNotice: "最後のエリアです。これ以上狭くなりません",
      revealShrinkCountdown: (r, k) => `位置公開 ${r} | 縮小 ${k}`,
      menuOpen: "メニューを開く",
      menuClose: "メニューを閉じる",
      menuGrid: "座標",
      menuParticipants: "参加者",
      menuArrest: "逮捕",
      menuMyQr: "マイQR",
      leaveRoomTitle: "待機室から退室しますか",
      leaveRoomMessage: "退室すると、再度招待コードを入力する必要があります",
      leaveGameTitle: "ゲームから退場しますか",
      leaveGameMessage: "進行中のゲームから退場します",
      leave: "退室",
      navHome: "ホーム",
      navCommunity: "コミュニティ",
      navMy: "マイページ",
      revealCountdown: (t) => `次の泥棒の位置公開まで ${t}`,
      chatTeamHint: "チームにメッセージを送る",
      chatAllHint: "全員にメッセージを送る",
      chatScopeTeam: "チームチャット",
      chatScopeAll: "全体チャット",
      chatPreviewTagTeam: "チーム",
      chatBackToMap: "マップへ",
      gridToggle: "座標グリッド",
      startRoleLabel: "あなたの役割",
      roleCop: "警察",
      roleRobber: "泥棒",
      startTitlePolice: "泥棒を見つけて\n全員逮捕しよう!",
      startTitleRobber: "警察をかわして\n最後まで逃げ切ろう!",
      startTitlePoliceAccent: "全員逮捕しよう!",
      startTitleRobberAccent: "最後まで逃げ切ろう!",
      startRoleSentence: (role) => `このラウンドは${role}です`,
      startMissionPoliceLabel: "警察チームのミッション",
      startMissionRobberLabel: "泥棒チームのミッション",
      startMissionPolice: "泥棒を見つけてQRで全員逮捕しましょう",
      startMissionRobber: "ゲームが終わるまで捕まらずに逃げ切りましょう",
      startWaitCountdownLabel: "警察出動まで",
      startWaitPoliceTitle: "泥棒が逃げています！",
      startWaitRobberTitle: "警察から離れましょう！",
      startGuideLabel: "ゲーム案内",
      startRulesCounter: (current, total) => `ゲーム案内 ${current}/${total}`,
      startRuleQrArrest: "泥棒のQRをスキャンすると逮捕できます",
      startRulePing: "地図を長押しするとピンで味方に知らせられます",
      startRuleRobberReveal: (minutes) => `泥棒の位置は${minutes}分ごとに警察に公開されます`,
      startRuleZoneLock: "エリア外に出ると画面がロックされます",
      startRuleQrCaught: "警察にQRをスキャンされると捕まります",
      startRuleMyReveal: (minutes) => `あなたの位置は${minutes}分ごとに警察に公開されます`,
      startRuleJailbreak: "捕まると牢屋に入り、外に出て3秒たつと脱獄できます",
      startExplainerTapHint: "画面をタップすると地図に移動します",
      dispatchGo: "いくぞ！",
      gameOverTitle: "ゲーム終了！",
      gameOverAllArrested: "泥棒が全員逮捕されました！",
      gameOverTimeUp: "制限時間が終了しました！",
      mvpTease: "MVPは誰だ!?",
      mvpPolice: "警察チームMVP",
      mvpRobber: "泥棒チームMVP",
      mvpTapContinue: "画面をタップして次の結果を見る",
      mvpTitle: "ゲーム結果",
      mvpPoliceSubtitle: "警察チームで一番の活躍",
      mvpRobberSubtitle: "泥棒チームで一番の活躍",
      labelMvp: "MVP",
      tabResultTeam: "全体",
      tabResultMine: "個人",
      labelNickname: "ニックネーム",
      labelMyArrestCount: "私の逮捕回数",
      labelTeamArrestShare: "チーム逮捕貢献度",
      labelMyArrestedCount: "捕まった回数",
      labelFinalStatus: "終了時の状態",
      statusAlive: "生存",
      zoneDrawHint: "地図を長押ししたまま描いてください",
      chatRoomsEmpty: "参加中のチャットルームはありません",
      appIntro: "アプリ紹介をもう一度見る",
      pingFound: "発見",
      pingSuspect: "疑い",
      qrScanTitle: "泥棒の指名手配QRをスキャンしてください",
      overlayCurrent: "現在",
      overlayCount: (n) => `${n}人`,
      escaping: "逃走中！",
      win: "勝利",
      playtime: "ゲーム進行時間",
      arrestCount: "逮捕回数",
      remainingRobbers: "残りの泥棒",
      goHome: "ホームへ",
      playAgain: "もう一度",
      zonePlayground: "プレイグラウンド",
      zoneJail: "牢屋",
      byDistance: "距離で設定",
      byPin: "ピンで設定",
      playgroundDesc: "ゲームを行うエリア全体の大きさを設定します",
      playgroundPinDesc: "ゲームを行うエリア全体を選択します",
      jailDesc: "泥棒を拘束しておく牢屋の位置と大きさを設定します",
      jailPinDesc: "泥棒を拘束しておく牢屋エリアを選択します",
      radiusLabel: "半径",
      radiusValue: (v) => `半径 ${v}`,
      areaLabel: "面積",
      areaValue: (v) => `面積 ${v}`,
      clearAllPins: "すべて解除",
      done: "完了",
      next: "次へ",
      confirm: "確認",
      basicTitle: "基本情報を設定します",
      basicHint: "ゲームを進行する際、必ず必要な情報です",
      reviewTitle: "最終設定を確認します",
      reviewHint: "おすすめの設定を適用しました。自由に変更できます",
      participantsHint: "最低2人からゲームの進行が可能です",
      noShareWarning: "泥棒の位置が公開されません！",
      policePrefix: "泥棒スタートから",
      policeSuffix: "後",
      unitMinutes: "分",
      unitPerson: "人",
      sectionZone: "エリア",
      sectionSettings: "設定",
      fieldParticipants: "参加人数",
      fieldRound: "ゲーム時間",
      fieldShare: "泥棒の位置公開間隔",
      fieldPolice: "警察スタート時間",
      maxPlayers: (n) => `${n}人`,
      minutesValue: (n) => `${n}分`,
      startGame: "ゲーム開始",
      jailOutside: "牢屋がプレイグラウンドの範囲を超えています",
      communityTitle: "コミュニティ",
      scopeAll: "すべて",
      scopeNearby: "近所",
      scopeMine: "マイ募集",
      sortLatest: "新着順",
      createPost: "募集を作成",
      comingSoon: "準備中です",
      statusRecruiting: "募集中",
      statusCompleted: "締切",
      headcount: (c, m) => `${c}/${m}人`,
      detailTitle: "募集",
      joinChat: "チャットに参加する",
      share: "共有",
      commentCount: (n) => `コメント ${n}`,
      commentHint: "コメントを残してみましょう",
      communityChatHint: "メッセージを送る",
      systemJoined: (n) => `${n}さんが参加しました`,
      viewLocation: "場所を見る",
      meetingMembers: (c, m) => `現在 ${c}/${m}名`,
      inviteOpened: "ゲームが始まりました!",
      inviteTitle: (n, r) => `${n}さんが[${r}]部屋に招待しました`,
      inviteCodeLine: (c) => `招待コード ${c}`,
      inviteJoin: "ゲームに参加",
      inviteDialogTitle: "ゲーム招待状",
      inviteDialogBody: (n) => `${n}さんが\nゲームに招待しました`,
      inviteDialogCodeLabel: "ルームコード",
      inviteDialogDecline: "拒否",
      inviteDialogEnter: "入場",
      qrDisplayTitle: "指名手配QR",
      qrDisplayMessage: "警察にQRコードを見せてください",
      policeStartCountdown: (t) => `警察開始まで ${t}`,
      arrestNotice: (p, r) => `@icon_police [${p}]が@icon_robber [${r}]を逮捕しました!`,
      settingsTitle: "設定",
      profileIconLabel: "プロフィールアイコン",
      sectionAccount: "アカウント",
      sectionApp: "アプリ設定",
      sectionGuide: "利用案内",
      sectionEtc: "その他",
      changeNickname: "ニックネーム変更",
      myScraps: "マイスクラップ",
      gameNotification: "ゲーム通知",
      gameNotificationDesc: "ゲーム進行中に発生するイベントの通知を設定します",
      communityNotification: "コミュニティ通知",
      communityNotificationDesc:
        "コメント・返信・チャットのプッシュ通知を受け取ります。オフにしても通知ボックスには残ります",
      generalNotification: "通知",
      generalNotificationHighlight: "ゲーム中通知",
      generalNotificationDetail: "を含む、アプリから送信されるすべての通知を設定します",
      languageLabel: "言語",
      languageSystem: "システム",
      locationPermission: "位置情報の権限管理",
      locationPermissionDesc: "端末の設定で位置情報の権限を変更できます",
      appVersionLabel: "アプリバージョン",
      bugReport: "バグ報告",
      openSourceLicenses: "オープンソースライセンス",
      agreements: "利用規約とポリシー",
      logout: "ログアウト",
      deleteAccount: "退会",
      snsPrompt: "もっと最新情報が気になるなら 👀",
      modeTitle: "どのモードで遊びますか？",
      modeHint: "モードごとにルールが違います",
      modeNameClassic: "警察と泥棒",
      modeNameTag: "かくれんぼ",
      modeNameZombie: "ゾンビ",
      modeDescClassic: "捕まると牢屋に入れられます",
      modeDescTag: "牢屋なし、捕まったらすぐ終わりです",
      modeDescZombie: "捕まるとゾンビになって一緒に追いかけます",
      rowMode: "モード",
      createConfirmTitle: "このルームを作りますか？",
      createConfirmMessage: "ゲームモードと詳細設定を確認しましたか？\n今の設定のままルームを作ります",
      createConfirmAction: "作る",
      fieldStartZombies: "最初のゾンビ数",
      startZombieRange: (max) => `最初のゾンビ数は1人から${max}人まで設定できます`,
      lobbyZombieTitle: "ゾンビ",
      lobbyZombieRandom: (n) => `開始時にランダムで${n}人`,
      lobbyZombieWho: "誰になる？",
      lobbyParticipants: "参加者",
      tapeTop: "感染者が出ました",
      tapeBottom: "すぐに避難して",
      radio: "無線",
      radioBeta: "Beta",
      radioDesc: "ボタンを長押ししている間話せます",
      radioSpeaking: (nickname) => `${nickname} 無線中`,
      menuChat: "チャット",
    },
    modes: {
      tag: {
        teamPolice: "鬼チーム",
        teamRobber: "隠れる人チーム",
        roleCop: "鬼",
        roleRobber: "隠れる人",
        startDialogPolice: (n) => `鬼${n}人`,
        startDialogRobber: (n) => `隠れる人${n}人`,
        revealCountdown: (formatted) => `次の隠れる人の位置公開まで ${formatted}`,
        menuArrest: "捕まえる",
        startTitlePolice: "隠れる人を見つけて\n全員捕まえよう!",
        startTitleRobber: "鬼をかわして\n最後まで逃げ切ろう!",
        startTitlePoliceAccent: "全員捕まえよう!",
        startMissionPoliceLabel: "鬼チームのミッション",
        startMissionRobberLabel: "隠れる人チームのミッション",
        startMissionPolice: "隠れる人を見つけてQRで全員捕まえましょう",
        startWaitCountdownLabel: "鬼の出動まで",
        startWaitPoliceTitle: "隠れる人が隠れています！",
        startWaitRobberTitle: "鬼から離れましょう！",
        startRuleQrArrest: "隠れる人のQRをスキャンすると捕まえられます",
        startRuleRobberReveal: (minutes) => `隠れる人の位置は${minutes}分ごとに鬼に公開されます`,
        startRuleQrCaught: "鬼にQRをスキャンされると捕まります",
        startRuleMyReveal: (minutes) => `あなたの位置は${minutes}分ごとに鬼に公開されます`,
        gameOverAllArrested: "隠れる人が全員捕まりました！",
        mvpPolice: "鬼チームMVP",
        mvpRobber: "隠れる人チームMVP",
        mvpPoliceSubtitle: "鬼チームで一番の活躍",
        mvpRobberSubtitle: "隠れる人チームで一番の活躍",
        labelMyArrestCount: "私が捕まえた回数",
        labelTeamArrestShare: "チーム捕獲貢献度",
        qrScanTitle: "隠れる人のQRをスキャンしてください",
        arrestCount: "捕まえた回数",
        remainingRobbers: "残りの隠れる人",
        noShareWarning: "隠れる人の位置が公開されません！",
        policePrefix: "隠れる人のスタートから",
        fieldShare: "隠れる人の位置公開間隔",
        fieldPolice: "鬼のスタート時間",
        qrDisplayMessage: "鬼にQRコードを見せてください",
        policeStartCountdown: (formatted) => `鬼の開始まで ${formatted}`,
        arrestNotice: (policeNickname, robberNickname) => `@icon_police [${policeNickname}]が@icon_robber [${robberNickname}]を捕まえました!`,
      },
      zombie: {
        teamPolice: "ゾンビチーム",
        teamRobber: "生存者チーム",
        roleCop: "ゾンビ",
        roleRobber: "生存者",
        startDialogPolice: (n) => `ゾンビ${n}人`,
        startDialogRobber: (n) => `生存者${n}人`,
        revealCountdown: (formatted) => `次の位置公開まで ${formatted}`,
        menuArrest: "感染させる",
        startTitlePolice: "生存者を見つけて\n全員感染させよう!",
        startTitleRobber: "ゾンビをかわして\n最後まで生き残ろう!",
        startTitlePoliceAccent: "全員感染させよう!",
        startTitleRobberAccent: "最後まで生き残ろう!",
        startRoleSentence: (role) => `このラウンドは${role}です`,
        startMissionPoliceLabel: "ゾンビチームのミッション",
        startMissionRobberLabel: "生存者チームのミッション",
        startMissionPolice: "生存者を見つけてQRで全員感染させましょう",
        startMissionRobber: "ゲームが終わるまでゾンビから逃げ切りましょう",
        startWaitCountdownLabel: "ゾンビの出動まで",
        startWaitPoliceTitle: "生存者が逃げています！",
        startWaitRobberTitle: "ゾンビから離れましょう！",
        startRuleQrArrest: "生存者のQRをスキャンすると感染させられます",
        startRuleRobberReveal: (minutes) => `位置は${minutes}分ごとに公開され、生存者は視界に入ると見えます`,
        startRuleQrCaught: "ゾンビにQRをスキャンされると感染します",
        startRuleMyReveal: (minutes) => `位置は${minutes}分ごとに公開され、ゾンビは視界に入ると見えます`,
        gameOverAllArrested: "生存者が全員感染しました！",
        mvpPolice: "ゾンビチームMVP",
        mvpRobber: "生存者チームMVP",
        mvpPoliceSubtitle: "ゾンビチームで一番の活躍",
        mvpRobberSubtitle: "生存者チームで一番の活躍",
        labelMyArrestCount: "私が感染させた回数",
        labelTeamArrestShare: "チーム感染貢献度",
        qrScanTitle: "生存者のQRをスキャンしてください",
        arrestCount: "感染させた回数",
        remainingRobbers: "残りの生存者",
        noShareWarning: "位置が公開されません！",
        policePrefix: "生存者のスタートから",
        fieldShare: "位置公開間隔",
        fieldPolice: "ゾンビのスタート時間",
        qrDisplayMessage: "ゾンビにQRコードを見せてください",
        policeStartCountdown: (formatted) => `ゾンビの開始まで ${formatted}`,
        arrestNotice: (policeNickname, robberNickname) => `@icon_police [${policeNickname}]が@icon_robber [${robberNickname}]を感染させました!`,
      },
    },
    themeHint: "テーマを切り替えると反対チームでプレイできます",
    fullscreenCta: "全画面で遊ぶ",
    fullscreenExit: "全画面を閉じる",
    scenes: {
      home: {
        id: "home",
        title: "ホーム",
        intro: "アプリの最初の画面です。友達が待っているので、まずルームに入りましょう。",
        tasks: [{ id: "home-join", label: "「待機室に参加する」をタップ" }],
      },
      join: {
        id: "join",
        title: "ルームに参加",
        intro: "友達から届いたコードが入力済みです。",
        tasks: [{ id: "join-code", label: "「参加する」をタップ" }],
      },
      waiting: {
        id: "waiting",
        title: "待機室",
        intro: "スタート前にみんなが集まる場所です。ホストが始めるまでチームを変えられます。",
        tasks: [
          { id: "waiting-team", label: "警察チームの交代スロットをタップ" },
        ],
      },
      ingame: {
        id: "ingame",
        title: "追いかけっこ",
        intro: "泥棒の位置が定期的に足跡として公開されます。さあ、追いかけましょう。",
        tasks: [
          { id: "ingame-footprint", label: "足跡をタップして確認" },
          { id: "ingame-ping", label: "地図を長押ししてピンを残す" },
          { id: "ingame-chat", label: "チャットで作戦を共有" },
          { id: "ingame-radio", label: "無線ボタンを長押しして話す" },
          { id: "ingame-arrest", label: "泥棒が見えたらタップして逮捕" },
        ],
      },
      victory: {
        id: "victory",
        title: "逮捕成功",
        intro: "実際のゲームでは、自分の足で走ってこの勝利をつかみます。",
        tasks: [],
      },
      community: {
        id: "community",
        title: "コミュニティ",
        intro: "近所の集まりが見つかる場所です。気になる募集を選びましょう。",
        tasks: [{ id: "community-open", label: "一番上の募集をタップ" }],
      },
      my: {
        id: "my",
        title: "マイページ",
        intro: "プロフィールと設定をまとめた画面です。隅に隠し要素もあります。",
        tasks: [
          { id: "my-icon", label: "プロフィールアイコンを変える" },
          { id: "my-version", label: "アプリバージョンを5回タップ" },
        ],
      },
      homeCreate: {
        id: "homeCreate",
        title: "ホーム",
        intro: "今度は自分がホストになる番です。",
        tasks: [{ id: "create-start", label: "「ルーム作成」をタップ" }],
      },
      createMode: {
        id: "createMode",
        title: "モードを選ぶ",
        intro: "かくれんぼとゾンビもあります。モードごとに遊び方が変わります。",
        tasks: [
          { id: "create-mode", label: "遊びたいモードを選んで「次へ」をタップ" },
        ],
      },
      createZone: {
        id: "createZone",
        title: "プレイグラウンド",
        intro: "ゲームの舞台を決めます。ピンで自由に描くこともできます。",
        tasks: [{ id: "create-zone", label: "半径を調整して「完了」をタップ" }],
      },
      createJail: {
        id: "createJail",
        title: "牢屋",
        intro: "捕まった泥棒が入る場所です。プレイグラウンドの中に置きます。",
        tasks: [{ id: "create-jail", label: "牢屋を決めて「完了」をタップ" }],
      },
      createBasic: {
        id: "createBasic",
        title: "設定を変える",
        intro: "キーパッドで数字を変えます。上のボタンで手早く足すこともできます。",
        tasks: [],
      },
      createConfirm: {
        id: "createConfirm",
        title: "最終確認",
        intro: "おすすめの設定が入っています。変えたい項目だけタップすればOKです。",
        tasks: [
          { id: "create-shrink", label: "「エリア縮小」をオンにする" },
          { id: "create-radio", label: "「無線」もオンにする" },
          { id: "create-confirm", label: "「ルーム作成」をタップ" },
        ],
      },
      hostWaiting: {
        id: "hostWaiting",
        title: "ホストの待機室",
        intro: "友達が入ってきています。全員そろったら始められます。",
        tasks: [{ id: "host-start", label: "「ゲーム開始」をタップして両チームの人数を確認" }],
      },
      homeCommunity: {
        id: "homeCommunity",
        title: "ホーム",
        intro: "今度は一緒に走る仲間を探してみましょう。",
        tasks: [{ id: "community-tab", label: "下のコミュニティタブをタップ" }],
      },
      communityDetail: {
        id: "communityDetail",
        title: "募集",
        intro: "集まりの情報がひと目でわかります。",
        tasks: [
          { id: "detail-like", label: "いいねをタップ" },
          { id: "detail-join", label: "「チャットに参加する」をタップ" },
        ],
      },
      communityChat: {
        id: "communityChat",
        title: "募集チャット",
        intro: "ホストが待っています。",
        tasks: [
          { id: "chat-send", label: "送信ボタンであいさつを送る" },
          { id: "chat-invite", label: "招待カードの「ゲームに参加」をタップ" },
        ],
      },
      waitingRobber: {
        id: "waitingRobber",
        title: "待機室",
        intro: "今回は泥棒です。もうすぐホストがゲームを始めます。",
        tasks: [],
      },
      ingameRobber: {
        id: "ingameRobber",
        title: "逃走戦",
        intro: "まもなく警察が出発します。自分の位置は定期的に足跡として公開されます。",
        tasks: [
          { id: "robber-qr", label: "真ん中のメニューから「マイQR」を開く" },
          { id: "robber-ping", label: "地図を長押しして警察の位置にピンを残す" },
          { id: "robber-chat", label: "チャットでチームに状況を共有" },
        ],
      },
      victoryRobber: {
        id: "victoryRobber",
        title: "逃げ切って勝利",
        intro: "実際のゲームでは、自分の足で走って最後まで逃げ切ります。",
        tasks: [],
      },
      ingameTag: {
        id: "ingameTag",
        title: "かくれんぼ",
        intro: "隠れる人の位置が定期的に足跡として公開されます。さあ、探しましょう。",
        tasks: [
          { id: "ingame-footprint", label: "足跡をタップして確認" },
          { id: "ingame-ping", label: "地図を長押ししてピンを残す" },
          { id: "ingame-chat", label: "チャットで作戦を共有" },
          { id: "ingame-radio", label: "無線ボタンを長押しして話す" },
          { id: "ingame-arrest", label: "隠れる人が見えたらタップして捕まえる" },
        ],
      },
      ingameHider: {
        id: "ingameHider",
        title: "隠れきる",
        intro: "まもなく鬼が出発します。自分の位置は定期的に足跡として公開されます。",
        tasks: [
          { id: "robber-qr", label: "真ん中のメニューから「マイQR」を開く" },
          { id: "robber-ping", label: "地図を長押しして鬼の位置にピンを残す" },
          { id: "robber-chat", label: "チャットでチームに状況を共有" },
        ],
      },
      victoryTag: {
        id: "victoryTag",
        title: "全員捕まえた",
        intro: "実際のゲームでは、自分の足で走ってこの勝利をつかみます。",
        tasks: [],
      },
      victoryHider: {
        id: "victoryHider",
        title: "隠れきった",
        intro: "実際のゲームでは、自分の足で走って最後まで逃げ切ります。",
        tasks: [],
      },
      waitingZombie: {
        id: "waitingZombie",
        title: "待機室",
        intro: "ゾンビはゲーム開始のときに決まります。誰になるかはわかりません。",
        tasks: [],
      },
      ingameZombie: {
        id: "ingameZombie",
        title: "感染させる",
        intro: "霧が濃くなりました。近くの生存者を探しましょう。",
        tasks: [
          { id: "zombie-infect", label: "近くにいる生存者をタップして感染させる" },
          { id: "zombie-last", label: "霧が濃くなりました。残りの生存者も見つけて感染させる" },
        ],
      },
      ingameSurvivor: {
        id: "ingameSurvivor",
        title: "霧の中で生き残る",
        intro: "仲間が感染するほど霧が晴れます。最後まで生き残れば勝ちです。",
        tasks: [
          { id: "robber-ping", label: "霧で近くしか見えません。地図を長押ししてピンを残す" },
          { id: "robber-qr", label: "真ん中のメニューから「マイQR」を開く" },
        ],
      },
      victoryZombie: {
        id: "victoryZombie",
        title: "全員感染",
        intro: "実際のゲームでは、自分の足で走ってこの勝利をつかみます。",
        tasks: [],
      },
      victorySurvivor: {
        id: "victorySurvivor",
        title: "最後まで生き残った",
        intro: "実際のゲームでは、自分の足で走って最後まで逃げ切ります。",
        tasks: [],
      },
    },
    courses: [
      {
        id: "police",
        title: "警察でプレイ",
        stage: {
          h1: ["泥棒が今", "逃げています"],
          lead: "インストール不要で、ここでそのまま追いかけられます。吹き出しに沿って進めば、逮捕まであっという間です。",
        },
        steps: [
          { label: "友達のルームに入る", short: "入室", scenes: ["home", "join"] },
          { label: "警察チームに移る", short: "チーム", scenes: ["waiting"] },
          { label: "足跡をたどって泥棒を追う", short: "追跡", scenes: ["ingame"] },
          { label: "逮捕して記録カードをもらう", short: "逮捕", scenes: ["victory"] },
        ],
        finish: "victory",
      },
      {
        id: "robber",
        title: "泥棒でプレイ",
        stage: {
          h1: ["警察がすぐ", "そこまで来ています"],
          lead: "インストール不要で、このまま逃走を体験できます。最後まで捕まらなければ勝ちです。",
        },
        steps: [
          { label: "友達のルームに入る", short: "入室", scenes: ["home", "join"] },
          { label: "泥棒チームで開始を待つ", short: "待機室", scenes: ["waitingRobber"] },
          { label: "足跡を隠しながら逃げる", short: "逃走", scenes: ["ingameRobber"] },
          { label: "最後まで生き残って勝利", short: "生存", scenes: ["victoryRobber"] },
        ],
        finish: "victoryRobber",
      },
      {
        id: "survivor",
        title: "生存者でプレイ",
        stage: {
          h1: ["霧の中から", "ゾンビが迫る"],
          lead: "インストール不要で、このまま逃走を体験できます。1人でも最後まで残れば生存者の勝ちです。",
        },
        steps: [
          { label: "友達のルームに入る", short: "入室", scenes: ["home", "join"] },
          { label: "アプリがゾンビを選ぶのを待つ", short: "待機室", scenes: ["waitingZombie"] },
          { label: "霧の中でゾンビから逃げる", short: "逃走", scenes: ["ingameSurvivor"] },
          { label: "最後まで生き残って勝利", short: "生存", scenes: ["victorySurvivor"] },
        ],
        finish: "victorySurvivor",
      },
      {
        id: "zombie",
        title: "ゾンビでプレイ",
        stage: {
          h1: ["今回のゾンビは", "あなたです"],
          lead: "インストール不要で、ここでそのまま追いかけられます。感染した人は仲間になります。",
        },
        steps: [
          { label: "友達のルームに入る", short: "入室", scenes: ["home", "join"] },
          { label: "アプリがゾンビを選ぶのを待つ", short: "待機室", scenes: ["waitingZombie"] },
          { label: "生存者を見つけて感染させる", short: "追跡", scenes: ["ingameZombie"] },
          { label: "全員を感染させて勝利", short: "勝利", scenes: ["victoryZombie"] },
        ],
        finish: "victoryZombie",
      },
      {
        id: "create",
        title: "ホストでプレイ",
        stage: {
          h1: ["今日の勝負は", "自分が仕切る"],
          lead: "モードとエリアを決めて、友達をルームに招待してみましょう。",
        },
        steps: [
          { label: "遊ぶモードを選ぶ", short: "モード", scenes: ["homeCreate", "createMode"] },
          { label: "遊ぶエリアを決める", short: "エリア", scenes: ["createZone", "createJail"] },
          { label: "エリア縮小と無線をオン", short: "設定", scenes: ["createConfirm", "createBasic"] },
          { label: "友達がそろったらスタート", short: "開始", scenes: ["hostWaiting"] },
        ],
        finish: [
          "ingame",
          "ingameRobber",
          "ingameTag",
          "ingameHider",
          "ingameZombie",
          "ingameSurvivor",
        ],
      },
      {
        id: "community",
        title: "募集から合流",
        stage: {
          h1: ["一緒に走る仲間が", "ここにいます"],
          lead: "気になる募集にあいさつを送るだけ。招待が届いたら、すぐに遊べます。",
        },
        steps: [
          {
            label: "コミュニティで募集を選ぶ",
            short: "募集",
            scenes: ["homeCommunity", "community"],
          },
          { label: "内容を読んでチャットに参加", short: "詳細", scenes: ["communityDetail"] },
          { label: "あいさつすると招待が届く", short: "チャット", scenes: ["communityChat"] },
          { label: "招待コードで待機室に合流", short: "合流", scenes: ["waiting"] },
        ],
        finish: "waiting",
      },
    ],
    chatScript: {
      opener: "北門のあたりで足跡を見ました！",
      reply: "了解、東側は任せてください！",
    },
    robberChatScript: {
      opener: "警察2人が北門の方に向かいました！",
      reply: "了解、私は公園側に回ります！",
    },
    myLocation: "現在地",
    caught: { classic: "逮捕成功！", tag: "捕まえた！", zombie: "感染成功！" },
    community: {
      posts: [
        {
          status: "recruiting",
          title: "代々木公園で16時からケイドロ",
          location: "渋谷区 代々木",
          meetingAt: "9/5 (土) 16:00",
          headcount: [3, 8],
          likes: 12,
          scraps: 4,
        },
        {
          status: "recruiting",
          title: "多摩川河川敷でナイトケイドロ",
          location: "世田谷区 二子玉川",
          meetingAt: "9/6 (日) 19:30",
          headcount: [5, 10],
          likes: 8,
          scraps: 2,
        },
        {
          status: "completed",
          title: "仕事帰りに一戦、初心者歓迎",
          location: "港区 芝公園",
          meetingAt: "9/3 (木) 19:00",
          headcount: [10, 10],
          likes: 21,
          scraps: 7,
        },
      ],
      detail: {
        content:
          "土曜の午後、代々木公園でケイドロをします。原宿門の前に集合して、エリアを決めたらすぐ始めます。アプリを入れて来てもらえれば、あとは全部教えます。初めてでも大丈夫です！",
        comments: [
          {
            name: "はしるチーター22",
            text: "初めてでも参加できますか？",
            time: "09/02 14:10",
            profile: 1,
          },
          {
            name: "まちの保安官",
            text: "もちろんです！ルールは会ってから教えますね",
            time: "09/02 14:32",
            profile: 2,
          },
        ],
      },
      chat: {
        host: "まちの保安官",
        opener: "ようこそ！土曜16時、原宿門の前で会いましょう",
        draft: "こんにちは！土曜、私も行きます",
        reply: "いいですね！練習用に今からルームを作りますね",
      },
    },
  },
};
