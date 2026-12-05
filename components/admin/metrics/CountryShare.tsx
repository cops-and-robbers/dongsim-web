"use client";

import { useState, type ReactNode } from "react";
import { CountryFlag } from "@/components/admin/CountryFlag";
import { SectionCard, SURFACE } from "@/components/admin/Parts";
import { SegmentedControl } from "@/components/admin/SegmentedControl";
import { ChevronRightIcon } from "@/components/admin/icons";
import { Tooltip } from "@/components/admin/Tooltip";
import { useCompare } from "@/components/admin/metrics/compareContext";
import { countryName } from "@/components/admin/metrics/countryName";
import { totalOf, type CountryCount, type CountryShare } from "@/lib/metrics/dashboard/countryShare";

/**
 * 나라별 다운로드 비중. 규칙은 docs/admin-ui.md "나라별 다운로드".
 * - 비중을 비교하는 순위 목록은 한 가지 색 가로 막대(dataviz: 부분과 전체를 비교할 땐 같은 기준선의 막대)
 * - 비중이 어떻게 바뀌었나는 주별 100% 쌓은 막대. 나라 색은 순위가 아니라 나라를 따른다(차트를 다시 그려도 한국은 늘 같은 색)
 * - 국기만으로는 낯선 나라를 못 알아봐 이름을 늘 같이 쓴다
 */

/** 이보다 적은 주는 비중이 크게 흔들려 흐리게 그린다. 지표 화면의 MIN_SAMPLE 과 같은 값 */
const MIN_SAMPLE = 30;
/** 목록에서 처음 보이는 나라 수 */
const FIRST_ROWS = 8;
/** 주별 차트에 색을 주는 나라 수. 나머지는 "그 외 나라"으로 접는다(범주 색 5개 + 회색) */
const CHART_COUNTRIES = 5;
/**
 * 나라 색 자리. 우리가 주로 보는 시장은 늘 같은 색으로 고정하고, 그 밖의 나라는 남은 자리를 순서대로 쓴다.
 * 색 값은 globals.css --cty-1~5 (dataviz 검사기 통과, 라이트는 대비가 낮은 색이 있어 범례와 툴팁, 목록으로 보완)
 */
const PINNED = ["KR", "JP", "US", "AU", "GB"];

const fmt = (n: number) => Math.round(n).toLocaleString("ko-KR");
const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
const md = (iso: string) => {
  const [, m, d] = iso.split("-");
  return `${Number(m)}.${Number(d)}`;
};
const nameOf = (code: string) => (code ? countryName(code) : "나라 미상");
const sum = (x: CountryCount) => x.appStore + x.play;

/** 비중 차이(%p). 어느 나라가 늘었다고 좋거나 나쁜 게 아니라 색 없이 화살표만 */
function PointDelta({ now, before }: { now: number; before: number }) {
  const diff = (now - before) * 100;
  if (Math.abs(diff) < 0.05) return <span className="text-[12px] text-sd-fg-subtle">변화 없음</span>;
  const up = diff > 0;
  return (
    <span className="inline-flex items-center gap-0.5 text-[12px] font-semibold tabular-nums text-sd-fg-muted">
      <svg viewBox="0 0 24 24" className={`h-3 w-3 ${up ? "" : "rotate-180"}`} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M12 19V6M6 12l6-6 6 6" />
      </svg>
      <span className="sr-only">{up ? "늘어남" : "줄어듦"}</span>
      {Math.abs(diff).toFixed(1)}%p
    </span>
  );
}

/** 나라 수 차이. 비중 차이와 같은 모양 */
function CountDelta({ now, before }: { now: number; before: number }) {
  const diff = now - before;
  if (diff === 0) return <span className="text-[12px] text-sd-fg-subtle">변화 없음</span>;
  const up = diff > 0;
  return (
    <span className="inline-flex items-center gap-0.5 text-[12px] font-semibold tabular-nums text-sd-fg-muted">
      <svg viewBox="0 0 24 24" className={`h-3 w-3 ${up ? "" : "rotate-180"}`} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M12 19V6M6 12l6-6 6 6" />
      </svg>
      <span className="sr-only">{up ? "늘어남" : "줄어듦"}</span>
      {Math.abs(diff)}개국
    </span>
  );
}

