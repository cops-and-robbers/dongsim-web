"use client";

import { useMemo, useState } from "react";
import { SegmentedControl } from "@/components/admin/SegmentedControl";
import { dailyOf, extremesOf, heatmapOf, hourLabel, isIt, weekOverWeek, WEEKDAYS, type Cell, type DayTotal, type Usage } from "@/lib/admin/serverStatus";

// "언제 많이 쓰나". 최근 4주를 요일 × 시간대 표(히트맵)로 접고, 아래에 날마다 합계를 이번 주와 그 앞 주로 나눠 보여 준다.
// - 히트맵은 같은 요일 같은 시각의 평균이라, 하루하루의 우연보다 "토요일 오후가 바쁘다" 같은 버릇이 보인다
// - 칸 색은 한 색(파랑)의 진하기 다섯 단계. 값이 클수록 진하다(순차 색상, dataviz 규칙). 범례는 표 아래 한 줄
// - 한 줄 요약이 가장 바쁜 때와 가장 한가한 때를 글로 말한다. 칸을 다 읽지 않아도 되고, 화면 읽기에도 같은 말이 간다
// - 칸을 누르거나 올리면 아래 줄에 그 칸의 값이 뜬다(폰에서도 누르면 된다). 168칸에 하나씩 초점을 주지는 않는다
// - 가장 한가한 때는 앱 설정의 점검 시간을 고를 때 쓴다(점검 화면의 나라별 시각과 함께 보면 좋다)
type Metric = "requests" | "people";

const STEPS = ["bg-sd-info/10", "bg-sd-info/25", "bg-sd-info/45", "bg-sd-info/70", "bg-sd-info"] as const;
const n0 = new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 0 });
const n1 = new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 1 });

const UNIT: Record<Metric, { fmt: (v: number) => string; per: string; daily: string; who: string }> = {
  requests: { fmt: (v) => `${n0.format(v)}건`, per: "시간당 평균", daily: "하루 요청", who: "요청이" },
  people: { fmt: (v) => `${n1.format(v)}명`, per: "평균", daily: "하루 평균 무전 참여자", who: "무전 참여자가" },
};

const slotText = (c: Cell) => `${WEEKDAYS[c.day]}요일 ${hourLabel(c.hour)}`;
const dayText = (t: number) => {
  const d = new Date(t + 9 * 3_600_000);
  return `${d.getUTCMonth() + 1}.${String(d.getUTCDate()).padStart(2, "0")}`;
};

