/**
 * 들어온 경로(GA4 세션 소스, 매체)를 사람이 읽는 채널로 묶는다 (#145, #146).
 *
 * GA4 의 소스는 vercel.com, everytime.kr, m.search.naver.com 처럼 한 줄씩 흩어져 읽기 어렵다.
 * 마케터가 익숙한 묶음(GA4 기본 채널 그룹과 비슷하게, 우리 상황에 맞춰)으로 모은다.
 * 화면(브라우저)과 서버가 같이 쓰므로 아무것도 부르지 않는다.
 */

export type Channel =
  | "인스타그램"
  | "영어 인스타그램"
  | "틱톡"
  | "유튜브"
  | "스레드"
  | "당근"
  | "검색"
  | "Play 스토어 검색"
  | "직접 입력과 QR"
  | "AI 서비스"
  | "다른 SNS"
  | "다른 사이트"
  | "알 수 없음";

/** 화면에 늘어놓는 순서 */
export const CHANNELS: Channel[] = [
  "인스타그램",
  "영어 인스타그램",
  "틱톡",
  "유튜브",
  "스레드",
  "당근",
  "검색",
  "Play 스토어 검색",
  "직접 입력과 QR",
  "AI 서비스",
  "다른 SNS",
  "다른 사이트",
  "알 수 없음",
];

/**
 * 우리 팀이 개발하며 들어온 방문. 방문과 전환율을 부풀리니 모든 합계에서 뺀다.
 * localhost(개발 서버), vercel.com/*.vercel.app(배포 미리보기), github.com(PR 링크), tagassistant(GA 설정 확인).
 * 앞으로는 GA4 관리 > 데이터 스트림 > 내부 트래픽 정의로 막는 게 정석이지만, 이미 쌓인 기록은 여기서 거른다
 */
export function isInternal(source: string): boolean {
  const s = source.toLowerCase();
  return (
    s.startsWith("localhost") ||
    s.startsWith("127.0.0.1") ||
    s === "vercel.com" ||
    s.endsWith(".vercel.app") ||
    s === "github.com" ||
    s === "tagassistant.google.com"
  );
}

/**
 * 인스타에서 온 방문인가.
 * - ig: 인스타가 프로필 링크에 스스로 붙이는 UTM(utm_source=ig, utm_medium=social, link_in_bio)
 * - instagram: 링크트리에 우리가 붙인 UTM, 그리고 l.instagram.com 같은 인스타 앱 안 브라우저
 * - linktr.ee: UTM 없이 링크트리를 거친 방문. 링크트리는 인스타 프로필에만 걸려 있다
 * facebook.com 은 넣지 않는다. 인스타 앱 안 브라우저일 수도 있지만 페이스북 글과 가를 수 없다
 */
export function fromInstagram(source: string): boolean {
  const s = source.toLowerCase();
  return s === "ig" || s.includes("instagram") || s === "linktr.ee";
}

/** 당근 키워드 광고를 눌러 온 방문인가. 광고 링크에 붙인 UTM 으로만 가른다. 비즈프로필 링크나 그냥 넘어온 방문은 광고비로 나누면 안 된다 */
export function fromDaangnKeywordAd(source: string, medium: string): boolean {
  return source.toLowerCase() === "daangn" && medium.toLowerCase() === "keyword";
}

/**
 * 당근에서 온 방문인가 (#207).
 * - daangn: 당근 키워드 광고(utm_medium=keyword)와 비즈프로필 홈페이지 링크(utm_medium=bizprofile)에 우리가 붙인 UTM
 * - daangn.com, karrotmarket.com, karrotwebview.com: UTM 없이 당근 웹과 당근 앱 안 화면에서 넘어온 방문
 * 예전엔 규칙이 없어 "다른 사이트"에 섞였다. 광고 보고서의 클릭과 맞춰 보려면 따로 봐야 한다
 */
export function fromDaangn(source: string): boolean {
  const s = source.toLowerCase();
  return s === "daangn" || /(^|\.)(daangn\.com|karrotmarket\.com|karrotwebview\.com)$/.test(s);
}

const SEARCH = /(^|\.)(google|naver|daum|bing|yahoo|duckduckgo|ecosia|baidu|yandex)(\.|$)/;
const AI = /(chatgpt\.com|openai\.com|perplexity\.ai|gemini\.google\.com|claude\.ai|copilot\.microsoft\.com|wrtn\.ai)$/;
const SOCIAL = /(^|\.)(facebook\.com|x\.com|t\.co|twitter\.com|kakao\.com|band\.us)$/;

/**
 * 따로 보는 SNS (#375). 예전엔 "다른 SNS"에 섞였다. 우리가 붙이는 꼬리표(tiktok, youtube, threads)와
 * 앱 안 브라우저에서 넘어온 주소를 같이 본다
 */
const TIKTOK = /^tiktok$|(^|\.)tiktok\.com$/;
const YOUTUBE = /^youtube$|(^|\.)(youtube\.com|youtu\.be)$/;
const THREADS = /^threads$|(^|\.)threads\.(net|com)$/;

/**
 * 영어 인스타 계정에서 온 방문인가 (#375). 영어 계정 링크는 캠페인 이름을 en- 으로 시작한다(UTM 규칙, docs/metrics-collection.md).
 * 인스타가 스스로 붙이는 꼬리표(ig)에는 계정이 없어 캠페인으로만 가른다
 */
export function englishCampaign(campaign: string | undefined): boolean {
  return !!campaign && campaign.toLowerCase().startsWith("en-");
}

/** 내부 방문(isInternal)은 먼저 걸러 낸 뒤에 부른다. campaign 이 없는 집계는 영어 인스타를 가르지 못해 인스타그램에 넣는다 */
export function channelOf(source: string, medium: string, campaign?: string): Channel {
  const s = source.toLowerCase();
  const m = medium.toLowerCase();
  if (fromInstagram(s)) return englishCampaign(campaign) ? "영어 인스타그램" : "인스타그램";
  if (TIKTOK.test(s)) return "틱톡";
  if (YOUTUBE.test(s)) return "유튜브";
  if (THREADS.test(s)) return "스레드";
  if (fromDaangn(s)) return "당근";
  // 행사 링크 QR(/q/<코드>, #171)은 매체를 qr 로 붙인다. 출처는 행사마다 달라 "다른 사이트"로 새지 않게 먼저 본다
  if (s === "(direct)" || m === "qr") return "직접 입력과 QR";
  if (s === "(not set)" || s === "") return "알 수 없음";
  // 앱 첫 실행에만 나온다: Play 스토어 안에서 찾아 설치한 사람(GA4 firstUserSource google-play, 매체 organic)
  if (s === "google-play" || /(^|\.)apps\.apple\.com$/.test(s)) return "Play 스토어 검색";
  if (m === "ai-assistant" || AI.test(s)) return "AI 서비스";
  if (m === "organic" || SEARCH.test(s) || s.includes("search.naver")) return "검색";
  if (m === "social" || SOCIAL.test(s)) return "다른 SNS";
  return "다른 사이트";
}