/** 차트에 색을 줄 나라와 그 색 자리(1~5). 고정 시장이 먼저 자리를 잡고, 나머지는 남은 자리를 많은 순서로 */
function colorSlots(top: string[]): Map<string, number> {
  const slots = new Map<string, number>();
  const used = new Set<number>();
  for (const c of top) {
    const i = PINNED.indexOf(c);
    if (i >= 0) {
      slots.set(c, i + 1);
      used.add(i + 1);
    }
  }
  let next = 1;
  for (const c of top) {
    if (slots.has(c)) continue;
    while (used.has(next)) next++;
    slots.set(c, next);
    used.add(next);
  }
  return slots;
}

const slotColor = (slot: number | undefined) => (slot ? `var(--cty-${slot})` : "var(--chart-prev)");

/**
 * 색을 줄 나라와 색 자리. 12주 합으로 많은 나라 5개를 고른다. 나라 미상은 색을 주지 않고 "그 외 나라"에 넣는다.
 * 요약 카드와 주별 차트가 같은 값을 써서 한 화면 안에서 같은 나라는 같은 색이다
 */
function countryColors(share: CountryShare): { order: string[]; slots: Map<string, number> } {
  const all = new Map<string, number>();
  for (const w of share.weeks) for (const x of w.countries) if (x.country) all.set(x.country, (all.get(x.country) ?? 0) + sum(x));
  const top = [...all.entries()].sort((a, b) => b[1] - a[1]).slice(0, CHART_COUNTRIES).map(([c]) => c);
  const slots = colorSlots(top);
  // 쌓는 순서도 나라를 따른다(고정 자리 순). 주마다 순서가 바뀌면 같은 나라를 따라 읽기 어렵다
  return { order: [...top].sort((a, b) => (slots.get(a) ?? 9) - (slots.get(b) ?? 9)), slots };
}

/** 색을 받지 못해 "그 외 나라"로 접힌 나라들. 많은 순서, 나라 미상은 맨 뒤 */
function restOf(list: CountryCount[], order: string[]): CountryCount[] {
  const colored = new Set(order);
  return list
    .filter((x) => !colored.has(x.country) && sum(x) > 0)
    .sort((a, b) => Number(!a.country) - Number(!b.country) || sum(b) - sum(a));
}

/** 묶음 안 나라를 다 더한 것. 주별 차트 범례는 12주 합으로 보여 준다 */
function mergeCounts(lists: CountryCount[][]): CountryCount[] {
  const by = new Map<string, CountryCount>();
  for (const list of lists)
    for (const x of list) {
      const o = by.get(x.country) ?? { country: x.country, appStore: 0, play: 0 };
      by.set(x.country, { ...o, appStore: o.appStore + x.appStore, play: o.play + x.play });
    }
  return [...by.values()];
}

/** 툴팁 안 "그 외 나라" 목록. 국기, 이름, 건수, 비중 */
const REST_ROWS = 8;
function RestRows({ rest, total }: { rest: CountryCount[]; total: number }) {
  const more = rest.length - REST_ROWS;
  return (
    <span className="flex flex-col gap-0.5 pl-3.5">
      {rest.slice(0, REST_ROWS).map((x) => (
        <span key={x.country || "unknown"} className="flex items-center gap-1.5">
          {x.country ? <CountryFlag code={x.country} size={10} /> : <span className="inline-block h-[10px] w-[14px] rounded-[2px] bg-sd-gray-200" aria-hidden />}
          {nameOf(x.country)} {fmt(sum(x))}건 (전체 대비 {pct(sum(x) / total)})
        </span>
      ))}
      {more > 0 && <span className="text-sd-fg-subtle">외 {more}개국</span>}
    </span>
  );
}

