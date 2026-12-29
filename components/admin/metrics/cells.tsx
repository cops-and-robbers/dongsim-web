"use client";

import type { ReactNode } from "react";
import { useCompare } from "@/components/admin/metrics/compareContext";
import type { Ratio } from "@/lib/metrics/weekly/numbers";

/** 지표 화면의 숫자 칸과 글자 도우미. 여러 탭이 같이 쓴다 (#145) */

/** 비율의 분모가 이보다 작으면 참고용이라고 적는다 */
export const MIN_SAMPLE = 30;

export const fmt = (n: number) => Math.round(n).toLocaleString("ko-KR");
export const md = (ymd: string | null) => {
  if (!ymd) return "-";
  const [, m, d] = ymd.split("-").map(Number);
  return `${m}월 ${d}일`;
};
export const seoulDay = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date(iso));
export const firstLine = (caption: string | null) => caption?.split(/\r?\n/).find((l) => l.trim())?.trim() ?? "(캡션 없음)";
export const rate = (r: Ratio) => (r.den > 0 ? r.num / r.den : null);
export const pct = (v: number | null, digits = 1) => (v === null ? "-" : `${(v * 100).toFixed(digits)}%`);

/**
 * 이전 기간과의 차이. 화살표와 색을 같이 쓴다(색만으로 뜻을 전하지 않는다).
 * 좋아진 쪽은 초록, 나빠진 쪽은 빨강 대신 회색(Polaris). good 이 "down" 이면(삭제 비율처럼) 줄어든 게 좋은 것이다.
 * 개수는 이전 기간이 20 이상일 때만 비율을 붙인다. 작은 숫자에서 3 → 6 이 "+100%"로 부풀려 보이기 때문이다.
 */
export function Delta({
  now,
  before,
  size = "sm",
  good = "up",
  points = false,
}: {
  now: number;
  before: number;
  size?: "sm" | "md";
  good?: "up" | "down";
  /** 비율끼리의 차이(%p)로 적는다. now, before 는 0~1 */
  points?: boolean;
}) {
  const cmp = useCompare();
  const diff = points ? (now - before) * 100 : Math.round(now - before);
  const text = size === "md" ? "text-[14px]" : "text-[12px]";
  if (points ? Math.abs(diff) < 0.05 : diff === 0) return <span className={`${text} font-semibold text-sd-fg-subtle`}>{cmp.word}과 같아요</span>;
  const up = diff > 0;
  const better = good === "up" ? up : !up;
  const amount = points ? `${Math.abs(diff).toFixed(1)}%p` : fmt(Math.abs(diff));
  const pctPart = !points && before >= 20 ? ` (${up ? "+" : "-"}${Math.round((Math.abs(diff) / before) * 100)}%)` : "";
  return (
    <span className={`inline-flex items-center gap-0.5 ${text} font-bold tabular-nums ${better ? "text-chart-up" : "text-sd-fg-muted"}`}>
      <svg viewBox="0 0 24 24" className={`h-3.5 w-3.5 ${up ? "" : "rotate-180"}`} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M12 19V6M6 12l6-6 6 6" />
      </svg>
      <span className="sr-only">{up ? "늘어남" : "줄어듦"}</span>
      {amount}
      {pctPart}
    </span>
  );
}

/**
 * 개수 칸. 이전 기간 중에 그 소스를 아직 모으기 전인 날이 있으면(noPrev) 이전 기간 합이 작게 나와
 * 크게 늘어난 것처럼 보인다. 그때는 증감을 숨기고 "이전 기간 숫자 없음"이라고 적는다
 */
