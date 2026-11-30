"use client";

import { useId, useRef, useState, type PointerEvent } from "react";
import { clockLabel, pctLabel, type RangeKey, type Series } from "@/lib/admin/serverStatus";
import { HoverTip } from "./parts";

// 기간 그래프 한 장. 사용량(0~100%), 응답 시간(ms), 수(개, 명)를 같은 모양으로 그린다.
// - 사용량은 축을 늘 0~100% 로 둔다. 축을 자르면 89% 가 덜 차 보인다. 다른 값은 가장 큰 값에 맞춘 깔끔한 눈금
// - 경고 기준은 점선과 이름으로 긋고, 기준 위로 올라간 부분만 빨갛게 바꿔 "언제 넘었나"가 따로 읽힌다
// - 선이 둘이면 첫째는 실선과 옅은 칠, 둘째는 점선. 이름은 제목 줄에 바로 적는다(범례를 따로 찾지 않게)
// - 값이 빠진 칸에서는 선을 끊는다. 이어 그리면 없던 값을 지어낸다
// - 마우스나 손가락을 대면 그때 시각과 값이 뜨고, 화면은 세로로 스크롤된다(touch-pan-y)
const W = 300;
const H = 100;
const PAD = 4;

export type Unit = "pct" | "ms" | "count";
export type Line = { name: string; series: Series };

const n0 = new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 0 });

export function formatValue(v: number | null, unit: Unit): string {
  if (v === null || !Number.isFinite(v)) return "-";
  if (unit === "pct") return pctLabel(v);
  if (unit === "ms") return v >= 1000 ? `${(v / 1000).toFixed(v >= 10_000 ? 0 : 1)}초` : `${n0.format(v)}ms`;
  return n0.format(v);
}

/** 눈금 위 끝. 1, 2, 5 단위로 올려 축 숫자가 깔끔하다 */
function niceMax(v: number): number {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 2, 5, 10].map((k) => k * p).find((m) => m >= v) ?? 10 * p;
}

function quantile(values: number[], q: number): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];
}

function runsOf(values: (number | null)[], x: (i: number) => number, y: (v: number) => number): string[] {
  const runs: string[] = [];
  let run: string[] = [];
  values.forEach((v, i) => {
    if (v === null) {
      if (run.length) runs.push(run.join(" "));
      run = [];
    } else run.push(`${x(i).toFixed(1)},${y(v).toFixed(1)}`);
  });
  if (run.length) runs.push(run.join(" "));
  return runs;
}