/** 범례의 "그 외 나라". 안에 든 나라 국기를 앞 세 개까지 보여 주고, 올리면 전부 */
function RestLegend({ rest, total, share: s }: { rest: CountryCount[]; total: number; share?: number }) {
  const flags = rest.filter((x) => x.country).slice(0, 3);
  const extra = rest.length - flags.length;
  return (
    <Tooltip
      className="inline-flex items-center gap-1.5 text-[12px] tabular-nums text-sd-fg-muted"
      content={
        <span className="flex flex-col gap-0.5 tabular-nums">
          <span className="font-semibold">그 외 나라 총 {fmt(totalOf(rest))}건</span>
          <RestRows rest={rest} total={total} />
        </span>
      }
    >
      <span className="h-2.5 w-2.5 rounded-[3px] bg-chart-prev" aria-hidden />
      <span>그 외 나라</span>
      {flags.length > 0 && (
        <span className="inline-flex items-center gap-0.5" aria-hidden>
          {flags.map((x) => (
            <CountryFlag key={x.country} code={x.country} size={10} />
          ))}
          {extra > 0 && <span className="text-[11px] text-sd-fg-subtle">+{extra}</span>}
        </span>
      )}
      {s !== undefined && <span className="font-semibold text-sd-fg">{pct(s)}</span>}
    </Tooltip>
  );
}

type Week = { start: string; end: string; total: number; nations: number };

/** 주마다 받은 나라 수. 나라 미상은 세지 않는다 */
function weeklyNations(share: CountryShare): Week[] {
  return share.weeks.map((w) => ({ start: w.start, end: w.end, total: totalOf(w.countries), nations: w.countries.filter((x) => x.country).length }));
}

/** 비교 기간엔 없다가 이 기간에 받은 나라. 많은 순서 */
function newNations(share: CountryShare): CountryCount[] {
  const before = new Set(share.previous.map((x) => x.country));
  return share.current.filter((x) => x.country && !before.has(x.country));
}

/** 새로 받은 나라. 국기를 늘어놓고, 올리면 나라 이름과 건수 */
function NewNations({ list, word, max = 10 }: { list: CountryCount[]; word: string; max?: number }) {
  if (list.length === 0) return null;
  const more = list.length - max;
  return (
    <Tooltip
      className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-left text-[12px] tabular-nums text-sd-fg-muted"
      content={
        <span className="flex flex-col gap-0.5 tabular-nums">
          <span className="font-semibold">
            {word}에는 다운로드가 없던 {list.length}개국이에요
          </span>
          {list.slice(0, 12).map((x) => (
            <span key={x.country} className="flex items-center gap-1.5">
              <CountryFlag code={x.country} size={10} />
              {nameOf(x.country)} {fmt(sum(x))}건
            </span>
          ))}
          {list.length > 12 && <span className="text-sd-fg-subtle">외 {list.length - 12}개국</span>}
        </span>
      }
    >
      <span>
        이번 기간 새 나라 <span className="font-semibold text-sd-fg">{list.length}개국</span>
      </span>
      <span className="inline-flex items-center gap-1" aria-hidden>
        {list.slice(0, max).map((x) => (
          <CountryFlag key={x.country} code={x.country} size={12} />
        ))}
        {more > 0 && <span className="text-[11px] text-sd-fg-subtle">외 {more}개국</span>}
      </span>
    </Tooltip>
  );
}

/** 주 날짜 글자. 막대가 좁아 세 주마다, 마지막 주는 늘 적는다 */
function WeekAxis({ weeks }: { weeks: { start: string }[] }) {
  return (
    <div className="flex gap-1.5 sm:gap-2" aria-hidden>
      {weeks.map((w, i) => (
        <span key={w.start} className="min-w-0 flex-1 whitespace-nowrap text-center text-[11px] tabular-nums text-sd-fg-subtle">
          {(weeks.length - 1 - i) % 3 === 0 ? md(w.start) : ""}
        </span>
      ))}
    </div>
  );
}

