"use client";

import { SectionCard } from "@/components/admin/Parts";
import { MIN_OTHERS, READY_DAYS, RECENT, adviceOf, bestOf, isReady, lowerIsBetter, shiftsOf, type Advice, type Signal } from "@/lib/metrics/dashboard/content";
import { MIN_REACH } from "@/lib/metrics/dashboard/engagement";
import type { InstagramPost } from "@/lib/metrics/dashboard/instagram";
import { Note, firstLine, md, pct, seoulDay } from "./cells";
import { Cover } from "./PostGallery";

/**
 * 다음 영상을 만들기 전에 볼 것. 지난 릴스에서 바꿀 수 있는 것 셋(첫 장면, 이어 보기, 공유할 거리)만 고른다.
 * 숫자를 다시 늘어놓지 않고 "요즘이 전보다 나은가"와 "무엇을 다시 볼까"에 답한다. 계산은 dashboard/content.ts
 */

const SIGNALS: { key: Exclude<Signal, "reach">; label: string; show: (v: number) => string }[] = [
  { key: "hook", label: "처음 3초 안에 넘긴 비율", show: (v) => pct(v, 0) },
  { key: "watch", label: "평균 시청 시간", show: (v) => `${v.toFixed(1)}초` },
  { key: "share", label: "본 사람 대비 공유 비율", show: (v) => pct(v) },
];

function words(a: Advice): { title: string; body: string } {
  const s = a.shift?.signal;
  if (a.kind === "fix") {
    if (s === "hook") return { title: "요즘 릴스는 처음 3초 안에 더 많이 넘겨요", body: "다음 영상은 첫 장면부터 다듬어 보세요. 초반에 가장 덜 넘긴 릴스는 이렇게 시작했어요." };
    if (s === "watch") return { title: "요즘 릴스는 평균 시청 시간이 짧아졌어요", body: "다음 영상은 늘어지는 장면이 없는지 먼저 보세요. 평균 시청 시간이 가장 긴 릴스를 참고해 보세요." };
    return { title: "요즘 릴스는 공유 비율이 낮아졌어요", body: "다음 영상엔 친구에게 보내고 싶은 장면을 하나 넣어 보세요. 공유 비율이 가장 높은 릴스예요." };
  }
  if (s === "hook") return { title: "요즘 릴스는 처음 3초 안에 덜 넘겨요", body: "이번에도 비슷하게 시작해 보세요. 초반에 가장 덜 넘긴 릴스예요." };
  if (s === "watch") return { title: "요즘 릴스는 평균 시청 시간이 길어졌어요", body: "최근 릴스의 구성을 이어 가 보세요. 평균 시청 시간이 가장 긴 릴스예요." };
  if (s === "share") return { title: "요즘 릴스는 공유 비율이 높아졌어요", body: "최근 릴스의 구성을 이어 가 보세요. 공유 비율이 가장 높은 릴스예요." };
  return { title: "요즘 릴스 지표는 전과 비슷해요", body: "지표마다 가장 좋았던 릴스를 아래에서 다시 볼 수 있어요." };
}

