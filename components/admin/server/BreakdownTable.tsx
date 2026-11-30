"use client";

import { useMemo, useState } from "react";
import { SegmentedControl } from "@/components/admin/SegmentedControl";
import { pathLabel, type Breakdown, type BreakdownRow } from "@/lib/admin/serverStatus";
import { formatValue } from "./TimeChart";

// 경로별 요청. "무엇이 많이 불리나, 어디가 느리나, 어디서 오류가 나나"를 한 표로. 그라파나에서 쿼리를 짜야 보던 것이다.
// 경로와 GraphQL 작업(앱과 어드민 요청 대부분이 /graphql 하나로 들어와서 그 안을 나눠 본다)을 탭으로 나누고,
// 정렬은 많은 순, 느린 순, 오류 순 셋만 둔다. 요청 수는 막대로도 그려 숫자를 읽지 않아도 비율이 보인다.
// 폰에서는 칸이 좁아 한 줄에 이름과 막대, 아래 줄에 숫자를 둔다
type Tab = "endpoints" | "graphql";
type Sort = "count" | "slow" | "errors";

const n = new Intl.NumberFormat("ko-KR");

const SORT: Record<Sort, (a: BreakdownRow, b: BreakdownRow) => number> = {
  count: (a, b) => b.count - a.count,
  slow: (a, b) => (b.avgMs ?? -1) - (a.avgMs ?? -1),
  errors: (a, b) => b.errors - a.errors || b.count - a.count,
};

function Method({ m }: { m: string | null }) {
  if (!m) return null;
  return <span className="mr-1.5 inline-block w-11 shrink-0 rounded bg-sd-gray-200 py-px text-center text-[10.5px] font-bold text-sd-fg-muted">{m}</span>;
}

/** 경로는 고정폭 글꼴, 설명은 본문 글꼴로. 설명까지 고정폭이면 한글이 어색하게 벌어진다 */
function PathName({ uri }: { uri: string }) {
  const { path, note } = pathLabel(uri);
  return (
    <span className="min-w-0 truncate" title={uri}>
      {path && <span className="font-mono text-[12.5px]">{path}</span>}
      {note && <span className={`text-[12.5px] ${path ? "ml-1.5 text-sd-fg-subtle" : "text-sd-fg-muted"}`}>{note}</span>}
    </span>
  );
}

export function BreakdownTable({ data }: { data: Breakdown }) {
  const [tab, setTab] = useState<Tab>("endpoints");
  const [sort, setSort] = useState<Sort>("count");
  const rows = useMemo(() => [...(tab === "endpoints" ? data.endpoints : data.graphql)].sort(SORT[sort]), [data, tab, sort]);
  const max = Math.max(1, ...rows.map((r) => r.count));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl<Tab>
          value={tab}
          onChange={setTab}
          options={[
            { value: "endpoints", label: "경로" },
            { value: "graphql", label: "GraphQL 작업" },
          ]}
        />
        <SegmentedControl<Sort>
          value={sort}
          onChange={setSort}
          options={[
            { value: "count", label: "요청 많은 순" },
            { value: "slow", label: "응답 느린 순" },
            { value: "errors", label: "오류 많은 순" },
          ]}
        />
      </div>
      {rows.length === 0 ? (
        <p className="py-10 text-center text-[13px] text-sd-fg-subtle">이 기간에 받은 요청이 없어요</p>
      ) : (
        <div className="mt-3 overflow-hidden rounded-xl border border-sd-line">
          <div className="hidden grid-cols-[minmax(0,1fr)_92px_56px_72px_96px] gap-3 border-b border-sd-hairline bg-sd-fill px-4 py-2 text-[11.5px] font-semibold text-sd-fg-subtle md:grid">
            <span>{tab === "endpoints" ? "경로" : "작업"}</span>
            <span className="text-right">요청</span>
            <span className="text-right">오류</span>
            <span className="text-right">평균 응답</span>
            <span className="text-right">가장 느린 응답</span>
          </div>
          <ul className="divide-y divide-sd-hairline">
            {rows.map((r) => (
              <li key={`${r.method}-${r.name}`} className="grid grid-cols-1 gap-1.5 px-4 py-2.5 md:grid-cols-[minmax(0,1fr)_92px_56px_72px_96px] md:items-center md:gap-3">
                <div className="min-w-0">
                  <p className="flex min-w-0 items-center text-[13px] font-medium text-sd-fg">
                    <Method m={r.method} />
                    {tab === "endpoints" ? <PathName uri={r.name} /> : <span className="truncate font-mono text-[12.5px]">{r.name}</span>}
                  </p>
                  <div className="mt-1.5 h-1 rounded-full bg-sd-gray-200">
                    <div className="h-full rounded-full bg-sd-info/60" style={{ width: `${Math.max(2, (r.count / max) * 100)}%` }} />
                  </div>
                </div>
                <p className="flex flex-wrap gap-x-3 gap-y-0.5 whitespace-nowrap text-[12px] tabular-nums text-sd-fg-subtle md:contents">
                  <span className="md:text-right">
                    <span className="md:hidden">요청 </span>
                    <span className="font-semibold text-sd-fg">{n.format(r.count)}</span>
                    <span className="md:hidden">건</span>
                  </span>
                  <span className={`md:text-right ${r.errors ? "font-semibold text-sd-critical" : ""}`}>
                    <span className="md:hidden">오류 </span>
                    {r.errors ? n.format(r.errors) : "-"}
                    {r.errors > 0 && <span className="md:hidden">건</span>}
                  </span>
                  <span className="md:text-right">
                    <span className="md:hidden">평균 </span>
                    {formatValue(r.avgMs, "ms")}
                  </span>
                  <span className="md:text-right">
                    <span className="md:hidden">가장 느림 </span>
                    {formatValue(r.maxMs, "ms")}
                  </span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
