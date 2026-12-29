/**
 * 어떤 릴스가 통했나, 다음 영상은 무엇을 이어 가고 무엇을 바꿀까. 지표 화면의 인스타그램 탭이 쓴다.
 *
 * - 견주는 상대는 두 계정에 올린 같은 종류(릴스는 릴스끼리)의 다른 게시물이고, 기준은 가운데 값(중앙값)이다.
 *   같은 팀이 만든 영상이라 합쳐야 견줄 만큼 모인다. 평균은 한 편이 크게 터지면 끌려 올라간다
 * - 새 릴스는 숫자가 들어온 첫날부터 견준다. 사흘이 지나야 말하면 정작 터진 날 아무 말도 못 한다(2026-12-29).
 *   대신 보통 값을 낼 때는 올린 지 3일이 지난 것만 쓴다. 도달이 사흘 안에 거의 멈춘다(docs/instagram-report.md)
 * - 비율과 시청 시간은 본 사람이 MIN_REACH 를 넘은 릴스만 견준다. 적게 퍼지면 몇 명에 크게 흔들린다
 * - 인과를 말하지 않는다. "이 장면 때문에"가 아니라 "이 영상이 덜 넘겨졌다"까지만 안다
 *
 * 화면과 테스트가 같이 쓰므로 아무것도 부르지 않는다.
 */

import { addDays } from "../dates.ts";
import { MIN_REACH } from "./engagement.ts";
import type { InstagramPost } from "./instagram.ts";

export const READY_DAYS = 3;
/** 견줄 상대가 이보다 적으면 견주지 않는다 */
export const MIN_OTHERS = 3;
/** 견줄 때 쓰는 게시물. 고른 기간과 상관없이 늘 같은 길이라 기간을 바꿔도 말이 달라지지 않는다 */
export const LIBRARY_DAYS = 182;

const seoulDay = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date(iso));

export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

/** hook 은 처음 3초에 넘긴 비율(0~1)이라 낮을수록 좋다 */
export type Signal = "views" | "reach" | "hook" | "watch" | "share";

export const lowerIsBetter = (s: Signal) => s === "hook";

/** 신호 하나의 값. 견줄 수 없으면 null */
export function signalOf(p: InstagramPost, s: Signal): number | null {
  if (s === "reach") return p.reach;
  if (s === "views") return p.views;
  if (p.productType !== "REELS" || (p.reach ?? 0) < MIN_REACH) return null;
  if (s === "hook") return p.skipRate === null ? null : p.skipRate / 100;
  if (s === "watch") return p.avgWatchMs === null ? null : p.avgWatchMs / 1000;
  return p.shares === null ? null : p.shares / (p.reach as number);
}

/** 마지막으로 숫자를 찍은 날 기준으로 올린 지 3일이 지났나 */
export function isReady(p: InstagramPost): boolean {
  const last = p.series.at(-1)?.day;
  return !!last && last >= addDays(seoulDay(p.postedAt), READY_DAYS);
}

/** 같은 종류의 다른 게시물 가운데 값. 상대가 모자라면 null */
export function usualOf(posts: InstagramPost[], post: InstagramPost, s: Signal): number | null {
  const values = posts
    .filter((x) => x.id !== post.id && x.productType === post.productType && isReady(x))
    .map((x) => signalOf(x, s))
    .filter((v): v is number => v !== null);
  return values.length < MIN_OTHERS ? null : median(values);
}

export type Standing = { value: number; usual: number };

export function standing(posts: InstagramPost[], post: InstagramPost, s: Signal): Standing | null {
  const value = signalOf(post, s);
  const usual = usualOf(posts, post, s);
  return value === null || usual === null ? null : { value, usual };
}

export type Trait = "reach" | "hookGood" | "hookBad" | "share" | "watch";

/** 게시물 카드에 붙이는 특징. 보통과 뚜렷이 다를 때만, 많아야 둘 */
export function traitsOf(posts: InstagramPost[], post: InstagramPost): Trait[] {
  const out: Trait[] = [];
  const at = (s: Signal) => standing(posts, post, s);
  // 둘만 보여서 중요한 것부터. 공유가 맨 앞인 까닭은 STRENGTHS 와 같다
  const share = at("share");
  // 한두 번 공유로 배수가 뛰지 않게 횟수도 본다
  if (share && (post.shares ?? 0) >= 5 && share.value >= share.usual * 1.5) out.push("share");
  const reach = at("reach");
  if (reach && reach.usual > 0 && reach.value >= reach.usual * 2) out.push("reach");
  const hook = at("hook");
  if (hook && hook.value <= hook.usual - 0.05) out.push("hookGood");
  if (hook && hook.value >= hook.usual + 0.05) out.push("hookBad");
  const watch = at("watch");
  if (watch && watch.value >= watch.usual * 1.2) out.push("watch");
  return out.slice(0, 2);
}

