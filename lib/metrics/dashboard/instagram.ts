/**
 * 지표 화면 인스타그램 탭의 계정별 데이터. 라우트(/api/admin/metrics)만 부른다.
 *
 * 화면 전체 숫자(data.ts)와 따로 읽는다. 챗봇도 data.ts 를 부르는데 거기엔 첫 계정만 있으면 되기 때문이다.
 * 계정 하루 지표는 미국 서부 날짜라 data.ts 와 똑같이 하루 뒤 한국 날짜에 놓는다(numbers.ts shiftPt).
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import { selectAll } from "../db.ts";
import { addDays, todayIn, ymdRange } from "../dates.ts";
import { INSTAGRAM_ACCOUNTS, MAIN_ACCOUNT, hasAccountColumn, hasCollabColumn, type InstagramAccount } from "../instagram/accounts.ts";
import { shiftPt, type Week } from "../weekly/numbers.ts";
import { LIBRARY_DAYS } from "./content.ts";
import { followerSummary, type Dashboard, type PostRow } from "./data.ts";

/** 게시물 한 줄에 릴스 시청 숫자를 더한 것 */
export type InstagramPost = PostRow & {
  /** 올린 계정. 함께 올린 게시물도 인스타는 이 계정의 목록에만 준다 */
  account: InstagramAccount;
  /** 두 계정에 함께 올렸나. 켜면 두 계정에 모두 보인다. 숫자는 하나를 같이 쓴다 */
  collab: boolean;
  /** 릴스 평균 시청 시간(밀리초). 피드는 null */
  avgWatchMs: number | null;
  /** 릴스를 처음 3초 안에 넘긴 비율(0~100). 피드는 null */
  skipRate: number | null;
};

export type InstagramTotals = { views: number; profileViews: number; linkClicks: number; posts: number };
/** 숫자가 없는 날은 null. 0 으로 그리지 않고 선을 끊는다 */
export type InstagramDay = { day: string; views: number | null; profileViews: number | null; linkClicks: number | null };

export type InstagramSide = {
  account: InstagramAccount;
  handle: string;
  current: InstagramTotals;
  previous: InstagramTotals;
  daily: InstagramDay[];
  previousDaily: InstagramDay[];
  /** 견줄 때 쓰는 LIBRARY_DAYS(기간이 더 길면 그 기간)의 게시물, 새것부터. 화면이 기간 안의 것만 고른다 */
  posts: InstagramPost[];
  /** 게시물을 보여 줄 마지막 날. 계정 숫자는 어제까지지만 오늘 올린 게시물은 바로 보인다 */
  postsUntil: string;
  followers: Dashboard["followers"];
  /** 계정 숫자가 있는 첫날과 마지막 날(한국 날짜로 옮긴 값). 아직 모으기 전이면 null */
  since: string | null;
  freshness: string | null;
};

export type AccountDayRow = { day: string; views: number | null; profile_views: number | null; website_clicks: number | null };

export const seoulDay = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date(iso));

/** 날마다 한 줄. 줄이 없는 날은 null */
export function accountSeries(rows: AccountDayRow[], r: Week): InstagramDay[] {
  const by = new Map(rows.map((x) => [shiftPt(x.day), x]));
  return ymdRange(r.start, r.end).map((day) => {
    const x = by.get(day);
    return { day, views: x?.views ?? null, profileViews: x?.profile_views ?? null, linkClicks: x?.website_clicks ?? null };
  });
}

export function accountTotals(days: InstagramDay[], posts: { postedAt: string }[], r: Week): InstagramTotals {
  const sum = (k: "views" | "profileViews" | "linkClicks") => days.reduce((a, d) => a + (d[k] ?? 0), 0);
  return {
    views: sum("views"),
    profileViews: sum("profileViews"),
    linkClicks: sum("linkClicks"),
    posts: posts.filter((p) => seoulDay(p.postedAt) >= r.start && seoulDay(p.postedAt) <= r.end).length,
  };
}

type MediaRow = { account?: InstagramAccount; collab?: boolean; id: string; posted_at: string; product_type: string; caption: string | null; permalink: string };
type SnapRow = {
  media_id: string;
  captured_on: string;
  views: number | null;
  reach: number | null;
  shares: number | null;
  likes: number | null;
  comments: number | null;
  saved: number | null;
  follows: number | null;
  total_interactions: number | null;
  profile_visits: number | null;
  bio_link_clicks: number | null;
  avg_watch_ms: number | null;
  skip_rate: number | string | null; // numeric 은 문자열로 올 수 있다
};

/** snaps 는 오래된 날부터 */
export function toPosts(media: MediaRow[], snaps: SnapRow[]): InstagramPost[] {
  const by = new Map<string, SnapRow[]>();
  for (const s of snaps) {
    const list = by.get(s.media_id);
    if (list) list.push(s);
    else by.set(s.media_id, [s]);
  }
  return [...media]
    .sort((a, b) => b.posted_at.localeCompare(a.posted_at))
    .map((m) => {
      const list = by.get(m.id) ?? [];
      const s = list.at(-1);
      return {
        id: m.id,
        account: m.account ?? MAIN_ACCOUNT.key,
        collab: m.collab ?? false,
        postedAt: m.posted_at,
        productType: m.product_type,
        caption: m.caption,
        permalink: m.permalink,
        views: s?.views ?? null,
        reach: s?.reach ?? null,
        shares: s?.shares ?? null,
        likes: s?.likes ?? null,
        comments: s?.comments ?? null,
        saved: s?.saved ?? null,
        follows: s?.follows ?? null,
        totalInteractions: s?.total_interactions ?? null,
        profileVisits: s?.profile_visits ?? null,
        bioLinkClicks: s?.bio_link_clicks ?? null,
        avgWatchMs: s?.avg_watch_ms ?? null,
        skipRate: s?.skip_rate === null || s?.skip_rate === undefined ? null : Number(s.skip_rate),
        series: list.map((x) => ({
          day: x.captured_on,
          views: x.views,
          reach: x.reach,
          shares: x.shares,
          saved: x.saved,
          profileVisits: x.profile_visits,
          bioLinkClicks: x.bio_link_clicks,
        })),
      };
    });
}