/** 이 기간 순위 표. 막대 색은 주별 차트와 같은 나라 색, 색이 없는 나라는 회색. 비교 기간 값은 막대 위 세로 눈금 */
function RankedList({ share, slots }: { share: CountryShare; slots: Map<string, number> }) {
  const cmp = useCompare();
  const [all, setAll] = useState(false);
  const total = totalOf(share.current);
  const prevTotal = totalOf(share.previous);
  const prevOf = new Map(share.previous.map((x) => [x.country, sum(x)]));
  const showDelta = cmp.on && total >= MIN_SAMPLE && prevTotal >= MIN_SAMPLE;
  const list = all ? share.current : share.current.slice(0, FIRST_ROWS);
  const before = (c: string) => (prevTotal ? (prevOf.get(c) ?? 0) / prevTotal : 0);
  const max = Math.max(...share.current.map((x) => sum(x) / total), ...(showDelta ? share.current.map((x) => before(x.country)) : []), 0.01);
  const hidden = share.current.length - FIRST_ROWS;
  // 이름 아래에 막대를 깔아 막대가 이름 칸 폭을 다 쓴다(한 줄에 두면 좁은 화면에서 막대가 몇 픽셀로 줄었다)
  const grid = "grid grid-cols-[1.25rem_minmax(0,1fr)_3.25rem_4.75rem] items-center gap-x-3 sm:grid-cols-[1.25rem_minmax(0,1fr)_3.25rem_2.75rem_4.75rem]";
  return (
    <div className="flex flex-col">
      <div className={`${grid} border-b border-sd-line px-2 pb-2 text-[11px] font-medium text-sd-fg-subtle`}>
        <span />
        <span>나라</span>
        <span className="text-right">비중</span>
        <span className="hidden text-right sm:block">건수</span>
        <span className="text-right">{showDelta ? `${cmp.word} 대비` : ""}</span>
      </div>
      <ul className="flex flex-col pt-1">
        {list.map((x, i) => {
          const s = sum(x) / total;
          const b = before(x.country);
          return (
            <li key={x.country || "unknown"}>
              <Tooltip
                className="block w-full text-left"
                content={
                  <span className="flex flex-col gap-0.5 tabular-nums">
                    <span className="font-semibold">{nameOf(x.country)}</span>
                    <span>App Store {fmt(x.appStore)}건, Google Play {fmt(x.play)}건</span>
                    {cmp.on && prevTotal > 0 && (
                      <span>
                        {cmp.word} {fmt(prevOf.get(x.country) ?? 0)}건 ({pct(b)})
                      </span>
                    )}
                  </span>
                }
              >
                <span className={`${grid} rounded-lg px-2 py-2 hover:bg-sd-pressed`}>
                  <span className="text-[12px] tabular-nums text-sd-fg-subtle">{i + 1}</span>
                  <span className="flex min-w-0 flex-col gap-1.5">
                    <span className="flex min-w-0 items-center gap-2 text-[13px] text-sd-fg">
                      {x.country ? <CountryFlag code={x.country} size={14} /> : <span className="inline-block h-[14px] w-[19px] shrink-0 rounded-[3px] bg-sd-gray-200" aria-hidden />}
                      <span className="truncate">{nameOf(x.country)}</span>
                    </span>
                  <span className="relative h-1.5 rounded-full bg-sd-fill" aria-hidden>
                    <span
                      className="absolute inset-y-0 left-0 rounded-full"
                      style={{ width: `${Math.max((s / max) * 100, 2)}%`, background: slotColor(x.country ? slots.get(x.country) : undefined) }}
                    />
                    {showDelta && b > 0 && <span className="absolute -inset-y-1 w-[2px] rounded-full bg-sd-fg opacity-60" style={{ left: `calc(${(b / max) * 100}% - 1px)` }} />}
                  </span>
                  </span>
                  <span className="text-right text-[13px] font-semibold tabular-nums text-sd-fg">{pct(s)}</span>
                  <span className="hidden text-right text-[12px] tabular-nums text-sd-fg-subtle sm:block">{fmt(sum(x))}</span>
                  <span className="text-right">{showDelta ? <PointDelta now={s} before={b} /> : null}</span>
                </span>
              </Tooltip>
            </li>
          );
        })}
      </ul>
      <div className="mt-1 flex items-center justify-between gap-3 px-2">
        {hidden > 0 ? (
          <button type="button" onClick={() => setAll((v) => !v)} className="-ml-2 rounded-lg px-2 py-1.5 text-[13px] font-semibold text-sd-fg-muted hover:bg-sd-pressed">
            {all ? "접기" : `${hidden}개 더 보기`}
          </button>
        ) : (
          <span />
        )}
        {showDelta && (
          <span className="inline-flex items-center gap-1.5 text-[11px] text-sd-fg-subtle">
            <span className="h-2.5 w-[2px] rounded-full bg-sd-fg opacity-60" aria-hidden />
            {cmp.word} 비중
          </span>
        )}
      </div>
    </div>
  );
}

