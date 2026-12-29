"use client";

import { useState, type ReactNode } from "react";
import { Callout } from "@/components/admin/Callout";
import { SURFACE, SectionCard } from "@/components/admin/Parts";
import { SegmentedControl } from "@/components/admin/SegmentedControl";
import { FadeIn } from "@/components/admin/motion";
import { TrendChart, type Marker } from "@/components/admin/metrics/TrendChart";
import type { Dashboard } from "@/lib/metrics/dashboard/data";
import { libraryOf } from "@/lib/metrics/dashboard/content";
import type { InstagramDay, InstagramPost, InstagramSide } from "@/lib/metrics/dashboard/instagram";
import type { InstagramAccount } from "@/lib/metrics/instagram/accounts";
import type { Ratio } from "@/lib/metrics/weekly/numbers";
import { AccountSwitch, Face, Handle } from "./AccountSwitch";
import { NextVideo } from "./NextVideo";
import { PostDrawer } from "./PostDrawer";
import { Cover, PostGallery, Traits } from "./PostGallery";
import { Cell, Cells, Delta, Group, MIN_SAMPLE, Note, RatioCell, Step, firstLine, fmt, md, pct, rate, seoulDay } from "./cells";
import { useCompare } from "./compareContext";
import { useGalleries } from "./useGallery";

/**
 * 지표 화면의 인스타그램 탭 (#145). 인스타그램에서 프로필을 바꾸듯 계정을 골라 보고, 두 계정을 나란히 견줄 수도 있다.
 *
 * - 계정 하나: 계정 숫자 → 다음 영상 전에 볼 것 → 게시물 → 날짜별 추이. 다음 영상을 정하러 온 사람이 위에서부터 읽는 순서다
 * - 함께 보기: 표 하나로 견주고, 차트는 계정마다 따로 그린다. 규모가 많이 달라 한 차트에 겹치면 작은 쪽이 바닥에 붙어 안 보이고,
 *   축을 둘로 나누면 있지도 않은 관계가 보인다(docs/admin-ui.md "인스타그램 계정 둘")
 */

export type InstagramView = InstagramAccount | "both";
export const isInstagramView = (v: string | null): v is InstagramView => v === "ko" || v === "en" || v === "both";

type Metric = Exclude<keyof InstagramDay, "day">;
const METRICS: { label: string; value: Metric }[] = [
  { label: "조회수", value: "views" },
  { label: "프로필 방문", value: "profileViews" },
  { label: "프로필 링크 클릭", value: "linkClicks" },
];

/** 기간 안에 올린 게시물만. posts 에는 견줄 때 쓰는 최근 6개월이 다 들어 있다 */
const inRange = (s: InstagramSide, r: Dashboard["range"]) => s.posts.filter((p) => seoulDay(p.postedAt) >= r.start && seoulDay(p.postedAt) <= s.postsUntil);

export function InstagramTab({
  d,
  compare,
  view,
  onView,
  onCollab,
  siteChart,
}: {
  d: Dashboard;
  compare: boolean;
  view: InstagramView;
  onView: (v: InstagramView) => void;
  onCollab: (id: string, on: boolean) => Promise<string | null>;
  /** 인스타에서 온 사이트 방문. 사이트 숫자라 계정으로 나뉘지 않아 화면이 그려 넘긴다 */
  siteChart: ReactNode;
}) {
  const sides = d.instagram ?? [];
  const galleries = useGalleries(["ko", "en"]);
  const [open, setOpen] = useState<string | null>(null);
  // 함께 올린 게시물의 표지는 올린 계정에만 있어 둘을 합쳐 쓴다
  const covers = galleries.ko === undefined || galleries.en === undefined ? undefined : { ...galleries.ko?.covers, ...galleries.en?.covers };
  const library = libraryOf(sides.map((s) => s.posts), sides[0]?.postsUntil ?? d.range.end);
  const faces = { ko: galleries.ko?.profileImage, en: galleries.en?.profileImage };
  const openPost = open && sides.flatMap((s) => s.posts).find((p) => p.id === open);
  const close = () => {
    const id = open;
    setOpen(null);
    // 닫으면 눌렀던 게시물로 초점을 돌려 키보드로 이어서 볼 수 있게
    requestAnimationFrame(() => document.querySelector<HTMLButtonElement>(`[data-post="${id}"]`)?.focus());
  };
  const markers = (s: InstagramSide): Marker[] => [
    ...inRange(s, d.range).filter((p) => seoulDay(p.postedAt) <= d.range.end).map((p) => ({ day: seoulDay(p.postedAt), label: firstLine(p.caption), kind: "post" as const })),
    ...(d.events ?? []).map((e) => ({ day: e.day, label: e.label, kind: "event" as const, category: e.category })),
  ];
  const chart = (s: InstagramSide, m: Metric) => (
    <TrendChart
      days={d.daily.map((x) => x.day)}
      series={[{ label: METRICS.find((x) => x.value === m)?.label ?? "", values: s.daily.map((x) => x[m]) }]}
      previous={compare ? s.previousDaily.map((x) => x[m]) : undefined}
      markers={markers(s)}
      unit="회"
    />
  );
  const one = sides.find((s) => s.account === view);
  return (
    <>
      <AccountSwitch sides={sides} faces={faces} value={view} onChange={onView} />
      {one ? (
        !one.since ? (
          <NotYet handle={one.handle} face={faces[one.account]} />
        ) : (
          // 계정을 바꾸면 정렬과 펼침도 처음으로
          <div key={one.account} className="contents">
            <One d={d} s={one} library={library} covers={covers} onOpen={setOpen} />
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {METRICS.map((m) => (
                <SectionCard key={m.value} title={m.label}>
                  {chart(one, m.value)}
                </SectionCard>
              ))}
              {siteChart}
            </div>
          </div>
        )
      ) : (
        <Both d={d} sides={sides} faces={faces} library={library} covers={covers} chart={chart} onOpen={setOpen} />
      )}
      {open && openPost && (
        <PostDrawer post={openPost} all={library} cover={covers?.[open]} coverLoading={!covers} onClose={close} onCollab={(on) => onCollab(open, on)} />
      )}
    </>
  );
}

