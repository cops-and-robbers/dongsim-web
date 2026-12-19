"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { appColors } from "@/lib/app-tokens";
import { roleIcon } from "@/lib/demo/scenes";
import { useDemoCopy, useDemoMode } from "../demo-copy";
import { TintIcon, gameTone } from "./DemoGameParts";

// 쫓는 쪽(DemoInGame)과 달아나는 쪽(DemoInGameRobber)이 같이 쓰는 게임 화면 조각.
// 앱은 한 화면에서 isDarkMode 로 나누므로 여기서도 [dark] 만 받는다.

const LONG_PRESS_MS = 450;

export const fmtClock = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

type Point = { left: string; top: string };
export type Ping = Point & { kind: "found" | "suspect" };

/** 상단 앱바 (game_page.dart _buildAppBar). [onBack] 이 있으면 나가기 자리가 지도로 돌아가는 화살표가 된다 */
export function GameBar({
  remaining,
  countdown,
  dark,
  onBack,
  onLeave,
}: {
  remaining: number;
  countdown: string;
  dark: boolean;
  onBack?: () => void;
  onLeave: () => void;
}) {
  const { app } = useDemoCopy();
  const tone = gameTone(dark);
  return (
    <div
      className="relative flex h-[64px] shrink-0 flex-col items-center justify-center"
      style={{ backgroundColor: tone.bar }}
    >
      <button
        type="button"
        aria-label={onBack ? app.chatBackToMap : app.leave}
        onClick={onBack ?? onLeave}
        className="absolute left-[18px] top-1/2 -translate-y-1/2 transition-transform active:scale-90"
      >
        {onBack ? (
          <TintIcon src="/demo/icon_previous.svg" size={24} color={tone.title} />
        ) : (
          <TintIcon src="/demo/icon_gameout.svg" size={24} color={tone.barIcon} />
        )}
      </button>
      <p className="text-[20px] font-bold leading-none" style={{ color: tone.title }}>
        {fmtClock(remaining)}
      </p>
      <p className="mt-[6px] text-[12px] leading-none" style={{ color: tone.countdown }}>
        {countdown}
      </p>
      <span className="absolute right-[12px] top-1/2 -translate-y-1/2">
        <TintIcon src="/demo/icon_info.svg" size={24} color={tone.barIcon} />
      </span>
    </div>
  );
}

/** 지도를 길게 눌러 핑을 남기는 상태. 앱처럼 길게 누르기, 발견/의심 카드, 표시 순서다 */
export function usePings(onDrop: () => void) {
  const [select, setSelect] = useState<Point | null>(null);
  const [pings, setPings] = useState<Ping[]>([]);
  const timer = useRef<number | null>(null);

  const cancel = useCallback(() => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  }, []);
  useEffect(() => cancel, [cancel]);

  const mapHandlers = {
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
      // 선택 카드가 떠 있을 때 지도를 누르면 카드부터 닫힌다
      if (select) {
        setSelect(null);
        return;
      }
      const { clientX, clientY, currentTarget } = e;
      cancel();
      timer.current = window.setTimeout(() => {
        const rect = currentTarget.getBoundingClientRect();
        setSelect({
          left: `${(((clientX - rect.left) / rect.width) * 100).toFixed(1)}%`,
          top: `${(((clientY - rect.top) / rect.height) * 100).toFixed(1)}%`,
        });
      }, LONG_PRESS_MS);
    },
    onPointerUp: cancel,
    onPointerLeave: cancel,
  };
  const drop = (kind: Ping["kind"]) => {
    if (!select) return;
    setPings((prev) => [...prev, { ...select, kind }]);
    setSelect(null);
    onDrop();
  };
  return { mapHandlers, select, pings, drop };
}

/** 핑 표시와 종류 선택 카드 (ping_selection_card.dart) */
export function PingLayer({ ping, dark }: { ping: ReturnType<typeof usePings>; dark: boolean }) {
  const { app } = useDemoCopy();
  const marker = (kind: Ping["kind"]) =>
    dark ? `/demo/icon_ping_${kind}_marker_darkmode.svg` : `/demo/ping_${kind}_marker.svg`;
  const selectIcon = (kind: Ping["kind"]) =>
    dark ? `/demo/icon_ping_${kind}_select_darkmode.svg` : `/demo/ping_${kind}_select.svg`;
  const option = (kind: Ping["kind"], label: string) => (
    <button type="button" onClick={() => ping.drop(kind)} className="flex flex-col items-center px-[16px] py-[8px]">
      <Image src={selectIcon(kind)} alt="" width={24} height={24} />
      <span
        className="mt-[2px] text-[12px] leading-[1.3]"
        style={{ color: dark ? appColors.green : appColors.white }}
      >
        {label}
      </span>
    </button>
  );
  return (
    <>
      {ping.pings.map((p, i) => (
        <span
          key={i}
          className="demo-footprint absolute -translate-x-1/2 -translate-y-full"
          style={{ left: p.left, top: p.top }}
        >
          <Image src={marker(p.kind)} alt="" width={32} height={40} />
        </span>
      ))}
      {ping.select && (
        <div
          className="demo-footprint absolute z-10 flex -translate-x-1/2 -translate-y-full flex-col items-center"
          style={{ left: ping.select.left, top: ping.select.top }}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div
            className="flex items-center rounded-[8px]"
            style={{ backgroundColor: dark ? appColors.black : appColors.blue }}
          >
            {option("found", app.pingFound)}
            <span
              className="h-[40px] w-[2px] rounded-[2px]"
              style={{ backgroundColor: dark ? appColors.black800 : appColors.blue800 }}
            />
            {option("suspect", app.pingSuspect)}
          </div>
          <Image
            src={dark ? "/demo/icon_ping_pin_darkmode.svg" : "/demo/ping_pin.svg"}
            alt=""
            width={20}
            height={32}
          />
        </div>
      )}
    </>
  );
}

/**
 * 체포·감염 알림 배너 (marquee_alert_banner.dart: 빨강, 흰 글자, 마퀴).
 * 문구의 @icon_police, @icon_robber 자리에 팀 아이콘을 끼운다.
 */
export function EventBanner({ text }: { text: string }) {
  const mode = useDemoMode();
  const icon = (team: "police" | "robber") =>
    mode === "zombie" ? roleIcon(mode, team, false) : `/demo/icon_team_${team}.svg`;
  return (
    <div className="pointer-events-none absolute inset-x-[20px] top-[8px]">
      <div className="overflow-hidden rounded-[12px] px-[16px] py-[12px]" style={{ backgroundColor: appColors.red }}>
        <p className="demo-marquee whitespace-nowrap text-[14px] font-semibold text-white">
          {text.split(/(@icon_police|@icon_robber)/).map((part, i) =>
            part === "@icon_police" || part === "@icon_robber" ? (
              <Image
                key={i}
                src={icon(part === "@icon_police" ? "police" : "robber")}
                alt=""
                width={20}
                height={20}
                className="inline-block align-text-bottom"
              />
            ) : (
              <span key={i}>{part}</span>
            ),
          )}
        </p>
      </div>
    </div>
  );
}

/** 지도 아래 양쪽 버튼 줄. bottom 은 앱의 38 + 세이프 영역 34 다 */
export function GameButtons({ side, children }: { side: "left" | "right"; children: ReactNode }) {
  return (
    <div className={`absolute bottom-[72px] flex flex-col gap-[8px] ${side === "left" ? "left-[20px]" : "right-[20px]"}`}>
      {children}
    </div>
  );
}
