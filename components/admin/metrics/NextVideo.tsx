"use client";

import type { ReactNode } from "react";
import { SectionCard } from "@/components/admin/Parts";
import { bestOf, isReady, latestReel, markOf, nextOf, strengthOf, weaknessesOf, type Mark, type Signal } from "@/lib/metrics/dashboard/content";
import type { InstagramPost } from "@/lib/metrics/dashboard/instagram";
import { CollabTag, Cover } from "./PostGallery";
import { Note, firstLine, fmt, md, pct, seoulDay } from "./cells";

/**
 * 다음 영상을 정하러 온 사람이 보는 세 가지. 계산은 dashboard/content.ts
 *
 * 1. 최근 릴스 성적: 방금 올린 것이 지금까지 중 어디쯤인가. 숫자가 들어온 첫날부터 보인다
 * 2. 다음에 해 볼 것: 이어 갈 것 하나와 바꿀 것 하나. 표지 둘로 보인다
 * 3. 잘된 릴스: 공유, 시청 시간, 초반마다 다시 볼 만한 것
 *
 * 견주는 상대는 두 계정의 릴스를 합친 것이다
 */

const LABEL: Record<Exclude<Signal, "reach">, string> = {
  views: "조회수",
  share: "공유한 비율",
  watch: "평균 시청 시간",
  hook: "처음 3초에 넘긴 비율",
};
const show = (s: Signal, v: number) => (s === "views" || s === "reach" ? fmt(v) : s === "watch" ? `${v.toFixed(1)}초` : s === "hook" ? pct(v, 0) : pct(v));

const HEAD: Record<string, string> = {
  share: "평소보다 공유 비율이 높은 릴스예요",
  watch: "평소보다 오래 본 릴스예요",
  hook: "초반에 평소보다 덜 넘긴 릴스예요",
  views: "평소보다 많이 본 릴스예요",
};
const WEAK: Record<string, string> = { hook: "초반에 많이 넘긴 점", watch: "시청 시간이 짧은 점", share: "공유가 적은 점" };

const KEEP: Record<string, string> = {
  share: "공유가 많았던 릴스와 같은 소재로 한 편 더 만들어 보세요",
  watch: "오래 본 릴스와 같은 구성으로 한 편 더 만들어 보세요",
  hook: "초반에 덜 넘긴 릴스의 첫 장면을 활용해 한 편 더 만들어 보세요",
  views: "조회수가 높았던 릴스와 같은 소재로 한 편 더 만들어 보세요",
};
const CHANGE: Record<string, string> = {
  hook: "이번에는 첫 장면만 바꿔 보세요. 초반에 가장 덜 넘긴 릴스를 참고하세요.",
  watch: "이번에는 전개만 바꿔 보세요. 가장 오래 본 릴스를 참고하세요.",
  share: "이번에는 친구에게 보내고 싶은 장면을 하나 넣어 보세요. 공유 비율이 가장 높았던 릴스를 참고하세요.",
};
const PART: Record<string, string> = { share: "소재", watch: "구성", hook: "첫 장면", views: "소재" };

