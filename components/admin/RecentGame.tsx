"use client";

import { readInlineData } from "react-relay";
import type { RecentGame_game$key } from "@/__generated__/RecentGame_game.graphql";
import { RecentGameFragment } from "@/lib/admin/gql/RecentGame";
import type { RecentGameValue, RecentText } from "@/lib/admin/recentGame";

/** 따로 묻는 쿼리에서 받은 최근 판(@inline 프래그먼트)을 평범한 값으로 꺼낸다 */
export function readRecentGame(ref: RecentGame_game$key | null | undefined): RecentGameValue | null {
  return ref ? readInlineData(RecentGameFragment, ref) : null;
}

const TONE: Record<RecentText["kind"], string> = {
  ago: "text-sd-fg-muted",
  none: "text-sd-fg-subtle",
  unknown: "text-sd-fg-subtle",
};

/**
 * 최근 판 글자 한 칸. 줄바꿈 없이 숫자 폭을 맞추고, 풀어 쓴 말은 마우스를 올리면 보인다.
 * label 이면 칸 머리 없이 혼자 쓰는 자리라 게임패드 아이콘을 앞에 둬 가입 날짜 같은 다른 날짜와 구분한다.
 * 날짜만 있는 글자면 무슨 날짜인지 srPrefix 로 화면 낭독기에 알린다
 */
export function RecentGameText({ value, label = false, srPrefix = "", className = "" }: { value: RecentText; label?: boolean; srPrefix?: string; className?: string }) {
  if (!label) {
    return (
      <span title={value.title} className={`whitespace-nowrap tabular-nums ${TONE[value.kind]} ${className}`}>
        {value.text}
      </span>
    );
  }
  return (
    <span title={value.title} className={`inline-flex items-center gap-1 whitespace-nowrap tabular-nums ${TONE[value.kind]} ${className}`}>
      <GamepadIcon />
      {srPrefix && <span className="sr-only">{srPrefix} </span>}
      {value.label}
    </span>
  );
}

// lucide gamepad-2 (ISC). 어드민의 다른 아이콘(SplitParts)처럼 패키지 없이 SVG 로 둔다
function GamepadIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[14px] w-[14px] shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <line x1="6" x2="10" y1="11" y2="11" />
      <line x1="8" x2="8" y1="9" y2="13" />
      <line x1="15" x2="15.01" y1="12" y2="12" />
      <line x1="18" x2="18.01" y1="10" y2="10" />
      <path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z" />
    </svg>
  );
}
