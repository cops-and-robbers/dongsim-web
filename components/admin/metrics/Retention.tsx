"use client";

import { useState, type ReactNode } from "react";
import { SectionCard, SURFACE } from "@/components/admin/Parts";
import { SegmentedControl } from "@/components/admin/SegmentedControl";
import { Tooltip } from "@/components/admin/Tooltip";
import { useCompare } from "@/components/admin/metrics/compareContext";
import {
  CURVE_DAYS,
  GAP_BUCKETS,
  HOST_SINCE,
  HOST_WINDOW,
  type Cohort,
  type CurvePoint,
  type Ratio,
  type RetentionBlock,
  type RetentionView,
} from "@/lib/metrics/retention";

/**
 * 리텐션 탭 (#373). 규칙과 이유는 docs/admin-ui.md "리텐션".
 * - 주인공은 재플레이 곡선(첫 판 후 N일 안에 다시 뛴 비율). 분석 도구의 리텐션 곡선과 같은 읽는 법
 * - 코호트 표는 한 가지 색의 진하기(순차 팔레트), 값은 칸 안 글자로도. 집계 전 칸은 빗금, 30명 미만은 흐리게
 * - 설명 문단 대신 정의는 툴팁에. 사람 id 는 받지 않는다
 */

/** 이보다 적으면 비율이 크게 흔들려 흐리게 그린다. 지표 화면의 MIN_SAMPLE 과 같은 값 */
const MIN_SAMPLE = 30;
const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"];
const WEEKEND = new Set([4, 5, 6]);
const X_TICKS = [1, 7, 14, 21, 30];
const MARKS = [7, 14, 30];

