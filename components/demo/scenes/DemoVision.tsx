"use client";

import Image from "next/image";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { appColors } from "@/lib/app-tokens";
import { roleIcon, type DemoTeam } from "@/lib/demo/scenes";

// 좀비 모드의 시야 안개 (zone_geometry.dart renderFog). 구역을 안개로 채우고 내 둘레만
// 둥글게 뚫는다. 좀비(다크)는 회청색, 생존자(라이트)는 흰 안개다. 안개 속의 상대는 보이지 않는다.

const W = 393;
/** 시야 경계에서 안개가 다 짙어지기까지 (반경 대비) */
const SOFT_EDGE = 0.25;

// 안개 무늬 - 흐린 원을 흩뿌린다. 시드를 고정해 서버와 화면이 같은 그림을 그린다
const PUFFS = (() => {
  let s = 7;
  const r = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  return Array.from({ length: 90 }, () => ({
    x: Math.round(r() * 430),
    y: Math.round(r() * 430),
    r: Math.round(24 + r() * 40),
    o: Math.round((0.12 + r() * 0.28) * 100) / 100,
  }));
})();

export function VisionFog({
  zone,
  me,
  radius,
  dark,
}: {
  /** 구역 원. 크기는 px, 중심은 화면 비율(%) */
  zone: { size: number; left: number; top: number };
  me: { left: string; top: string };
  radius: number;
  dark: boolean;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const ref = useRef<SVGSVGElement>(null);
  const [height, setHeight] = useState(729);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setHeight(el.clientHeight || 729);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const cx = (zone.left / 100) * W;
  const cy = (zone.top / 100) * height;
  const meX = (parseFloat(me.left) / 100) * W;
  const meY = (parseFloat(me.top) / 100) * height;
  const puff = dark ? appColors.black400 : appColors.white;
  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${W} ${height}`}
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${uid}hole`}>
          <stop offset={1 / (1 + SOFT_EDGE)} stopColor="#000" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}puff`}>
          <stop offset="0.3" stopColor={puff} />
          <stop offset="1" stopColor={puff} stopOpacity="0" />
        </radialGradient>
        <mask id={`${uid}mask`} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={height}>
          {/* 반지름 1 인 원을 키워 쓴다. 구역과 시야가 바뀔 때 크기와 자리가 부드럽게 따라온다 */}
          <circle
            r="1"
            fill="#fff"
            style={{
              transform: `translate(${cx}px, ${cy}px) scale(${zone.size / 2})`,
              transition: "transform 1.2s ease-in-out",
            }}
          />
          <circle
            r="1"
            fill={`url(#${uid}hole)`}
            style={{
              transform: `translate(${meX}px, ${meY}px) scale(${radius * (1 + SOFT_EDGE)})`,
              transition: "transform 1.2s ease-in-out",
            }}
          />
        </mask>
      </defs>
      <g mask={`url(#${uid}mask)`}>
        <rect
          width={W}
          height={height}
          fill={dark ? appColors.black900 : appColors.black600}
          fillOpacity={dark ? 0.4 : 0.6}
        />
        {PUFFS.map((p, i) => (
          <circle
            key={i}
            cx={W / 2 - 215 + p.x}
            cy={height * 0.46 - 215 + p.y}
            r={p.r}
            fill={`url(#${uid}puff)`}
            opacity={p.o}
          />
        ))}
      </g>
    </svg>
  );
}

/** 위치 공개 표시. 좀비 모드는 발자국 대신 역할 얼굴이 뜬다 */
export function RoleMarker({ team, left, top }: { team: DemoTeam; left: string; top: string }) {
  return (
    <span
      className="demo-footprint pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left, top }}
    >
      <Image src={roleIcon("zombie", team, false)} alt="" width={32} height={32} />
    </span>
  );
}
