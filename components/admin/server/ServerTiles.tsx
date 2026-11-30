"use client";

import { useRef, type KeyboardEvent } from "react";
import { COMPONENTS, headroomOf, healthOf, HEALTH_LABEL, pctLabel, resourcesOf, tightestOf, type Health, type HostKey, type ServerStatus } from "@/lib/admin/serverStatus";

// 맨 위 한 줄 답 아래의 서버 세 칸. 스크롤 없이 세 서버 상태를 한 번에 보고, 누르면 아래 상세가 그 서버로 바뀐다(탭).
// 칸마다 상태(점, 글자)와 지금 가장 빠듯한 값 하나만 둔다. 숫자를 여럿 두면 한눈에 안 들어온다(NN/g 대시보드 글).
// 키보드로는 왼쪽, 오른쪽 화살표로 옮긴다(WAI-ARIA 탭 패턴)
const DOT: Record<Health, string> = {
  ok: "bg-sd-positive",
  pending: "bg-sd-warning",
  firing: "bg-sd-critical animate-pulse",
  down: "bg-sd-critical",
  unknown: "bg-sd-fg-subtle",
};
const TEXT: Record<Health, string> = { ok: "text-sd-positive", pending: "text-sd-warning", firing: "text-sd-critical", down: "text-sd-critical", unknown: "text-sd-fg-subtle" };

export const TILE_KEYS: HostKey[] = ["prod", "voice", "dev"];

function Primary({ s, k }: { s: ServerStatus; k: HostKey }) {
  const m = s.metrics;
  if (k === "voice" && m) {
    return (
      <>
        <p className="mt-2.5 flex items-baseline gap-0.5">
          <span className="text-[22px] font-bold leading-none tabular-nums text-sd-fg sm:text-[26px]">{m.voice.people ?? "-"}</span>
          <span className="text-[13px] font-semibold text-sd-fg-subtle">명</span>
        </p>
        <p className="mt-1 truncate text-[12px] font-semibold text-sd-fg-subtle">무전 중</p>
        <p className="mt-0.5 hidden truncate text-[12px] text-sd-fg-subtle sm:block">CPU {pctLabel(m.voice.cpu)}</p>
      </>
    );
  }
  const t = tightestOf(resourcesOf(m, k));
  if (!t) return <p className="mt-2.5 text-[12px] text-sd-fg-subtle">서버 상태를 불러오지 못했어요</p>;
  const room = headroomOf(t.value, t.threshold);
  return (
    <>
      <p className="mt-2.5 text-[22px] font-bold leading-none tabular-nums text-sd-fg sm:text-[26px]">{pctLabel(t.value)}</p>
      <p className="mt-1 truncate text-[12px] font-semibold text-sd-fg-subtle">{t.label}</p>
      {/* 폰에서는 칸이 좁아 이름까지만. 여유는 아래 상세에 있다 */}
      {room !== null && (
        <p className={`mt-0.5 hidden truncate text-[12px] sm:block ${room <= 0 ? "font-semibold text-sd-critical" : "text-sd-fg-subtle"}`}>
          {room > 0 ? `경고 기준까지 ${Math.round(room)}%p` : "경고 기준을 넘었어요"}
        </p>
      )}
    </>
  );
}

export function ServerTiles({ s, selected, onSelect }: { s: ServerStatus; selected: HostKey; onSelect: (k: HostKey) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (i + d + TILE_KEYS.length) % TILE_KEYS.length;
    onSelect(TILE_KEYS[next]);
    refs.current[next]?.focus();
  };
  return (
    <div role="tablist" aria-label="서버" className="grid grid-cols-3 gap-2 sm:gap-3">
      {TILE_KEYS.map((k, i) => {
        const h = healthOf(s, k);
        const on = k === selected;
        return (
          <button
            key={k}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`tile-${k}`}
            aria-selected={on}
            aria-controls="server-panel"
            tabIndex={on ? 0 : -1}
            onClick={() => onSelect(k)}
            onKeyDown={(e) => onKey(e, i)}
            className={`min-w-0 rounded-2xl border bg-sd-surface px-3 py-3 text-left outline-none transition sm:px-4 sm:py-3.5 focus-visible:ring-2 focus-visible:ring-accent ${
              on ? "border-accent shadow-[0_0_0_1px_var(--color-accent)]" : "border-sd-line hover:border-sd-fg-subtle"
            }`}
          >
            <p className="truncate text-[13px] font-bold text-sd-fg">{COMPONENTS[k].name}</p>
            <p className={`mt-1 flex items-center gap-1.5 text-[12px] font-semibold ${TEXT[h]}`}>
              <span className={`size-2 shrink-0 rounded-full ${DOT[h]}`} aria-hidden />
              {HEALTH_LABEL[h]}
            </p>
            <Primary s={s} k={k} />
          </button>
        );
      })}
    </div>
  );
}
