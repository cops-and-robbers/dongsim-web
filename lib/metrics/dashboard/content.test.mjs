import assert from "node:assert/strict";
import test from "node:test";
import { adviceOf, bestOf, isReady, median, shiftsOf, signalOf, standing, traitsOf } from "./content.ts";

/** day 는 12월 며칠에 올렸나. 숫자는 12월 28일 아침까지 찍었다고 본다 */
const reel = (id, day, over = {}) => ({
  id, postedAt: `2026-12-${String(day).padStart(2, "0")}T03:00:00Z`, productType: "REELS", caption: id, permalink: "",
  views: 1000, reach: 800, shares: 8, likes: 0, comments: 0, saved: 0, follows: null, totalInteractions: 0, profileVisits: null, bioLinkClicks: null,
  avgWatchMs: 8000, skipRate: 50, series: [{ day: "2026-12-28" }], ...over,
});

test("중앙값은 한 편이 튀어도 끌려가지 않는다", () => {
  assert.equal(median([]), null);
  assert.equal(median([1, 2, 1000]), 2);
  assert.equal(median([1, 3]), 2);
});

test("올린 지 3일이 지나야 견준다", () => {
  assert.equal(isReady(reel("a", 25)), true);
  assert.equal(isReady(reel("b", 26)), false);
  assert.equal(isReady(reel("c", 20, { series: [] })), false);
});

test("적게 본 릴스와 피드는 비율과 시청 시간을 재지 않는다", () => {
  assert.equal(signalOf(reel("a", 1), "hook"), 0.5);
  assert.equal(signalOf(reel("a", 1, { reach: 99 }), "hook"), null);
  assert.equal(signalOf(reel("a", 1, { reach: 99 }), "reach"), 99);
  assert.equal(signalOf(reel("a", 1, { productType: "FEED" }), "share"), null);
});

test("보통 값은 자신을 뺀 같은 종류의 게시물 셋부터", () => {
  const posts = [reel("a", 1), reel("b", 2), reel("c", 3), reel("f", 4, { productType: "FEED", reach: 9999 })];
  assert.equal(standing(posts, posts[0], "reach"), null);
  posts.push(reel("d", 5, { reach: 1600 }));
  assert.deepEqual(standing(posts, posts[4], "reach"), { value: 1600, usual: 800 });
  assert.deepEqual(traitsOf(posts, posts[4]), ["reach"]);
  assert.deepEqual(traitsOf(posts, posts[0]), []);
});

test("공유 몇 번으로 이름표를 붙이지 않는다", () => {
  const posts = [1, 2, 3].map((d) => reel(`p${d}`, d, { shares: 1 }));
  const few = reel("few", 4, { shares: 4 });
  const many = reel("many", 5, { shares: 20 });
  assert.deepEqual(traitsOf([...posts, few], few), []);
  assert.deepEqual(traitsOf([...posts, many], many), ["share"]);
});

test("첫 3초는 낮을수록 좋다", () => {
  const posts = [reel("a", 1), reel("b", 2), reel("c", 3), reel("good", 4, { skipRate: 30 }), reel("bad", 5, { skipRate: 70 })];
  assert.equal(bestOf(posts, "hook").post.id, "good");
  assert.deepEqual(traitsOf(posts, posts[3]), ["hookGood"]);
  assert.deepEqual(traitsOf(posts, posts[4]), ["hookBad"]);
});

test("견줄 릴스가 모자라면 조언하지 않는다", () => {
  assert.equal(adviceOf([1, 2, 3, 4, 5].map((d) => reel(`p${d}`, d))), null);
});

test("가장 나빠진 것 하나를 고르고, 없으면 좋아진 것을 이어 가게 한다", () => {
  const before = [1, 2, 3].map((d) => reel(`old${d}`, d, d === 2 ? { skipRate: 40 } : {}));
  const worse = [10, 11, 12].map((d) => reel(`new${d}`, d, { skipRate: 70, avgWatchMs: 7000 }));
  const fix = adviceOf([...before, ...worse]);
  assert.equal(fix.kind, "fix");
  assert.equal(fix.shift.signal, "hook");
  assert.equal(fix.example.id, "old2");
  const better = [10, 11, 12].map((d) => reel(`new${d}`, d, { avgWatchMs: 12000 }));
  const keep = adviceOf([...before, ...better]);
  assert.equal(keep.kind, "keep");
  assert.equal(keep.shift.signal, "watch");
  assert.equal(adviceOf([1, 2, 3, 4, 5, 6].map((d) => reel(`p${d}`, d))).shift, null);
});

test("최근 3편은 잴 수 있는 릴스로 센다", () => {
  const posts = [1, 2, 3, 10, 11, 12].map((d) => reel(`p${d}`, d, d > 9 ? { avgWatchMs: 4000 } : {}));
  const quiet = reel("quiet", 13, { reach: 20, avgWatchMs: 60000 });
  const watch = shiftsOf([...posts, quiet]).find((s) => s.signal === "watch");
  assert.equal(watch.recent, 4);
  assert.equal(watch.before, 8);
  assert.equal(watch.gain, -0.5);
});
