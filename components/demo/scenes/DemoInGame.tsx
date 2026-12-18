"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { appColors } from "@/lib/app-tokens";
import { FakeMap, ZoneCircle, FakeQr } from "@/components/game/mockups/parts";
import {
  DEMO_MY_NAME,
  FOOTPRINT_SCRIPT,
  FOOTPRINT_INTERVAL_MS,
  VISION_ALL_PX,
  VISION_NARROW_PX,
  ZOMBIE_TARGETS,
  isDarkTeam,
} from "@/lib/demo/scenes";
import { DemoParticipants } from "./DemoParticipants";
import { DemoConfirmDialog } from "./DemoConfirmDialog";
import { MapButton, gameTone } from "./DemoGameParts";
import { EventBanner, GameBar, GameButtons, PingLayer, fmtClock, usePings } from "./DemoGameHud";
import { GameChatButton, GameChatPanel, GameChatPreview, GameZoneGrid, useGameChat } from "./DemoGameChat";
import { DemoGameStart, demoReleaseAt } from "./DemoGameStart";
import { DemoFabMenu, ShrinkNotice, shrinkCircle, useDemoShrink } from "./DemoGameMenu";
import { RadioButton, RadioPill, useDemoRadio } from "./DemoRadio";
import { RoleMarker, VisionFog } from "./DemoVision";
import { useDemoCopy, useDemoMode } from "../demo-copy";

// 플레이그라운드 원(시작)과 축소를 켰을 때의 마지막 원. 마지막 원은 감옥(38%, 24%)을 품는다
const ZONE_START = { size: 430, left: 50, top: 46 };
const ZONE_FINAL = { size: 250, left: 46, top: 36 };
// 감옥이 없는 모드의 마지막 원은 쫓고 쫓기는 자리 쪽으로 모인다
const ZONE_FINAL_NO_JAIL = { size: 290, left: 53, top: 62 };

const ME_AT = { left: "54%", top: "72%" } as const;
const TEAMMATE = "든든한보안관3402";

// 라운드 남은 시간(초). 헤더 타이머가 여기서 1초씩 줄어든다
const ROUND_REMAINING = 14 * 60 + 32;
// 지도가 열린 뒤 팀원 첫 메시지가 도착하는 시점(초). 말풍선과 안 읽은 수를 보여 주는 각본이다
const CHAT_OPENER_AT = 3;
// 감염 알림 배너가 떠 있는 시간(초)
const NOTICE_SECONDS = 6;

