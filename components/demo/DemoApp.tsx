"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PhoneFrame } from "@/components/game/PhoneMockup";
import { AppScreen } from "@/components/game/mockups/AppScreen";
import {
  isDarkTeam,
  type DemoCourseId,
  type DemoMode,
  type DemoSceneId,
  type DemoSettingFieldId,
  type DemoTab,
  type DemoTeam,
} from "@/lib/demo/scenes";
import { DemoModeProvider, useDemoCopy } from "./demo-copy";
import { DemoGuide } from "./DemoGuide";
import { DemoTabBar } from "./DemoTabBar";
import { DemoHome } from "./scenes/DemoHome";
import { DemoJoinDialog } from "./scenes/DemoJoinDialog";
import { DemoWaitingRoom } from "./scenes/DemoWaitingRoom";
import { DemoInGame } from "./scenes/DemoInGame";
import { DemoInGameRobber } from "./scenes/DemoInGameRobber";
import { DemoMyPage } from "./scenes/DemoMyPage";
import { DemoVictory } from "./scenes/DemoVictory";
import { DemoModeSelect } from "./scenes/DemoModeSelect";
import { DemoZoneSetup, defaultZone, type ZoneDraft } from "./scenes/DemoZoneSetup";
import { DemoCreateBasic, defaultSettings, type SettingValues } from "./scenes/DemoCreateBasic";
import { DemoCreateConfirm, shrinkLockOf } from "./scenes/DemoCreateConfirm";
import { DemoCommunityList } from "./scenes/DemoCommunityList";
import { DemoCommunityDetail } from "./scenes/DemoCommunityDetail";
import { DemoCommunityChat } from "./scenes/DemoCommunityChat";
import { appColors } from "@/lib/app-tokens";

// 상태바에 실제 시각을 띄우기 위한 라이브 시계.
// 서버 렌더 값(9:41)과 어긋나지 않게 마운트 후에만 실제 값으로 바꾼다.
function useLiveClock() {
  const [clock, setClock] = useState<string | undefined>(undefined);
  useEffect(() => {
    const update = () => {
      const now = new Date();
      setClock(`${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`);
    };
    update();
    const t = window.setInterval(update, 15_000);
    return () => window.clearInterval(t);
  }, []);
  return clock;
}

// 홈 탭 안의 게임 흐름. 방 참여 코스와 방 만들기 코스가 갈라진다
type DemoFlow =
  | "home"
  | "waiting"
  | "ingame"
  | "victory"
  | "createMode"
  | "createZone"
  | "createJail"
  | "createBasic"
  | "createConfirm"
  | "hostWaiting";

// 커뮤니티 탭 안의 흐름. 앱처럼 상세·채팅은 목록 위로 쌓인다 (#86)
type CommunityFlow = "list" | "detail" | "chat";

const COMMUNITY_SCENE: Record<CommunityFlow, DemoSceneId> = {
  list: "community",
  detail: "communityDetail",
  chat: "communityChat",
};

// 게임과 결과 장면은 모드와 팀이 정한다
const GAME_SCENE: Record<DemoMode, Record<DemoTeam, { ingame: DemoSceneId; victory: DemoSceneId }>> = {
  classic: {
    police: { ingame: "ingame", victory: "victory" },
    robber: { ingame: "ingameRobber", victory: "victoryRobber" },
  },
  tag: {
    police: { ingame: "ingameTag", victory: "victoryTag" },
    robber: { ingame: "ingameHider", victory: "victoryHider" },
  },
  zombie: {
    police: { ingame: "ingameZombie", victory: "victoryZombie" },
    robber: { ingame: "ingameSurvivor", victory: "victorySurvivor" },
  },
};

// 데모 방에는 나까지 셋이 모인다. 좀비를 이보다 많이 뽑으면 생존자가 남지 않아 시작할 수 없다
const ROOM_PEOPLE = 3;

