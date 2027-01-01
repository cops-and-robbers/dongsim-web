"use client";

import { useMemo, useState } from "react";
import { ExternalLinkIcon } from "@/components/admin/icons";
import { SegmentedControl } from "@/components/admin/SegmentedControl";
import { durationLabel, pctLabel, quietSince, RULES, ruleName, whenLabel, type Incident, type NearMiss, type RuleId } from "@/lib/admin/serverStatus";

// 알림 기록. 울린 알림과 잠깐 넘은 것을 탭으로 나눈다. 잠깐 넘은 것은 디스코드로 가지 않지만 하루에도 여러 번 생겨서,
// 한 목록에 섞으면 진짜 알림이 묻힌다(알림 피로). 따로 두고 규칙별 횟수를 먼저 보여 깜빡이는 규칙이 눈에 띄게 한다.
// 처음 20개만 그리고 "더 보기"로 늘린다. 시각은 "오늘 14:22"처럼 날짜를 계산하지 않고 읽히게 쓴다
const PAGE = 20;

type Tab = "alerts" | "near";

function peakText(rule: string, peak: number | null): string | null {
  if (peak === null || !(rule in RULES)) return null;
  const def = RULES[rule as RuleId];
  return def.unit === "pct" ? pctLabel(peak, def.threshold !== null && def.threshold < 0.1 ? 1 : 0) : null;
}

function GrafanaLink({ rule, base }: { rule: string; base: string }) {
  // 지금은 없는 규칙이면 그라파나에서 다른 값을 재는 규칙이 열린다
  if (!(rule in RULES) || RULES[rule as RuleId].retired) return null;
  return (
    <a
      href={`${base}/alerting/grafana/${RULES[rule as RuleId].uid}/view`}
      target="_blank"
      rel="noreferrer"
      aria-label={`${ruleName(rule)} 규칙을 그라파나에서 보기`}
      className="shrink-0 rounded-md p-1.5 text-sd-fg-subtle outline-none transition hover:bg-sd-pressed hover:text-sd-fg focus-visible:ring-2 focus-visible:ring-accent"
    >
      <ExternalLinkIcon className="h-4 w-4" />
    </a>
  );
}

function IncidentRow({ i, now, base }: { i: Incident; now: number; base: string }) {
  const peak = peakText(i.rule, i.peak);
  const live = i.end === null;
  return (
    <li className="flex items-center gap-3 px-5 py-3.5">
      <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-0.5 text-[12px] font-semibold ${live ? "bg-sd-critical-weak text-sd-critical" : "bg-sd-gray-200 text-sd-fg-muted"}`}>
        <span className={`size-1.5 rounded-full ${live ? "animate-pulse bg-sd-critical" : "bg-sd-fg-subtle"}`} aria-hidden />
        {live ? "경고 중" : "복구됨"}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[14px] font-semibold text-sd-fg">{ruleName(i.rule)}</p>
        <p className="mt-0.5 text-[12px] tabular-nums text-sd-fg-subtle">
          {live ? `${whenLabel(i.start, now)}부터 경고, ${durationLabel(now - i.start)}째` : `${whenLabel(i.start, now)}부터 ${durationLabel(i.end! - i.start)} 동안 경고`}
          {peak && <span className="text-sd-fg-muted">, 최고 {peak}</span>}
        </p>
      </div>
      <GrafanaLink rule={i.rule} base={base} />
    </li>
  );
}

function NearRow({ x, now }: { x: NearMiss; now: number }) {
  const peak = peakText(x.rule, x.peak);
  return (
    <li className="flex items-start gap-3 px-5 py-3 sm:items-center">
      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-sd-warning sm:mt-0" aria-hidden />
      {/* 폰에서는 두 줄로. 한 줄에 다 넣으면 이름이 잘린다 */}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <p className="min-w-0 truncate text-[13px] text-sd-fg">
          <span className="font-semibold">{ruleName(x.rule)}</span>
          {peak && <span className="text-sd-fg-muted">, 최고 {peak}</span>}
        </p>
        <p className="shrink-0 text-[12px] tabular-nums text-sd-fg-subtle">
          {whenLabel(x.start, now)}에 넘고 {durationLabel(x.end - x.start)} 만에 기준 아래로 내려왔어요
        </p>
      </div>
    </li>
  );
}

export function AlertLog({ incidents, nearMisses, now, grafanaUrl, historyFrom }: { incidents: Incident[]; nearMisses: NearMiss[]; now: number; grafanaUrl: string; historyFrom: number | null }) {
  const [tab, setTab] = useState<Tab>("alerts");
  const [shown, setShown] = useState(PAGE);
  const byRule = useMemo(() => {
    const m = new Map<string, number>();
    for (const x of nearMisses) m.set(x.rule, (m.get(x.rule) ?? 0) + 1);
    return [...m].sort((a, b) => b[1] - a[1]);
  }, [nearMisses]);
  const list = tab === "alerts" ? incidents : nearMisses;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sd-hairline px-5 py-3">
        <SegmentedControl<Tab>
          value={tab}
          onChange={(t) => {
            setTab(t);
            setShown(PAGE);
          }}
          options={[
            { value: "alerts", label: `경고 ${incidents.length}` },
            { value: "near", label: `기준 잠깐 넘음 ${nearMisses.length}` },
          ]}
        />
        {tab === "near" && byRule.length > 0 && (
          <p className="text-[12px] text-sd-fg-subtle">
            {byRule.map(([rule, count]) => (
              <span key={rule} className="ml-3 first:ml-0">
                {ruleName(rule)} <span className="font-semibold tabular-nums text-sd-fg-muted">{count}번</span>
              </span>
            ))}
          </p>
        )}
      </div>
      {list.length === 0 ? (
        <p className="px-5 py-10 text-center text-[13px] text-sd-fg-subtle">
          {tab === "alerts" ? quietSince(historyFrom, now) : quietSince(historyFrom, now, "기준을 잠깐 넘은 적이 없어요")}
        </p>
      ) : (
        <ul className="divide-y divide-sd-hairline">
          {tab === "alerts"
            ? incidents.slice(0, shown).map((i) => <IncidentRow key={`${i.rule}-${i.start}`} i={i} now={now} base={grafanaUrl} />)
            : nearMisses.slice(0, shown).map((x) => <NearRow key={`${x.rule}-${x.start}`} x={x} now={now} />)}
        </ul>
      )}
      {list.length > shown && (
        <div className="border-t border-sd-hairline p-3 text-center">
          <button
            type="button"
            onClick={() => setShown((n) => n + PAGE)}
            className="rounded-lg px-3 py-1.5 text-[13px] font-semibold text-sd-fg-muted outline-none transition hover:bg-sd-pressed hover:text-sd-fg focus-visible:ring-2 focus-visible:ring-accent"
          >
            {Math.min(PAGE, list.length - shown)}개 더 보기
          </button>
        </div>
      )}
    </div>
  );
}