export function TimeChart({
  title,
  lines,
  unit,
  range,
  threshold = null,
  thresholdLabel,
  floorLine = null,
  floorLabel,
  now,
  height = "h-28",
}: {
  title: string;
  lines: Line[];
  unit: Unit;
  range: RangeKey;
  threshold?: number | null;
  thresholdLabel?: string;
  /** 기준보다 아래의 두 번째 선(무전 차단이 풀리는 60%) */
  floorLine?: number | null;
  floorLabel?: string;
  /** 제목 오른쪽 "지금" 값. 없으면 첫 선의 마지막 값 */
  now?: number | null;
  height?: string;
}) {
  const clip = useId().replace(/:/g, "");
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<number | null>(null);
  const main = lines[0].series;
  const n = main.values.length;
  const all = lines.flatMap((l) => l.series.values).filter((v): v is number => v !== null);
  const mainValues = main.values.filter((v): v is number => v !== null);
  // 사용량은 늘 0~100%. 그 밖은 첫 선이 다 보이는 높이로 잡고, 둘째 선(가장 느림처럼 가끔 튀는 값)은 위로 잘려도 둔다.
  // 튀는 값 하나에 축을 맞추면 평균 선이 바닥에 깔려 읽히지 않는다. 잘린 값도 말풍선에는 그대로 뜬다
  const top = unit === "pct" ? 1 : niceMax(Math.max(...mainValues, quantile(all, 0.9), threshold ?? 0, 0) * 1.15);
  const x = (i: number) => (n < 2 ? W / 2 : (i / (n - 1)) * W);
  const y = (v: number) => PAD + (1 - Math.min(1, Math.max(0, v / top))) * (H - PAD * 2);
  // 마지막 몇 칸 안의 값만 "지금"으로 본다. 수집이 끊겼으면 옛 값을 지금처럼 보여 주지 않는다
  const recent = main.values.slice(-Math.max(2, Math.round(1_800_000 / main.step)));
  const last = now !== undefined ? now : ([...recent].reverse().find((v) => v !== null) ?? null);
  const ty = threshold === null ? null : y(threshold);
  const fy = floorLine === null ? null : y(floorLine);
  const mainRuns = runsOf(main.values, x, y);
  const area = mainRuns.map((r) => {
    const pts = r.split(" ");
    return `${pts[0].split(",")[0]},${y(0)} ${r} ${pts.at(-1)!.split(",")[0]},${y(0)}`;
  });
  const subRuns = lines.slice(1).map((l) => runsOf(l.series.values, x, y));
  const lone = main.values.flatMap((v, i) => (v !== null && (main.values[i - 1] ?? null) === null && (main.values[i + 1] ?? null) === null ? [i] : []));
  const empty = all.length === 0;

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setAt(Math.round(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * (n - 1)));
  };
  const over = (v: number | null) => threshold !== null && v !== null && v >= threshold;

  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-2">
        <p className="min-w-0 truncate text-[13px] font-semibold text-sd-fg-muted">
          {title}
          {lines.length > 1 && (
            <span className="ml-2 font-normal text-sd-fg-subtle">
              {lines.map((l, i) => (
                <span key={l.name} className="mr-2 inline-flex items-center gap-1">
                  <span className={`inline-block w-3 border-t-2 border-sd-info ${i ? "border-dashed opacity-70" : ""}`} aria-hidden />
                  {l.name}
                </span>
              ))}
            </span>
          )}
        </p>
        <p className="shrink-0 text-[12px] text-sd-fg-subtle">
          {/* 폰의 두 장씩 놓은 그래프에서는 제목 자리가 좁아 "지금"을 뺀다 */}
          <span className="hidden sm:inline">지금 </span>
          <span className={`text-[17px] font-bold tabular-nums ${over(last) ? "text-sd-critical" : "text-sd-fg"}`}>{formatValue(last, unit)}</span>
        </p>
      </div>
      <div
        ref={box}
        // 폰에서 그래프 위로 쓸어도 화면은 세로로 스크롤되게(touch-pan-y)
        className={`relative mt-3 touch-pan-y select-none ${height}`}
        onPointerMove={move}
        onPointerDown={move}
        onPointerLeave={() => setAt(null)}
        role="img"
        aria-label={`${title} 최근 ${range === "7d" ? "7일" : range.replace("h", "시간")}, 지금 ${formatValue(last, unit)}${threshold !== null ? `, 경고 기준 ${formatValue(threshold, unit)}` : ""}`}
      >
        {empty ? (
          <p className="flex h-full items-center justify-center text-[12px] text-sd-fg-subtle">이 기간에 보여 줄 값이 없어요</p>
        ) : (
          <>
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="block h-full w-full overflow-visible" aria-hidden>
              <defs>
                {ty !== null && (
                  <clipPath id={`over-${clip}`}>
                    <rect x={0} y={0} width={W} height={ty} />
                  </clipPath>
                )}
              </defs>
              {[0.5, 1].map((g) => (
                <line key={g} x1={0} x2={W} y1={y(top * g)} y2={y(top * g)} className="stroke-sd-hairline" strokeWidth={1} vectorEffect="non-scaling-stroke" />
              ))}
              <line x1={0} x2={W} y1={y(0)} y2={y(0)} className="stroke-sd-line" strokeWidth={1} vectorEffect="non-scaling-stroke" />
              {area.map((a) => (
                <polygon key={a} points={a} className="fill-sd-info/15" />
              ))}
              {subRuns.map((runs, k) =>
                runs.map((r) => <polyline key={`${k}-${r}`} points={r} fill="none" className="stroke-sd-info opacity-70" strokeWidth={1.5} strokeDasharray="4 3" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />),
              )}
              {mainRuns.map((r) => (
                <polyline key={r} points={r} fill="none" className="stroke-sd-info" strokeWidth={1.75} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              ))}
              {ty !== null && (
                <g clipPath={`url(#over-${clip})`}>
                  {area.map((a) => (
                    <polygon key={a} points={a} className="fill-sd-critical-weak" />
                  ))}
                  {mainRuns.map((r) => (
                    <polyline key={r} points={r} fill="none" className="stroke-sd-critical" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                  ))}
                </g>
              )}
              {ty !== null && <line x1={0} x2={W} y1={ty} y2={ty} className="stroke-sd-fg-muted" strokeWidth={1} strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />}
              {fy !== null && <line x1={0} x2={W} y1={fy} y2={fy} className="stroke-sd-fg-subtle" strokeWidth={1} strokeDasharray="1 3" vectorEffect="non-scaling-stroke" />}
              {at !== null && <line x1={x(at)} x2={x(at)} y1={0} y2={H} className="stroke-sd-fg-subtle" strokeWidth={1} vectorEffect="non-scaling-stroke" />}
            </svg>
            {unit !== "pct" && (
              <span className="pointer-events-none absolute left-0 top-0 -translate-y-1/2 bg-sd-surface pr-1 text-[10.5px] tabular-nums text-sd-fg-subtle">{formatValue(top, unit)}</span>
            )}
            {ty !== null && (
              <span className="pointer-events-none absolute right-0 -translate-y-full pb-0.5 text-[10.5px] font-semibold tabular-nums text-sd-fg-muted" style={{ top: `${(ty / H) * 100}%` }}>
                {thresholdLabel ?? `경고 기준 ${formatValue(threshold, unit)}`}
              </span>
            )}
            {fy !== null && floorLabel && (
              <span className="pointer-events-none absolute right-0 -translate-y-full pb-0.5 text-[10.5px] tabular-nums text-sd-fg-subtle" style={{ top: `${(fy / H) * 100}%` }}>
                {floorLabel}
              </span>
            )}
            {lone.map((i) => (
              <span
                key={i}
                className={`pointer-events-none absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ${over(main.values[i]) ? "bg-sd-critical" : "bg-sd-info"}`}
                style={{ left: `${(x(i) / W) * 100}%`, top: `${(y(main.values[i]!) / H) * 100}%` }}
              />
            ))}
            {at !== null && main.values[at] !== null && (
              <span
                className={`pointer-events-none absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-sd-surface ${over(main.values[at]) ? "bg-sd-critical" : "bg-sd-info"}`}
                style={{ left: `${(x(at) / W) * 100}%`, top: `${(y(main.values[at]!) / H) * 100}%` }}
              />
            )}
            {at !== null && (
              <HoverTip at={at} total={n}>
                <span className="font-medium text-sd-fg-subtle">{clockLabel(main.start + at * main.step, range, range === "7d")}</span>
                {lines.map((l) => (
                  <span key={l.name} className="ml-2 font-bold tabular-nums text-sd-fg">
                    {lines.length > 1 && <span className="mr-1 font-medium text-sd-fg-subtle">{l.name}</span>}
                    {l.series.values[at] === null || l.series.values[at] === undefined ? "값 없음" : formatValue(l.series.values[at]!, unit)}
                  </span>
                ))}
              </HoverTip>
            )}
          </>
        )}
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] font-medium text-sd-fg-subtle">
        <span>{clockLabel(main.start, range)}</span>
        <span>{clockLabel(main.start + Math.floor(n / 2) * main.step, range)}</span>
        <span>지금</span>
      </div>
    </div>
  );
}