// 만져보는 앱 데모 (#77). 장면은 데이터(copy.scenes)로 정의하고
// 여기서는 어느 장면인지와 해볼 것의 완료만 들고 있는다.
// [course] 가 홈에서 열리는 길을 정하고, [onSceneChange] 로 여정에 알린다.
// [fullscreen] 이면 화면 전체를 덮는 고정 레이어로 그린다 - iOS 사파리가
// 요소 Fullscreen API를 지원하지 않아 CSS 오버레이 방식이다 (#95).
export function DemoApp({
  course = "police",
  onSceneChange,
  fullscreen = false,
  onEnterFullscreen,
  onExitFullscreen,
}: {
  course?: DemoCourseId;
  onSceneChange?: (sceneId: DemoSceneId) => void;
  fullscreen?: boolean;
  onEnterFullscreen?: () => void;
  onExitFullscreen?: () => void;
}) {
  const [tab, setTab] = useState<DemoTab>("home");
  const [flow, setFlow] = useState<DemoFlow>("home");
  const [communityFlow, setCommunityFlow] = useState<CommunityFlow>("list");
  const [joinOpen, setJoinOpen] = useState(false);
  // 대기실에서 정한 팀. 인게임과 결과는 코스가 아니라 이 팀을 따라간다 -
  // 어느 코스에서든 도둑팀으로 시작하면 도둑 시점이 나온다 (#88)
  const [myTeam, setMyTeam] = useState<DemoTeam>("robber");
  // 지금 방의 모드. 좀비 코스는 좀비 방에 들어가고, 방 만들기 코스는 첫 단계에서 고른다
  const [mode, setMode] = useState<DemoMode>(
    course === "survivor" || course === "zombie" ? "zombie" : "classic",
  );
  // 마이페이지에서 고른 프로필 - 홈 프로필 카드와 같은 값이다
  const [profileIcon, setProfileIcon] = useState<1 | 2>(1);
  const [done, setDone] = useState<Set<string>>(new Set());
  // 인게임 시작 장면(역할 배너·대기·설명·출동 카운팅)이 화면을 덮는 동안은 말풍선을 숨긴다 -
  // 아직 할 수 없는 일을 안내하고, 장면의 팀 이름을 가린다
  const [introOver, setIntroOver] = useState(false);
  const endIntro = useCallback(() => setIntroOver(true), []);
  // 방 만들기 초안 - 구역·감옥·설정이 화면 사이를 오간다.
  // 설정은 4.0.1처럼 추천값으로 채워 두고, 최종 확인에서 고칠 항목만 연다
  const [zone, setZone] = useState<ZoneDraft>(() => defaultZone(500));
  const [jail, setJail] = useState<ZoneDraft>(() => defaultZone(100));
  const [settings, setSettings] = useState<SettingValues>(() => defaultSettings());
  const [editField, setEditField] = useState<DemoSettingFieldId>("participants");
  // 구역 축소 (#668). 앱은 기본 꺼짐이다. 원형이 아니거나 작은 구역이면 인게임에서도 끈다
  const [shrink, setShrink] = useState(false);
  const jailNow = mode === "classic" ? jail : null;
  const shrinkOn = course === "create" && shrink && shrinkLockOf(zone, jailNow) === null;
  // 무전은 방장이 켜야 쓴다. 경찰 코스의 친구 방은 켜져 있다
  const [radio, setRadio] = useState(course === "police");
  const startZombies = Math.min(settings.startZombies, ROOM_PEOPLE - 1);
  const screenRef = useRef<HTMLDivElement>(null);
  const clock = useLiveClock();
  const copy = useDemoCopy();

  const sceneId: DemoSceneId =
    tab === "community"
      ? COMMUNITY_SCENE[communityFlow]
      : tab === "my"
        ? "my"
        : joinOpen
          ? "join"
          : flow === "home"
            ? course === "create"
              ? "homeCreate"
              : course === "community"
                ? "homeCommunity"
                : "home"
            : flow === "waiting" && (mode === "zombie" || course === "robber")
              ? mode === "zombie"
                ? "waitingZombie"
                : "waitingRobber"
              : flow === "ingame" || flow === "victory"
                ? GAME_SCENE[mode][myTeam][flow]
                : flow;
  // 무전이 켜진 방은 채팅 자리를 무전이 쓴다. 해볼 것도 둘 중 하나만 안내한다
  const rawScene = copy.scenes[sceneId];
  const scene = {
    ...rawScene,
    tasks: rawScene.tasks.filter((t) => t.id !== (radio ? "ingame-chat" : "ingame-radio")),
  };

  useEffect(() => {
    onSceneChange?.(sceneId);
  }, [sceneId, onSceneChange]);

  // 대기실의 "잠시 뒤 시작" 타이머가 리렌더마다 리셋되지 않게 참조를 고정한다
  const startGame = useCallback((team: DemoTeam) => {
    setMyTeam(team);
    setIntroOver(false);
    setFlow("ingame");
  }, []);
  const leaveToHome = useCallback(() => setFlow("home"), []);

  const markDone = (taskId: string) =>
    setDone((prev) => {
      if (prev.has(taskId)) return prev;
      const next = new Set(prev);
      next.add(taskId);
      return next;
    });

  // 커뮤니티 코스의 첫 해볼 일이 탭 누르기라 탭 이동도 여기서 채점한다
  const selectTab = (next: DemoTab) => {
    if (next === "community") markDone("community-tab");
    setTab(next);
  };

  // 결과 화면은 지도가 상태바 뒤까지 깔리고, 인게임과 대기실은 앱바 색이 상태바까지
  // 이어진다(앱의 SafeArea 배경과 동일) - 색 없이 두면 노치가 타이머를 가린다.
  // 나머지 화면은 흰 상태바다.
  const teamView =
    tab === "home" &&
    (flow === "ingame" || flow === "victory" || flow === "waiting" || flow === "hostWaiting");
  // 어두운 화면에서는 시계를 밝은 톤으로 뒤집는다. 좀비 모드의 대기실은 늘 밝다
  const inLobby = flow === "waiting" || flow === "hostWaiting";
  const darkStatus = teamView && isDarkTeam(mode, myTeam) && !(mode === "zombie" && inLobby);
  const statusBar =
    flow === "victory" && tab === "home"
      ? undefined
      : darkStatus
        ? appColors.black900
        : appColors.white;

  // 전체 화면 동안 뒤 페이지가 스크롤되지 않게 잠근다
  useEffect(() => {
    if (!fullscreen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [fullscreen]);

  return (
    // 폰 높이를 화면에 맞춘다 - 폭 = 남는 높이 x 9/19 (프레임 비율).
    // dvh가 아니라 svh인 이유: 모바일 주소창이 접힐 때마다 dvh가 변해
    // 스크롤 중에 폰이 실시간으로 커졌다 작아진다 (#95).
    // 길게 누르기(핑)가 iOS 이미지 콜아웃·텍스트 선택으로 새지 않게
    // 데모 전체에서 콜아웃·선택·컨텍스트 메뉴를 끈다.
    <div
      className={
        fullscreen
          ? "fixed inset-0 z-[60] flex select-none items-center justify-center bg-slate-950 [-webkit-touch-callout:none]"
          : "relative select-none [-webkit-touch-callout:none]"
      }
      style={
        fullscreen
          ? undefined
          : { width: "clamp(220px, calc((100svh - 13rem) * 9 / 19), 300px)" }
      }
      onContextMenu={(e) => e.preventDefault()}
    >
      {fullscreen && (
        <button
          type="button"
          onClick={onExitFullscreen}
          aria-label={copy.fullscreenExit}
          className="absolute right-3 top-3 z-30 flex size-10 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
        >
          <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
            <path
              d="m5 5 10 10M15 5 5 15"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      )}
      <div
        className="relative"
        style={
          fullscreen
            ? { width: "min(100vw - 12px, calc((100svh - 12px) * 9 / 19))" }
            : undefined
        }
      >
      {!(tab === "home" && flow === "ingame" && !introOver) && (
        <DemoGuide scene={scene} done={done} overlay={fullscreen} />
      )}
      <PhoneFrame clock={clock} darkStatus={flow === "victory" && tab === "home" ? "auto" : darkStatus} unbounded={fullscreen}>
        <AppScreen
          playing
          scrollRef={screenRef}
          statusBar={statusBar}
          className={darkStatus ? "bg-[#1E232A]" : "bg-white"}
        >
          <DemoModeProvider mode={mode}>
          {tab === "home" && flow === "home" && (
            <>
              <DemoHome
                active={
                  course === "create" ? "create" : course === "community" ? "none" : "join"
                }
                profileIcon={profileIcon}
                onCreate={() => {
                  markDone("create-start");
                  setFlow("createMode");
                }}
                onJoin={() => {
                  markDone("home-join");
                  setJoinOpen(true);
                }}
              />
              <DemoTabBar active={tab} onSelect={selectTab} />
              {joinOpen && (
                <DemoJoinDialog
                  onClose={() => setJoinOpen(false)}
                  onJoin={() => {
                    markDone("join-code");
                    setJoinOpen(false);
                    // 좀비 모드의 팀은 시작할 때 뽑힌다. 데모는 고른 코스의 편이 나오게 한다
                    setMyTeam(course === "zombie" ? "police" : "robber");
                    setFlow("waiting");
                  }}
                />
              )}
            </>
          )}
          {tab === "home" && flow === "waiting" && (
            <DemoWaitingRoom
              // 경찰 코스는 팀 옮기기가 해볼 일이라 옮긴 뒤에 방장이 시작한다
              waitForTeamMove={course === "police"}
              myTeam={myTeam}
              onTeamChange={setMyTeam}
              onTeamMoved={() => markDone("waiting-team")}
              onStart={startGame}
              onLeave={leaveToHome}
            />
          )}
          {tab === "home" && flow === "createMode" && (
            <DemoModeSelect
              selected={mode}
              onSelect={setMode}
              onBack={leaveToHome}
              onNext={() => {
                markDone("create-mode");
                setFlow("createZone");
              }}
            />
          )}
          {tab === "home" && flow === "createZone" && (
            <DemoZoneSetup
              variant="playground"
              initial={zone}
              onBack={() => setFlow("createMode")}
              onDone={(next) => {
                setZone(next);
                markDone("create-zone");
                // 감옥은 경찰과 도둑에만 있다
                setFlow(mode === "classic" ? "createJail" : "createConfirm");
              }}
            />
          )}
          {tab === "home" && flow === "createJail" && (
            <DemoZoneSetup
              variant="jail"
              playground={zone}
              initial={jail}
              onBack={() => setFlow("createZone")}
              onDone={(next) => {
                setJail(next);
                markDone("create-jail");
                setFlow("createConfirm");
              }}
            />
          )}
          {tab === "home" && flow === "createBasic" && (
            <DemoCreateBasic
              initial={settings}
              editTarget={editField}
              onBack={() => setFlow("createConfirm")}
              onDone={(next) => {
                setSettings(next);
                setFlow("createConfirm");
              }}
            />
          )}
          {tab === "home" && flow === "createConfirm" && (
            <DemoCreateConfirm
              zone={zone}
              jail={jailNow}
              settings={settings}
              shrink={shrink}
              onShrinkChange={(on) => {
                setShrink(on);
                if (on) markDone("create-shrink");
              }}
              radio={radio}
              onRadioChange={(on) => {
                setRadio(on);
                if (on) markDone("create-radio");
              }}
              onBack={() => setFlow(mode === "classic" ? "createJail" : "createZone")}
              onEditMode={() => setFlow("createMode")}
              onEditZone={() => setFlow("createZone")}
              onEditSetting={(field) => {
                setEditField(field);
                setFlow("createBasic");
              }}
              onCreate={() => {
                markDone("create-confirm");
                setMyTeam("police");
                setFlow("hostWaiting");
              }}
            />
          )}
          {tab === "home" && flow === "hostWaiting" && (
            <DemoWaitingRoom
              host
              startZombies={startZombies}
              myTeam={myTeam}
              onTeamChange={setMyTeam}
              onTeamMoved={() => {}}
              onStart={(team) => {
                markDone("host-start");
                // 좀비 모드는 시작할 때 전원 가운데서 좀비를 뽑는다
                const drawn = Math.random() < startZombies / ROOM_PEOPLE ? "police" : "robber";
                startGame(mode === "zombie" ? drawn : team);
              }}
              onLeave={leaveToHome}
            />
          )}
          {tab === "home" &&
            flow === "ingame" &&
            (myTeam === "robber" ? (
              <DemoInGameRobber
                shrink={shrinkOn}
                startZombies={startZombies}
                onTask={markDone}
                onSurvive={() => setFlow("victory")}
                onLeave={leaveToHome}
                onIntroEnd={endIntro}
              />
            ) : (
              <DemoInGame
                shrink={shrinkOn}
                radio={radio}
                startZombies={startZombies}
                onTask={markDone}
                onVictory={() => setFlow("victory")}
                onLeave={leaveToHome}
                onIntroEnd={endIntro}
              />
            ))}
          {tab === "home" && flow === "victory" && (
            <DemoVictory
              team={myTeam}
              startZombies={startZombies}
              onReplay={() => {
                setIntroOver(false);
                setFlow("ingame");
              }}
              onHome={() => setFlow("home")}
            />
          )}
          {tab === "community" && communityFlow === "list" && (
            <>
              <DemoCommunityList
                onOpenPost={() => {
                  markDone("community-open");
                  setCommunityFlow("detail");
                }}
              />
              <DemoTabBar active={tab} onSelect={selectTab} />
            </>
          )}
          {tab === "community" && communityFlow === "detail" && (
            <DemoCommunityDetail
              onBack={() => setCommunityFlow("list")}
              onJoinChat={() => setCommunityFlow("chat")}
              onTask={markDone}
            />
          )}
          {tab === "community" && communityFlow === "chat" && (
            <DemoCommunityChat
              onBack={() => setCommunityFlow("detail")}
              onJoinRoom={() => {
                // 초대 코드가 곧 경찰 코스의 그 방이다 - 대기실로 합류한다
                setTab("home");
                setMode("classic");
                setMyTeam("robber");
                setFlow("waiting");
              }}
              onTask={markDone}
            />
          )}
          {tab === "my" && (
            <>
              <DemoMyPage
                profileIcon={profileIcon}
                onSelectIcon={setProfileIcon}
                onTask={markDone}
              />
              <DemoTabBar active={tab} onSelect={selectTab} />
            </>
          )}
          </DemoModeProvider>
        </AppScreen>
      </PhoneFrame>
      </div>

      {/* 폰에서는 사이트 레이아웃 안이 좁다 - 앱처럼 꽉 채워 해보는 문 */}
      {!fullscreen && onEnterFullscreen && (
        <button
          type="button"
          onClick={onEnterFullscreen}
          className="mx-auto mt-3 flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors active:bg-slate-100 lg:hidden dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300"
        >
          <svg viewBox="0 0 20 20" className="size-3.5" aria-hidden="true">
            <path
              d="M8 3H3v5M12 3h5v5M8 17H3v-5M12 17h5v-5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
          {copy.fullscreenCta}
        </button>
      )}
    </div>
  );
}
