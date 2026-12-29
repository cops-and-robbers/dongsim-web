"use client";

import { Fragment, useId, type ReactNode } from "react";
import { motion } from "motion/react";
import type { InstagramSide } from "@/lib/metrics/dashboard/instagram";
import type { InstagramAccount } from "@/lib/metrics/instagram/accounts";
import { fmt } from "./cells";

/** 인스타 프로필 사진. 아직 못 받았으면 계정 이름 첫 글자 */
export function Face({ handle, src, size = 40, className = "" }: { handle: string; src: string | null | undefined; size?: number; className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-sd-gray-300 font-bold text-sd-fg-muted ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      aria-hidden
    >
      {src ? (
        // 인스타 CDN 주소는 날마다 바뀌고 서명이 붙어 next/image 최적화를 거치지 않는다
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
      ) : (
        handle[0].toUpperCase()
      )}
    </span>
  );
}

/** 좁은 화면에서 계정 이름이 밑줄(_) 뒤에서 줄을 바꾸게 */
export function Handle({ children }: { children: string }) {
  return children.split("_").map((part, i, all) => (
    <Fragment key={i}>
      {part}
      {i < all.length - 1 && (
        <>
          _<wbr />
        </>
      )}
    </Fragment>
  ));
}

/**
 * 볼 계정 고르기. 인스타그램에서 프로필을 바꾸듯 사진과 계정 이름으로 고른다.
 * "한국어 계정" 같은 우리끼리 부르는 이름은 쓰지 않는다
 */
export function AccountSwitch({
  sides,
  faces,
  value,
  onChange,
}: {
  sides: InstagramSide[];
  faces: Partial<Record<InstagramAccount, string | null>>;
  value: InstagramAccount | "both";
  onChange: (v: InstagramAccount | "both") => void;
}) {
  const gid = useId();
  const chip = (v: InstagramAccount | "both", face: ReactNode, name: ReactNode, sub: string) => {
    const on = v === value;
    return (
      <button
        key={v}
        type="button"
        aria-pressed={on}
        onClick={() => onChange(v)}
        className={`relative flex min-w-0 flex-col items-center gap-2 rounded-2xl border px-2 py-3 text-center outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent sm:flex-row sm:gap-3 sm:px-4 sm:text-left ${
          on ? "border-transparent bg-sd-surface" : "border-sd-line bg-sd-surface hover:bg-sd-fill"
        }`}
      >
        {on && (
          <motion.span
            layoutId={gid}
            className="pointer-events-none absolute -inset-px rounded-2xl border-2 border-accent bg-accent-weak"
            transition={{ type: "spring", stiffness: 400, damping: 34 }}
          />
        )}
        <span className="relative flex shrink-0">{face}</span>
        <span className="relative min-w-0">
          <span className="block text-[12px] font-bold leading-tight text-sd-fg sm:truncate sm:text-[14px]">{name}</span>
          <span className="mt-0.5 block text-[11px] text-sd-fg-muted tabular-nums sm:text-[12px]">{sub}</span>
        </span>
      </button>
    );
  };
  return (
    <div role="group" aria-label="볼 인스타그램 계정" className="grid grid-cols-3 gap-2 sm:gap-3">
      {sides.map((s) => chip(s.account, <Face handle={s.handle} src={faces[s.account]} />, <Handle>{s.handle}</Handle>, s.followers ? `팔로워 ${fmt(s.followers.now)}명` : "기록 없음"))}
      {chip(
        "both",
        sides.map((s, i) => <Face key={s.account} handle={s.handle} src={faces[s.account]} size={32} className={`ring-2 ring-sd-surface ${i ? "-ml-2.5" : ""} my-1`} />),
        "함께 보기",
        "두 계정 비교",
      )}
    </div>
  );
}
