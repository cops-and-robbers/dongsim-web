// 행사 링크 짧은 주소 테스트 (#171). 실행: pnpm test
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { LOCALES, TARGETS, autoCampaign, campaignToken, countsInstalls, downloadPath, isCode, linkFieldsOf, linkPath, linkResult, mediumOf, pagePath, toLink } from "./links.ts";
import { appStoreCampaignToken, readUtm } from "./campaign.ts";

const BOOTH = { code: "nowon", label: "노원 축제 부스", source: "booth", campaign: "nowon-festival-2026" };

test("주소 코드는 소문자, 숫자, 하이픈 2~24자", () => {
  for (const ok of ["nowon", "blog", "a1", "seoul-0919", "x".repeat(24)]) assert.equal(isCode(ok), true, ok);
  for (const bad of ["", "a", "-a", "a-", "Nowon", "노원", "a b", "a/b", "x".repeat(25)]) assert.equal(isCode(bad), false, bad);
});

test("매체를 비우면 qr, 코드는 소문자로 맞춘다", () => {
  const f = linkFieldsOf({ ...BOOTH, code: "NoWon" }, false);
  assert.equal(typeof f, "object");
  assert.equal(f.code, "nowon");
  assert.equal(f.utm_medium, "qr");
  assert.equal(f.utm_content, null);
  assert.equal(f.event_id, null);
});

test("/download 가 버리는 글자는 등록할 때 막는다", () => {
  assert.match(linkFieldsOf({ ...BOOTH, campaign: "노원 축제" }, false), /영문, 숫자/);
  assert.match(linkFieldsOf({ ...BOOTH, source: "" }, false), /출처를 적어/);
  assert.match(linkFieldsOf({ ...BOOTH, content: "a b" }, false), /구분은/);
  assert.match(linkFieldsOf({ ...BOOTH, label: "" }, false), /이름을 적어/);
});

test("App Store 캠페인 토큰이 30자를 넘으면 막는다", () => {
  // booth-nowon-festival-2026-poster = 31자
  assert.match(linkFieldsOf({ ...BOOTH, content: "poster" }, false), /App Store/);
  assert.equal(typeof linkFieldsOf({ ...BOOTH, content: "a" }, false), "object");
});

test("하나만 고쳐도 지금 값과 합쳐 토큰 길이를 본다", () => {
  const current = { utm_source: "booth", utm_campaign: "nowon-festival-2026", utm_content: null };
  assert.match(linkFieldsOf({ content: "poster" }, true, current), /App Store/);
  assert.deepEqual(linkFieldsOf({ label: "노원 부스" }, true, current), { label: "노원 부스" });
});

test("짧은 주소가 보내는 /download 꼬리표를 /download 가 그대로 읽는다", () => {
  const link = { source: "booth", medium: "qr", campaign: "nowon-festival-2026", content: "a" };
  const path = downloadPath(link);
  assert.equal(path, "/download?utm_source=booth&utm_medium=qr&utm_campaign=nowon-festival-2026&utm_content=a");
  assert.deepEqual(readUtm(path.slice(path.indexOf("?"))), {
    utm_source: "booth",
    utm_medium: "qr",
    utm_campaign: "nowon-festival-2026",
    utm_content: "a",
  });
  assert.equal(downloadPath({ ...link, content: null }).includes("utm_content"), false);
});

test("토큰은 /download 가 App Store 로 넘기는 것과 같다(30자 안일 때)", () => {
  const utm = { utm_source: "chanbin-blog", utm_campaign: "metrics", utm_content: "qr1" };
  assert.equal(campaignToken("chanbin-blog", "metrics", "qr1"), appStoreCampaignToken(utm));
  assert.equal(campaignToken("booth", "nowon", null), appStoreCampaignToken({ utm_source: "booth", utm_campaign: "nowon" }));
});