/** 주마다 받은 나라 수. 한 값이라 한 색 막대, 마지막 주만 진하게. 막대 위에 값을 적는다 */
function NationsTrend({ weeks }: { weeks: Week[] }) {
  const peak = Math.max(...weeks.map((w) => w.nations), 1);
  const top = Math.ceil(peak / 10) * 10; // 반 눈금도 정수가 되게 10 단위
  return (
    <div className="flex flex-col gap-2">
      <div className="relative h-[188px]">
        <span className="pointer-events-none absolute left-9 right-0 top-[20px] border-t border-dashed border-sd-line" aria-hidden />
        <span className="pointer-events-none absolute left-0 top-[14px] text-[10px] tabular-nums text-sd-fg-subtle" aria-hidden>
          {top}개국
        </span>
        <span className="pointer-events-none absolute left-9 right-0 top-[104px] border-t border-dashed border-sd-line" aria-hidden />
        <span className="pointer-events-none absolute left-0 top-[98px] text-[10px] tabular-nums text-sd-fg-subtle" aria-hidden>
          {top / 2}개국
        </span>
        <div className="absolute bottom-0 left-9 right-0 top-[20px] flex items-end gap-1.5 border-b border-sd-line sm:gap-2" role="list" aria-label="주별 나라 수">
          {weeks.map((w, i) => {
            const last = i === weeks.length - 1;
            const thin = w.total < MIN_SAMPLE;
            const v = w.nations / top;
            return (
              <Tooltip
                key={w.start}
                className="flex h-full min-w-0 flex-1 flex-col justify-end"
                content={
                  <span className="flex flex-col gap-0.5 tabular-nums">
                    <span className="font-semibold">
                      {md(w.start)} ~ {md(w.end)}
                    </span>
                    {w.total === 0 ? (
                      <span>다운로드가 없어요</span>
                    ) : (
                      <span>
                        {w.nations}개국, 다운로드 {fmt(w.total)}건
                      </span>
                    )}
                    {thin && w.total > 0 && <span className="text-sd-fg-subtle">숫자가 적어 참고만 해요</span>}
                  </span>
                }
              >
                <span role="listitem" className={`relative flex h-full w-full flex-col justify-end ${thin ? "opacity-45" : ""}`}>
                  {w.total > 0 && (
                    <span
                      className={`absolute inset-x-0 hidden whitespace-nowrap text-center text-[10.5px] tabular-nums sm:block ${last ? "font-semibold text-sd-fg" : "text-sd-fg-subtle"}`}
                      style={{ bottom: `calc(${v * 100}% + 3px)` }}
                    >
                      {w.nations}
                    </span>
                  )}
                  <span className={`w-full rounded-t-[4px] bg-sd-fg ${last ? "opacity-85" : "opacity-20"}`} style={{ height: `${v * 100}%`, minHeight: w.total > 0 ? 2 : 0 }} />
                </span>
              </Tooltip>
            );
          })}
        </div>
      </div>
      <div className="pl-9">
        <WeekAxis weeks={weeks} />
      </div>
    </div>
  );
}