function NotYet({ handle, face }: { handle: string; face: string | null | undefined }) {
  return (
    <div className={`${SURFACE} flex flex-col items-center gap-3 px-5 py-12 text-center`}>
      <Face handle={handle} src={face} size={56} />
      <p className="text-[15px] font-bold text-sd-fg">{handle} 숫자가 아직 없어요</p>
      <p className="max-w-[360px] text-[13px] leading-relaxed text-sd-fg-muted">계정을 연결하면 다음 날 아침부터 최근 4주 숫자와 게시물을 볼 수 있어요.</p>
    </div>
  );
}

/** 이전 기간 첫날부터 숫자가 있어야 이전 기간 합을 믿을 수 있다 */
const noPrev = (s: InstagramSide, d: Dashboard) => !s.since || s.since > d.previous.start;
/** 이 기간 전체가 모으기 전이거나 마지막으로 받은 날보다 뒤면 0 이 아니라 "-" */
const none = (s: InstagramSide, d: Dashboard) => !s.since || s.since > d.range.end || (s.freshness ?? "") < d.range.start;

const visitRate = (t: InstagramSide["current"]): Ratio => ({ num: t.profileViews, den: t.views });
const clickRate = (t: InstagramSide["current"]): Ratio => ({ num: t.linkClicks, den: t.profileViews });

function One({ d, s, library, covers, onOpen }: { d: Dashboard; s: InstagramSide; library: InstagramPost[]; covers: Record<string, string> | undefined; onOpen: (id: string) => void }) {
  const c = s.current;
  const p = s.previous;
  const gone = { noPrev: noPrev(s, d), none: none(s, d) };
  return (
    <>
      <Stale d={d} s={s} />
      <FadeIn>
        <Group title="계정" note={s.since && s.since > d.range.start ? `${s.handle} 숫자는 ${md(s.since)}부터 있어요. 그 앞은 차트에서 비어 있어요.` : undefined}>
          <Cells>
            <Step label="조회수" now={c.views} before={p.views} {...gone} />
            <Step label="프로필 방문" now={c.profileViews} before={p.profileViews} {...gone} />
            <Step label="프로필 링크 클릭" now={c.linkClicks} before={p.linkClicks} {...gone} />
            <FollowerCell f={s.followers} />
          </Cells>
          <Cells cols={3}>
            <RatioCell label="프로필 방문률" now={visitRate(c)} before={visitRate(p)} of="조회수 중 프로필 방문" noPrev={gone.noPrev} />
            <RatioCell label="링크 클릭률" now={clickRate(c)} before={clickRate(p)} of="프로필 방문 중 링크 클릭" noPrev={gone.noPrev} />
            <Step label="새 게시물" now={c.posts} before={p.posts} />
          </Cells>
        </Group>
      </FadeIn>
      <FadeIn delay={0.04}>
        <NextVideo posts={s.posts} library={library} covers={covers} onOpen={onOpen} />
      </FadeIn>
      <FadeIn delay={0.08}>
        <PostGallery posts={inRange(s, d.range)} all={library} covers={covers} onOpen={onOpen} />
      </FadeIn>
    </>
  );
}