test("링크별 결과는 출처, 매체, 캠페인이 같은 줄만 더한다", () => {
  const d = {
    webCampaigns: [
      { source: "booth", medium: "qr", campaign: "nowon", sessions: 5 },
      { source: "booth", medium: "qr", campaign: "nowon", sessions: 2 }, // 구분이 달라도 같은 링크
      { source: "booth", medium: "qr", campaign: "seoul", sessions: 9 },
      { source: "instagram", medium: "bio", campaign: "always", sessions: 30 },
    ],
    appCampaigns: [
      { source: "booth", medium: "qr", campaign: "nowon", sessions: 3 },
      { source: "booth", medium: "qr", campaign: "nowon", sessions: 1 },
    ],
    downloadCampaigns: [{ source: "booth", medium: "qr", campaign: "nowon", clicks: 4 }],
  };
  assert.deepEqual(linkResult({ source: "booth", medium: "qr", campaign: "nowon" }, d), { visits: 7, storeMoves: 4, androidFirstOpens: 4 });
  assert.deepEqual(linkResult({ source: "booth", medium: "qr", campaign: "none" }, d), { visits: 0, storeMoves: 0, androidFirstOpens: 0 });
});

test("자동 캠페인: 일정은 날짜와 번호, 없으면 오늘, 겹치면 번호를 붙인다", async () => {
  const { autoCampaign } = await import("./links.ts");
  const ev = { id: 12, day: "2026-10-24" };
  assert.equal(autoCampaign(ev, "2026-10-19", "booth", []), "ev-20261024-12");
  assert.equal(autoCampaign(null, "2026-10-19", "blog", []), "link-20261019");
  const taken = [
    { source: "booth", medium: "qr", campaign: "ev-20261024-12" },
    { source: "booth", medium: "qr", campaign: "ev-20261024-12-2" },
    { source: "poster", medium: "qr", campaign: "ev-20261024-12" },
  ];
  assert.equal(autoCampaign(ev, "2026-10-19", "booth", taken), "ev-20261024-12-3");
  assert.equal(autoCampaign(ev, "2026-10-19", "flyer", taken), "ev-20261024-12");
});

test("자동 코드: 헷갈리는 글자 없이 5자, 이미 쓰는 코드는 피한다", async () => {
  const { freshCode, randomCode, isCode, linkFieldsOf, autoCampaign, PLACES } = await import("./links.ts");
  for (let i = 0; i < 200; i++) {
    const c = randomCode();
    assert.equal(c.length, 5);
    assert.equal(isCode(c), true, c);
    assert.doesNotMatch(c, /[01oil]/);
  }
  let k = 0;
  const seq = [0, 0, 0, 0, 0, 0.5, 0.5, 0.5, 0.5, 0.5];
  const rnd = () => seq[k++];
  assert.equal(freshCode(["aaaaa"], rnd), "ppppp".replace(/p/g, "abcdefghjkmnpqrstuvwxyz23456789"[15]));
  // 자동으로 지은 값은 등록 검사를 늘 통과한다(가장 긴 출처 + 가장 긴 캠페인)
  const longest = PLACES.reduce((a, p) => (p.source.length > a.length ? p.source : a), "");
  const fields = linkFieldsOf(
    { label: "노원 청소년축제 부스", code: randomCode(), source: longest, campaign: autoCampaign({ id: 99999, day: "2026-12-31" }, "2026-10-19", longest, []) + "-12" },
    false,
  );
  assert.equal(typeof fields, "object", String(fields));
});

test("보낼 곳과 언어: 다운로드는 언어 없이, 홈과 온라인 게임은 언어별 주소로 (#386)", () => {
  const tag = { source: "threads", medium: "social", campaign: "en-threads", content: "sanghee" };
  assert.equal(linkPath({ ...tag, target: "home", locale: "en" }), "/en?utm_source=threads&utm_medium=social&utm_campaign=en-threads&utm_content=sanghee");
  assert.equal(linkPath({ ...tag, target: "home", locale: "ko" }).split("?")[0], "/");
  assert.equal(linkPath({ ...tag, target: "online", locale: "ja" }).split("?")[0], "/ja/online");
  assert.equal(linkPath({ ...tag, target: "online", locale: "ko" }).split("?")[0], "/online");
  // 다운로드는 언어를 보지 않는다. 보낼 곳이 없던 예전 링크도 다운로드로 간다
  assert.equal(linkPath({ ...tag, target: "download", locale: "en" }).split("?")[0], "/download");
  assert.equal(downloadPath(tag), linkPath({ ...tag, target: "download", locale: "ko" }));
});