export function NextVideo({
  posts,
  library,
  covers,
  onOpen,
}: {
  /** 고른 계정의 게시물. 최근 릴스를 여기서 고른다 */
  posts: InstagramPost[];
  /** 견줄 게시물. 두 계정을 합친 것 */
  library: InstagramPost[];
  covers: Record<string, string> | undefined;
  onOpen: (id: string) => void;
}) {
  const latest = latestReel(posts.filter((p) => library.some((x) => x.id === p.id)));
  if (!latest) return null;
  const next = nextOf(library, latest);
  const best = (["share", "watch", "hook"] as const).map((signal) => ({ signal, hit: bestOf(library, signal) })).filter((x) => x.hit);
  const cover = (p: InstagramPost, className: string) => (
    <button
      type="button"
      onClick={() => onOpen(p.id)}
      aria-label={`${firstLine(p.caption)} 상세 보기`}
      className="block shrink-0 self-start overflow-hidden rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <Cover post={p} src={covers?.[p.id]} loading={!covers} className={`${className} transition-transform duration-300 hover:scale-[1.03]`} />
    </button>
  );
  return (
    <div className="flex flex-col gap-5">
      <Latest post={latest} library={library} cover={cover(latest, "h-[150px] w-[120px] sm:h-[210px] sm:w-[168px]")} />
      <div className={`grid grid-cols-1 gap-5 ${next && best.length > 0 ? "lg:grid-cols-2" : ""}`}>
        {next && (
          <SectionCard title="다음에 해 볼 것">
            <p className="text-[16px] font-bold leading-snug text-sd-fg">{KEEP[next.strength ?? "share"]}</p>
            {next.change && <p className="mt-1.5 text-[13px] leading-relaxed text-sd-fg-muted">{CHANGE[next.change.signal]}</p>}
            <div className="mt-4 flex items-start gap-3">
              <Pick label={PART[next.strength ?? "share"]} tag="이어 가기" post={next.keep}>
                {cover(next.keep, "h-[140px] w-[112px]")}
              </Pick>
              {next.change && (
                <>
                  <span className="mt-[84px] text-[20px] font-bold text-sd-fg-subtle" aria-hidden>
                    +
                  </span>
                  <Pick label={PART[next.change.signal]} tag="참고하기" post={next.change.example}>
                    {cover(next.change.example, "h-[140px] w-[112px]")}
                  </Pick>
                </>
              )}
            </div>
          </SectionCard>
        )}
        {best.length > 0 && (
          <SectionCard title="다시 볼 만한 릴스" flush>
            <ul className="divide-y divide-sd-hairline">
              {best.map(({ signal, hit }) => (
                <li key={signal}>
                  <button
                    type="button"
                    onClick={() => onOpen(hit!.post.id)}
                    className="flex w-full items-center gap-3 px-5 py-3 text-left outline-none transition-colors hover:bg-sd-fill focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                  >
                    <Cover post={hit!.post} src={covers?.[hit!.post.id]} loading={!covers} className="h-[60px] w-12 rounded-lg" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[12px] font-bold text-chart-up">{{ share: "공유 비율이 가장 높음", watch: "가장 오래 봄", hook: "초반에 가장 덜 넘김" }[signal]}</span>
                      <span className="block truncate text-[13px] font-medium text-sd-fg">{firstLine(hit!.post.caption)}</span>
                      <span className="block text-[12px] text-sd-fg-subtle">{md(seoulDay(hit!.post.postedAt))}</span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block text-[17px] font-bold tabular-nums text-sd-fg">{show(signal, hit!.mark.value)}</span>
                      {hit!.mark.usual !== null && <span className="block text-[12px] tabular-nums text-sd-fg-subtle">평소 {show(signal, hit!.mark.usual)}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </SectionCard>
        )}
      </div>
    </div>
  );
}

function Pick({ label, tag, post, children }: { label: string; tag: string; post: InstagramPost; children: ReactNode }) {
  return (
    <div className="w-[112px] min-w-0">
      <p className="mb-1.5 whitespace-nowrap text-[12px] text-sd-fg-muted">
        <b className="text-sd-fg">{label}</b> {tag}
      </p>
      {children}
      <p className="mt-1.5 truncate text-[12px] text-sd-fg-subtle">{firstLine(post.caption)}</p>
    </div>
  );
}

/** 끝난 날만 센다. 오늘 올렸으면 0 */
const daysSince = (post: InstagramPost) => {
  const last = post.series.at(-1)?.day;
  return last ? Math.max(0, Math.round((Date.parse(last) - Date.parse(seoulDay(post.postedAt))) / 86_400_000)) : 0;
};

function Latest({ post, library, cover }: { post: InstagramPost; library: InstagramPost[]; cover: ReactNode }) {
  const marks = (["views", "share", "watch", "hook"] as const).map((s) => ({ s, mark: markOf(library, post, s) }));
  const strong = strengthOf(library, post);
  const weak = weaknessesOf(library, post).slice(0, 2);
  const waiting = post.series.length === 0;
  const thin = !waiting && !marks.some((m) => m.s !== "views" && m.mark);
  const title = waiting ? "내일 아침부터 성적을 볼 수 있어요" : thin ? "아직 본 사람이 적어요" : strong ? HEAD[strong] : weak.length ? "이번 릴스는 아쉬운 점이 있어요" : "평소와 비슷해요";
  const body = waiting
    ? "매일 아침 한 번씩 집계해요."
    : thin
      ? "100명 이상 보면 다른 릴스와 비교해 드려요."
      : weak.length
        ? `${strong ? "다만 " : ""}${weak.map((w) => WEAK[w]).join("과 ")}은 아쉬워요.`
        : null;
  return (
    <SectionCard title="최근 릴스 성적" right={!isReady(post) && !waiting ? <span className="shrink-0 rounded-md bg-sd-fill px-2 py-1 text-[12px] font-bold text-sd-fg-muted">올린 지 3일 미만</span> : undefined} flush>
      <div className="flex gap-4 p-5 sm:gap-6">
        {cover}
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="flex flex-wrap items-center gap-1.5 text-[12px] text-sd-fg-subtle">
            {md(seoulDay(post.postedAt))}에 올림{!waiting && !isReady(post) && daysSince(post) > 0 && `, ${daysSince(post)}일째`}
            {post.collab && <CollabTag />}
          </p>
          <p className="mt-0.5 truncate text-[13px] text-sd-fg-muted">{firstLine(post.caption)}</p>
          <p className="mt-2 text-[18px] font-bold leading-snug text-sd-fg sm:text-[22px]">{title}</p>
          {body && <p className="mt-1 text-[13px] leading-relaxed text-sd-fg-muted">{body}</p>}
          <div className="mt-auto hidden pt-4 sm:block">{!waiting && <Marks marks={marks} post={post} />}</div>
        </div>
      </div>
      {!waiting && (
        <div className="px-5 pb-5 sm:hidden">
          <Marks marks={marks} post={post} />
        </div>
      )}
      <Note className="border-t border-sd-hairline px-5 py-3">
        최근 6개월 동안 두 계정에 올린 릴스와 비교했어요. 평소 값은 그 릴스들을 순서대로 늘어놓았을 때 한가운데 값이에요. 비율과 시청 시간은 100명 이상 본 릴스만 비교해요.
      </Note>
    </SectionCard>
  );
}

const TONE: Record<Mark["verdict"], string> = { good: "bg-sd-positive-weak text-chart-up", bad: "bg-sd-warning-weak text-sd-warning", same: "bg-sd-surface text-sd-fg-muted" };

function Marks({ marks, post }: { marks: { s: Exclude<Signal, "reach">; mark: Mark | null }[]; post: InstagramPost }) {
  return (
    <dl className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      {marks.map(({ s, mark }) => (
        <div key={s} className="flex flex-col rounded-xl bg-sd-fill px-3.5 py-3">
          <dt className="text-[12px] text-sd-fg-muted">{LABEL[s]}</dt>
          <dd className="mt-0.5 flex flex-1 flex-col">
            <span className="text-[20px] font-bold leading-tight tabular-nums text-sd-fg">{mark ? show(s, mark.value) : "-"}</span>
            {mark && (
              <>
                <span className="mt-0.5 text-[12px] tabular-nums text-sd-fg-subtle">
                  {mark.usual !== null && `평소 ${show(s, mark.usual)}`}
                  {s === "share" && post.shares !== null && `${mark.usual !== null ? ", " : ""}공유 ${fmt(post.shares)}번`}
                </span>
                {mark.of > 1 && (
                  <span className={`mt-2 self-start rounded-md px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${TONE[mark.verdict]}`}>
                    {mark.of}편 중 {mark.rank}등
                  </span>
                )}
              </>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
