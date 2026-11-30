"use client";

import { useState } from "react";
import { bucketLabel, clockLabel, type RangeKey, type Series } from "@/lib/admin/serverStatus";
import { HoverTip } from "./parts";

// 운영 서버가 받은 요청을 기간에 맞춘 칸으로(1시간이면 5분, 24시간이면 1시간, 7일이면 6시간). 요청은 파랑 막대, 그중 5xx 오류는
// 같은 막대 위쪽에 빨갛게 쌓는다. 넓은 화면에서는 오류가 있는 칸에만 막대 위에 오류 수를 바로 적어 마우스를 올리지 않아도 보인다.
// 막대 모양은 온라인 게임 모니터링의 시간대 막대와 같다(바닥에 붙이고 위만 둥글게, 사이 2px)
const H = 120;
const LABEL = 16;

export function RequestBars({ requests, errors, range }: { requests: Series; errors: Series; range: RangeKey }) {
  const [at, setAt] = useState<number | null>(null);
  const req = requests.values.map((v) => Math.max(0, Math.round(v ?? 0)));
  const err = errors.values.map((v, i) => Math.min(req[i], Math.max(0, Math.round(v ?? 0))));
  const max = Math.max(1, ...req);
  const label = (i: number) => bucketLabel(requests.start + i * requests.step, requests.step, range);
  if (!req.some(Boolean)) return <p className="py-10 text-center text-[13px] text-sd-fg-subtle">이 기간에 받은 요청이 없어요</p>;
  const ticks = [0, Math.round(req.length / 3), Math.round((req.length * 2) / 3)];
  return (
    <div>
      <div className="relative" style={{ height: H }} onMouseLeave={() => setAt(null)}>
        <div className="absolute inset-0 flex items-end gap-[2px]" role="list" aria-label="기간 안 시간대별 요청과 오류">
          {req.map((r, i) => {
            const h = r ? Math.max(4, (r / max) * (H - LABEL - 4)) : 0;
            const eh = err[i] ? Math.max(3, (err[i] / r) * h) : 0;
            return (
              <div
                key={i}
                role="listitem"
                tabIndex={0}
                aria-label={`${label(i)}, 요청 ${r}건, 오류 ${err[i]}건`}
                onMouseEnter={() => setAt(i)}
                onFocus={() => setAt(i)}
                onBlur={() => setAt(null)}
                className="flex h-full flex-1 cursor-default flex-col items-center justify-end outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {/* 폰에서는 막대가 10px 남짓이라 숫자끼리 겹친다. 빨간 칸과 말풍선으로 본다 */}
                {err[i] > 0 && <span className="mb-1 hidden text-[11px] font-bold leading-none tabular-nums text-sd-critical sm:block">{err[i]}</span>}
                {r ? (
                  <div className={`flex w-full flex-col overflow-hidden rounded-t-[4px] transition-opacity ${at !== null && at !== i ? "opacity-50" : ""}`} style={{ height: h }}>
                    {eh > 0 && <div className="w-full shrink-0 bg-sd-critical" style={{ height: eh }} />}
                    <div className="w-full flex-1 bg-sd-info" />
                  </div>
                ) : (
                  <div className="h-[2px] w-full bg-sd-fg-subtle/30" />
                )}
              </div>
            );
          })}
        </div>
        {at !== null && (
          <HoverTip at={at} total={req.length}>
            <span className="font-medium text-sd-fg-subtle">{label(at)},</span>
            <span className="ml-1.5 font-bold tabular-nums text-sd-fg">요청 {req[at].toLocaleString("ko-KR")}건,</span>
            <span className={`ml-1.5 font-bold tabular-nums ${err[at] ? "text-sd-critical" : "text-sd-fg-subtle"}`}>오류 {err[at]}건</span>
          </HoverTip>
        )}
      </div>
      <div className="mt-2 flex justify-between text-[11px] font-medium text-sd-fg-subtle">
        {ticks.map((i) => (
          <span key={i}>{clockLabel(requests.start + i * requests.step, range)}</span>
        ))}
        <span>지금</span>
      </div>
    </div>
  );
}

/** 막대 위 요약 한 줄. 요청이 적으면 오류 비율은 한두 건에 크게 흔들려 건수를 먼저 쓴다 */
export function requestSummary(requests: Series, errors: Series): string {
  const r = requests.values.reduce<number>((n, v) => n + Math.round(v ?? 0), 0);
  const e = errors.values.reduce<number>((n, v) => n + Math.round(v ?? 0), 0);
  if (!r) return "요청 없음";
  const rate = e / r;
  return `요청 ${r.toLocaleString("ko-KR")}건, 오류 ${e.toLocaleString("ko-KR")}건${e ? ` (${(rate * 100).toFixed(rate < 0.01 ? 2 : 1)}%)` : ""}`;
}