export function Step({
  label,
  now,
  before,
  sub,
  unit = "",
  noPrev = false,
  none = false,
  good = "up",
}: {
  label: string;
  now: number;
  before: number;
  sub?: string;
  /** 숫자 뒤에 붙는 단위(판 등). 없으면 숫자만 */
  unit?: string;
  noPrev?: boolean;
  /** 이 기간 전체가 그 소스를 모으기 전이면 0 이 아니라 "-" 로 보인다 */
  none?: boolean;
  /** 삭제처럼 줄어야 좋은 숫자면 "down" */
  good?: "up" | "down";
}) {
  const cmp = useCompare();
  if (none) return <Cell label={label} value="-" lines={["이 기간엔 숫자가 없어요"]} />;
  return (
    <div className="flex flex-col gap-1 bg-sd-surface px-4 py-4">
      <span className="text-[13px] font-medium text-sd-fg-muted">{label}</span>
      {/* 큰 숫자는 비례 숫자로 둔다. 고정폭(tabular)은 121 처럼 듬성해 보인다 */}
      <span className="text-[24px] font-bold leading-tight text-sd-fg">
        {fmt(now)}
        {unit && <span className="ml-0.5 text-[15px] font-semibold text-sd-fg-muted">{unit}</span>}
      </span>
      {/* 비교를 껐으면 증감과 비교 줄을 숨기고 덧붙이는 설명(sub)만 남긴다 */}
      {!cmp.on ? (
        sub && <span className="text-[12px] text-sd-fg-subtle">{sub}</span>
      ) : noPrev ? (
        <span className="text-[12px] text-sd-fg-subtle">
          {cmp.word} 숫자 없음{sub ? `, ${sub}` : ""}
        </span>
      ) : (
        <>
          <Delta now={now} before={before} good={good} />
          <span className="text-[12px] text-sd-fg-subtle tabular-nums">
            {cmp.word} {fmt(before)}
            {unit}
            {sub ? `, ${sub}` : ""}
          </span>
        </>
      )}
    </div>
  );
}

/**
 * 비율 칸. 분자와 분모를 같이 적어 무엇을 나눴는지 보인다. 분모가 적으면 참고용이라고 적고 증감을 숨긴다
 */
export function RatioCell({
  label,
  now,
  before,
  of,
  good = "up",
  noPrev = false,
}: {
  label: string;
  now: Ratio;
  before?: Ratio;
  /** "99 / 459" 옆에 붙는 설명. 예: "방문 중 버튼 클릭" */
  of: string;
  good?: "up" | "down";
  noPrev?: boolean;
}) {
  const v = rate(now);
  const small = now.den < MIN_SAMPLE;
  const b = before ? rate(before) : null;
  const cmp = useCompare();
  const comparable = cmp.on && !noPrev && !small && !!before && before.den >= MIN_SAMPLE && b !== null && v !== null;
  return (
    <div className="flex flex-col gap-1 bg-sd-surface px-4 py-4">
      <span className="text-[13px] font-medium text-sd-fg-muted">{label}</span>
      <span className={`text-[24px] font-bold leading-tight ${small ? "text-sd-fg-muted" : "text-sd-fg"}`}>{pct(v)}</span>
      {comparable && <Delta now={v as number} before={b as number} points good={good} />}
      <span className="text-[12px] text-sd-fg-subtle tabular-nums">
        {fmt(now.num)} / {fmt(now.den)}, {of}
      </span>
      {small && now.den > 0 && <span className="text-[12px] text-sd-fg-subtle">숫자가 적어 참고만 해요</span>}
      {comparable && (
        <span className="text-[12px] text-sd-fg-subtle tabular-nums">
          {cmp.word} {pct(b)}
        </span>
      )}
    </div>
  );
}

export function Cell({ label, value, lines }: { label: string; value: string; lines: string[] }) {
  return (
    <div className="flex flex-col gap-1 bg-sd-surface px-4 py-4">
      <span className="text-[13px] font-medium text-sd-fg-muted">{label}</span>
      <span className="text-[24px] font-bold leading-tight text-sd-fg">{value}</span>
      {lines.map((l) => (
        <span key={l} className="text-[12px] text-sd-fg-subtle tabular-nums">
          {l}
        </span>
      ))}
    </div>
  );
}

/** 칸 묶음. 칸 수에 맞춰 줄을 나눈다(5칸이면 넓은 화면에서 한 줄) */
export function Cells({ children, cols = 4 }: { children: ReactNode; cols?: 2 | 3 | 4 | 5 }) {
  const wide = cols === 5 ? "sm:grid-cols-3 lg:grid-cols-5" : cols === 3 ? "[&>*:last-child]:col-span-2 sm:grid-cols-3 sm:[&>*:last-child]:col-span-1" : cols === 2 ? "sm:grid-cols-2" : "sm:grid-cols-4";
  return <div className={`grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-sd-line bg-sd-hairline ${wide}`}>{children}</div>;
}

/** 탭 안의 묶음 제목. 무엇을 묻는 묶음인지 한 줄로 */
export function Group({ title, icon, note, children }: { title: string; icon?: ReactNode; note?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div>
        <h2 className="flex items-center gap-1.5 text-[16px] font-bold text-sd-fg">
          {icon}
          {title}
        </h2>
        {note && <p className="mt-1 text-[12px] leading-relaxed text-sd-fg-subtle">{note}</p>}
      </div>
      {children}
    </section>
  );
}

export const Note = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <p className={`text-[12px] leading-relaxed text-sd-fg-subtle ${className}`}>{children}</p>
);
