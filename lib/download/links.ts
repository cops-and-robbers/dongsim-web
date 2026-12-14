/**
 * 행사 링크: 짧은 주소 /q/<코드> 와 QR (#171).
 *
 * 어드민에서 링크를 등록하면 /q/<코드> 가 등록된 꼬리표를 붙여 고른 페이지로 보낸다.
 * 기본은 /download 다. 기기를 보고 스토어로 넘기면서 꼬리표를 Play referrer 와 App Store 캠페인 토큰으로 이어 준다(campaign.ts, #144).
 * 스레드 글처럼 사이트를 먼저 보여 줄 링크는 홈이나 온라인 게임 소개를 언어별로 고른다(#386).
 * 그 페이지들의 스토어 버튼은 꼬리표를 스토어로 넘기지 않아서, Android 첫 실행은 다운로드 링크만 센다(countsInstalls).
 *
 * 등록할 때 여기서 미리 막는 것
 * - 꼬리표 글자: /download 가 받는 글자(영문, 숫자, - _ .)가 아니면 거기서 조용히 버려진다
 * - App Store 캠페인 토큰: 출처-캠페인-구분을 이어 30자에서 자른다. 넘으면 다른 링크와 같은 토큰이 될 수 있다
 * - 코드: 주소에 그대로 들어가니 소문자, 숫자, 하이픈만. 짧을수록 QR 점이 성기어 멀리서도 잘 읽힌다
 *
 * 이 파일은 node --test 로 바로 돌리므로 다른 모듈을 부르지 않는다. 그래서 campaign.ts 의 규칙을 그대로 옮겨 적었다
 * (같은지는 links.test.mjs 가 campaign.ts 와 견줘 확인한다).
 */

/** campaign.ts 의 SAFE 와 같다 */
const SAFE = /^[A-Za-z0-9_.-]{1,64}$/;
/** campaign.ts 의 APPSTORE_CT_MAX 와 같다 */
const CT_MAX = 30;
/** 2~24자, 소문자와 숫자로 시작하고 끝난다. 마이그레이션 0012 의 검사와 같다 */
const CODE = /^[a-z0-9][a-z0-9-]{0,22}[a-z0-9]$/;
const MAX_LABEL = 40;

/**
 * 보낼 곳 (#386). 마이그레이션 0034 의 검사와 같다. download 가 기본이라 그 전에 만든 링크는 지금처럼 간다.
 * download 와 홈 말고는 사이트 위쪽 메뉴(lib/i18n/chrome.ts nav)와 같은 페이지다. 세 언어 모두 같은 주소에 있다
 */
export const TARGETS = ["download", "home", "game", "demo", "online", "blog", "team"] as const;
export type LinkTarget = (typeof TARGETS)[number];
export const LOCALES = ["ko", "en", "ja"] as const;
export type LinkLocale = (typeof LOCALES)[number];
const isTarget = (v: string): v is LinkTarget => (TARGETS as readonly string[]).includes(v);
const isLocale = (v: string): v is LinkLocale => (LOCALES as readonly string[]).includes(v);

/** 언어별 페이지가 있는 곳인가. /download 는 열리자마자 스토어로 넘겨서 언어가 없다 */
export const hasLocale = (target: LinkTarget): boolean => target !== "download";
/**
 * 이 링크로 와서 Play 로 설치한 기기를 셀 수 있나. /download 만 꼬리표를 Play referrer 로 넘긴다.
 * 홈과 메뉴 페이지의 스토어 버튼은 꼬리표 없이 스토어로 가서, 그 설치는 이 링크로 잡히지 않는다
 */
export const countsInstalls = (target: LinkTarget): boolean => target === "download";

export type LinkFields = {
  code: string;
  label: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string | null;
  event_id: number | null;
  target: LinkTarget;
  locale: LinkLocale;
};

export type MetricsLink = {
  id: number;
  code: string;
  label: string;
  source: string;
  medium: string;
  campaign: string;
  content: string | null;
  eventId: number | null;
  target: LinkTarget;
  locale: LinkLocale;
  createdAt: string;
};

/**
 * 읽을 칸. 칸 이름을 적지 않고 전부 읽는다. 0033(target, locale) 전에 배포돼도 /q/<코드> 가 깨지지 않게,
 * 없는 칸은 toLink 가 기본값(download, ko)으로 채운다
 */
export const LINK_COLUMNS = "*";

export function toLink(row: Record<string, unknown>): MetricsLink {
  return {
    id: Number(row.id),
    code: String(row.code),
    label: String(row.label),
    source: String(row.utm_source),
    medium: String(row.utm_medium),
    campaign: String(row.utm_campaign),
    content: row.utm_content == null ? null : String(row.utm_content),
    eventId: row.event_id == null ? null : Number(row.event_id),
    target: isTarget(String(row.target)) ? (row.target as LinkTarget) : "download",
    locale: isLocale(String(row.locale)) ? (row.locale as LinkLocale) : "ko",
    createdAt: String(row.created_at),
  };
}