/** 견줄 때 쓰는 게시물 전부. 함께 올린 게시물은 두 계정에 다 들어 있어 한 번만 센다 */
export function libraryOf(lists: InstagramPost[][], until: string): InstagramPost[] {
  const from = addDays(until, -LIBRARY_DAYS);
  const by = new Map(lists.flat().filter((p) => seoulDay(p.postedAt) > from).map((p) => [p.id, p]));
  return [...by.values()].sort((a, b) => b.postedAt.localeCompare(a.postedAt));
}

export const latestReel = (posts: InstagramPost[]) =>
  posts.filter((p) => p.productType === "REELS").reduce<InstagramPost | null>((a, b) => (!a || b.postedAt > a.postedAt ? b : a), null);

/** 신호 하나의 성적. usual 은 견줄 상대가 모자라면 null, rank 는 1등부터 */
export type Mark = { signal: Signal; value: number; usual: number | null; rank: number; of: number; verdict: "good" | "bad" | "same" };

/** 보통과 뚜렷이 다를 때만 좋다, 아쉽다고 한다 */
function verdictOf(p: InstagramPost, s: Signal, value: number, usual: number | null): Mark["verdict"] {
  if (usual === null) return "same";
  if (s === "hook") return value <= usual - 0.05 ? "good" : value >= usual + 0.05 ? "bad" : "same";
  if (s === "watch") return value >= usual * 1.2 ? "good" : value <= usual * 0.85 ? "bad" : "same";
  // 한두 번 공유로 배수가 뛰지 않게 횟수도 본다
  if (s === "share") return value >= usual * 1.5 && (p.shares ?? 0) >= 5 ? "good" : value <= usual * 0.5 ? "bad" : "same";
  if (value >= usual * 1.5) return "good";
  // 조회수와 본 사람은 며칠 더 는다. 다 자라기 전에 적다고 하지 않는다
  return value <= usual * 0.5 && isReady(p) ? "bad" : "same";
}

export function markOf(posts: InstagramPost[], post: InstagramPost, signal: Signal): Mark | null {
  const value = signalOf(post, signal);
  if (value === null) return null;
  const others = posts
    .filter((x) => x.id !== post.id && x.productType === post.productType)
    .map((x) => signalOf(x, signal))
    .filter((v): v is number => v !== null);
  const usual = usualOf(posts, post, signal);
  const ahead = others.filter((v) => (lowerIsBetter(signal) ? v < value : v > value)).length;
  return { signal, value, usual, rank: ahead + 1, of: others.length + 1, verdict: verdictOf(post, signal, value, usual) };
}

/** 신호마다 가장 좋았던 릴스. 편수를 기다리지 않는다 */
export function bestOf(posts: InstagramPost[], signal: Signal, except?: string): { post: InstagramPost; mark: Mark } | null {
  for (const post of posts) {
    if (post.productType !== "REELS" || post.id === except) continue;
    const mark = markOf(except ? posts.filter((p) => p.id !== except) : posts, post, signal);
    if (mark && mark.rank === 1 && (signal !== "share" || (post.shares ?? 0) > 0)) return { post, mark };
  }
  return null;
}

/** 이어 갈 만한 순서. 공유는 우리를 모르는 사람에게 가는 길이라 맨 앞 */
const STRENGTHS: Signal[] = ["share", "watch", "hook", "views"];
/** 고치기 쉬운 순서. 첫 장면은 영상 전체를 새로 짜지 않고 바꿀 수 있다 */
const FIXES: Signal[] = ["hook", "watch", "share"];

export const strengthOf = (posts: InstagramPost[], post: InstagramPost): Signal | null => STRENGTHS.find((s) => markOf(posts, post, s)?.verdict === "good") ?? null;
export const weaknessesOf = (posts: InstagramPost[], post: InstagramPost): Signal[] => FIXES.filter((s) => markOf(posts, post, s)?.verdict === "bad");

export type Next = { keep: InstagramPost; strength: Signal | null; /** 하나만 바꾼다. 여럿을 바꾸면 무엇이 통했는지 모른다 */ change: { signal: Signal; example: InstagramPost } | null };

/**
 * 다음에 해 볼 것 하나. 최근 릴스에 뚜렷한 장점이 있으면 그것을, 없으면 공유가 가장 많았던 릴스를 이어 간다.
 * 그 릴스의 아쉬운 점 하나를, 그 점에서 가장 좋았던 다른 릴스를 보고 바꾼다
 */
export function nextOf(posts: InstagramPost[], latest: InstagramPost): Next | null {
  const strong = strengthOf(posts, latest);
  const best = strong ? null : bestOf(posts, "share");
  if (!strong && !best) return null;
  const keep = best?.post ?? latest;
  const change = weaknessesOf(posts, keep)
    .map((signal) => ({ signal, example: bestOf(posts, signal, keep.id)?.post }))
    .find((x): x is { signal: Signal; example: InstagramPost } => !!x.example);
  return { keep, strength: strong ?? "share", change: change ?? null };
}
