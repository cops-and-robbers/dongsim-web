"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AlertIcon, CheckIcon, XIcon } from "@/components/admin/icons";
import { HEALTH_LABEL, pctLabel, type Health } from "@/lib/admin/serverStatus";

// 서버 화면의 작은 부품. 상태는 색만으로 말하지 않고 늘 아이콘과 글자를 함께 둔다(WCAG 1.4.1, Carbon 상태 표시 패턴).

const PILL: Record<Health, { box: string; Icon: ((p: { className?: string }) => ReactNode) | null }> = {
  ok: { box: "bg-sd-positive-weak text-sd-positive", Icon: CheckIcon },
  pending: { box: "bg-sd-warning-weak text-sd-warning", Icon: AlertIcon },
  firing: { box: "bg-sd-critical-weak text-sd-critical", Icon: AlertIcon },
  down: { box: "bg-sd-critical-weak text-sd-critical", Icon: XIcon },
  unknown: { box: "bg-sd-gray-200 text-sd-fg-muted", Icon: null },
};

export function HealthPill({ health, label }: { health: Health; label?: string }) {
  const p = PILL[health];
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-0.5 text-[12px] font-semibold ${p.box}`}>
      {p.Icon && <p.Icon className="h-3.5 w-3.5" />}
      {label ?? HEALTH_LABEL[health]}
    </span>
  );
}

/** 숫자 하나와 단위. 판정이 필요한 숫자는 아래에 글자로 판정을 둔다 */
export function Fact({ label, value, unit, note, dim = false }: { label: string; value: ReactNode; unit?: string; note?: ReactNode; dim?: boolean }) {
  return (
    <div className="min-w-0">
      <p className="truncate text-[12px] font-medium text-sd-fg-subtle">{label}</p>
      <p className={`mt-1 flex items-baseline gap-0.5 ${dim ? "opacity-60" : ""}`}>
        <span className="text-[20px] font-bold leading-none tracking-tight tabular-nums text-sd-fg">{value}</span>
        {unit && <span className="text-[13px] font-semibold text-sd-fg-subtle">{unit}</span>}
      </p>
      {note && <p className="mt-1 text-[11.5px] leading-snug text-sd-fg-subtle">{note}</p>}
    </div>
  );
}

/**
 * 자원 여유 막대. 큰 숫자는 지금 쓰는 양, 아래 글은 "경고 기준까지 몇 %p 남았나". 기준 이름과 숫자를 막대마다 되풀이하지 않고
 * 여유로 말하면 "괜찮나"를 바로 읽는다. 0~100% 를 다 그려야 89% 가 "거의 찼다"로 읽힌다(축을 자르지 않는다).
 * 기준 자리에는 눈금을 긋고, 색은 그 규칙의 상태가 정한다. 값이 높다고 미리 칠하지 않는다(디스코드 경고와 같은 말을 하게)
 */
/** plain 이면 여유 대신 기준만 적는다(무전 CPU 는 80% 에 닿는 즉시 막히지 않아 "까지 몇 %p"가 오해를 부른다) */
export function Gauge({ label, value, threshold, lineName = "경고 기준", state = "ok", plain = false }: { label: string; value: number | null; threshold?: number | null; lineName?: string; state?: "ok" | "pending" | "firing"; plain?: boolean }) {
  // 값은 두 테마 모두 파랑. 다크 테마 강조색(초록)을 쓰면 "정상" 초록과 같은 뜻으로 읽힌다
  const bar = state === "firing" ? "bg-sd-critical" : state === "pending" ? "bg-sd-warning" : "bg-sd-info";
  const text = state === "firing" ? "text-sd-critical" : state === "pending" ? "text-sd-warning" : "text-sd-fg";
  const width = value === null ? 0 : Math.max(1.5, Math.min(100, value * 100));
  const room = value === null || threshold == null ? null : Math.round((threshold - value) * 100);
  // 기준이 없는 자원은 아래 글을 비워 둔다(없어도 읽는 법이 같다). 같은 줄의 다른 막대와 높이는 맞춘다
  const caption = threshold == null ? " " : plain ? `${lineName} ${pctLabel(threshold)}` : room === null ? `${lineName}(${pctLabel(threshold)})` : room > 0 ? `${lineName}(${pctLabel(threshold)})까지 ${room}%p` : `${lineName}(${pctLabel(threshold)})을 넘었어요`;
  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-2">
        <span className="truncate text-[12.5px] font-semibold text-sd-fg-muted">{label}</span>
        <span className={`text-[20px] font-bold leading-none tracking-tight tabular-nums ${text}`}>{pctLabel(value)}</span>
      </div>
      <div className="relative mt-2.5 h-2 rounded-full bg-sd-gray-200" role="meter" aria-label={`${label}, ${caption}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value === null ? undefined : Math.round(value * 100)}>
        <div className={`h-full rounded-full transition-[width] duration-500 ${bar}`} style={{ width: `${width}%` }} />
        {threshold != null && <div className="absolute -bottom-1 -top-1 w-[2px] -translate-x-1/2 rounded-full bg-sd-fg-muted" style={{ left: `${threshold * 100}%` }} aria-hidden />}
      </div>
      <p className={`mt-1.5 truncate text-[11.5px] tabular-nums ${room !== null && room <= 0 ? "font-semibold text-sd-critical" : "text-sd-fg-subtle"}`}>{caption}</p>
    </div>
  );
}

/** 상세 안 묶음 제목. 오른쪽에 기준이나 요약을 작게 둔다 */
export function Block({ title, right, children }: { title: string; right?: ReactNode; children: ReactNode }) {
  return (
    <section className="min-w-0">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="text-[13px] font-bold text-sd-fg">{title}</h3>
        {right && <div className="text-[12px] text-sd-fg-subtle">{right}</div>}
      </div>
      {children}
    </section>
  );
}

/**
 * 막대와 추이 그래프의 말풍선. 가리키는 칸 위 가운데에 두되, 말풍선 폭을 재서 부모 상자 양 끝과 화면 밖으로 나가지 않게 민다
 * (폰 375px 에서 긴 말풍선이 왼쪽으로 잘리던 것)
 */
export function HoverTip({ at, total, children }: { at: number; total: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [left, setLeft] = useState<number | null>(null);
  useLayoutEffect(() => {
    const tip = ref.current;
    const box = tip?.parentElement;
    if (!tip || !box) return;
    const w = tip.offsetWidth;
    const bw = box.clientWidth;
    const r = box.getBoundingClientRect();
    const center = ((at + 0.5) / total) * bw;
    // 상자 안, 그리고 화면 안(양옆 8px)으로 묶는다
    const min = Math.max(w / 2, 8 - r.left + w / 2);
    const max = Math.min(bw - w / 2, window.innerWidth - 8 - r.left - w / 2);
    setLeft(Math.min(Math.max(center, min), Math.max(min, max)));
  }, [at, total, children]);
  return (
    <div
      ref={ref}
      className="pointer-events-none absolute -top-1 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg border border-sd-line bg-sd-surface px-2.5 py-1.5 text-[12px] shadow-sm"
      style={{ left: left ?? `${((at + 0.5) / total) * 100}%`, visibility: left === null ? "hidden" : "visible" }}
    >
      {children}
    </div>
  );
}