export const isCode = (v: string): boolean => CODE.test(v);

/** App Store 캠페인 토큰. campaign.ts 의 appStoreCampaignToken 과 같은 규칙(자르기 전 길이를 보려고 자르지 않는다) */
export function campaignToken(source: string, campaign: string, content: string | null): string {
  return [source, campaign, content].filter(Boolean).join("-");
}

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/**
 * 몸통을 DB 칸으로. 틀린 값은 사람이 고칠 수 있는 말로 돌려준다. partial 이면 온 칸만 본다.
 * 꼬리표 하나를 고칠 때도 토큰 길이는 세 칸을 합쳐 봐야 해서, current(지금 저장된 값)를 받아 합쳐 본다
 */
export function linkFieldsOf(
  body: Record<string, unknown>,
  partial: boolean,
  current?: Pick<LinkFields, "utm_source" | "utm_campaign" | "utm_content">,
): Partial<LinkFields> | string {
  const out: Partial<LinkFields> = {};
  if (!partial || "code" in body) {
    const code = text(body.code).toLowerCase();
    if (!isCode(code)) return "주소 코드는 소문자, 숫자, 하이픈으로 2자에서 24자까지 적어 주세요.";
    out.code = code;
  }
  if (!partial || "label" in body) {
    const label = text(body.label);
    if (!label) return "링크 이름을 적어 주세요.";
    if (label.length > MAX_LABEL) return `링크 이름은 ${MAX_LABEL}자까지 적을 수 있어요.`;
    out.label = label;
  }
  const tags = [
    ["source", "utm_source", "출처를", "출처는"],
    ["medium", "utm_medium", "매체를", "매체는"],
    ["campaign", "utm_campaign", "캠페인을", "캠페인은"],
  ] as const;
  for (const [key, col, object, topic] of tags) {
    if (partial && !(key in body)) continue;
    const v = text(body[key]) || (key === "medium" ? "qr" : "");
    if (!v) return `${object} 적어 주세요.`;
    if (!SAFE.test(v)) return `${topic} 영문, 숫자, 하이픈(-), 밑줄(_), 마침표(.)만 써 주세요.`;
    out[col] = v;
  }
  if (!partial || "content" in body) {
    const v = text(body.content);
    if (v && !SAFE.test(v)) return "구분은 영문, 숫자, 하이픈(-), 밑줄(_), 마침표(.)만 써 주세요.";
    out.utm_content = v || null;
  }
  if (!partial || "eventId" in body) {
    const v = body.eventId;
    if (v === null || v === undefined || v === "") out.event_id = null;
    else if (Number.isInteger(Number(v)) && Number(v) > 0) out.event_id = Number(v);
    else return "연결할 일정을 다시 골라 주세요.";
  }
  // 보낼 곳과 언어. 새로 만들 때 기본값(download, ko)이면 넣지 않는다. 0033 전에도 다운로드 링크는 만들 수 있게
  if ("target" in body) {
    const v = text(body.target);
    if (!isTarget(v)) return "보낼 곳을 다시 골라 주세요.";
    if (partial || v !== "download") out.target = v;
  }
  if ("locale" in body) {
    const v = text(body.locale);
    if (!isLocale(v)) return "언어를 다시 골라 주세요.";
    if (partial || v !== "ko") out.locale = v;
  }
  const source = out.utm_source ?? current?.utm_source ?? "";
  const campaign = out.utm_campaign ?? current?.utm_campaign ?? "";
  const content = out.utm_content !== undefined ? out.utm_content : (current?.utm_content ?? null);
  if (source && campaign && campaignToken(source, campaign, content).length > CT_MAX) {
    return `출처, 캠페인, 구분을 합쳐 ${CT_MAX - 2}자 안으로 줄여 주세요. App Store 가 그보다 긴 이름은 잘라요.`;
  }
  return out;
}

/** 보낼 곳의 주소(꼬리표 없이). 한국어는 접두사가 없고, 영어와 일본어는 /en, /ja 아래에 같은 페이지가 있다 */
export function pagePath(target: LinkTarget, locale: LinkLocale): string {
  if (target === "download") return "/download";
  const prefix = locale === "ko" ? "" : `/${locale}`;
  if (target === "home") return prefix || "/";
  return `${prefix}/${target}`;
}

/** /q/<코드> 가 보낼 곳. 꼬리표 순서는 campaign.ts 의 UTM_KEYS 와 같다 */
export function linkPath(
  link: Pick<MetricsLink, "source" | "medium" | "campaign" | "content"> & Partial<Pick<MetricsLink, "target" | "locale">>,
): string {
  const q = new URLSearchParams();
  q.set("utm_source", link.source);
  q.set("utm_medium", link.medium);
  q.set("utm_campaign", link.campaign);
  if (link.content) q.set("utm_content", link.content);
  return `${pagePath(link.target ?? "download", link.locale ?? "ko")}?${q.toString()}`;
}

/** 보낼 곳을 정하지 않은 예전 호출. 다운로드로 보낸다 */
export const downloadPath = (link: Pick<MetricsLink, "source" | "medium" | "campaign" | "content">): string => linkPath(link);

