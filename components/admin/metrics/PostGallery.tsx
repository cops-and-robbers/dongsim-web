"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { EmptyBlock, SectionCard } from "@/components/admin/Parts";
import { SegmentedControl } from "@/components/admin/SegmentedControl";
import { Table, Td, Th, Tr } from "@/components/admin/Table";
import { Tooltip } from "@/components/admin/Tooltip";
import { ChevronRightIcon } from "@/components/admin/icons";
import { signalOf, standing, traitsOf, type Trait } from "@/lib/metrics/dashboard/content";
import { MIN_REACH, engagementOf, smallReach } from "@/lib/metrics/dashboard/engagement";
import type { InstagramPost } from "@/lib/metrics/dashboard/instagram";
import { SmallReachNote } from "./PostDrawer";
import { Note, firstLine, fmt, md, pct, seoulDay } from "./cells";

/** 게시물 표지. 그림을 못 받았으면 캡션 첫 줄로 알아보게 한다 */
export function Cover({ post, src, loading, className = "" }: { post: InstagramPost; src: string | undefined; loading?: boolean; className?: string }) {
  return (
    <span className={`relative block shrink-0 overflow-hidden bg-sd-gray-300 ${!src && loading ? "animate-pulse" : ""} ${className}`}>
      {src ? (
        // 인스타 CDN 주소는 날마다 바뀌고 서명이 붙어 next/image 최적화를 거치지 않는다
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
      ) : (
        !loading && <span className="line-clamp-3 p-2 text-[11px] leading-snug text-sd-fg-muted">{firstLine(post.caption)}</span>
      )}
    </span>
  );
}

/** 두 계정에 함께 올린 게시물 */
export const CollabTag = () => <span className="shrink-0 rounded-md bg-accent-weak px-1.5 py-0.5 text-[11px] font-bold text-accent">공동 게시물</span>;

const GOOD = "bg-sd-positive-weak text-chart-up";
const TRAIT: Record<Trait, { label: string; tone: string }> = {
  reach: { label: "본 사람 많음", tone: GOOD },
  hookGood: { label: "초반 넘김 적음", tone: GOOD },
  hookBad: { label: "초반 넘김 많음", tone: "bg-sd-warning-weak text-sd-warning" },
  share: { label: "공유 많음", tone: GOOD },
  watch: { label: "오래 봄", tone: GOOD },
};

