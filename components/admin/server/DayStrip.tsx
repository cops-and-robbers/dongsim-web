"use client";

import { useState } from "react";
import { dayLabel, type Day, type DayMark } from "@/lib/admin/serverStatus";
import { HoverTip } from "./parts";

// 최근 30일 날짜 막대. 상태 페이지(Statuspage, GitHub Status)가 구성 요소마다 두는 그 막대다.
// 날마다 가장 나빴던 것 하나로 칠하고, 막대 아래 한 줄로 몇 번이었는지 글자로 적는다(색만으로 말하지 않기).
// 기록이 있는 날부터만 그린다. 기록 없는 회색 칸이 앞을 채우면 정작 볼 날이 작아진다.
// 칸은 가는 세로 막대로 두고 왼쪽부터 쌓아, 기록이 쌓일수록 오른쪽까지 차오른다
export const MARK: Record<DayMark, { bar: string; label: string }> = {
  ok: { bar: "bg-sd-positive", label: "정상" },
  near: { bar: "bg-sd-warning", label: "기준 잠깐 넘음" },
  alert: { bar: "bg-sd-critical", label: "경고" },
  // 흰 카드 위에서도 칸이 보이게 회색 글자색을 옅게 쓴다(gray-300 은 대비가 1.1:1 이라 칸이 사라져 보인다)
  none: { bar: "bg-sd-fg-subtle/30", label: "기록 없음" },
};

const dayText = (d: Day) => {
  if (d.mark === "none") return "기록 없음";
  const parts = [d.alerts ? `경고 ${d.alerts}번` : "", d.nearMisses ? `기준을 잠깐 넘은 일 ${d.nearMisses}번` : ""].filter(Boolean);
  return parts.length ? parts.join(", ") : "경고 없음";
};

/** totals 는 기간 안 경고 수(countsOf). 날짜 칸을 더하면 자정을 넘긴 경고를 두 번 센다 */
export function DayStrip({ days: all, totals }: { days: Day[]; totals: { alerts: number; nearMisses: number } }) {
  const [at, setAt] = useState<number | null>(null);
  const first = all.findIndex((d) => d.mark !== "none");
  const days = first === -1 ? all : all.slice(first);
  const shown = at === null ? null : days[at];
  const alertDays = days.filter((d) => d.alerts).length;
  const nearDays = days.filter((d) => d.mark === "near").length;
  const { alerts, nearMisses: near } = totals;
  const recorded = first !== -1;
  // 경고가 없어도 "경고 없음"을 먼저 말한다. 기준 넘은 횟수만 있으면 경고가 있었는지 헷갈린다
  const summary = !recorded ? "기록 없음" : [alerts ? `경고 ${alerts}번` : "경고 없음", near ? `기준을 잠깐 넘은 일 ${near}번` : ""].filter(Boolean).join(", ");
  return (
    <div>
      {/* 칸 하나 폭은 많아야 14px. 기록이 짧으면 막대 묶음이 왼쪽에 짧게 선다 */}
      <div className="relative" style={{ maxWidth: days.length * 17 }} onMouseLeave={() => setAt(null)}>
        <div className="flex h-8 items-stretch gap-[3px]" role="img" aria-label={`${dayLabel(days[0].start)}부터 ${days.length}일, 경고가 있던 날 ${alertDays}일, 기준을 잠깐 넘은 날 ${nearDays}일`}>
          {days.map((d, i) => (
            <div
              key={d.start}
              onMouseEnter={() => setAt(i)}
              onClick={() => setAt(at === i ? null : i)}
              className={`flex-1 rounded-[3px] transition-opacity ${MARK[d.mark].bar} ${at !== null && at !== i ? "opacity-40" : ""}`}
            />
          ))}
        </div>
        {shown && (
          <HoverTip at={at!} total={days.length}>
            <span className="font-medium text-sd-fg-subtle">{dayLabel(shown.start)},</span>
            <span className="ml-1.5 font-bold text-sd-fg">{dayText(shown)}</span>
          </HoverTip>
        )}
      </div>
      <p className="mt-2 text-[12px] text-sd-fg-subtle">
        {dayLabel(days[0].start)}부터 오늘까지 <span className="font-semibold text-sd-fg-muted">{summary}</span>
      </p>
    </div>
  );
}

/** 날짜 막대 색 읽는 법 */
export function DayLegend() {
  return (
    <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-sd-fg-subtle">
      {(["ok", "near", "alert"] as const).map((m) => (
        <li key={m} className="flex items-center gap-1.5">
          <span className={`h-2.5 w-1.5 rounded-[2px] ${MARK[m].bar}`} aria-hidden />
          {MARK[m].label}
        </li>
      ))}
    </ul>
  );
}