/** 첫 계정은 화면 맨 위 안내(lagging)가 알린다. 여기는 나머지 계정만 */
function Stale({ d, s }: { d: Dashboard; s: InstagramSide }) {
  if (s.account === "ko" || !s.freshness || s.freshness >= d.range.end) return null;
  return (
    <Callout variant="warning" title="아직 덜 들어온 숫자가 있어요">
      {s.handle} 숫자는 {md(s.freshness)}까지 들어왔어요. 그 뒤 날짜는 차트에서 비어 보여요.
    </Callout>
  );
}

function FollowerCell({ f }: { f: InstagramSide["followers"] }) {
  if (!f) return <Cell label="팔로워" value="-" lines={["아직 기록이 없어요. 매일 아침 수집 때부터 쌓여요"]} />;
  return (
    <div className="flex flex-col gap-1 bg-sd-surface px-4 py-4">
      <span className="text-[13px] font-medium text-sd-fg-muted">팔로워</span>
      <span className="text-[24px] font-bold leading-tight text-sd-fg">{fmt(f.now)}</span>
      {f.change !== null && f.changeFrom ? (
        <>
          {f.change === 0 ? <span className="text-[12px] font-semibold text-sd-fg-subtle">변화 없음</span> : <Delta now={f.change} before={0} />}
          <span className="text-[12px] text-sd-fg-subtle">{md(f.changeFrom)} 아침 기록보다</span>
        </>
      ) : (
        <span className="text-[12px] text-sd-fg-subtle">{md(f.nowDay)}부터 기록하고 있어요</span>
      )}
    </div>
  );
}