/** 링크별 결과를 찾는 열쇠. GA4 키(출처|매체|캠페인)와 같은 모양, 대소문자는 GA4 가 그대로 두므로 그대로 비교한다 */
export const linkKey = (l: { source: string; medium: string; campaign: string }) => `${l.source}|${l.medium}|${l.campaign}`;

export type LinkResult = { visits: number; storeMoves: number; androidFirstOpens: number };

/**
 * 기간 합에서 링크의 꼬리표와 같은 줄만 더한다. 화면이 이미 받은 캠페인 표를 그대로 쓴다.
 * - 방문: 사이트 세션(webCampaigns). 구분(content)이 달라도 같은 링크다
 * - 스토어로 이동: 다운로드 버튼과 /download 로 넘어간 수(downloadCampaigns)
 * - Android 첫 실행: Play referrer 로 갈린 앱 신규 사용자(appCampaigns). iOS 는 앱이 어느 링크로 왔는지 모른다
 */
export function linkResult(
  link: { source: string; medium: string; campaign: string },
  d: {
    webCampaigns: { source: string; medium: string; campaign: string; sessions: number }[];
    appCampaigns: { source: string; medium: string; campaign: string; sessions: number }[];
    downloadCampaigns: { source: string; medium: string; campaign: string; clicks: number }[];
  },
): LinkResult {
  const k = linkKey(link);
  const sum = <T,>(rows: T[], pick: (r: T) => number, keyOf: (r: T) => string) => rows.reduce((n, r) => (keyOf(r) === k ? n + pick(r) : n), 0);
  return {
    visits: sum(d.webCampaigns, (r) => r.sessions, linkKey),
    storeMoves: sum(d.downloadCampaigns, (r) => r.clicks, linkKey),
    androidFirstOpens: sum(d.appCampaigns, (r) => r.sessions, linkKey),
  };
}

/**
 * 비개발자도 고르기만 하면 되게 꼬리표와 코드를 자동으로 짓는다 (#171).
 * 붙일 곳(출처)은 정해 둔 목록에서 고르고, 캠페인은 일정에서 만든다. 영어를 적을 일이 없다.
 */
export const PLACES = [
  { source: "booth", label: "부스", medium: "qr" },
  { source: "poster", label: "포스터", medium: "qr" },
  { source: "flyer", label: "전단지", medium: "qr" },
  { source: "banner", label: "현수막", medium: "qr" },
  { source: "blog", label: "블로그", medium: "qr" },
  // SNS 글에 거는 링크(#386). 매체 social, 출처는 유입 채널이 따로 보는 이름(channels.ts)
  { source: "threads", label: "스레드", medium: "social" },
  { source: "instagram", label: "인스타그램", medium: "social" },
  { source: "etc", label: "기타", medium: "qr" },
] as const;

/** 고른 곳의 매체. 목록에 없으면 qr */
export const mediumOf = (source: string): string => PLACES.find((p) => p.source === source)?.medium ?? "qr";

/** 헷갈리는 글자(0 o 1 l i)를 뺀 소문자와 숫자. 포스터를 보고 손으로 칠 때 틀리지 않게 */
const CODE_CHARS = "abcdefghjkmnpqrstuvwxyz23456789";

export function randomCode(random: () => number = Math.random, length = 5): string {
  let s = "";
  for (let i = 0; i < length; i++) s += CODE_CHARS[Math.floor(random() * CODE_CHARS.length)];
  return s;
}

/**
 * 캠페인 이름. 일정이 있으면 날짜와 일정 번호(같은 날 행사가 둘이어도 갈리게), 없으면 오늘 날짜로.
 * 예) ev-20261024-12, link-20261019. 같은 붙일 곳에 이미 같은 이름이 있으면 -2, -3 을 붙인다(결과가 섞이지 않게)
 * 영어, 일본어 페이지로 보내면 en-, ja- 를 앞에 붙인다. 영어 인스타 방문은 캠페인이 en- 으로 시작하는지로 가른다(#375)
 */
export function autoCampaign(
  event: { id: number; day: string } | null,
  today: string,
  source: string,
  taken: { source: string; medium: string; campaign: string }[],
  medium = "qr",
  lang: LinkLocale = "ko",
): string {
  const day = event ? `ev-${event.day.replaceAll("-", "")}-${event.id}` : `link-${today.replaceAll("-", "")}`;
  const base = lang === "ko" ? day : `${lang}-${day}`;
  const used = new Set(taken.filter((t) => t.source === source && t.medium === medium).map((t) => t.campaign));
  if (!used.has(base)) return base;
  for (let n = 2; ; n++) if (!used.has(`${base}-${n}`)) return `${base}-${n}`;
}

/** 이미 쓰는 코드를 피해 새 코드를 고른다 */
export function freshCode(taken: string[], random: () => number = Math.random): string {
  const used = new Set(taken);
  for (;;) {
    const c = randomCode(random);
    if (!used.has(c)) return c;
  }
}