/** 같은 종류의 다른 게시물과 견줘 뚜렷이 다른 점. 눌러 보거나 올리면 얼마나 다른지 나온다 */
export function Traits({ post, all }: { post: InstagramPost; all: InstagramPost[] }) {
  const traits = traitsOf(all, post);
  if (traits.length === 0) return null;
  const why = (t: Trait): string => {
    const signal = t === "hookGood" || t === "hookBad" ? "hook" : t;
    const s = standing(all, post, signal);
    if (!s) return "";
    if (signal === "reach") return `본 사람 ${fmt(s.value)}명, 보통은 ${fmt(s.usual)}명`;
    if (signal === "hook") return `처음 3초 안에 넘긴 비율 ${pct(s.value, 0)}, 보통은 ${pct(s.usual, 0)}`;
    if (signal === "watch") return `평균 시청 시간 ${s.value.toFixed(1)}초, 보통은 ${s.usual.toFixed(1)}초`;
    return `본 사람 대비 공유 비율 ${pct(s.value)}, 보통은 ${pct(s.usual)}`;
  };
  return (
    <span className="flex flex-wrap gap-1">
      {traits.map((t) => (
        <Tooltip key={t} content={why(t)} className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${TRAIT[t].tone}`}>
          {TRAIT[t].label}
        </Tooltip>
      ))}
    </span>
  );
}

type SortKey = "postedAt" | "views" | "reach" | "engagement" | "shares" | "watch" | "hook";
const SORTS: { label: string; value: SortKey }[] = [
  { label: "최신순", value: "postedAt" },
  { label: "조회수", value: "views" },
  { label: "공유", value: "shares" },
  { label: "시청 시간", value: "watch" },
  { label: "초반 넘김", value: "hook" },
];

/** 클수록 앞. 첫 3초에 넘긴 비율만 낮을수록 앞이다. 값이 없으면 맨 뒤 */
function orderOf(p: InstagramPost, key: SortKey): number {
  if (key === "postedAt") return new Date(p.postedAt).getTime();
  if (key === "engagement") return engagementOf(p) ?? -1;
  if (key === "watch") return p.avgWatchMs ?? -1;
  // 적게 본 릴스의 비율은 크게 흔들려 순위에서 뒤로 보낸다
  if (key === "hook") return p.skipRate === null ? -1000 : signalOf(p, "hook") === null ? -500 - p.skipRate : -p.skipRate;
  return p[key] ?? -1;
}

const PAGE = 10;

/**
 * 이 기간에 올린 게시물. 처음엔 인스타 프로필처럼 표지로 본다. 어떤 영상이었는지는 캡션보다 표지가 빨리 알려 준다.
 * 숫자를 한꺼번에 견줄 때는 표로 바꾼다. 누르면 날짜별 추세가 옆에서 열린다(PostDrawer)
 */
export function PostGallery({
  posts,
  all,
  covers,
  onOpen,
}: {
  posts: InstagramPost[];
  /** 견줄 때 쓰는 최근 게시물 전부 */
  all: InstagramPost[];
  covers: Record<string, string> | undefined;
  onOpen: (id: string) => void;
}) {
  const [sort, setSort] = useState<SortKey>("postedAt");
  const [mode, setMode] = useState<"cover" | "table">("cover");
  const [more, setMore] = useState(false);
  const still = useReducedMotion();
  const rows = [...posts].sort((a, b) => orderOf(b, sort) - orderOf(a, sort));
  const shown = more ? rows : rows.slice(0, PAGE);
  return (
    <SectionCard
      title={`이 기간에 올린 게시물 ${posts.length ? `${posts.length}개` : ""}`}
      right={
        <SegmentedControl
          options={[
            { label: "표지", value: "cover" },
            { label: "표", value: "table" },
          ]}
          value={mode}
          onChange={setMode}
        />
      }
      flush
    >
      {posts.length === 0 ? (
        <EmptyBlock title="이 기간에 올린 게시물이 없어요" />
      ) : mode === "table" ? (
        <PostsTable rows={rows} sort={sort} onSort={setSort} onOpen={onOpen} />
      ) : (
        <div className="p-5">
          <div className="-mx-5 mb-4 overflow-x-auto px-5 [&_button]:whitespace-nowrap">
            <SegmentedControl options={SORTS} value={SORTS.some((s) => s.value === sort) ? sort : "postedAt"} onChange={setSort} />
          </div>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
            {shown.map((p) => (
              <motion.li key={p.id} layout={still ? false : "position"} transition={{ type: "spring", stiffness: 380, damping: 36 }} className="flex min-w-0 flex-col gap-2">
                <button
                  type="button"
                  data-post={p.id}
                  onClick={() => onOpen(p.id)}
                  aria-label={`${firstLine(p.caption)} 상세 보기`}
                  className="group relative block w-full overflow-hidden rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <Cover post={p} src={covers?.[p.id]} loading={!covers} className="aspect-[4/5] w-full transition-transform duration-300 group-hover:scale-[1.03]" />
                  {/* 밝은 표지 위에서도 읽히게 아래만 어둡게 */}
                  <span className="absolute inset-x-0 bottom-0 flex items-center gap-1 bg-gradient-to-t from-black/70 to-transparent px-2.5 pb-2 pt-8 text-[13px] font-bold text-white tabular-nums">
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden>
                      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
                    </svg>
                    <span className="sr-only">조회수</span>
                    {p.views === null ? "-" : fmt(p.views)}
                  </span>
                </button>
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-medium text-sd-fg">{firstLine(p.caption)}</span>
                  <span className="mt-0.5 block text-[12px] text-sd-fg-subtle tabular-nums">
                    {md(seoulDay(p.postedAt))}, {p.collab ? "공동 " : ""}{p.productType === "REELS" ? "릴스" : "피드"}
                  </span>
                </span>
                <dl className="grid grid-cols-3 gap-1 text-[11px] text-sd-fg-subtle">
                  <Fact label="공유" value={p.shares === null ? "-" : fmt(p.shares)} on={sort === "shares"} />
                  {p.productType === "REELS" ? (
                    <>
                      <Fact label="평균 시청" value={p.avgWatchMs === null ? "-" : `${(p.avgWatchMs / 1000).toFixed(1)}초`} on={sort === "watch"} />
                      <Fact label="초반 넘김" value={p.skipRate === null ? "-" : `${Math.round(p.skipRate)}%`} on={sort === "hook"} />
                    </>
                  ) : (
                    <>
                      <Fact label="저장" value={p.saved === null ? "-" : fmt(p.saved)} />
                      <Fact label="프로필" value={p.profileVisits === null ? "-" : fmt(p.profileVisits)} />
                    </>
                  )}
                </dl>
                <Traits post={p} all={all} />
              </motion.li>
            ))}
          </ul>
          {rows.length > PAGE && (
            <button
              type="button"
              onClick={() => setMore(!more)}
              className="mt-6 w-full rounded-xl border border-sd-line py-2.5 text-[13px] font-semibold text-sd-fg-muted outline-none transition-colors hover:bg-sd-fill focus-visible:ring-2 focus-visible:ring-accent"
            >
              {more ? "접기" : `${rows.length - PAGE}개 더 보기`}
            </button>
          )}
        </div>
      )}
      <Note className="border-t border-sd-hairline px-5 py-3">
        올린 날부터 지금까지의 숫자예요. 초반 넘김은 처음 3초 안에 다음 영상으로 넘긴 비율이라 낮을수록 좋아요. 최근 6개월 동안 두 계정에 올린 게시물과
        비교해 차이가 클 때만 색으로 표시해요.
        {mode === "table" &&
          ` 본 사람은 게시물을 한 번이라도 본 계정 수예요. 반응률은 본 사람 중 좋아요, 댓글, 저장, 공유를 한 비율이고, 본 사람이 ${MIN_REACH}명보다 적으면 흐리게 보여요. 릴스는 인스타그램이 프로필 방문과 링크 클릭을 주지 않아 비어 있어요.`}
      </Note>
    </SectionCard>
  );
}

function Fact({ label, value, on = false }: { label: string; value: string; on?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="truncate">{label}</dt>
      <dd className={`text-[13px] font-bold tabular-nums ${on ? "text-accent" : "text-sd-fg"}`}>{value}</dd>
    </div>
  );
}

/** 숫자를 한꺼번에 견주는 표. 머리 칸을 누르면 그 숫자로 정렬한다 */
function PostsTable({ rows, sort, onSort, onOpen }: { rows: InstagramPost[]; sort: SortKey; onSort: (k: SortKey) => void; onOpen: (id: string) => void }) {
  const head = (key: SortKey, label: string, right = true) => (
    <Th className={`whitespace-nowrap ${right ? "text-right" : ""}`} aria-sort={sort !== key ? "none" : key === "hook" ? "ascending" : "descending"}>
      <button
        type="button"
        onClick={() => onSort(key)}
        className={`inline-flex items-center gap-1 rounded transition-colors hover:text-sd-fg ${sort === key ? "font-bold text-sd-fg" : ""}`}
      >
        {label}
        <span aria-hidden className={sort === key ? "" : "opacity-0"}>
          {key === "hook" ? "↑" : "↓"}
        </span>
      </button>
    </Th>
  );
  const num = (v: number | null) => (v === null ? "-" : fmt(v));
  return (
    <Table
      head={
        <>
          {head("postedAt", "올린 날", false)}
          <Th className="whitespace-nowrap">게시물</Th>
          {head("views", "조회수")}
          {head("reach", "본 사람")}
          {head("engagement", "반응률")}
          {head("shares", "공유")}
          <Th className="whitespace-nowrap text-right">저장</Th>
          {head("watch", "평균 시청")}
          {head("hook", "초반 넘김")}
          <Th className="whitespace-nowrap text-right">프로필 방문</Th>
          <Th className="whitespace-nowrap text-right">링크 클릭</Th>
          <Th className="w-8">
            <span className="sr-only">상세</span>
          </Th>
        </>
      }
    >
      {rows.map((post, i) => {
        const er = engagementOf(post);
        return (
          <Tr key={post.id} index={i} onActivate={() => onOpen(post.id)}>
            <Td className="whitespace-nowrap tabular-nums">{md(seoulDay(post.postedAt))}</Td>
            <Td className="max-w-[240px]">
              <button
                type="button"
                data-post={post.id}
                onClick={() => onOpen(post.id)}
                className="block w-full truncate rounded text-left text-sd-fg outline-none focus-visible:ring-2 focus-visible:ring-accent"
                aria-label={`${firstLine(post.caption)} 상세 보기`}
              >
                <span className="mr-1.5 text-sd-fg-subtle">{post.collab ? "공동 " : ""}{post.productType === "REELS" ? "릴스" : "피드"}</span>
                {firstLine(post.caption)}
              </button>
            </Td>
            <Td className="text-right tabular-nums">{num(post.views)}</Td>
            <Td className="text-right tabular-nums">{num(post.reach)}</Td>
            <Td className="text-right tabular-nums">
              {er === null ? (
                "-"
              ) : smallReach(post) ? (
                // 글자를 덧붙이지 않고 흐린 색으로만 구분한다. 이유는 마우스를 올리면 보이고, 화면 읽기 프로그램에는 글로 읽어 준다
                <Tooltip content={<SmallReachNote reach={post.reach ?? 0} />} className="text-sd-fg-subtle tabular-nums">
                  {pct(er)}
                </Tooltip>
              ) : (
                pct(er)
              )}
            </Td>
            <Td className="text-right tabular-nums">{num(post.shares)}</Td>
            <Td className="text-right tabular-nums">{num(post.saved)}</Td>
            <Td className="whitespace-nowrap text-right tabular-nums">{post.avgWatchMs === null ? "-" : `${(post.avgWatchMs / 1000).toFixed(1)}초`}</Td>
            <Td className={`text-right tabular-nums ${smallReach(post) ? "text-sd-fg-subtle" : ""}`}>{post.skipRate === null ? "-" : `${Math.round(post.skipRate)}%`}</Td>
            <Td className="text-right tabular-nums">{num(post.profileVisits)}</Td>
            <Td className="text-right tabular-nums">{num(post.bioLinkClicks)}</Td>
            {/* 줄을 누르면 상세가 열린다는 표시 */}
            <Td className="w-8 pl-0 text-sd-fg-subtle">
              <ChevronRightIcon className="h-4 w-4" />
            </Td>
          </Tr>
        );
      })}
    </Table>
  );
}