/** 나라 구성. 12주를 100% 쌓은 막대로. 범례를 누르면 그 나라만 남기고 흐리게 */
function CountryMix({ share, order, slots }: { share: CountryShare; order: string[]; slots: Map<string, number> }) {
  const [focus, setFocus] = useState<string | null>(null);
  const columns = share.weeks.map((w) => {
    const total = totalOf(w.countries);
    const by = new Map(w.countries.map((x) => [x.country, sum(x)]));
    const parts = order.map((c) => ({ c, n: by.get(c) ?? 0 }));
    const rest = total - parts.reduce((a, p) => a + p.n, 0);
    return { ...w, total, parts: [...parts, { c: "", n: rest }], rest: restOf(w.countries, order) };
  });
  const weeksRest = restOf(mergeCounts(share.weeks.map((w) => w.countries)), order);
  const weeksTotal = share.weeks.reduce((a, w) => a + totalOf(w.countries), 0);
  const dim = (c: string) => focus !== null && focus !== c;

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-wrap gap-1" aria-label="나라 색">
        {order.map((c) => (
          <li key={c}>
            <button
              type="button"
              aria-pressed={focus === c}
              onClick={() => setFocus((f) => (f === c ? null : c))}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[12px] transition-colors ${
                focus === c ? "border-sd-fg-muted bg-sd-pressed text-sd-fg" : "border-transparent text-sd-fg-muted hover:bg-sd-pressed"
              } ${dim(c) ? "opacity-50" : ""}`}
            >
              <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: slotColor(slots.get(c)) }} aria-hidden />
              <CountryFlag code={c} size={11} />
              {nameOf(c)}
            </button>
          </li>
        ))}
        {weeksRest.length > 0 && (
          <li className={`px-2 py-1 ${focus !== null ? "opacity-50" : ""}`}>
            <RestLegend rest={weeksRest} total={weeksTotal} />
          </li>
        )}
      </ul>
      <div className="flex h-[168px] items-end gap-1.5 border-b border-sd-line sm:gap-2" role="list" aria-label="주별 나라 비중">
        {columns.map((col) => {
          const thin = col.total < MIN_SAMPLE;
          return (
            <Tooltip
              key={col.start}
              className="flex h-full min-w-0 flex-1 flex-col"
              content={
                <span className="flex flex-col gap-0.5 tabular-nums">
                  <span className="font-semibold">
                    {md(col.start)} ~ {md(col.end)}, {fmt(col.total)}건
                  </span>
                  {col.total === 0 ? (
                    <span>다운로드가 없어요</span>
                  ) : (
                    col.parts
                      .filter((p) => p.n > 0)
                      .map((p) => (
                        <span key={p.c || "rest"} className="flex flex-col gap-0.5">
                          <span className="flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-[2px]" style={{ background: slotColor(p.c ? slots.get(p.c) : undefined) }} aria-hidden />
                            {p.c ? nameOf(p.c) : "그 외 나라"} {fmt(p.n)}건 ({pct(p.n / col.total)})
                          </span>
                          {!p.c && <RestRows rest={col.rest} total={col.total} />}
                        </span>
                      ))
                  )}
                  {thin && col.total > 0 && <span className="text-sd-fg-subtle">숫자가 적어 참고만 해요</span>}
                </span>
              }
            >
              <span role="listitem" className={`flex h-full w-full flex-col justify-end gap-[2px] ${thin ? "opacity-45" : ""}`}>
                {col.total === 0 ? (
                  <span className="h-[2px] w-full rounded-full bg-sd-gray-200" />
                ) : (
                  // 고른 나라는 바닥에 깔아 주마다 높이를 바로 견준다
                  [...col.parts].sort((x, y) => Number(y.c === focus) - Number(x.c === focus)).reverse().map((p) =>
                    p.n > 0 ? (
                      <span
                        key={p.c || "rest"}
                        className={`w-full transition-opacity first:rounded-t-[4px] ${dim(p.c) ? "opacity-20" : ""}`}
                        style={{ height: `calc(${(p.n / col.total) * 100}% - 2px)`, minHeight: 2, background: slotColor(p.c ? slots.get(p.c) : undefined) }}
                      />
                    ) : null,
                  )
                )}
              </span>
            </Tooltip>
          );
        })}
      </div>
      <WeekAxis weeks={columns} />
    </div>
  );
}

type View = "mix" | "nations";
const VIEWS: { label: string; value: View }[] = [
  { label: "나라별 비중", value: "mix" },
  { label: "나라 수", value: "nations" },
];

/** 한 줄 숫자 칸 */
function Kpi({ label, children, sub }: { label: string; children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 px-5 py-4 first:pl-0 sm:first:pl-5">
      <span className="text-[13px] font-medium text-sd-fg-muted">{label}</span>
      <span className="flex min-w-0 items-center gap-2 text-[26px] font-bold leading-tight tabular-nums text-sd-fg">{children}</span>
      {sub && <span className="flex flex-wrap items-center gap-1.5 text-[12px] tabular-nums text-sd-fg-subtle">{sub}</span>}
    </div>
  );
}

/** 스토어 탭의 나라별 다운로드 */
export function CountryShareSection({ share }: { share: CountryShare }) {
  const cmp = useCompare();
  const [view, setView] = useState<View>("mix");
  const total = totalOf(share.current);
  const nations = share.current.filter((x) => x.country).length;
  const nationsBefore = share.previous.filter((x) => x.country).length;
  // 비교 기간에 다운로드가 없으면(수집 전) 모든 나라가 "새로" 보여 견주지 않는다
  const compared = cmp.on && share.previous.length > 0;
  const { order, slots } = countryColors(share);
  const top = share.current.find((x) => x.country);
  const w = share.window.current;
  return (
    <SectionCard
      title="나라별 다운로드"
      right={
        <span className="text-[12px] tabular-nums text-sd-fg-subtle">
          {md(w.start)} ~ {md(w.end)}
          {share.cut ? ", Google Play 가 들어온 날까지" : ""}
        </span>
      }
    >
      {total === 0 ? (
        <p className="text-[13px] text-sd-fg-subtle">이 기간 다운로드가 없어요</p>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 divide-y divide-sd-line rounded-xl border border-sd-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <Kpi label="다운로드" sub="두 스토어 첫 다운로드">
              {fmt(total)}
              <span className="text-[15px] font-semibold text-sd-fg-muted">건</span>
            </Kpi>
            <Kpi
              label="나라 수"
              sub={
                compared ? (
                  <>
                    <CountDelta now={nations} before={nationsBefore} />
                    {cmp.word} {nationsBefore}개국
                  </>
                ) : undefined
              }
            >
              {nations}
              <span className="text-[15px] font-semibold text-sd-fg-muted">개국</span>
            </Kpi>
            <Kpi label="다운로드 1위" sub={top ? `${pct(sum(top) / total)} · ${fmt(sum(top))}건` : undefined}>
              {top ? (
                <>
                  <CountryFlag code={top.country} size={20} />
                  <span className="truncate text-[22px]">{nameOf(top.country)}</span>
                </>
              ) : (
                "-"
              )}
            </Kpi>
          </div>
          {compared && <NewNations list={newNations(share)} word={cmp.word} max={16} />}
          {share.playMissing && <p className="text-[12px] text-sd-fg-subtle">이 기간에는 App Store 다운로드만 보여요. Google Play 다운로드는 아직 확인할 수 없어요.</p>}
          <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
            <div className="flex flex-col gap-3">
              <h3 className="flex h-9 items-center text-[14px] font-semibold text-sd-fg">이 기간 비중</h3>
              <RankedList share={share} slots={slots} />
            </div>
            <div className="flex flex-col gap-3">
              <div className="flex h-9 items-center justify-between gap-3">
                <h3 className="text-[14px] font-semibold text-sd-fg">최근 12주</h3>
                <SegmentedControl options={VIEWS} value={view} onChange={setView} />
              </div>
              {view === "nations" ? <NationsTrend weeks={weeklyNations(share)} /> : <CountryMix share={share} order={order} slots={slots} />}
              <p className="text-[12px] text-sd-fg-subtle">막대마다 한 주의 시작일을 표시해요. 흐린 막대는 다운로드가 {MIN_SAMPLE}건 미만인 주예요.</p>
            </div>
          </div>
        </div>
      )}
    </SectionCard>
  );
}

/**
 * 요약 탭 카드. 받은 나라 수를 크게, 아래에 이 기간 나라 비중을 한 줄 막대로.
 * "해외 비중"을 앞세우지 않는다. 국내 성과를 깎아내리는 말처럼 들릴 수 있어서 나라별로 고르게 보여 준다(docs/admin-ui.md)
 * 색은 스토어 탭과 같다(countryColors). 자세히는 버튼으로 스토어 탭에 넘긴다
 */
export function CountryShareSummary({ share, onOpen }: { share: CountryShare; onOpen: () => void }) {
  const cmp = useCompare();
  const total = totalOf(share.current);
  const nations = share.current.filter((x) => x.country).length;
  const nationsBefore = share.previous.filter((x) => x.country).length;
  // 비교 기간에 다운로드가 없으면(수집 전) 모든 나라가 "새로" 보여 견주지 않는다
  const compared = cmp.on && share.previous.length > 0;
  const { order, slots } = countryColors(share);
  const by = new Map(share.current.map((x) => [x.country, sum(x)]));
  // 이 기간에 받은 나라만, 많은 순서로. 색이 없는 나라와 나라 미상은 "그 외 나라" 하나로 접는다
  const parts = order
    .map((c) => ({ c, n: by.get(c) ?? 0 }))
    .filter((p) => p.n > 0)
    .sort((a, b) => b.n - a.n);
  const rest = total - parts.reduce((a, p) => a + p.n, 0);
  const segments = rest > 0 ? [...parts, { c: "", n: rest }] : parts;
  const restList = restOf(share.current, order);

  return (
    <div className={`${SURFACE} flex flex-col gap-4 px-5 py-5`}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-[14px] font-semibold text-sd-fg">나라별 다운로드</span>
        <button
          type="button"
          onClick={onOpen}
          className="-mr-2 inline-flex shrink-0 items-center gap-0.5 rounded-lg px-2 py-1 text-[13px] font-semibold text-sd-fg-muted hover:bg-sd-pressed"
        >
          나라별 보기
          <ChevronRightIcon className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="flex flex-col gap-1">
        <span className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <span className="text-[32px] font-bold leading-none tabular-nums text-sd-fg">
            {nations}
            <span className="ml-0.5 text-[18px] font-semibold text-sd-fg-muted">개국</span>
          </span>
          {compared && (
            <span className="inline-flex items-center gap-1.5">
              <CountDelta now={nations} before={nationsBefore} />
              <span className="text-[12px] tabular-nums text-sd-fg-subtle">
                {cmp.word} {nationsBefore}개국
              </span>
            </span>
          )}
        </span>
        <span className="text-[12px] tabular-nums text-sd-fg-subtle">
          두 스토어 첫 다운로드 {fmt(total)}건{share.cut ? ` · ${md(share.window.current.end)}까지` : ""}
        </span>
      </div>
      {total > 0 && (
        <div className="flex flex-col gap-2.5">
          <div className="flex h-2.5 w-full gap-[2px] overflow-hidden rounded-full" aria-hidden>
            {segments.map((p) => (
              <span
                key={p.c || "rest"}
                className="h-full"
                style={{ width: `${(p.n / total) * 100}%`, minWidth: 2, background: slotColor(p.c ? slots.get(p.c) : undefined) }}
              />
            ))}
          </div>
          <ul className="flex flex-wrap gap-x-4 gap-y-1.5" aria-label="이 기간 나라 비중">
            {segments.map((p) =>
              p.c ? (
                <li key={p.c} className="inline-flex items-center gap-1.5 text-[12px] tabular-nums text-sd-fg-muted">
                  <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: slotColor(slots.get(p.c)) }} aria-hidden />
                  <CountryFlag code={p.c} size={11} />
                  <span>{nameOf(p.c)}</span>
                  <span className="font-semibold text-sd-fg">{pct(p.n / total)}</span>
                </li>
              ) : (
                <li key="rest">
                  <RestLegend rest={restList} total={total} share={p.n / total} />
                </li>
              ),
            )}
          </ul>
          {compared && <NewNations list={newNations(share)} word={cmp.word} max={8} />}
        </div>
      )}
    </div>
  );
}
