import assert from "node:assert/strict";
import test from "node:test";
import { bestOf, isReady, latestReel, libraryOf, markOf, median, nextOf, signalOf, standing, strengthOf, traitsOf, weaknessesOf } from "./content.ts";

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

test("올린 다음 날부터 견주되, 보통 값은 다 자란 릴스로만 낸다", () => {
  const old = [1, 2, 3].map((d) => reel(`p${d}`, d));
  const fresh = reel("fresh", 27, { shares: 90, views: 9000 });
  const m = markOf([...old, fresh], fresh, "share");
  assert.deepEqual([m.rank, m.of, m.verdict, m.usual], [1, 4, "good", 0.01]);
  // 새 릴스가 다른 릴스의 보통 값을 흔들지 않는다
  assert.equal(markOf([...old, fresh], old[0], "share").usual, null);
  // 아직 늘어나는 조회수를 적다고 하지 않는다
  const slow = reel("slow", 27, { views: 10 });
  assert.equal(markOf([...old, slow], slow, "views").verdict, "same");
});

test("상대가 모자라면 보통 값 없이 순위만", () => {
  const posts = [reel("a", 1, { avgWatchMs: 5000 }), reel("b", 2)];
  assert.deepEqual(markOf(posts, posts[0], "watch"), { signal: "watch", value: 5, usual: null, rank: 2, of: 2, verdict: "same" });
  assert.equal(bestOf(posts, "watch").post.id, "b");
  assert.equal(markOf(posts, reel("c", 3, { reach: 10 }), "watch"), null);
});

test("함께 올린 게시물은 한 번만, 여섯 달이 지난 것은 뺀다", () => {
  const both = reel("both", 27, { collab: true });
  const old = { ...reel("old", 1), postedAt: "2026-06-01T00:00:00Z" };
  const all = libraryOf([[both, reel("a", 1), old], [both]], "2026-12-28");
  assert.deepEqual(all.map((p) => p.id), ["both", "a"]);
  assert.equal(latestReel([reel("feed", 28, { productType: "FEED" }), ...all]).id, "both");
  assert.equal(latestReel([]), null);
});

test("공유가 터진 릴스는 소재를 이어 가고, 아쉬운 첫 장면 하나만 바꾼다", () => {
  const old = [1, 2, 3].map((d) => reel(`p${d}`, d));
  const hook = reel("hook", 4, { skipRate: 37 });
  const hit = reel("hit", 27, { shares: 100, skipRate: 60, avgWatchMs: 5000 });
  const posts = [hit, hook, ...old];
  assert.equal(strengthOf(posts, hit), "share");
  assert.deepEqual(weaknessesOf(posts, hit), ["hook", "watch"]);
  const next = nextOf(posts, hit);
  assert.equal(next.keep.id, "hit");
  assert.equal(next.change.signal, "hook");
  assert.equal(next.change.example.id, "hook");
});

test("최근 릴스에 뚜렷한 장점이 없으면 공유가 가장 많았던 릴스를 이어 간다", () => {
  const posts = [reel("new", 27), reel("p1", 1), reel("p2", 2), reel("p3", 3, { shares: 9 })];
  const next = nextOf(posts, posts[0]);
  assert.equal(next.keep.id, "p3");
  assert.equal(next.change, null);
  assert.equal(nextOf([reel("quiet", 1, { reach: 5 })], reel("quiet", 1, { reach: 5 })), null);
  assert.equal(nextOf([reel("zero", 1, { shares: 0 })], reel("zero", 1, { shares: 0 })), null);
});