function Heatmap({ grid, metric, onPick, picked }: { grid: Cell[][]; metric: Metric; onPick: (c: Cell | null) => void; picked: Cell | null }) {
  const max = Math.max(0, ...grid.flat().map((c) => c.avg ?? 0));
  const step = (v: number | null) => (v === null || max <= 0 ? null : STEPS[Math.min(STEPS.length - 1, Math.floor((v / max) * STEPS.length))]);
  const { peak, quiet } = extremesOf(grid);
  return (
    <div>
      <div
        className="grid select-none gap-[2px] [grid-template-columns:20px_repeat(24,minmax(0,1fr))]"
        role="img"
        aria-label={peak && quiet ? `가장 바쁜 때 ${slotText(peak)}, 가장 한가한 때 ${slotText(quiet)}` : "아직 모인 값이 없어요"}
        onMouseLeave={() => onPick(null)}
      >
        <span />
        {Array.from({ length: 24 }, (_, h) => (
          <span key={h} className="text-center text-[10px] tabular-nums text-sd-fg-subtle">
            {h % 3 === 0 ? h : ""}
          </span>
        ))}
        {grid.map((row, d) => (
          <div key={d} className="contents">
            <span className="pr-1 text-right text-[11px] font-medium leading-[14px] text-sd-fg-subtle sm:leading-[18px]">{WEEKDAYS[d]}</span>
            {row.map((c) => {
              const cls = step(c.avg);
              const on = picked?.day === c.day && picked?.hour === c.hour;
              return (
                <span
                  key={c.hour}
                  onMouseEnter={() => onPick(c)}
                  onClick={() => onPick(on ? null : c)}
                  className={`h-3.5 rounded-[3px] sm:h-[18px] ${cls ?? "bg-sd-gray-200"} ${on ? "ring-2 ring-sd-fg ring-offset-1 ring-offset-sd-surface" : ""}`}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-sd-fg-subtle">
        <p className="min-h-[18px] tabular-nums">
          {picked ? (
            <>
              <span className="font-semibold text-sd-fg">{slotText(picked)}</span>
              {picked.avg === null ? ", 기록 없음" : `, ${UNIT[metric].per} ${UNIT[metric].fmt(picked.avg)} (${picked.samples}일 평균)`}
            </>
          ) : null}
        </p>
        <span className="flex items-center gap-1.5">
          적음
          {STEPS.map((s) => (
            <span key={s} className={`h-2.5 w-4 rounded-[2px] ${s}`} aria-hidden />
          ))}
          많음
        </span>
      </div>
    </div>
  );
}

function DailyBars({ days, metric }: { days: DayTotal[]; metric: Metric }) {
  const shown = days.slice(-14);
  const max = Math.max(1, ...shown.map((d) => d.total ?? 0));
  const [at, setAt] = useState<number | null>(null);
  const pick = at === null ? null : shown[at];
  return (
    <div>
      <div className="flex h-24 items-end gap-[3px]" onMouseLeave={() => setAt(null)} role="img" aria-label={`최근 ${shown.length}일 ${UNIT[metric].daily}`}>
        {shown.map((d, i) => {
          const thisWeek = i >= shown.length - 8;
          return (
            <div key={d.start} className="flex h-full flex-1 flex-col justify-end" onMouseEnter={() => setAt(i)} onClick={() => setAt(at === i ? null : i)}>
              {d.total === null ? (
                <div className="h-[2px] rounded-full bg-sd-fg-subtle/30" />
              ) : (
                <div
                  className={`rounded-t-[4px] transition-opacity ${d.partial ? "bg-sd-info/30 [background-image:repeating-linear-gradient(135deg,transparent_0_3px,rgb(255_255_255/0.5)_3px_5px)]" : thisWeek ? "bg-sd-info" : "bg-sd-info/40"} ${at !== null && at !== i ? "opacity-50" : ""}`}
                  style={{ height: `${Math.max(4, (d.total / max) * 100)}%` }}
                />
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-sd-fg-subtle">
        <span>{dayText(shown[0].start)}</span>
        <span>{dayText(shown[Math.floor(shown.length / 2)].start)}</span>
        <span>오늘</span>
      </div>
      <p className="mt-2 min-h-[18px] text-[12px] tabular-nums text-sd-fg-subtle">
        {pick ? (
          <>
            <span className="font-semibold text-sd-fg">
              {dayText(pick.start)}({WEEKDAYS[(new Date(pick.start + 9 * 3_600_000).getUTCDay() + 6) % 7]})
            </span>
            {pick.total === null ? ", 기록 없음" : `, ${UNIT[metric].daily} ${UNIT[metric].fmt(pick.total)}${pick.partial ? " (일부만 모였어요)" : ""}`}
          </>
        ) : (
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[2px] bg-sd-info" aria-hidden />
              최근 7일
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[2px] bg-sd-info/40" aria-hidden />그 앞 7일
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[2px] bg-sd-info/30" aria-hidden />
              일부만 모인 날
            </span>
          </span>
        )}
      </p>
    </div>
  );
}

export function UsagePattern({ usage, now }: { usage: Usage; now: number }) {
  const [metric, setMetric] = useState<Metric>("requests");
  const [picked, setPicked] = useState<Cell | null>(null);
  const series = metric === "requests" ? usage.requests : usage.people;
  // 아직 끝나지 않은 지금 시간은 표에서 뺀다. 반쯤 센 값이 그 칸 평균을 끌어내려 "가장 적은 때"를 흔든다
  const grid = useMemo(() => heatmapOf({ ...series, values: [...series.values.slice(0, -1), null] }), [series]);
  const days = useMemo(() => dailyOf(series, now, metric === "requests" ? "sum" : "avg"), [series, now, metric]);
  const { peak, quiet } = extremesOf(grid);
  const wow = weekOverWeek(days);
  const u = UNIT[metric];
  const recorded = days.filter((d) => d.total !== null).length;

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl<Metric>
          value={metric}
          onChange={(m) => {
            setMetric(m);
            setPicked(null);
          }}
          options={[
            { value: "requests", label: "운영 서버 요청" },
            { value: "people", label: "무전 참여자" },
          ]}
        />
        {recorded < 28 && <p className="text-[12px] text-sd-fg-subtle">기록이 아직 {recorded}일치예요</p>}
      </div>

      {peak && quiet ? (
        <p className="text-[14px] leading-relaxed text-sd-fg">
          {u.who} 가장 많은 때는 <span className="font-bold">{isIt(slotText(peak))}</span>({u.per} {u.fmt(peak.avg!)}). 가장 적은 때는 <span className="font-bold">{isIt(slotText(quiet))}</span>.
        </p>
      ) : (
        <p className="text-[13px] text-sd-fg-subtle">아직 모인 값이 없어요</p>
      )}

      <div>
        <p className="mb-2 text-[13px] font-semibold text-sd-fg-muted">요일과 시간대</p>
        <Heatmap grid={grid} metric={metric} onPick={setPicked} picked={picked} />
      </div>

      <div>
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <p className="text-[13px] font-semibold text-sd-fg-muted">{u.daily}</p>
          <p className="text-[12px] text-sd-fg-subtle">
            {/* 견줄 수 없을 때는 이유를 적지 않고 숫자만 둔다(없어도 읽는 법이 같다) */}
            {wow.thisWeek === null
              ? null
              : `최근 7일 ${metric === "requests" ? u.fmt(wow.thisWeek) : `평균 ${u.fmt(wow.thisWeek / 7)}`}${wow.change === null ? "" : ", 그 앞 7일보다 "}`}
            {wow.change !== null && (
              <span className={`font-semibold ${Math.abs(wow.change) < 0.005 ? "text-sd-fg-muted" : wow.change > 0 ? "text-chart-up" : "text-sd-critical"}`}>
                {Math.abs(wow.change) < 0.005 ? "비슷해요" : `${Math.round(Math.abs(wow.change) * 100)}% ${wow.change > 0 ? "많아요" : "적어요"}`}
              </span>
            )}
          </p>
        </div>
        <DailyBars days={days} metric={metric} />
      </div>
    </div>
  );
}