const rate = (r: Ratio | null | undefined) => (r && r.den > 0 ? r.num / r.den : null);
const pct = (r: Ratio | null | undefined) => {
  const v = rate(r);
  return v === null ? "-" : `${(v * 100).toFixed(1)}%`;
};
const md = (iso: string) => {
  const [, m, d] = iso.split("-");
  return `${Number(m)}.${Number(d)}`;
};
const plus = (ymd: string, n: number) => new Date(Date.parse(`${ymd}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
/** 눈금 꼭대기: 10% 단위로 올림 */
const niceTop = (v: number) => Math.max(10, Math.ceil((v * 100) / 10) * 10) / 100;

/* ---------- 작은 부품 ---------- */

function InfoTip({ children }: { children: ReactNode }) {
  return (
    <Tooltip className="inline-flex h-4 w-4 items-center justify-center rounded-full text-sd-fg-subtle hover:text-sd-fg-muted" content={<span className="block max-w-[280px] leading-relaxed">{children}</span>}>
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={1.4} aria-hidden>
        <circle cx="8" cy="8" r="6.3" />
        <path d="M8 7.2v3.6M8 5.1v.1" strokeLinecap="round" />
      </svg>
      <span className="sr-only">기준 보기</span>
    </Tooltip>
  );
}

const Chip = ({ children }: { children: ReactNode }) => (
  <span className="rounded bg-sd-selected px-1.5 py-0.5 text-[11.5px] font-semibold tabular-nums text-sd-fg-muted">{children}</span>
);

/** %p 증감. 표본이 적으면 숨긴다. 좋고 나쁨을 단정하지 않아 색 없이 */
function PointDelta({ now, before }: { now: Ratio; before: Ratio }) {
  const a = rate(now);
  const b = rate(before);
  if (a === null || b === null || before.den < MIN_SAMPLE || now.den < MIN_SAMPLE) return null;
  const diff = (a - b) * 100;
  if (Math.abs(diff) < 0.05) return <Chip>±0</Chip>;
  return (
    <Chip>
      {diff > 0 ? "+" : "−"}
      {Math.abs(diff).toFixed(1)}%p
    </Chip>
  );
}

function Kpi({ label, help, value, unit, chip, foot }: { label: string; help: ReactNode; value: string; unit?: string; chip?: ReactNode; foot?: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5 px-5 py-4">
      <span className="flex items-center gap-1 text-[12.5px] font-medium text-sd-fg-muted">
        {label}
        <InfoTip>{help}</InfoTip>
      </span>
      <span className="flex items-center gap-2">
        <span className="text-[28px] font-bold leading-none tracking-[-0.01em] tabular-nums text-sd-fg">
          {value}
          {unit && <span className="ml-0.5 text-[15px] font-semibold text-sd-fg-muted">{unit}</span>}
        </span>
        {chip}
      </span>
      {foot && <span className="min-h-[18px] text-[12px] tabular-nums text-sd-fg-subtle">{foot}</span>}
    </div>
  );
}

function SampleFoot({ r, empty }: { r: Ratio; empty: string }) {
  if (r.den === 0) return <>{empty}</>;
  return (
    <>
      {r.den}명 중 {r.num}명{r.den < MIN_SAMPLE && <span className="text-sd-fg-muted"> · 숫자가 적어 참고만 해요</span>}
    </>
  );
}

function WeeklySpark({ weeks }: { weeks: RetentionView["weeklyPlayers"] }) {
  const peak = Math.max(...weeks.map((w) => w.players), 1);
  return (
    <span className="flex h-6 w-full max-w-[132px] items-end gap-[2px]" role="list" aria-label="최근 12주 주간 플레이어">
      {weeks.map((w, i) => (
        <Tooltip key={w.start} className="flex h-full flex-1 flex-col justify-end" content={`${md(w.start)}~${md(w.end)} · ${w.players}명`}>
          <span role="listitem" className={`w-full rounded-t-[2px] bg-chart-1 ${i === weeks.length - 1 ? "" : "opacity-30"}`} style={{ height: `${(w.players / peak) * 100}%`, minHeight: w.players ? 2 : 0 }} />
        </Tooltip>
      ))}
    </span>
  );
}

/* ---------- 재플레이 곡선 ---------- */

type Line = { key: string; label: string; points: CurvePoint[]; color: string; dashed?: boolean };

function Legend({ lines }: { lines: Line[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
      {lines.map((l) => {
        const n = l.points[0]?.den ?? 0;
        const last = l.points.filter((p) => p.den > 0).at(-1)?.d ?? 0;
        return (
          <span key={l.key} className="inline-flex items-center gap-2 text-[12.5px]">
            <svg width="18" height="8" aria-hidden>
              <line x1="1" y1="4" x2="17" y2="4" stroke={l.color} strokeWidth="2.5" strokeDasharray={l.dashed ? "4 3" : undefined} strokeLinecap="round" />
            </svg>
            <span className="text-sd-fg">{l.label}</span>
            <span className="tabular-nums text-sd-fg-subtle">
              {n}명{n > 0 && n < MIN_SAMPLE ? ", 참고만" : ""}
              {last > 0 && last < CURVE_DAYS ? ` · 첫 판 후 ${last}일까지` : ""}
            </span>
          </span>
        );
      })}
    </div>
  );
}

function CurveChart({ lines }: { lines: Line[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const values = lines.flatMap((l) => l.points.map((p) => rate(p) ?? 0));
  const top = niceTop(Math.max(...values, 0.05));
  const x = (d: number) => ((d - 1) / (CURVE_DAYS - 1)) * 100;
  const y = (v: number) => 100 - (v / top) * 100;
  const path = (pts: CurvePoint[]) =>
    pts
      .filter((p) => p.den > 0)
      .map((p, i) => `${i ? "L" : "M"}${x(p.d).toFixed(2)},${y(p.num / p.den).toFixed(2)}`)
      .join(" ");
  const main = lines[0];
  return (
    <div className="flex flex-col gap-2">
      <div className="relative ml-10 mt-5 h-[220px]" onMouseLeave={() => setHover(null)}>
        {[1, 0.5, 0].map((f) => (
          <span key={f} className="pointer-events-none absolute inset-x-0" style={{ top: `${(1 - f) * 100}%` }} aria-hidden>
            <span className={`absolute inset-x-0 border-t ${f === 0 ? "border-sd-line" : "border-dashed border-sd-hairline"}`} />
            <span className="absolute -left-10 w-8 -translate-y-1/2 text-right text-[10.5px] tabular-nums text-sd-fg-subtle">{Math.round(top * f * 100)}%</span>
          </span>
        ))}
        {MARKS.map((d) => (
          <span key={d} className="pointer-events-none absolute bottom-0 top-0 border-l border-dashed border-sd-hairline" style={{ left: `${x(d)}%` }} aria-hidden />
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
          {[...lines].reverse().map((l) => (
            <path
              key={l.key}
              d={path(l.points)}
              fill="none"
              stroke={l.color}
              strokeWidth={l.dashed ? 1.75 : 2.25}
              strokeDasharray={l.dashed ? "5 4" : undefined}
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              opacity={(l.points[0]?.den ?? 0) < MIN_SAMPLE ? 0.55 : 1}
            />
          ))}
        </svg>
        {/* 7·14·30일 값은 주인공 선에만 적는다 */}
        {MARKS.map((d) => {
          const p = main?.points[d - 1];
          if (!p || p.den === 0) return null;
          const v = p.num / p.den;
          return (
            <span key={d} className="pointer-events-none absolute" style={{ left: `${x(d)}%`, top: `${y(v)}%` }} aria-hidden>
              <span className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-sd-surface" style={{ background: main.color }} />
              <span className={`absolute bottom-[6px] whitespace-nowrap text-[11.5px] font-semibold tabular-nums text-sd-fg ${d === CURVE_DAYS ? "right-1" : "-translate-x-1/2"}`}>
                {(v * 100).toFixed(1)}%
              </span>
            </span>
          );
        })}
        {hover !== null && (
          <span className="pointer-events-none absolute bottom-0 top-0 border-l border-sd-fg-subtle" style={{ left: `${x(hover)}%` }} aria-hidden>
            {lines.map((l) => {
              const p = l.points[hover - 1];
              if (!p || p.den === 0) return null;
              return <span key={l.key} className="absolute -left-[4.5px] h-2 w-2 -translate-y-1/2 rounded-full ring-2 ring-sd-surface" style={{ top: `${y(p.num / p.den)}%`, background: l.color }} />;
            })}
          </span>
        )}
        <div className="absolute inset-0 flex">
          {Array.from({ length: CURVE_DAYS }, (_, i) => i + 1).map((d) => (
            <Tooltip
              key={d}
              className="h-full flex-1"
              content={
                <span className="flex min-w-[170px] flex-col gap-1 tabular-nums">
                  <span className="font-semibold">첫 판 후 {d}일 안</span>
                  {lines.map((l) => {
                    const p = l.points[d - 1];
                    return (
                      <span key={l.key} className="flex items-center justify-between gap-4">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full" style={{ background: l.color }} />
                          {l.label}
                        </span>
                        <span>{p && p.den > 0 ? `${pct(p)} (${p.num}/${p.den})` : "집계 전"}</span>
                      </span>
                    );
                  })}
                </span>
              }
            >
              <span className="block h-full w-full" onMouseEnter={() => setHover(d)} />
            </Tooltip>
          ))}
        </div>
      </div>
      <div className="relative ml-10 h-4 text-[11px] tabular-nums text-sd-fg-subtle" aria-hidden>
        {X_TICKS.map((d) => (
          <span key={d} className={`absolute ${d === 1 ? "" : d === CURVE_DAYS ? "-translate-x-full" : "-translate-x-1/2"}`} style={{ left: `${x(d)}%` }}>
            {d}일
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------- 코호트 표 ---------- */

function CohortCell({ c, n, top }: { c: Cohort; n: 7 | 14 | 30; top: number }) {
  const r = c.cells[n];
  const v = rate(r);
  if (c.size === 0) {
    return (
      <td className="p-[3px]">
        <span className="block h-8 rounded-[6px] bg-sd-selected opacity-50" />
      </td>
    );
  }
  if (!r || v === null) {
    return (
      <td className="p-[3px]">
        <Tooltip className="block h-8 w-full rounded-[6px] bg-[repeating-linear-gradient(135deg,var(--sd-line)_0_1px,transparent_1px_5px)]" content={`${md(plus(c.week, 6 + n))} 이후에 볼 수 있어요`}>
          <span className="sr-only">집계 전</span>
        </Tooltip>
      </td>
    );
  }
  const partial = r.den < c.size;
  const thin = r.den < MIN_SAMPLE;
  const alpha = Math.round(10 + Math.min(v / top, 1) * 80);
  return (
    <td className="p-[3px]">
      <Tooltip
        className={`block h-8 w-full ${thin ? "opacity-45" : ""}`}
        content={
          <span className="flex flex-col gap-0.5 tabular-nums">
            <span className="font-semibold">
              {md(c.week)}~{md(plus(c.week, 6))} · 첫 판 {c.size}명
            </span>
            <span>
              {r.den}명 중 {r.num}명이 {n}일 안에 다시 뛰었어요
            </span>
            {partial && <span className="text-sd-fg-subtle">나머지 {c.size - r.den}명은 아직 {n}일이 지나지 않았어요</span>}
            {thin && <span className="text-sd-fg-subtle">숫자가 적어 참고만 해요</span>}
          </span>
        }
      >
        <span
          className={`flex h-full w-full items-center justify-center rounded-[6px] text-[12.5px] font-semibold tabular-nums ${alpha > 55 ? "text-white" : "text-sd-fg"}`}
          style={{ background: `color-mix(in srgb, var(--chart-1) ${alpha}%, transparent)` }}
        >
          {pct(r)}
          {partial && <sup className="ml-px text-[9px] font-normal opacity-80">*</sup>}
        </span>
      </Tooltip>
    </td>
  );
}

function CohortTable({ view }: { view: RetentionView }) {
  const rows = [...view.cohorts].reverse();
  const top = niceTop(Math.max(...rows.flatMap((c) => ([7, 14, 30] as const).map((n) => rate(c.cells[n]) ?? 0)), 0.05));
  const biggest = Math.max(...rows.map((c) => c.size), 1);
  const total = (n: 7 | 14 | 30) =>
    view.cohorts.reduce((a, c) => {
      const r = c.cells[n];
      return r ? { num: a.num + r.num, den: a.den + r.den } : a;
    }, { num: 0, den: 0 });
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[460px] border-separate border-spacing-0">
        <thead>
          <tr className="text-[11.5px] text-sd-fg-subtle">
            <th className="pb-2 pl-1 text-left font-medium">첫 판을 뛴 주</th>
            <th className="w-[130px] pb-2 pr-3 text-left font-medium">첫 판 인원</th>
            {[7, 14, 30].map((n) => (
              <th key={n} className="w-[20%] pb-2 text-center font-medium">
                {n}일 안
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((c) => (
            <tr key={c.week} className="group">
              <td className="whitespace-nowrap py-[3px] pl-1 pr-3 text-[12.5px] tabular-nums text-sd-fg-muted group-hover:text-sd-fg">
                {md(c.week)} ~ {md(plus(c.week, 6))}
              </td>
              <td className="py-[3px] pr-3">
                <span className="flex items-center gap-2">
                  <span className={`w-7 text-right text-[12.5px] tabular-nums ${c.size < MIN_SAMPLE ? "text-sd-fg-subtle" : "font-semibold text-sd-fg"}`}>{c.size}</span>
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-sd-hairline">
                    <span className="block h-full rounded-full bg-sd-fg opacity-25" style={{ width: `${(c.size / biggest) * 100}%` }} />
                  </span>
                </span>
              </td>
              {([7, 14, 30] as const).map((n) => (
                <CohortCell key={n} c={c} n={n} top={top} />
              ))}
            </tr>
          ))}
          <tr>
            <td className="border-t border-sd-line pl-1 pt-2.5 text-[12.5px] font-semibold text-sd-fg">가중 평균</td>
            <td className="border-t border-sd-line pt-2.5 text-[12.5px] tabular-nums text-sd-fg-muted">
              <span className="inline-block w-7 text-right">{view.cohorts.reduce((a, c) => a + c.size, 0)}</span>
            </td>
            {([7, 14, 30] as const).map((n) => (
              <td key={n} className="border-t border-sd-line pt-2.5 text-center text-[13px] font-bold tabular-nums text-sd-fg">
                {pct(total(n))}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[11.5px] text-sd-fg-subtle">
        <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>* 기간이 다 지난 사람만 집계</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-4 rounded-[3px] bg-[repeating-linear-gradient(135deg,var(--sd-line)_0_1px,transparent_1px_4px)]" />
            집계 전
          </span>
          <span>흐린 칸 {MIN_SAMPLE}명 미만</span>
        </span>
        <span className="inline-flex items-center gap-2 tabular-nums">
          0%
          <span className="h-2 w-24 rounded-full" style={{ background: "linear-gradient(90deg, color-mix(in srgb, var(--chart-1) 10%, transparent), var(--chart-1))" }} />
          {Math.round(top * 100)}%
        </span>
      </div>
    </div>
  );
}

/* ---------- 막대 ---------- */

function Bars({ items, label, strong }: { items: { key: string; label: string; value: number; tip: string }[]; label: string; strong: (i: number) => boolean }) {
  const peak = Math.max(...items.map((x) => x.value), 1);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex h-[132px] items-end gap-2 border-b border-sd-line pt-5" role="list" aria-label={label}>
        {items.map((x, i) => (
          <Tooltip key={x.key} className="flex h-full min-w-0 flex-1 flex-col justify-end" content={x.tip}>
            <span role="listitem" className="relative flex h-full w-full flex-col justify-end">
              <span className={`absolute inset-x-0 text-center text-[11px] tabular-nums ${strong(i) ? "font-semibold text-sd-fg" : "text-sd-fg-subtle"}`} style={{ bottom: `calc(${(x.value / peak) * 100}% + 3px)` }}>
                {x.value}
              </span>
              <span className={`w-full rounded-t-[4px] ${strong(i) ? "bg-chart-1" : "bg-sd-fg opacity-15"}`} style={{ height: `${(x.value / peak) * 100}%`, minHeight: x.value ? 2 : 0 }} />
            </span>
          </Tooltip>
        ))}
      </div>
      <div className="flex gap-2">
        {items.map((x) => (
          <span key={x.key} className="min-w-0 flex-1 truncate text-center text-[11px] text-sd-fg-subtle">
            {x.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------- 탭 ---------- */

export function RetentionSection({ block }: { block: RetentionBlock | null }) {
  const cmp = useCompare();
  const [events, setEvents] = useState<"base" | "events">("base");
  const [split, setSplit] = useState<"period" | "touch">("period");
  if (!block || block.error) return <p className="text-[13px] text-sd-fg-subtle">{block?.error ?? "게임 기록을 불러올 수 없어요"}</p>;

  const view = events === "base" ? block.base : block.withEvents;
  const lastWeek = view.weeklyPlayers.at(-1)!;
  const weekBefore = view.weeklyPlayers.at(-2)!;
  const returned = view.gaps.reduce((a, b) => a + b, 0);
  const peakGap = view.gaps.indexOf(Math.max(...view.gaps));
  const games = view.weekdays.reduce((a, b) => a + b, 0);
  const weekend = view.weekdays[4] + view.weekdays[5] + view.weekdays[6];
  const playersDelta = lastWeek.players - weekBefore.players;

  const lines: Line[] =
    split === "period"
      ? [
          { key: "now", label: "이 기간 첫 판", points: view.curve.current, color: "var(--chart-1)" },
          ...(cmp.on ? [{ key: "prev", label: `${cmp.word} 첫 판`, points: view.curve.previous, color: "var(--chart-prev)", dashed: true }] : []),
        ]
      : [
          { key: "app", label: "그 외 첫 판", points: block.firstTouch.appCurve, color: "var(--chart-1)" },
          { key: "event", label: "행사로 첫 판", points: block.firstTouch.eventCurve, color: "var(--chart-2)" },
        ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-[12.5px] text-sd-fg-subtle">
          3분 미만인 판과 운영진끼리 뛴 판 제외
          <InfoTip>앱을 다시 열었는지가 아니라 첫 판을 뛴 뒤 다른 날 다시 뛰었는지 봐요. 같은 날 다시하기는 세지 않고, 기간이 다 지난 사람만 집계해요. {md(block.asOf)}까지의 기록이에요.</InfoTip>
        </span>
        <SegmentedControl
          options={[
            { label: "이벤트 게임 제외", value: "base" },
            { label: "이벤트 게임 포함", value: "events" },
          ]}
          value={events}
          onChange={setEvents}
        />
      </div>

      <div className={`${SURFACE} grid grid-cols-1 divide-y divide-sd-line sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0`}>
        <Kpi
          label="7일 재플레이율"
          help="이 기간에 첫 판을 한 사람 중 7일 안에 다른 날 다시 뛴 비율이에요. 첫 판 후 7일이 지난 사람만 집계해요."
          value={pct(view.replay7.current)}
          chip={cmp.on ? <PointDelta now={view.replay7.current} before={view.replay7.previous} /> : null}
          foot={
            <>
              <SampleFoot r={view.replay7.current} empty="첫 판 후 7일이 지난 사람이 없어요" />
              {cmp.on && view.replay7.previous.den > 0 && ` · ${cmp.word} ${pct(view.replay7.previous)}`}
            </>
          }
        />
        <Kpi
          label="주간 플레이어"
          help="최근 7일 동안 한 판 이상 뛴 사람 수예요. 한 사람은 한 번만 세요."
          value={String(lastWeek.players)}
          unit="명"
          chip={<Chip>{playersDelta === 0 ? "±0" : `${playersDelta > 0 ? "+" : "−"}${Math.abs(playersDelta)}`}</Chip>}
          foot={
            <span className="flex items-end justify-between gap-3">
              <span>직전 7일 {weekBefore.players}명</span>
              <WeeklySpark weeks={view.weeklyPlayers} />
            </span>
          }
        />
        <Kpi
          label="방장 리텐션"
          help={`처음 방을 연 방장 중 ${HOST_WINDOW}일 안에 다른 날 다시 방을 연 비율이에요. ${md(HOST_SINCE)}이후 처음 방을 열고 그날부터 ${HOST_WINDOW}일이 지난 방장만 집계해요.`}
          value={pct(view.hostRetention)}
          foot={<SampleFoot r={view.hostRetention} empty={`처음 방을 연 뒤 ${HOST_WINDOW}일이 지난 방장이 없어요`} />}
        />
        <Kpi
          label="방장 전환율"
          help={`첫 판에 참가자로 들어온 사람 중 ${HOST_WINDOW}일 안에 직접 방을 연 비율이에요.`}
          value={pct(view.hostConversion)}
          foot={<SampleFoot r={view.hostConversion} empty={`첫 판 후 ${HOST_WINDOW}일이 지난 참가자가 없어요`} />}
        />
      </div>

      <SectionCard
        title="재플레이 곡선"
        right={
          <SegmentedControl
            options={[
              { label: "기간 비교", value: "period" },
              { label: "행사 · 그 외", value: "touch" },
            ]}
            value={split}
            onChange={setSplit}
          />
        }
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Legend lines={lines} />
            <span className="text-[11.5px] text-sd-fg-subtle">첫 판 후 N일 안에 다른 날 다시 뛴 비율</span>
          </div>
          <CurveChart lines={lines} />
          {split === "touch" && <p className="text-[11.5px] text-sd-fg-subtle">8.17 이후 첫 판이 이벤트 게임이거나 행사 화면에서 고른 게임이면 ‘행사로 첫 판’에 넣어요.</p>}
        </div>
      </SectionCard>

      <SectionCard title="주간 코호트" right={<span className="text-[12px] tabular-nums text-sd-fg-subtle">최근 12주 · {md(block.asOf)} 기준</span>}>
        <CohortTable view={view} />
        {block.unsaved && <p className="mt-2 text-[11.5px] text-sd-fg-subtle">탈퇴한 사람은 집계에서 빠져 이전 주의 재플레이율도 바뀔 수 있어요.</p>}
      </SectionCard>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SectionCard title="다시 뛰기까지 걸린 일수" right={<span className="text-[12px] tabular-nums text-sd-fg-subtle">30일 안에 다시 뛴 {returned}명</span>}>
          <Bars
            label="첫 판부터 다시 뛰기까지 걸린 날"
            strong={(i) => returned > 0 && i === peakGap}
            items={GAP_BUCKETS.map(([a, b], i) => ({
              key: `${a}`,
              label: a === b ? `${a}일` : `${a}~${b}일`,
              value: view.gaps[i],
              tip: `첫 판 뒤 ${a === b ? `${a}일` : `${a}~${b}일`} 만에 다시 뛴 사람 ${view.gaps[i]}명`,
            }))}
          />
          <p className="mt-3 text-[11.5px] text-sd-fg-subtle">다시 뛴 사람이 가장 많은 구간에 맞춰 알림을 보내거나 게시물을 올려 보세요.</p>
        </SectionCard>
        <SectionCard title="요일별 판 수" right={<span className="text-[12px] tabular-nums text-sd-fg-subtle">이 기간 {games}판</span>}>
          <Bars label="요일별 판 수" strong={(i) => WEEKEND.has(i)} items={WEEKDAYS.map((d, i) => ({ key: d, label: d, value: view.weekdays[i], tip: `${d}요일 ${view.weekdays[i]}판` }))} />
          <p className="mt-3 text-[11.5px] text-sd-fg-subtle">{games > 0 ? `전체 판의 ${Math.round((weekend / games) * 100)}%가 금~일요일에 열렸어요.` : "이 기간엔 판이 없어요."}</p>
        </SectionCard>
      </div>
    </div>
  );
}
