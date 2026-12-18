"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { appColors } from "@/lib/app-tokens";
import { FakeMap, ZoneCircle, FakeQr } from "@/components/game/mockups/parts";
import {
  FIRST_ZOMBIE,
  ROBBER_PATH,
  ROBBER_REVEAL_INTERVAL_MS,
  ROBBER_ROUND_SECONDS,
  SURVIVOR_MATE,
  VISION_ALL_PX,
  VISION_NARROW_PX,
  isDarkTeam,
} from "@/lib/demo/scenes";
import { DemoParticipants } from "./DemoParticipants";
import { DemoConfirmDialog } from "./DemoConfirmDialog";
import { MapButton, gameTone } from "./DemoGameParts";
import { EventBanner, GameBar, GameButtons, PingLayer, fmtClock, usePings } from "./DemoGameHud";
import { GameChatButton, GameChatPanel, GameChatPreview, GameZoneGrid, useGameChat } from "./DemoGameChat";
import { DemoGameStart, demoReleaseAt } from "./DemoGameStart";
import { DemoFabMenu, ShrinkNotice, shrinkCircle, useDemoShrink } from "./DemoGameMenu";
import { RoleMarker, VisionFog } from "./DemoVision";
import { useDemoCopy, useDemoMode } from "../demo-copy";

const REVEAL_SECONDS = ROBBER_REVEAL_INTERVAL_MS / 1000;
// 각본 시점(초) - 팀원 채팅과 체포 알림 배너
const TEAMMATE_CHAT_AT = 3;
const ARREST_AT = 22;
const ARREST_BANNER_SECONDS = 8;
// 함께 도망치는 팀원과 쫓는 사람 - 대기실·참가자 목록과 같은 사람이다
const TEAMMATE = "잽싼그림자7215";
const CHASER = "든든한보안관3402";

// 시작 구역과 축소를 켰을 때의 마지막 구역. 마지막 구역도 내 경로와 감옥을 품는다
const ZONE_START = { size: 430, left: 50, top: 46 };
const ZONE_FINAL = { size: 330, left: 50, top: 38 };