function Both({
  d,
  sides,
  faces,
  library,
  covers,
  chart,
  onOpen,
}: {
  d: Dashboard;
  sides: InstagramSide[];
  faces: Partial<Record<InstagramAccount, string | null>>;
  library: InstagramPost[];
  covers: Record<string, string> | undefined;
  chart: (s: InstagramSide, m: Metric) => ReactNode;
  onOpen: (id: string) => void;
}) {
  const [metric, setMetric] = useState<Metric>("views");
  const cmp = useCompare();
  const name = (s: InstagramSide) => (
    <span className="flex min-w-0 items-center gap-2">
      <Face handle={s.handle} src={faces[s.account]} size={24} />
      <span className="min-w-0 leading-tight sm:truncate">
        <Handle>{s.handle}</Handle>
      </span>
    </span>
  );
  const count = (s: InstagramSide, k: keyof InstagramSide["current"]) =>
    none(s, d) ? <Empty /> : <Value text={fmt(s.current[k])}>{cmp.on && !noPrev(s, d) && <Delta now={s.current[k]} before={s.previous[k]} />}</Value>;
  const ratio = (s: InstagramSide, of: (t: InstagramSide["current"]) => Ratio) => {
    const now = of(s.current);
    const before = of(s.previous);
    const v = rate(now);
    if (none(s, d) || v === null) return <Empty />;
    if (now.den < MIN_SAMPLE) return <Value text={pct(v)} weak><span className="text-[12px] text-sd-fg-subtle">숫자가 적어 참고만 해요</span></Value>;
    return <Value text={pct(v)}>{cmp.on && !noPrev(s, d) && before.den >= MIN_SAMPLE && <Delta now={v} before={rate(before) ?? 0} points />}</Value>;
  };
  const rows: { label: string; cell: (s: InstagramSide) => ReactNode }[] = [
    { label: "조회수", cell: (s) => count(s, "views") },
    { label: "프로필 방문", cell: (s) => count(s, "profileViews") },
    { label: "프로필 방문률", cell: (s) => ratio(s, visitRate) },
    { label: "프로필 링크 클릭", cell: (s) => count(s, "linkClicks") },
    { label: "링크 클릭률", cell: (s) => ratio(s, clickRate) },
    {
      label: "팔로워",
      cell: (s) => (s.followers ? <Value text={fmt(s.followers.now)}>{s.followers.change ? <Delta now={s.followers.change} before={0} /> : null}</Value> : <Empty />),
    },
    { label: "새 게시물", cell: (s) => count(s, "posts") },
  ];
  return (
    <>
      <FadeIn>
        <SectionCard title="두 계정 비교" flush>
          <table className="w-full table-fixed text-left">
            <thead>
              <tr className="border-b border-sd-hairline text-[13px] font-bold text-sd-fg">
                <th className="w-[27%] px-4 py-3 sm:px-5">
                  <span className="sr-only">지표</span>
                </th>
                {sides.map((s) => (
                  <th key={s.account} scope="col" className="px-2 py-3 sm:px-5">
                    {name(s)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-b border-sd-hairline align-top last:border-b-0">
                  <th scope="row" className="px-4 py-3.5 text-[13px] font-medium text-sd-fg-muted sm:px-5">
                    {r.label}
                  </th>
                  {sides.map((s) => (
                    <td key={s.account} className="px-2 py-3 sm:px-5">
                      {r.cell(s)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <Note className="border-t border-sd-hairline px-4 py-3 sm:px-5">
            팔로워 수가 달라 횟수만으로는 비교하기 어려워요. 비율과 {cmp.word} 대비 변화를 먼저 보세요.
          </Note>
        </SectionCard>
      </FadeIn>

      <FadeIn delay={0.04}>
        <NextVideo posts={library} library={library} covers={covers} onOpen={onOpen} />
      </FadeIn>

      <FadeIn delay={0.06}>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {sides.map((s) => (
            <SectionCard key={s.account} title={name(s)} right={<span className="shrink-0 text-[12px] text-sd-fg-subtle">조회수 높은 게시물</span>} flush>
              <TopPosts empty={s.since ? "이 기간에 올린 게시물이 없어요" : "아직 모은 숫자가 없어요"} posts={inRange(s, d.range)} all={library} covers={covers} onOpen={onOpen} />
            </SectionCard>
          ))}
        </div>
      </FadeIn>

      <FadeIn delay={0.08}>
        <Group title="날짜별 추이" note="세로축 눈금은 계정마다 달라요. 높이보다 언제 오르고 내렸는지를 보세요.">
          <div className="overflow-x-auto [&_button]:whitespace-nowrap">
            <SegmentedControl options={METRICS} value={metric} onChange={setMetric} />
          </div>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {sides.map((s) => (
              <SectionCard key={s.account} title={name(s)}>
                {s.since ? chart(s, metric) : <p className="py-10 text-center text-[13px] text-sd-fg-subtle">아직 모은 숫자가 없어요</p>}
              </SectionCard>
            ))}
          </div>
        </Group>
      </FadeIn>
    </>
  );
}

const Empty = () => <span className="text-[18px] font-bold text-sd-fg-subtle">-</span>;

function Value({ text, weak = false, children }: { text: string; weak?: boolean; children?: ReactNode }) {
  return (
    <span className="flex flex-col gap-0.5">
      <span className={`text-[18px] font-bold leading-tight sm:text-[20px] ${weak ? "text-sd-fg-muted" : "text-sd-fg"}`}>{text}</span>
      {children}
    </span>
  );
}

/** 조회수가 많은 셋. 두 계정에서 각각 무엇이 통했는지 나란히 */
function TopPosts({ empty, posts, all, covers, onOpen }: { empty: string; posts: InstagramPost[]; all: InstagramPost[]; covers: Record<string, string> | undefined; onOpen: (id: string) => void }) {
  const top = [...posts].sort((a, b) => (b.views ?? -1) - (a.views ?? -1)).slice(0, 3);
  if (top.length === 0) return <p className="px-5 py-10 text-center text-[13px] text-sd-fg-subtle">{empty}</p>;
  return (
    <ol className="divide-y divide-sd-hairline">
      {top.map((p) => (
        <li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-3 sm:flex-nowrap sm:px-5">
          <button
            type="button"
            data-post={p.id}
            onClick={() => onOpen(p.id)}
            className="flex min-w-0 basis-full items-center gap-3 rounded-lg text-left sm:flex-1 outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Cover post={p} src={covers?.[p.id]} loading={!covers} className="h-14 w-[45px] rounded-lg" />
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-medium text-sd-fg">{firstLine(p.caption)}</span>
              <span className="mt-0.5 block text-[12px] text-sd-fg-subtle tabular-nums">
                {md(seoulDay(p.postedAt))}, {p.collab ? "공동 " : ""}{p.productType === "REELS" ? "릴스" : "피드"}, 조회수 <b className="text-sd-fg">{p.views === null ? "-" : fmt(p.views)}</b>
              </span>
            </span>
          </button>
          {/* 좁은 화면에서는 이름표가 제목 자리를 빼앗지 않게 아래로 */}
          <div className="shrink-0 pl-[57px] empty:hidden sm:pl-0">
            <Traits post={p} all={all} />
          </div>
        </li>
      ))}
    </ol>
  );
}
