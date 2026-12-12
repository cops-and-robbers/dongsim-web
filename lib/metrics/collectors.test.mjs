// App Store, GA4, AdMob 수집의 파싱 테스트 (#142, #143). 실행: pnpm test
// 머리줄과 응답 모양은 실제 API 응답(2026-10-06)을 옮겼고, 숫자는 만든 값이다.
import assert from "node:assert/strict";
import { test } from "node:test";
import { dimsKey, mergeRows, parseAnalyticsTsv, shouldReplace } from "./appstore/analytics.ts";
import { fetchSalesDay, parseSalesTsv } from "./appstore/sales.ts";
import { toRows as admobRows } from "./admob/run.ts";
import { QUERIES, toRows as ga4Rows } from "./ga4/run.ts";
import { TEST_DEVICE } from "./testDevices.ts";
import { addDays, compactToYmd, usToYmd, ymdRange } from "./dates.ts";

const SALES_HEAD =
  "Provider\tProvider Country\tSKU\tDeveloper\tTitle\tVersion\tProduct Type Identifier\tUnits\tDeveloper Proceeds\tBegin Date\tEnd Date\tCustomer Currency\tCountry Code\tCurrency of Proceeds\tApple Identifier\tCustomer Price\tPromo Code\tParent Identifier\tSubscription\tPeriod\tCategory\tCMB\tDevice\tSupported Platforms\tProceeds Reason\tPreserved Pricing\tClient\tOrder Type";
function salesLine({ type, units, country, device = "iPhone", apple = "6756843948", day = "10/03/2026", version = "3.1.20" }) {
  const c = SALES_HEAD.split("\t").map(() => "");
  const set = (name, v) => (c[SALES_HEAD.split("\t").indexOf(name)] = v);
  set("Product Type Identifier", type);
  set("Units", String(units));
  set("Begin Date", day);
  set("End Date", day);
  set("Country Code", country);
  set("Apple Identifier", apple);
  set("Version", version);
  set("Device", device);
  return c.join("\t");
}

test("판매 리포트: 우리 앱만, 같은 칸은 더한다", () => {
  const text = [
    SALES_HEAD,
    salesLine({ type: "1F", units: 5, country: "JP" }),
    salesLine({ type: "1F", units: 3, country: "JP", version: "3.1.17" }), // 같은 칸이 두 줄이면 더한다(버전은 따로 센다)
    salesLine({ type: "7F", units: 2, country: "KR", device: "iPad" }),
    salesLine({ type: "1F", units: 9, country: "US", apple: "9999999999" }), // 다른 앱
  ].join("\r\n");
  assert.deepEqual(parseSalesTsv(text, "6756843948"), [
    { day: "2026-10-03", country: "JP", productType: "1F", device: "iPhone", units: 8, versions: { "3.1.20": 5, "3.1.17": 3 } },
    { day: "2026-10-03", country: "KR", productType: "7F", device: "iPad", units: 2, versions: { "3.1.20": 2 } },
  ]);
});

test("판매 리포트: 열이 바뀌면 조용히 틀리지 않고 멈춘다", () => {
  assert.throws(() => parseSalesTsv("Provider\tUnits\nAPPLE\t1", "6756843948"), /Apple Identifier/);
});

test("분석 리포트: 머리줄로 열을 읽고, 숫자 외의 열은 dims 로", () => {
  const text = [
    "Date\tApp Name\tApp Apple Identifier\tEvent\tPage Type\tSource Type\tTerritory\tCounts\tUnique Counts",
    "2026-10-05\t경찰과 도둑\t6756843948\tImpression\tProduct page\tApp Store search\tKR\t120\t80",
    "2026-10-05\t경찰과 도둑\t6756843948\tPage view\tProduct page\tApp Store search\tKR\t30\t25",
  ].join("\n");
  const rows = parseAnalyticsTsv(text);
  assert.deepEqual(rows[0], {
    day: "2026-10-05",
    dims: { Event: "Impression", "Page Type": "Product page", "Source Type": "App Store search", Territory: "KR" },
    counts: 120,
    uniqueCounts: 80,
  });
  assert.equal(rows.length, 2);
});

test("분석 리포트: 세그먼트가 나뉘어 같은 칸이 두 번 나오면 더한다, dims 순서는 키에 영향이 없다", () => {
  const a = { day: "2026-10-05", dims: { Event: "Impression", Territory: "KR" }, counts: 10, uniqueCounts: 7 };
  const b = { day: "2026-10-05", dims: { Territory: "KR", Event: "Impression" }, counts: 5, uniqueCounts: null };
  assert.equal(dimsKey(a.dims), dimsKey(b.dims));
  assert.deepEqual(mergeRows([a, b]), [{ ...a, counts: 15, uniqueCounts: 7 }]);
});

test("분석 리포트: Date 열이 없으면 멈춘다", () => {
  assert.throws(() => parseAnalyticsTsv("Day\tCounts\n2026-10-05\t1"), /Date 열/);
});