// 쫓는 쪽 시점. 경찰과 술래는 발자국을 따라가고, 좀비는 시야에 들어온 생존자를 쫓는다.
// 공개와 등장은 각본대로 나오고 탭·핑·채팅·무전·체포는 방문자 몫이다.
export function DemoInGame({
  shrink = false,
  radio: radioSetting = false,
  startZombies = 1,
  onTask,
  onVictory,
  onLeave,
  onIntroEnd,
}: {
  /** 방 만들기에서 구역 축소를 켰는지 */
  shrink?: boolean;
  /** 방장이 무전을 켠 방인지 */
  radio?: boolean;
  startZombies?: number;
  onTask: (taskId: string) => void;
  onVictory: () => void;
  onLeave: () => void;
  /** 시작 장면(역할 배너·대기·출동 카운팅)이 끝나 지도가 열렸을 때 */
  onIntroEnd?: () => void;
}) {
  const mode = useDemoMode();
  const zombie = mode === "zombie";
  const dark = isDarkTeam(mode, "police");
  const tone = gameTone(dark);
  // 시작 장면(역할 배너, 대기 장면)이 끝나야 지도 각본이 돈다
  const [started, setStarted] = useState(false);
  // 출동 시각 - 대기 장면과 출동 카운팅이 이 값을 센다
  const [releaseAt] = useState(() => demoReleaseAt("police", mode));
  const [gridOn, setGridOn] = useState(false);
  const [footprints, setFootprints] = useState(0);
  const [tapped, setTapped] = useState<number | null>(null);
  // 잡을 상대가 눈앞에 나타났는지
  const [targetOut, setTargetOut] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [caught, setCaught] = useState(false);
  // 좀비 모드에서 감염시킨 수와, 감염 알림이 떠 있는지
  const [infected, setInfected] = useState(0);
  const [noticeOn, setNoticeOn] = useState(false);
  const copy = useDemoCopy();
  const { app } = copy;
  const [elapsed, setElapsed] = useState(0);
  // 구역 축소는 지도가 열린 뒤 경과 시간에서 파생된다
  const zoneShrink = useDemoShrink(shrink, elapsed);
  const zoneNow = shrinkCircle(
    zoneShrink.stage,
    ZONE_START,
    mode === "classic" ? ZONE_FINAL : ZONE_FINAL_NO_JAIL,
  );
  const shrinkLeft = zoneShrink.remaining;
  const [locFocused, setLocFocused] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const chat = useGameChat({
    elapsed,
    openerAt: CHAT_OPENER_AT,
    teammate: TEAMMATE,
    opener: copy.chatScript.opener,
    reply: copy.chatScript.reply,
    onSent: () => onTask("ingame-chat"),
  });
  // 좀비 모드에서 혼자 시작한 좀비에게는 무전할 팀원이 아직 없다
  const alone = zombie && startZombies < 2;
  // 쫓는 쪽이 혼자면 앱이 무전을 숨긴다 (radio_rules.dart). 감염시켜 팀원이 생기면 나타난다
  const radioOn = radioSetting && (!alone || infected > 0);
  const radio = useDemoRadio({
    enabled: radioOn,
    elapsed,
    teammate: alone ? (infected > 0 ? ZOMBIE_TARGETS[0].name : null) : TEAMMATE,
    onTalk: () => onTask("ingame-radio"),
  });
  const ping = usePings(() => onTask("ingame-ping"));
  // 시작 좀비가 둘이면 든든한보안관은 이미 같은 편이다
  const targets = startZombies > 1 ? ZOMBIE_TARGETS.slice(0, 1) : ZOMBIE_TARGETS;
  const target = zombie ? targets[Math.min(infected, targets.length - 1)] : { left: "66%", top: "72%" };
  const hasMore = zombie && infected + 1 < targets.length;
  const onStarted = useCallback(() => {
    setStarted(true);
    onIntroEnd?.();
  }, [onIntroEnd]);

  // 각본: 발자국을 주기마다 하나씩 찍고, 다 찍히면 잡을 상대가 모습을 드러낸다.
  // 좀비 모드는 발자국이 없고, 감염시킬 때마다 다음 생존자가 다가온다
  useEffect(() => {
    if (!started || targetOut) return;
    const walked = zombie || footprints >= FOOTPRINT_SCRIPT.length;
    const wait = zombie ? (infected === 0 ? 5000 : 3200) : walked ? 900 : FOOTPRINT_INTERVAL_MS;
    const t = window.setTimeout(
      () => (walked ? setTargetOut(true) : setFootprints((n) => n + 1)),
      wait,
    );
    return () => window.clearTimeout(t);
  }, [started, footprints, targetOut, zombie, infected]);

  // 스캔 연출이 끝나면 성공 표시를 잠깐 보여주고 승리로 넘어간다.
  // 좀비 모드에 생존자가 남아 있으면 지도로 돌아와 이어서 쫓는다
  useEffect(() => {
    if (!scanning) return;
    const toCaught = window.setTimeout(() => setCaught(true), 1700);
    const toNext = window.setTimeout(() => {
      // 감염은 지도로 돌아올 때 채점한다. 스캔하는 동안 다음 안내가 먼저 뜨지 않게
      if (zombie) onTask(infected === 0 ? "zombie-infect" : "zombie-last");
      if (!hasMore) return onVictory();
      setScanning(false);
      setCaught(false);
      setTargetOut(false);
      setInfected((n) => n + 1);
      setNoticeOn(true);
    }, 2800);
    return () => {
      window.clearTimeout(toCaught);
      window.clearTimeout(toNext);
    };
  }, [scanning, hasMore, onVictory, zombie, infected, onTask]);

  useEffect(() => {
    if (!noticeOn) return;
    const t = window.setTimeout(() => setNoticeOn(false), NOTICE_SECONDS * 1000);
    return () => window.clearTimeout(t);
  }, [noticeOn]);

  // 헤더 타이머 1초 틱
  useEffect(() => {
    if (!started) return;
    const t = window.setInterval(() => setElapsed((n) => n + 1), 1000);
    return () => window.clearInterval(t);
  }, [started]);

  const arrest = () => {
    if (!targetOut || scanning) return;
    setScanning(true);
    if (!zombie) onTask("ingame-arrest");
  };

  const revealLeft = fmtClock(targetOut ? 0 : 2 - (elapsed % 2));
  const infectedNames = targets.slice(0, infected).map((t) => t.name);

  return (
    <>
      <GameBar
        dark={dark}
        remaining={Math.max(0, ROUND_REMAINING - elapsed)}
        countdown={
          shrink && shrinkLeft !== null
            ? app.revealShrinkCountdown(revealLeft, fmtClock(shrinkLeft))
            : app.revealCountdown(revealLeft)
        }
        // 채팅과 참가자 목록에서는 지도로 돌아가는 화살표가 된다
        onBack={
          chat.open
            ? () => chat.setOpen(false)
            : showParticipants
              ? () => setShowParticipants(false)
              : undefined
        }
        onLeave={() => setLeaveOpen(true)}
      />

      <div className="relative min-h-0 flex-1 overflow-hidden">
        <div className="absolute inset-0 touch-none" {...ping.mapHandlers}>
          <FakeMap night={dark} />
          <ZoneCircle size={zoneNow.size} left={zoneNow.left} top={zoneNow.top} filled={false} smooth />
          {mode === "classic" && (
            <ZoneCircle size={90} left="38%" top="24%" filled={false} stroke={appColors.red500} />
          )}
          {gridOn && <GameZoneGrid size={430} top="46%" dark={dark} />}
          {zombie && (
            <VisionFog
              zone={{ size: zoneNow.size, left: parseFloat(zoneNow.left), top: parseFloat(zoneNow.top) }}
              me={ME_AT}
              radius={infected === 0 ? VISION_ALL_PX : VISION_NARROW_PX}
              dark={dark}
            />
          )}

          {!zombie &&
            FOOTPRINT_SCRIPT.slice(0, footprints).map((print, i) => (
              <button
                key={i}
                type="button"
                className="demo-footprint absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: print.left, top: print.top }}
                onClick={() => {
                  setTapped(i);
                  onTask("ingame-footprint");
                }}
              >
                {tapped === i && (
                  <span
                    className="absolute -inset-[10px] rounded-full border-2"
                    style={{ borderColor: tone.accent }}
                  />
                )}
                <Image
                  src="/app-icons/shoeprint.svg"
                  alt=""
                  width={54}
                  height={38}
                  style={{ transform: `rotate(${print.rotate}deg)` }}
                />
              </button>
            ))}

          {/* 첫 감염 전에는 구역 전체가 보여 생존자의 얼굴이 모두 뜬다.
              감염시킨 사람은 같은 편 얼굴로 남는다 */}
          {zombie &&
            started &&
            targets.map((t, i) =>
              i < infected ? (
                <RoleMarker key={`${t.name}-in`} team="police" left={t.left} top={t.top} />
              ) : infected === 0 && elapsed >= 2 && !(targetOut && i === 0) ? (
                <RoleMarker key={t.name} team="robber" left={t.reveal.left} top={t.reveal.top} />
              ) : null,
            )}
          {zombie && !alone && <RoleMarker team="police" left="32%" top="36%" />}

          <PingLayer ping={ping} dark={dark} />

          {targetOut && (
            <button
              type="button"
              aria-label={app.menuArrest}
              onClick={arrest}
              className="demo-footprint absolute -translate-x-1/2 -translate-y-full"
              style={{ left: target.left, top: target.top }}
            >
              {/* 잡을 수 있다는 신호 - 주위로 퍼지는 파문 */}
              <span
                className="demo-pulse absolute left-1/2 top-1/2 size-[80px] rounded-full border-[3px]"
                style={{ borderColor: tone.accent }}
              />
              <Image
                src={zombie ? "/demo/start_role_survivor.svg" : "/characters/robber.svg"}
                alt=""
                width={72}
                height={65}
              />
            </button>
          )}

          {/* 내 위치 - 플레이그라운드 원 안에서 시작한다 */}
          <span
            className="absolute size-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full ring-4 ring-white"
            style={{ left: ME_AT.left, top: ME_AT.top, backgroundColor: tone.accent }}
          />
        </div>

        {noticeOn && !showParticipants && (
          <EventBanner text={app.arrestNotice(DEMO_MY_NAME, infectedNames[infectedNames.length - 1])} />
        )}

        {/* 참가자 목록 - 지도 위를 덮는다 (participant_overlay.dart) */}
        {showParticipants && (
          <div className="absolute inset-0 flex flex-col">
            <DemoParticipants
              myTeam="police"
              dark={dark}
              infected={alone ? infectedNames : [TEAMMATE, ...infectedNames]}
            />
          </div>
        )}

        {/* 좌하단: 내 위치 (my_location_button.dart) */}
        {!showParticipants && (
          <GameButtons side="left">
            <MapButton
              icon="/demo/mage_location-fill.svg"
              label={copy.myLocation}
              dark={dark}
              active={locFocused}
              onClick={() => setLocFocused((v) => !v)}
            />
          </GameButtons>
        )}

        {/* 우하단 - 무전을 켠 방은 채팅 자리를 무전이 쓰고 채팅은 메뉴로 간다.
            참가자 목록에는 메뉴가 없어 체포, 채팅, 무전이 모두 여기 있다 */}
        <GameButtons side="right">
          {showParticipants && (
            <MapButton
              icon="/demo/icon_qr_scan.svg"
              label={app.menuArrest}
              dark={dark}
              onClick={() => {
                setShowParticipants(false);
                arrest();
              }}
            />
          )}
          {!zombie && (showParticipants || !radioOn) && <GameChatButton chat={chat} dark={dark} />}
          {radioOn && <RadioButton radio={radio} dark={dark} />}
        </GameButtons>

        {/* 가운데 아래 플로팅 메뉴 (game_fab_menu.dart) */}
        {!showParticipants && !chat.open && !scanning && (
          <DemoFabMenu
            dark={dark}
            items={[
              {
                key: "grid",
                label: app.menuGrid,
                icon: "/demo/icon_grid.svg",
                onTap: () => setGridOn((v) => !v),
              },
              {
                key: "participants",
                label: app.menuParticipants,
                icon: "/demo/icon_person.svg",
                onTap: () => setShowParticipants(true),
              },
              {
                key: "arrest",
                label: app.menuArrest,
                icon: "/demo/icon_qr_scan.svg",
                onTap: arrest,
              },
              ...(radioOn && !zombie
                ? [
                    {
                      key: "chat",
                      label: app.menuChat,
                      icon: "/demo/icon_comment.svg",
                      onTap: () => chat.setOpen(true),
                    },
                  ]
                : []),
            ]}
          />
        )}
        <ShrinkNotice text={zoneShrink.notice} dark={dark} />
        {!radioOn && !zombie && <GameChatPreview chat={chat} dark={dark} />}
        {!showParticipants && <RadioPill radio={radio} dark={dark} />}
        {!zombie && <GameChatPanel chat={chat} dark={dark} />}
      </div>

      {/* 게임 나가기 확인 (game_page.dart _confirmLeaveGame 문구 그대로) */}
      {leaveOpen && (
        <DemoConfirmDialog
          dark={dark}
          title={app.leaveGameTitle}
          message={app.leaveGameMessage}
          confirmText={app.leave}
          onCancel={() => setLeaveOpen(false)}
          onConfirm={onLeave}
        />
      )}

      {/* QR 스캐너 오버레이 (qr_scanner_page.dart 실측: 검정 배경 + 250 스캔 창) */}
      {scanning && (
        <div
          className="absolute inset-0 z-20 flex flex-col items-center justify-center"
          style={{ backgroundColor: appColors.black }}
        >
          <p className="mb-[28px] text-[20px] font-semibold text-white">
            {caught ? copy.caught[mode] : app.qrScanTitle}
          </p>
          <div
            className="relative overflow-hidden rounded-[16px] border-2"
            style={{
              width: 250,
              height: 250,
              borderColor: caught ? appColors.green : tone.accent,
              backgroundColor: appColors.black900,
            }}
          >
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[8px] bg-white p-[8px]">
              <FakeQr size={140} />
            </div>
            {!caught && (
              <span
                className="mockup-qr-scan absolute inset-x-0 top-0 h-[3px]"
                style={{ backgroundColor: tone.accent }}
              />
            )}
            {caught && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/55">
                <svg viewBox="0 0 48 48" width="72" height="72" aria-hidden="true">
                  <circle cx="24" cy="24" r="22" fill={appColors.green} />
                  <path
                    d="M14 24.5 21 31.5 34 17.5"
                    stroke="#fff"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                </svg>
              </span>
            )}
          </div>
        </div>
      )}

      <DemoGameStart team="police" releaseAt={releaseAt} onStarted={onStarted} />
    </>
  );
}
