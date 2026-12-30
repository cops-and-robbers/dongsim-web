import assert from "node:assert/strict";
import test from "node:test";
import { accountSeries, accountTotals, loadInstagramSides, toPosts } from "./instagram.ts";

test("미국 서부 날짜를 하루 뒤로 옮기고, 숫자가 없는 날은 0 이 아니라 null", () => {
  const days = accountSeries([{ day: "2026-12-01", views: 10, profile_views: 2, website_clicks: null }], { start: "2026-12-01", end: "2026-12-02" });
  assert.deepEqual(days, [
    { day: "2026-12-01", views: null, profileViews: null, linkClicks: null },
    { day: "2026-12-02", views: 10, profileViews: 2, linkClicks: null },
  ]);
  // 한국 시간 12월 3일 0시에 올린 게시물은 기간 밖이다
  const posts = [{ postedAt: "2026-12-02T14:59:00Z" }, { postedAt: "2026-12-02T15:00:00Z" }];
  assert.deepEqual(accountTotals(days, posts, { start: "2026-12-01", end: "2026-12-02" }), { views: 10, profileViews: 2, linkClicks: 0, posts: 1 });
});

test("게시물 숫자는 마지막에 찍은 값, 문자열로 온 비율은 숫자로", () => {
  const snap = (day, views, skip) => ({ media_id: "1", captured_on: day, views, skip_rate: skip, avg_watch_ms: 5000 });
  const [p] = toPosts([{ id: "1", posted_at: "2026-12-01T00:00:00Z", product_type: "REELS", caption: null, permalink: "" }], [snap("2026-12-02", 5, null), snap("2026-12-03", 9, "41.5")]);
  assert.equal(p.views, 9);
  assert.equal(p.skipRate, 41.5);
  assert.equal(p.series.length, 2);
});

/** 부른 표와 조건만 적어 두는 가짜 클라이언트 */
function fake({ hasAccount }) {
  const calls = [];
  const from = (table) => {
    const call = { table, eq: {} };
    calls.push(call);
    const result = () =>
      table === "instagram_media" && call.columns === "account" && !hasAccount ? { data: null, error: { code: "42703", message: "no column" } } : { data: call.single ? null : [], error: null };
    const q = new Proxy({}, {
      get: (_, k) => {
        if (k === "then") return (ok, no) => Promise.resolve(result()).then(ok, no);
        return (...args) => {
          if (k === "select") call.columns = args[0];
          if (k === "eq") call.eq[args[0]] = args[1];
          if (k === "or") call.or = args[0];
          if (k === "maybeSingle") call.single = true;
          return q;
        };
      },
    });
    return q;
  };
  return { client: { from }, calls };
}
test("오늘 올린 게시물은 어제까지 보는 화면에도 나온다", async () => {
  const day = (n) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date(Date.now() - n * 86_400_000));
  const until = async (end) => (await loadInstagramSides(fake({ hasAccount: true }).client, { start: day(7), end }, { start: day(14), end: day(8) }))[0].postsUntil;
  assert.equal(await until(day(1)), day(0));
  assert.equal(await until(day(3)), day(3));
});

const RANGE = [{ start: "2026-12-01", end: "2026-12-07" }, { start: "2026-11-24", end: "2026-11-30" }];

test("계정마다 자기 줄만 읽는다", async () => {
  const { client, calls } = fake({ hasAccount: true });
  const sides = await loadInstagramSides(client, ...RANGE);
  assert.deepEqual(sides.map((s) => s.handle), ["dongsim_protector", "cops_and_ro66ers"]);
  const read = calls.filter((c) => c.columns !== "account" && c.columns !== "collab");
  const media = read.filter((c) => c.table === "instagram_media");
  // 게시물은 함께 올린 것까지, 나머지는 자기 줄만
  assert.deepEqual(media.map((c) => c.or), ["account.eq.ko,collab.is.true", "account.eq.en,collab.is.true"]);
  assert.ok(read.length > 2 && read.filter((c) => !media.includes(c)).every((c) => c.eq.account === "ko" || c.eq.account === "en"));
});

test("계정 칸이 없으면 첫 계정은 거르지 않고 읽고, 나머지는 비워 둔다", async () => {
  const { client, calls } = fake({ hasAccount: false });
  const [, en] = await loadInstagramSides(client, ...RANGE);
  assert.ok(calls.every((c) => !("account" in c.eq)));
  assert.equal(en.since, null);
  assert.deepEqual(en.posts, []);
});
