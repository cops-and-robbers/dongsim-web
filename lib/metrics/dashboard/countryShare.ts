// 나라별 다운로드 비중. 지표 화면 스토어 탭 "나라별 다운로드"와 요약 탭 카드가 같이 쓴다.
// 화면과 시험(countryShare.test.mjs)이 함께 쓰려고 "@/" 경로 없이 둔다. 근거는 docs/admin-ui.md "나라별 다운로드"
import { addDays } from "../dates.ts";
import { shiftPt, type Week } from "../weekly/numbers.ts";

export type CountryCount = { country: string; appStore: number; play: number };
export type SalesCountryRow = { day: string; product_type: string; units: number; country: string };
export type PlayCountryRow = { report: string; dim: string; key: string; day: string; metric: string; value: number };

export type CountryShare = {
  /** 비율을 센 기간. Play 가 늦게 들어오면 끝을 당긴 값이다 */
  window: { current: Week; previous: Week };
  /** Play 가 늦어서 끝을 당겼나 */
  cut: boolean;
  /** 이 기간 Play 숫자가 아직 하나도 없어 App Store 만 셌나 */
  playMissing: boolean;
  current: CountryCount[];
  previous: CountryCount[];
  /** 주별 비중 차트. 오래된 주부터 */
  weeks: { start: string; end: string; countries: CountryCount[] }[];
};

/** App Store 최초 다운로드로 세는 판매 종류. 다시 받기(3), 업데이트(7)는 빠진다 */
const FIRST_DOWNLOAD = new Set(["1", "1F", "1T"]);
/** 주별 차트 주 수. 3달이면 행사와 계절 흐름이 보이고 막대가 너무 가늘어지지 않는다 */
export const SHARE_WEEKS = 12;

/**
 * 기간 안 나라별 최초 설치. App Store 판매 날짜는 한국 날짜 그대로(#154), Play 는 PT 날짜라 하루 뒤로 옮긴다.
 * ZZ 는 Play 가 나라를 모를 때 쓰는 코드라 "나라 미상"(빈 문자열)으로 모은다. 많은 나라부터
 */
export function countryCounts(sales: SalesCountryRow[], play: PlayCountryRow[], r: Week): CountryCount[] {
  const by = new Map<string, { appStore: number; play: number }>();
  const add = (country: string, k: "appStore" | "play", n: number) => {
    const o = by.get(country) ?? { appStore: 0, play: 0 };
    o[k] += n;
    by.set(country, o);
  };
  for (const s of sales) {
    if (s.day < r.start || s.day > r.end || !FIRST_DOWNLOAD.has(s.product_type)) continue;
    add(s.country, "appStore", s.units);
  }
  for (const p of play) {
    const day = shiftPt(p.day);
    if (day < r.start || day > r.end || p.report !== "installs" || p.dim !== "country" || p.metric !== "user_installs") continue;
    add(p.key === "ZZ" ? "" : p.key, "play", p.value);
  }
  return [...by.entries()]
    .map(([country, v]) => ({ country, ...v }))
    .filter((x) => x.appStore + x.play > 0)
    .sort((a, b) => b.appStore + b.play - (a.appStore + a.play) || a.country.localeCompare(b.country));
}

/** end 가 마지막 날인 7일 묶음 n 개. 오래된 주부터 */
export function weeksEndingAt(end: string, n = SHARE_WEEKS): Week[] {
  return Array.from({ length: n }, (_, i) => {
    const last = addDays(end, -7 * (n - 1 - i));
    return { start: addDays(last, -6), end: last };
  });
}

/**
 * 비중 표와 주별 차트를 만든다. playUntil 은 Play 숫자가 들어온 마지막 한국 날짜.
 * Play 가 기간 끝보다 늦으면 지금 기간과 비교 기간을 같은 길이만큼 잘라(numbers.ts playWindow 와 같은 규칙) 두 스토어를 같은 날까지 센다
 */
export function countryShare(
  sales: SalesCountryRow[],
  play: PlayCountryRow[],
  range: Week,
  previous: Week,
  playUntil: string | null,
): CountryShare {
  const playMissing = !playUntil || playUntil < range.start;
  const cut = !playMissing && playUntil < range.end;
  let current = range;
  let prev = previous;
  if (cut && playUntil) {
    const days = Math.round((Date.parse(playUntil) - Date.parse(range.start)) / 86_400_000) + 1;
    current = { start: range.start, end: playUntil };
    prev = { start: previous.start, end: addDays(previous.start, days - 1) };
  }
  const end = current.end;
  return {
    window: { current, previous: prev },
    cut,
    playMissing,
    current: countryCounts(sales, play, current),
    previous: countryCounts(sales, play, prev),
    weeks: weeksEndingAt(end).map((w) => ({ ...w, countries: countryCounts(sales, play, w) })),
  };
}

/** 한 묶음의 합. 비율 분모 */
export const totalOf = (list: CountryCount[]) => list.reduce((a, x) => a + x.appStore + x.play, 0);
