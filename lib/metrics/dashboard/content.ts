/**
 * 어떤 게시물이 통했나, 다음 영상은 어디부터 손볼까. 지표 화면의 인스타그램 탭이 쓴다.
 *
 * - 견주는 상대는 같은 계정, 같은 종류(릴스는 릴스끼리)의 다른 게시물이고, 기준은 가운데 값(중앙값)이다.
 *   평균은 한 편이 크게 터지면 끌려 올라가 나머지가 모두 못한 것처럼 보인다
 * - 올린 지 3일이 안 된 게시물은 뺀다. 도달이 사흘 안에 거의 멈춘다(docs/instagram-report.md)
 * - 비율(넘긴 비율, 공유율)과 시청 시간은 본 사람이 MIN_REACH 를 넘은 릴스만 견준다. 적게 퍼지면 몇 명에 크게 흔들린다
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
/** 요즘 흐름은 최근 이만큼을 그 앞과 견준다 */
export const RECENT = 3;

const seoulDay = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date(iso));

export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

/** hook 은 처음 3초에 넘긴 비율(0~1)이라 낮을수록 좋다 */
export type Signal = "reach" | "hook" | "watch" | "share";

export const lowerIsBetter = (s: Signal) => s === "hook";

/** 신호 하나의 값. 견줄 수 없으면 null */
export function signalOf(p: InstagramPost, s: Signal): number | null {
  if (s === "reach") return p.reach;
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
  if (!isReady(post)) return null;
  const value = signalOf(post, s);
  const usual = usualOf(posts, post, s);
  return value === null || usual === null ? null : { value, usual };
}

export type Trait = "reach" | "hookGood" | "hookBad" | "share" | "watch";

/** 게시물 카드에 붙이는 특징. 보통과 뚜렷이 다를 때만, 많아야 둘 */
export function traitsOf(posts: InstagramPost[], post: InstagramPost): Trait[] {
  const out: Trait[] = [];
  const at = (s: Signal) => standing(posts, post, s);
  const reach = at("reach");
  if (reach && reach.usual > 0 && reach.value >= reach.usual * 2) out.push("reach");
  const hook = at("hook");
  if (hook && hook.value <= hook.usual - 0.05) out.push("hookGood");
  if (hook && hook.value >= hook.usual + 0.05) out.push("hookBad");
  const share = at("share");
  // 한두 번 공유로 배수가 뛰지 않게 횟수도 본다
  if (share && (post.shares ?? 0) >= 5 && share.value >= share.usual * 1.5) out.push("share");
  const watch = at("watch");
  if (watch && watch.value >= watch.usual * 1.2) out.push("watch");
  return out.slice(0, 2);
}

/** 신호마다 가장 좋았던 릴스. 보통보다 나을 때만 */
export function bestOf(posts: InstagramPost[], s: Signal): { post: InstagramPost; standing: Standing } | null {
  const better = (a: number, b: number) => (lowerIsBetter(s) ? a < b : a > b);
  let best: { post: InstagramPost; standing: Standing } | null = null;
  for (const post of posts) {
    if (post.productType !== "REELS") continue;
    const st = standing(posts, post, s);
    if (!st || !better(st.value, st.usual)) continue;
    if (!best || better(st.value, best.standing.value)) best = { post, standing: st };
  }
  return best;
}

export type Shift = { signal: Signal; recent: number; before: number; /** 좋아진 쪽이 양수. 앞 값에 대한 비율 */ gain: number };

/** 최근 3편과 그 앞의 가운데 값. 양쪽 모두 3편이 있어야 한다. 앞은 많아야 10편 */
export function shiftsOf(posts: InstagramPost[]): Shift[] {
  const reels = posts.filter((p) => p.productType === "REELS" && isReady(p)).sort((a, b) => b.postedAt.localeCompare(a.postedAt));
  const out: Shift[] = [];
  for (const signal of ["hook", "watch", "share", "reach"] as const) {
    // 신호를 잴 수 있는 릴스만 세어 최근 3편을 고른다
    const values = reels.map((p) => signalOf(p, signal)).filter((v): v is number => v !== null);
    const recent = median(values.slice(0, RECENT));
    const rest = values.slice(RECENT, RECENT + 10);
    const before = rest.length < MIN_OTHERS ? null : median(rest);
    if (recent === null || before === null || before === 0) continue;
    const change = (recent - before) / before;
    out.push({ signal, recent, before, gain: lowerIsBetter(signal) ? -change : change });
  }
  return out;
}

/** 10% 넘게 달라져야 달라졌다고 본다 */
const NOTICEABLE = 0.1;

export type Advice =
  | { kind: "fix"; shift: Shift; example: InstagramPost | null }
  | { kind: "keep"; shift: Shift | null; example: InstagramPost | null };

/**
 * 다음 영상에서 먼저 볼 것 하나. 영상을 만드는 사람이 바꿀 수 있는 순서(첫 장면 → 전개 → 공유할 거리)로 보고,
 * 나빠진 것이 있으면 그중 가장 많이 나빠진 것을 고른다. 도달은 바꿀 수 있는 손잡이가 아니라 결과라 권하지 않는다
 */
export function adviceOf(posts: InstagramPost[]): Advice | null {
  const shifts = shiftsOf(posts).filter((x) => x.signal !== "reach");
  if (shifts.length === 0) return null;
  const worst = [...shifts].sort((a, b) => a.gain - b.gain)[0];
  if (worst.gain <= -NOTICEABLE) return { kind: "fix", shift: worst, example: bestOf(posts, worst.signal)?.post ?? null };
  const top = [...shifts].sort((a, b) => b.gain - a.gain)[0];
  const shift = top.gain >= NOTICEABLE ? top : null;
  return { kind: "keep", shift, example: shift ? (bestOf(posts, shift.signal)?.post ?? null) : null };
}