// 달아나는 쪽 시점 (#88). 도둑과 도망자는 다크, 생존자는 라이트다.
// 쫓는 쪽 위치는 보이지 않는다 - 실제 게임의 비대칭이다. 대신 내 위치가 주기마다
// 발자국으로 공개되는 긴장감과, 팀 채팅·체포 알림이 눈이 된다.
// 생존자는 안개 속 좁은 시야로 시작하고, 누가 감염되면 시야가 넓어진다.
// 시간이 다하면 생존 승리다.
export function DemoInGameRobber({
  shrink = false,
  startZombies = 1,
  onTask,
  onSurvive,
  onLeave,
  onIntroEnd,
}: {
  /** 방 만들기에서 구역 축소를 켰는지 */
  shrink?: boolean;
  startZombies?: number;
  onTask: (taskId: string) => void;
  onSurvive: () => void;
  onLeave: () => void;
  /** 시작 장면(역할 배너·설명)이 끝나 지도가 열렸을 때 */
  onIntroEnd?: () => void;
}) {
  const mode = useDemoMode();
  const zombie = mode === "zombie";
  const dark = isDarkTeam(mode, "robber");
  const tone = gameTone(dark);
  // 시작 장면(역할 배너, 설명 장면)이 끝나야 지도 각본이 돈다
  const [started, setStarted] = useState(false);
  const [gridOn, setGridOn] = useState(false);
  // 출동 시각 - 시작 장면의 카운트다운과 지도의 "시작까지"가 같은 값을 센다
  const [releaseAt] = useState(() => demoReleaseAt("robber", mode));
  // 지도가 열린 시각(설명 장면을 닫은 때)
  const [startedAt, setStartedAt] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [tapped, setTapped] = useState<number | null>(null);
  const [qrOpen, setQrOpen] = useState(false);
  const [locFocused, setLocFocused] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const copy = useDemoCopy();
  const { app } = copy;
  // 팀원의 정찰 보고는 경과 시간에서 파생된다 - 경찰이 안 보이는 도둑에게는 채팅이 눈이다
  const chat = useGameChat({
    elapsed,
    openerAt: TEAMMATE_CHAT_AT,
    teammate: TEAMMATE,
    opener: copy.robberChatScript.opener,
    reply: copy.robberChatScript.reply,
    onSent: () => onTask("robber-chat"),
  });
  const ping = usePings(() => onTask("robber-ping"));
  const onStarted = useCallback(() => {
    setStartedAt(Date.now());
    setStarted(true);
    onIntroEnd?.();
  }, [onIntroEnd]);

  // 각본은 전부 경과 시간에서 파생된다 - 타이머는 이 틱 하나뿐이다
  useEffect(() => {
    if (!started) return;
    const t = window.setInterval(() => setElapsed((n) => n + 1), 1000);
    return () => window.clearInterval(t);
  }, [started]);

  const zoneShrink = useDemoShrink(shrink, elapsed);
  const zoneNow = shrinkCircle(zoneShrink.stage, ZONE_START, ZONE_FINAL);
  const remaining = Math.max(0, ROBBER_ROUND_SECONDS - elapsed);
  // 위치 공개 횟수 = 남긴 발자국 수. 나는 항상 그 다음 지점에 있다
  const trail = Math.min(
    Math.floor(elapsed / REVEAL_SECONDS),
    ROBBER_PATH.length - 1,
  );
  const myPos = ROBBER_PATH[trail];
  const policeCountdown = started
    ? Math.max(0, Math.ceil((releaseAt - startedAt) / 1000) - elapsed)
    : 0;
  // 시작 좀비가 둘이면 팀원도 이미 좀비다
  const mateAlive = startZombies < 2;
  const mateCaught = !mateAlive || elapsed >= ARREST_AT;
  const arrestBanner =
    mateAlive && elapsed >= ARREST_AT && elapsed < ARREST_AT + ARREST_BANNER_SECONDS;

  // 시간이 다 되면 잠깐 숨을 고른 뒤 생존 승리로 넘어간다
  useEffect(() => {
    if (remaining > 0) return;
    const t = window.setTimeout(onSurvive, 900);
    return () => window.clearTimeout(t);
  }, [remaining, onSurvive]);

  const revealLeft = fmtClock(REVEAL_SECONDS - (elapsed % REVEAL_SECONDS));
  const openQr = () => {
    setQrOpen(true);
    onTask("robber-qr");
  };

  return (
    <>
      <GameBar
        dark={dark}
        remaining={remaining}
        countdown={
          shrink && zoneShrink.remaining !== null
            ? app.revealShrinkCountdown(revealLeft, fmtClock(zoneShrink.remaining))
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
              me={myPos}
              radius={mateCaught ? VISION_ALL_PX : VISION_NARROW_PX}
              dark={dark}
            />
          )}

          {/* 공개된 내 발자국 - 쫓는 쪽이 따라오는 바로 그 흔적이다 */}
          {!zombie &&
            ROBBER_PATH.slice(0, trail).map((print, i) => (
              <button
                key={i}
                type="button"
                className="demo-footprint absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: print.left, top: print.top }}
                onClick={() => setTapped(i)}
              >
                {tapped === i && (
                  <span
                    className="absolute -inset-[10px] rounded-full border-2"
                    style={{ borderColor: tone.accent }}
                  />
                )}
                <Image
                  src="/app-icons/shoeprint_green.svg"
                  alt=""
                  width={54}
                  height={38}
                  style={{ transform: `rotate(${print.rotate}deg)` }}
                />
              </button>
            ))}

          {/* 같은 편은 안개 속에서도 늘 보이고, 좀비는 시야가 넓어진 뒤에야 보인다 */}
          {zombie && started && (
            <>
              <RoleMarker
                key={mateCaught ? "mate-zombie" : "mate"}
                team={mateCaught ? "police" : "robber"}
                left={SURVIVOR_MATE.left}
                top={SURVIVOR_MATE.top}
              />
              {mateCaught && <RoleMarker team="police" left={FIRST_ZOMBIE.left} top={FIRST_ZOMBIE.top} />}
            </>
          )}

          <PingLayer ping={ping} dark={dark} />

          {/* 내 위치 - 공개될 때마다 다음 지점으로 옮겨 간다 */}
          <span
            className="absolute size-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full ring-4 ring-white transition-all duration-1000"
            style={{ left: myPos.left, top: myPos.top, backgroundColor: tone.accent }}
          />
        </div>

        {/* 쫓는 쪽 시작 카운트다운 (police_start_countdown.dart: 1분 미만은 빨강) */}
        {policeCountdown > 0 && !showParticipants && (
          <p
            className="pointer-events-none absolute inset-x-0 top-[24px] text-center text-[16px] font-semibold"
            style={{ color: appColors.red }}
          >
            {app.policeStartCountdown(fmtClock(policeCountdown))}
          </p>
        )}

        {arrestBanner && !showParticipants && <EventBanner text={app.arrestNotice(CHASER, TEAMMATE)} />}

        {/* 참가자 목록 (participant_overlay.dart) */}
        {showParticipants && (
          <div className="absolute inset-0 flex flex-col">
            <DemoParticipants myTeam="robber" dark={dark} infected={zombie && mateCaught ? [TEAMMATE] : []} />
          </div>
        )}

        {/* 좌하단: 내 위치 */}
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

        {/* 우하단 - 지도에서는 채팅만, 참가자 목록에서는 내 QR 과 채팅. 좀비 모드는 채팅이 없다 */}
        <GameButtons side="right">
          {showParticipants && (
            <MapButton icon="/demo/icon_qr_code.svg" label={app.menuMyQr} dark={dark} onClick={openQr} />
          )}
          {!zombie && <GameChatButton chat={chat} dark={dark} />}
        </GameButtons>

        {/* 가운데 아래 플로팅 메뉴: 좌표, 참가자, 내 QR */}
        {!showParticipants && !chat.open && !qrOpen && (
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
                key: "myQr",
                label: app.menuMyQr,
                icon: "/demo/icon_qr_code.svg",
                onTap: openQr,
              },
            ]}
          />
        )}
        <ShrinkNotice text={zoneShrink.notice} dark={dark} />
        {!zombie && <GameChatPreview chat={chat} dark={dark} />}
        {!zombie && <GameChatPanel chat={chat} dark={dark} />}
      </div>

      {/* 게임 나가기 확인 (gameLeaveConfirm 문구 그대로) */}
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

      {/* 내 QR 다이얼로그 (qr_display_dialog.dart). 어두운 쪽은 검정 카드에 초록 글씨다 */}
      {qrOpen && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/50 px-[36px]">
          <div
            className="flex w-full flex-col items-center rounded-[24px] px-[24px] py-[28px]"
            style={{ backgroundColor: tone.surface }}
          >
            <p
              className={`text-[20px] ${dark ? "font-moneygraphy" : "font-semibold"}`}
              style={{ color: tone.accent }}
            >
              {app.qrDisplayTitle}
            </p>
            <div className="mt-[20px] rounded-[16px] bg-white p-[12px]">
              <FakeQr size={176} />
            </div>
            <p className="mt-[20px] text-[14px]" style={{ color: dark ? appColors.black300 : appColors.black600 }}>
              {app.qrDisplayMessage}
            </p>
            <button
              type="button"
              onClick={() => setQrOpen(false)}
              className="mt-[20px] flex h-[52px] w-full items-center justify-center rounded-[12px] text-[16px] font-semibold transition-transform active:scale-95"
              style={{ backgroundColor: tone.accent, color: tone.onAccent }}
            >
              {app.close}
            </button>
          </div>
        </div>
      )}

      {/* 역할 배너 → 설명 장면, 출동 6초 전에는 지도 위로 출동 카운팅이 덮는다 */}
      <DemoGameStart team="robber" releaseAt={releaseAt} onStarted={onStarted} />
    </>
  );
}