/** account 가 null 이면 계정으로 거르지 않는다(0036 전) */
async function loadSide(client: SupabaseClient, account: InstagramAccount | null, collab: boolean, range: Week, previous: Week, postsUntil: string): Promise<Omit<InstagramSide, "account" | "handle">> {
  const from = previous.start;
  // 제네릭 제약을 걸면 supabase 타입이 끝없이 풀려 타입 검사가 멈춘다
  const mine = <Q,>(q: Q): Q => (account ? (q as unknown as { eq(column: string, value: string): Q }).eq("account", account) : q);
  // 함께 올린 게시물은 상대 계정 것도 가져온다
  const mineOrShared = <Q,>(q: Q): Q => (collab && account ? (q as unknown as { or(filter: string): Q }).or(`account.eq.${account},collab.is.true`) : mine(q));
  const columns = `id, posted_at, product_type, caption, permalink${account ? ", account" : ""}${collab ? ", collab" : ""}`;
  const mediaFrom = [from, addDays(postsUntil, -LIBRARY_DAYS)].sort()[0];
  const edge = async (ascending: boolean) => {
    const res = await mine(client.from("instagram_account_daily").select("day")).order("day", { ascending }).limit(1).maybeSingle();
    return (res.data as { day: string } | null)?.day ?? null;
  };
  const [days, media, followers, first, last] = await Promise.all([
    selectAll<AccountDayRow>(
      (a, b) =>
        mine(client.from("instagram_account_daily").select("day, views, profile_views, website_clicks"))
          .gte("day", addDays(from, -1)).lte("day", range.end).order("day").range(a, b),
      "인스타 하루 지표 읽기",
    ),
    selectAll<MediaRow>(
      (a, b) =>
        mineOrShared(client.from("instagram_media").select(columns))
          .gte("posted_at", `${addDays(mediaFrom, -1)}T00:00:00Z`).lte("posted_at", `${addDays(postsUntil, 1)}T23:59:59Z`).order("posted_at").order("id").range(a, b)
          // 칸 이름을 이어 붙여 타입이 읽지 못한다
          .returns<MediaRow[]>(),
      "게시물 읽기",
    ),
    selectAll<{ captured_on: string; followers: number }>(
      (a, b) =>
        mine(client.from("instagram_followers").select("captured_on, followers"))
          .lte("captured_on", addDays(range.end, 1)).order("captured_on").range(a, b),
      "팔로워 읽기",
    ),
    edge(true),
    edge(false),
  ]);
  const shown = media.filter((m) => seoulDay(m.posted_at) >= mediaFrom && seoulDay(m.posted_at) <= postsUntil);
  const snaps = shown.length
    ? await selectAll<SnapRow>(
        (a, b) =>
          client
            .from("instagram_media_daily")
            .select("media_id, captured_on, views, reach, shares, likes, comments, saved, follows, total_interactions, profile_visits, bio_link_clicks, avg_watch_ms, skip_rate")
            .in("media_id", shown.map((m) => m.id))
            .order("captured_on")
            .order("media_id")
            .range(a, b),
        "게시물 숫자 읽기",
      )
    : [];
  const posts = toPosts(shown, snaps);
  const daily = accountSeries(days, range);
  const previousDaily = accountSeries(days, previous);
  return {
    current: accountTotals(daily, posts, { ...range, end: postsUntil }),
    previous: accountTotals(previousDaily, posts, previous),
    daily,
    previousDaily,
    posts,
    postsUntil,
    followers: followerSummary(followers, range),
    since: first ? shiftPt(first) : null,
    freshness: last ? shiftPt(last) : null,
  };
}

const NOTHING: Omit<InstagramSide, "account" | "handle" | "postsUntil"> = {
  current: { views: 0, profileViews: 0, linkClicks: 0, posts: 0 },
  previous: { views: 0, profileViews: 0, linkClicks: 0, posts: 0 },
  daily: [],
  previousDaily: [],
  posts: [],
  followers: null,
  since: null,
  freshness: null,
};

/** 계정마다 한 묶음. 0036 전이면 쌓인 줄이 모두 첫 계정 것이라, 첫 계정은 거르지 않고 읽고 나머지는 비워 둔다 */
export async function loadInstagramSides(client: SupabaseClient, range: Week, previous: Week): Promise<InstagramSide[]> {
  const [byAccount, collab] = await Promise.all([hasAccountColumn(client), hasCollabColumn(client)]);
  const today = todayIn("Asia/Seoul");
  const postsUntil = range.end >= addDays(today, -1) ? today : range.end;
  return Promise.all(
    INSTAGRAM_ACCOUNTS.map(async ({ key, handle }) => ({
      account: key,
      handle,
      postsUntil,
      ...(byAccount || key === MAIN_ACCOUNT.key ? await loadSide(client, byAccount ? key : null, collab, range, previous, postsUntil) : NOTHING),
    })),
  );
}