test("메뉴 페이지(게임 소개, 체험하기, 이야기, 팀 소개)도 언어별 주소로 보낸다", () => {
  const tag = { source: "instagram", medium: "social", campaign: "c" };
  assert.equal(linkPath({ ...tag, target: "game", locale: "ko" }).split("?")[0], "/game");
  assert.equal(linkPath({ ...tag, target: "demo", locale: "en" }).split("?")[0], "/en/demo");
  assert.equal(linkPath({ ...tag, target: "blog", locale: "ja" }).split("?")[0], "/ja/blog");
  assert.equal(linkPath({ ...tag, target: "team", locale: "ko" }).split("?")[0], "/team");
  assert.equal(countsInstalls("game"), false);
});

test("보낼 곳마다 세 언어 페이지가 실제로 있다", () => {
  const root = fileURLToPath(new URL("../../app/", import.meta.url));
  for (const target of TARGETS) {
    for (const locale of LOCALES) {
      const path = pagePath(target, locale);
      if (path === "/download") {
        assert.ok(existsSync(`${root}(ko)/download`), "/download");
        continue;
      }
      const group = { ko: "(ko)", en: "(en)", ja: "(ja)" }[locale];
      const file = `${root}${group}${path === "/" ? "" : path}/page.tsx`;
      assert.ok(existsSync(file), `${target} ${locale}: ${path} 페이지가 없다`);
    }
  }
});

test("보낼 곳 목록이 마이그레이션 0034 의 검사와 같다", () => {
  const sql = readFileSync(new URL("../../supabase/migrations/0034_metrics_links_menu_targets.sql", import.meta.url), "utf8");
  const inCheck = sql.match(/check \(target in \(([^)]*)\)\)/)[1].match(/'([a-z]+)'/g).map((v) => v.slice(1, -1));
  assert.deepEqual(inCheck, [...TARGETS]);
});

test("0033 전에 읽은 줄은 다운로드, 한국어로 채운다", () => {
  const l = toLink({ id: 1, code: "nowon", label: "부스", utm_source: "booth", utm_medium: "qr", utm_campaign: "c", created_at: "2026-12-13" });
  assert.equal(l.target, "download");
  assert.equal(l.locale, "ko");
  assert.equal(toLink({ id: 1, code: "x1", label: "a", utm_source: "s", utm_medium: "qr", utm_campaign: "c", target: "home", locale: "en", created_at: "" }).target, "home");
});

test("보낼 곳과 언어 검사. 새로 만들 때 기본값은 넣지 않는다(0033 전에도 다운로드 링크는 만든다)", () => {
  assert.equal("target" in linkFieldsOf({ ...BOOTH, target: "download", locale: "ko" }, false), false);
  assert.equal("locale" in linkFieldsOf({ ...BOOTH, target: "download", locale: "ko" }, false), false);
  const home = linkFieldsOf({ ...BOOTH, target: "home", locale: "en" }, false);
  assert.equal(home.target, "home");
  assert.equal(home.locale, "en");
  assert.match(linkFieldsOf({ ...BOOTH, target: "store" }, false), /보낼 곳/);
  assert.match(linkFieldsOf({ ...BOOTH, locale: "fr" }, false), /언어/);
  // 고칠 때는 기본값으로 되돌리는 것도 넣는다
  assert.equal(linkFieldsOf({ target: "download" }, true).target, "download");
});

test("설치는 다운로드 링크만 센다, SNS 곳은 매체 social", () => {
  assert.equal(countsInstalls("download"), true);
  assert.equal(countsInstalls("home"), false);
  assert.equal(mediumOf("threads"), "social");
  assert.equal(mediumOf("booth"), "qr");
  assert.equal(mediumOf("모름"), "qr");
});

test("영어 페이지로 보내면 캠페인이 en- 으로 시작한다(#375 영어 인스타 가르기)", () => {
  assert.equal(autoCampaign(null, "2026-12-13", "instagram", [], "social", "en"), "en-link-20261213");
  assert.equal(autoCampaign(null, "2026-12-13", "booth", []), "link-20261213");
  const taken = [{ source: "threads", medium: "social", campaign: "en-link-20261213" }];
  assert.equal(autoCampaign(null, "2026-12-13", "threads", taken, "social", "en"), "en-link-20261213-2");
  // 매체가 다르면 겹치지 않는다
  assert.equal(autoCampaign(null, "2026-12-13", "threads", taken, "qr", "en"), "en-link-20261213");
});