test("분석 리포트: 같은 날짜는 더 최근에 처리된 파일로만 바꾼다", () => {
  assert.equal(shouldReplace(null, "2026-10-06"), true);
  assert.equal(shouldReplace("2026-10-06", "2026-10-07"), true);
  assert.equal(shouldReplace("2026-10-07", "2026-10-06"), false);
  assert.equal(shouldReplace("2026-10-07", "2026-10-07"), false);
});

test("GA4: 첫 축 date 를 날짜로, 나머지 축을 key 로 펴고 0 은 버린다", () => {
  const q = QUERIES.web.find((x) => x.breakdown === "session_campaign");
  const rows = ga4Rows("web", q, {
    rows: [
      {
        dimensionValues: [{ value: "20261006" }, { value: "instagram" }, { value: "bio" }, { value: "always" }, { value: "download" }],
        metricValues: [{ value: "2" }, { value: "0" }],
      },
    ],
  });
  assert.deepEqual(rows, [
    { property: "web", day: "2026-10-06", breakdown: "session_campaign", key: "instagram|bio|always|download", metric: "sessions", value: 2 },
  ]);
});

test("GA4: 값을 모르는 축은 빈 문자열로 와도 (not set) 으로 저장한다", () => {
  const q = QUERIES.app.find((x) => x.breakdown === "first_user_campaign");
  const row = (campaign) => ({ dimensionValues: [{ value: "20270201" }, { value: "google-play" }, { value: "organic" }, { value: campaign }, { value: "Android" }], metricValues: [{ value: "3" }] });
  // 2027년 초부터 GA4 가 "(not set)" 대신 빈 문자열을 준다(#383). 지난 줄과 같은 키여야 한 줄로 이어진다
  const [before] = ga4Rows("app", q, { rows: [row("(not set)")] });
  const [after] = ga4Rows("app", q, { rows: [row("")] });
  assert.equal(after.key, "google-play|organic|(not set)|Android");
  assert.equal(after.key, before.key);
});

test("GA4: (not set) 과 빈 문자열이 같이 오면 한 줄로 더한다", () => {
  const q = QUERIES.app.find((x) => x.breakdown === "first_user_campaign");
  const row = (campaign, n) => ({ dimensionValues: [{ value: "20261210" }, { value: "google-play" }, { value: "organic" }, { value: campaign }, { value: "Android" }], metricValues: [{ value: String(n) }] });
  // 둘을 따로 두면 맞춘 뒤 기본 키가 겹쳐 저장이 통째로 실패한다(2026-12-12 운영에서 겪음)
  const rows = ga4Rows("app", q, { rows: [row("(not set)", 3), row("", 2), row("spring", 1)] });
  assert.deepEqual(rows.map((r) => [r.key, r.value]), [["google-play|organic|(not set)|Android", 5], ["google-play|organic|spring|Android", 1]]);
});

test("GA4: 테스트 기기 조건은 글자가 아니라 빈 값 필터로 미상을 고른다", () => {
  // "(not set)" 과 같은지로 거르면 GA4 가 빈 문자열을 주기 시작한 날부터 아무것도 못 잡는다
  assert.equal(JSON.stringify(TEST_DEVICE).includes("(not set)"), false);
  const [, unknownOr] = TEST_DEVICE.andGroup.expressions;
  assert.deepEqual(unknownOr.orGroup.expressions[0], { filter: { fieldName: "countryId", emptyFilter: {} } });
  assert.deepEqual(unknownOr.orGroup.expressions[1].andGroup.expressions[0], { filter: { fieldName: "mobileDeviceModel", emptyFilter: {} } });
});

test("GA4: 축 없는 total 은 key 가 빈 문자열", () => {
  const q = QUERIES.web.find((x) => x.breakdown === "total");
  const rows = ga4Rows("web", q, { rows: [{ dimensionValues: [{ value: "20260401" }], metricValues: [{ value: "12" }, { value: "10" }, { value: "20" }] }] });
  assert.deepEqual(rows.map((r) => [r.key, r.metric, r.value]), [["", "activeUsers", 12], ["", "newUsers", 10], ["", "sessions", 20]]);
});

test("AdMob: 머리와 꼬리를 빼고 줄만, 수익은 마이크로 단위 그대로", () => {
  const stream = [
    { header: { dateRange: {}, localizationSettings: { currencyCode: "USD" } } },
    {
      row: {
        dimensionValues: { DATE: { value: "20261003" }, PLATFORM: { value: "iOS" }, FORMAT: { value: "Interstitial" }, COUNTRY: { value: "KR" } },
        metricValues: {
          ESTIMATED_EARNINGS: { microsValue: "230000" },
          AD_REQUESTS: { integerValue: "61" },
          MATCHED_REQUESTS: { integerValue: "61" },
          IMPRESSIONS: { integerValue: "25" },
          CLICKS: { integerValue: "2" },
        },
      },
    },
    { footer: { matchingRowCount: "1" } },
  ];
  assert.deepEqual(admobRows(stream), [
    { day: "2026-10-03", platform: "iOS", format: "Interstitial", country: "KR", earningsMicros: 230000, adRequests: 61, matchedRequests: 61, impressions: 25, clicks: 2 },
  ]);
});