export function NextVideo({ posts, covers, onOpen }: { posts: InstagramPost[]; covers: Record<string, string> | undefined; onOpen: (id: string) => void }) {
  const advice = adviceOf(posts);
  if (!advice) {
    const ready = posts.filter((p) => p.productType === "REELS" && isReady(p) && (p.reach ?? 0) >= MIN_REACH).length;
    const need = RECENT + MIN_OTHERS;
    return (
      <SectionCard title="다음 영상 만들기 전에">
        <p className="text-[15px] font-bold text-sd-fg">릴스가 {need}편 모이면 요즘 흐름을 알려 드려요</p>
        <p className="mt-1 text-[13px] leading-relaxed text-sd-fg-muted">
          올린 지 {READY_DAYS}일이 지나고 {MIN_REACH}명 이상 본 릴스만 세요. 지금은 {ready}편이에요.
        </p>
        <div className="mt-3 flex gap-1" aria-hidden>
          {Array.from({ length: need }, (_, i) => (
            <span key={i} className={`h-1.5 w-8 rounded-full ${i < ready ? "bg-accent" : "bg-sd-gray-300"}`} />
          ))}
        </div>
      </SectionCard>
    );
  }
  const { title, body } = words(advice);
  const shifts = shiftsOf(posts);
  const example = advice.example;
  return (
    <SectionCard title="다음 영상 만들기 전에" flush>
      <div className="flex items-center gap-4 p-5">
        <div className="min-w-0 flex-1">
          <p className="text-[18px] font-bold leading-snug text-sd-fg">{title}</p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-sd-fg-muted">{body}</p>
        </div>
        {example && (
          <button
            type="button"
            onClick={() => onOpen(example.id)}
            aria-label={`${firstLine(example.caption)} 상세 보기`}
            className="shrink-0 rounded-xl outline-none transition-transform hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Cover post={example} src={covers?.[example.id]} loading={!covers} className="h-[116px] w-[87px] rounded-xl" />
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 divide-y divide-sd-hairline border-t border-sd-hairline sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {SIGNALS.map(({ key, label, show }) => {
          const shift = shifts.find((s) => s.signal === key);
          const best = bestOf(posts, key);
          return (
            <div key={key} className="flex flex-col gap-3 px-5 py-4">
              <div>
                <p className="text-[13px] font-medium text-sd-fg-muted">{label}</p>
                {shift ? (
                  <>
                    <p className="mt-1 text-[24px] font-bold leading-tight text-sd-fg">{show(shift.recent)}</p>
                    <Trend shift={shift.gain} lower={lowerIsBetter(key)} before={show(shift.before)} />
                  </>
                ) : (
                  <p className="mt-1 text-[13px] text-sd-fg-subtle">비교할 릴스가 아직 부족해요</p>
                )}
              </div>
              {best && (
                <button
                  type="button"
                  onClick={() => onOpen(best.post.id)}
                  className="-mx-2 mt-auto flex items-center gap-2.5 rounded-lg p-2 text-left outline-none transition-colors hover:bg-sd-fill focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <Cover post={best.post} src={covers?.[best.post.id]} loading={!covers} className="h-11 w-[33px] rounded-md" />
                  <span className="min-w-0">
                    <span className="block text-[12px] text-sd-fg-muted">
                      가장 좋았던 릴스 <b className="text-sd-fg tabular-nums">{show(best.standing.value)}</b>
                    </span>
                    <span className="block truncate text-[12px] text-sd-fg-subtle">
                      {md(seoulDay(best.post.postedAt))} {firstLine(best.post.caption)}
                    </span>
                  </span>
                </button>
              )}
            </div>
          );
        })}
      </div>
      <Note className="border-t border-sd-hairline px-5 py-3">
        큰 숫자는 최근 릴스 {RECENT}편의 가운데 값이고, 그전에 올린 릴스와 비교했어요. 위에서 고른 기간과 관계없이 최근 13주 릴스를 봐요.
        올린 지 {READY_DAYS}일이 안 됐거나 본 사람이 {MIN_REACH}명보다 적은 릴스는 뺐어요.
      </Note>
    </SectionCard>
  );
}

/** 좋아졌는지는 색으로, 늘고 준 방향은 화살표로 */
function Trend({ shift, lower, before }: { shift: number; lower: boolean; before: string }) {
  const same = Math.abs(shift) < 0.03;
  const up = lower ? shift < 0 : shift > 0;
  return (
    <p className={`mt-1 flex items-center gap-1 text-[12px] tabular-nums ${same ? "text-sd-fg-subtle" : shift > 0 ? "font-bold text-chart-up" : "font-bold text-sd-fg-muted"}`}>
      {!same && (
        <svg viewBox="0 0 24 24" className={`h-3.5 w-3.5 ${up ? "" : "rotate-180"}`} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 19V6M6 12l6-6 6 6" />
        </svg>
      )}
      {same ? "비슷해요" : shift > 0 ? "좋아졌어요" : "나빠졌어요"}
      <span className="font-normal text-sd-fg-subtle">이전 릴스 {before}</span>
    </p>
  );
}