test("날짜 도우미", () => {
  assert.equal(addDays("2026-03-01", -1), "2026-02-28");
  assert.deepEqual(ymdRange("2026-09-29", "2026-10-01"), ["2026-09-29", "2026-09-30", "2026-10-01"]);
  assert.equal(compactToYmd("20261006"), "2026-10-06");
  assert.equal(usToYmd("9/3/2026"), "2026-09-03");
});

test("수집 모듈을 모두 node 로 불러올 수 있다", async () => {
  for (const p of ["./appstore/run.ts", "./ga4/run.ts", "./admob/run.ts", "./daangn/run.ts", "./google.ts", "./db.ts", "./cron.ts", "./config.ts"]) {
    const mod = await import(p);
    assert.ok(Object.keys(mod).length > 0, p);
  }
});

test("판매 리포트 404 는 '판매 없음'일 때만 0건으로 본다", async () => {
  const real = globalThis.fetch;
  const reply = (detail) => async () => new Response(JSON.stringify({ errors: [{ status: "404", detail }] }), { status: 404 });
  try {
    globalThis.fetch = reply("There were no sales for the date specified.");
    assert.deepEqual(await fetchSalesDay("t", "1", "2026-10-01", "6756843948"), []);
    globalThis.fetch = reply("The report you requested is not available yet. Try again later.");
    await assert.rejects(fetchSalesDay("t", "1", "2026-10-05", "6756843948"), /아직 없어요/);
  } finally {
    globalThis.fetch = real;
  }
});

test("App Store 출시일: 지금 배포 중인 가장 높은 버전, 심사 중인 버전은 빼기", async () => {
  const { liveVersion, compareVersion } = await import("./appstore/releases.ts");
  assert.ok(compareVersion("3.1.20", "3.1.7") > 0);
  assert.ok(compareVersion("1.8.2", "1.3.30") > 0);
  // 실제 응답 모양(2026-10-08). 지난 버전도 READY_FOR_SALE 로 남는다
  const versions = [
    { versionString: "3.1.25", appVersionState: "WAITING_FOR_REVIEW", appStoreState: "WAITING_FOR_REVIEW" },
    { versionString: "3.1.24", appVersionState: "READY_FOR_DISTRIBUTION", appStoreState: "READY_FOR_SALE" },
    { versionString: "3.1.20", appVersionState: "READY_FOR_DISTRIBUTION", appStoreState: "READY_FOR_SALE" },
  ];
  assert.equal(liveVersion(versions), "3.1.24");
  assert.equal(liveVersion([]), null);
});

test("App Store 출시일: 일정에 없는 배포 버전만 전날로", async () => {
  const { iosReleaseToAdd, releaseLabel } = await import("./appstore/releases.ts");
  assert.equal(releaseLabel("3.1.20"), "iOS 3.1.20 출시");
  assert.deepEqual(iosReleaseToAdd(["iOS 3.1.20 출시"], "3.1.24", "2026-10-08"), { day: "2026-10-07", label: "iOS 3.1.24 출시" });
  assert.equal(iosReleaseToAdd(["iOS 3.1.24 출시"], "3.1.24", "2026-10-08"), null);
  assert.equal(iosReleaseToAdd([], null, "2026-10-08"), null);
});

test("분석 리포트: 설치와 삭제의 Unique Devices 는 고유 수로, 처음 받은 날은 축으로 (#160)", () => {
  // 실제 머리줄(2026-10-08), 숫자는 만든 값
  const text = [
    "Date\tApp Name\tApp Apple Identifier\tEvent\tDownload Type\tApp Version\tDevice\tPlatform Version\tSource Type\tPage Type\tApp Download Date\tTerritory\tCounts\tUnique Devices",
    "2026-10-03\t경찰과 도둑\t6756843948\tDelete\t\t3.1.20\tiPhone\tiOS 26.6\tApp Store search\tNo page\t2026-09-19\tKR\t2\t2",
  ].join("\n");
  const [r] = parseAnalyticsTsv(text);
  assert.equal(r.counts, 2);
  assert.equal(r.uniqueCounts, 2);
  assert.equal(r.dims["App Download Date"], "2026-09-19");
  assert.equal(r.dims["Unique Devices"], undefined);
});

test("세션과 비정상 종료 리포트의 횟수 열을 읽는다", () => {
  const sessions = parseAnalyticsTsv("Date\tApp Name\tApp Version\tDevice\tSessions\tTotal Session Duration\tUnique Devices\n2026-11-01\t경도\t3.2.7\tiPhone\t12\t900\t8\n");
  assert.deepEqual([sessions[0].counts, sessions[0].uniqueCounts, sessions[0].dims], [12, 8, { "App Version": "3.2.7", Device: "iPhone" }]);
  const crashes = parseAnalyticsTsv("Date\tApp Version\tCrashes\tUnique Devices\n2026-11-01\t3.2.7\t2\t2\n");
  assert.deepEqual([crashes[0].counts, crashes[0].uniqueCounts], [2, 2]);
});
