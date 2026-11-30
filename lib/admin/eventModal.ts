// 어드민 "앱 설정 > 행사 모달"이 다루는 Remote Config 값 home_event_modal(JSON 글자 하나).
// 앱(cops-and-robbers-FE #730)의 home_event_modal_model.dart, home_event_link.dart 가 읽는 규칙을 그대로 옮겼다.
// 앱은 틀린 값을 오류 없이 넘겨 모달이나 버튼을 말없이 숨긴다. 그래서 화면과 서버가 저장 전에 여기서 막는다.
// 화면, 서버 경로, 목 데이터가 함께 쓰는 순수 함수만 둔다. 설계와 근거는 docs/admin-ui.md "앱 설정 > 행사 모달"

export const EVENT_MODAL_KEY = "home_event_modal";

export const EVENT_STYLES = ["card", "poster", "full"] as const;
export type EventStyle = (typeof EVENT_STYLES)[number];
export const EVENT_POSITIONS = ["center", "bottom"] as const;
export type EventPosition = (typeof EVENT_POSITIONS)[number];
export const EVENT_RATIOS = ["16:9", "4:5", "1:1"] as const;
export type EventRatio = (typeof EVENT_RATIOS)[number];
export const EVENT_DISMISS = ["forever", "today", "none"] as const;
export type EventDismiss = (typeof EVENT_DISMISS)[number];
export const EVENT_LANGS = ["ko", "en", "ja"] as const;
export type EventLang = (typeof EVENT_LANGS)[number];

export const RATIO_VALUE: Record<EventRatio, number> = { "16:9": 16 / 9, "4:5": 4 / 5, "1:1": 1 };

/** 그림형과 꽉 찬 그림은 세로 4:5 하나만 쓴다. 고를 게 늘면 디자이너가 맞출 크기도 늘어난다 */
export const ratioFor = (style: EventStyle, cardRatio: EventRatio): EventRatio => (style === "card" ? cardRatio : "4:5");

// ── 문구 ──
// 한 곳에서 길이를 정한다. 모달 폭(393 화면에서 좌우 36씩 뺀 321, 안쪽 24씩 뺀 273)에 글자 크기로 들어가는 만큼이다.
// 영어, 일본어도 같은 수로 센다. 영어는 글자가 좁아 더 들어가고, 일본어는 한국어와 폭이 비슷하다

export const EVENT_TEXT_KEYS = ["badge", "title", "body", "button"] as const;
export type EventTextKey = (typeof EVENT_TEXT_KEYS)[number];
export const EVENT_TEXT: Record<EventTextKey, { label: string; max: number; lines: number }> = {
  badge: { label: "제목 위 짧은 글", max: 20, lines: 1 },
  title: { label: "제목", max: 24, lines: 1 },
  body: { label: "설명", max: 60, lines: 2 },
  button: { label: "버튼 글자", max: 12, lines: 1 },
};

export type LocalizedText = Partial<Record<EventLang, string>>;
export type TextForm = Record<EventLang, string>;
const emptyText = (): TextForm => ({ ko: "", en: "", ja: "" });

/** 앱의 LocalizedText.resolve 와 같다. 사용자 언어 → 영어 → 한국어. 모두 없으면 빈 글자(그 줄을 숨긴다) */
export const resolveText = (text: LocalizedText, lang: EventLang) => text[lang] || text.en || text.ko || "";

// ── 버튼이 여는 곳 ──
// 앱의 HomeEventLink.inAppPaths 와 같아야 한다. 경로를 치게 하지 않고 이름으로 고르게 해 틀린 경로를 만들 수 없다

export const EVENT_DESTINATIONS = [
  { value: "none", label: "없음" },
  { value: "community", label: "커뮤니티", path: "/community" },
  { value: "post", label: "모집글" },
  { value: "community-create", label: "글쓰기", path: "/community/create" },
  { value: "notices", label: "공지", path: "/home/notices" },
  { value: "create-session", label: "방 만들기", path: "/home/create-session" },
  { value: "home", label: "홈", path: "/home" },
  { value: "mypage", label: "마이페이지", path: "/mypage" },
  { value: "credits", label: "크레딧", path: "/mypage/credits" },
  { value: "web", label: "웹 주소" },
] as const;
export type EventDestination = (typeof EVENT_DESTINATIONS)[number]["value"];

const IN_APP_PATHS: readonly string[] = EVENT_DESTINATIONS.flatMap((d) => ("path" in d ? [d.path] : []));

const isHttps = (url: string) => {
  try {
    const { protocol, hostname } = new URL(url);
    return protocol === "https:" && hostname.includes(".");
  } catch {
    return false;
  }
};

/** 앱이 버튼으로 열어 주는 값인가. 앱의 HomeEventLink.tryParse 가 null 이 아닌 경우와 같다 */
export function isAllowedLink(raw: string) {
  const link = raw.trim();
  if (!link) return false;
  if (/^[a-z][a-z0-9+.-]*:/i.test(link)) {
    try {
      const { protocol, hostname } = new URL(link);
      return protocol === "https:" && hostname.length > 0;
    } catch {
      return false;
    }
  }
  if (!link.startsWith("/")) return false;
  const segments = link.split(/[?#]/)[0].split("/").filter(Boolean);
  if (IN_APP_PATHS.includes(`/${segments.join("/")}`)) return true;
  return segments.length === 2 && segments[0] === "community" && /^\d+$/.test(segments[1]) && Number(segments[1]) > 0;
}

/** 저장된 주소를 고르기 칸으로 되돌린다. 모르는 값은 "없음"(앱도 그 버튼을 숨긴다) */
function destinationOf(link: string): { destination: EventDestination; postId: string; webUrl: string } {
  const none = { destination: "none" as EventDestination, postId: "", webUrl: "" };
  if (!isAllowedLink(link)) return none;
  const trimmed = link.trim();
  if (!trimmed.startsWith("/")) return { ...none, destination: "web", webUrl: trimmed };
  const path = `/${trimmed.split(/[?#]/)[0].split("/").filter(Boolean).join("/")}`;
  const known = EVENT_DESTINATIONS.find((d) => "path" in d && d.path === path);
  if (known) return { ...none, destination: known.value };
  return { ...none, destination: "post", postId: path.split("/")[2] };
}

function linkOf(form: Pick<EventModalForm, "destination" | "postId" | "webUrl">) {
  if (form.destination === "none") return "";
  if (form.destination === "post") return `/community/${form.postId}`;
  if (form.destination === "web") return form.webUrl;
  const found = EVENT_DESTINATIONS.find((d) => d.value === form.destination);
  return found && "path" in found ? found.path : "";
}

// ── 화면이 다루는 모양 ──

/** 한국 시간 날짜와 시각. 비우면 그쪽 기간이 열려 있다 */
export type KstDateTime = { date: string; time: string };

export type EventModalForm = {
  on: boolean;
  /** 저장된 행사의 id. 화면에 칸으로 보이지 않는다. 새 행사면 "" */
  id: string;
  style: EventStyle;
  position: EventPosition;
  /** 카드형에서 고른 비율. 그림형, 꽉 찬 그림은 ratioFor 가 4:5 로 바꾼다 */
  cardRatio: EventRatio;
  imageUrl: string;
  text: Record<EventTextKey, TextForm>;
  destination: EventDestination;
  postId: string;
  webUrl: string;
  dismiss: EventDismiss;
  from: KstDateTime | null;
  until: KstDateTime | null;
};

export const emptyEventModalForm = (): EventModalForm => ({
  on: false,
  id: "",
  style: "card",
  position: "center",
  cardRatio: "16:9",
  imageUrl: "",
  text: { badge: emptyText(), title: emptyText(), body: emptyText(), button: emptyText() },
  destination: "none",
  postId: "",
  webUrl: "",
  dismiss: "forever",
  from: null,
  until: null,
});

const pick = <T extends string>(values: readonly T[], raw: unknown, fallback: T): T => (values.includes(raw as T) ? (raw as T) : fallback);

const readText = (raw: unknown): TextForm => {
  const text = emptyText();
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    for (const lang of EVENT_LANGS) {
      const value = (raw as Record<string, unknown>)[lang];
      if (typeof value === "string") text[lang] = value.trim();
    }
  }
  return text;
};

const KST_OFFSET = 9 * 60 * 60_000;
const kstIso = (ms: number) => new Date(ms + KST_OFFSET).toISOString();

/** 저장된 시각을 한국 시간 날짜, 시각으로. 콘솔에서 다른 시간대로 적었어도 한국 시간으로 바꿔 읽는다 */
function readTime(raw: unknown): KstDateTime | null {
  if (typeof raw !== "string") return null;
  const ms = Date.parse(raw.trim());
  if (Number.isNaN(ms)) return null;
  const iso = kstIso(ms);
  return { date: iso.slice(0, 10), time: iso.slice(11, 16) };
}

const asObject = (raw: unknown) => (raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {});

/**
 * 저장된 값을 화면 칸으로 되돌린다. 빈 값이면 꺼진 새 행사다.
 * JSON 이 아니면 readable 이 false 다. 화면이 "앱이 읽지 못하는 값"이라고 알리고 새로 만들게 한다.
 */
export function parseEventModal(raw: string): { form: EventModalForm; readable: boolean } {
  const form = emptyEventModalForm();
  if (!raw.trim()) return { form, readable: true };
  let decoded: unknown;
  try {
    decoded = JSON.parse(raw);
  } catch {
    return { form, readable: false };
  }
  if (!decoded || typeof decoded !== "object" || Array.isArray(decoded)) return { form, readable: false };
  const json = decoded as Record<string, unknown>;
  const image = asObject(json.image);
  const button = asObject(json.button);
  const style = pick(EVENT_STYLES, json.style, "card");
  return {
    readable: true,
    form: {
      on: true,
      id: typeof json.id === "string" ? json.id.trim() : "",
      style,
      position: pick(EVENT_POSITIONS, json.position, "center"),
      cardRatio: style === "card" ? pick(EVENT_RATIOS, image.ratio, "16:9") : "16:9",
      imageUrl: typeof image.url === "string" ? image.url.trim() : "",
      text: { badge: readText(json.badge), title: readText(json.title), body: readText(json.body), button: readText(button.label) },
      ...destinationOf(typeof button.link === "string" ? button.link : ""),
      dismiss: pick(EVENT_DISMISS, json.dismiss, "forever"),
      from: readTime(json.from),
      until: readTime(json.until),
    },
  };
}

const textJson = (text: TextForm) => {
  const out: LocalizedText = {};
  for (const lang of EVENT_LANGS) if (text[lang].trim()) out[lang] = text[lang].trim();
  return Object.keys(out).length > 0 ? out : undefined;
};

const timeJson = (t: KstDateTime | null) => (t && t.date && t.time ? `${t.date}T${t.time}:00+09:00` : undefined);

/**
 * 이 모양에서 앱이 그리는 글 칸. 그림형, 꽉 찬 그림은 글을 그리지 않아 저장하지 않는다(글은 그림 안에 넣어 만든다).
 * 눌렀을 때 갈 곳이 없으면 버튼이 없으니 버튼 글자 칸도 뺀다
 */
export const textKeysFor = (style: EventStyle, destination: EventDestination = "none"): EventTextKey[] => {
  const keys: EventTextKey[] = style === "card" ? [...EVENT_TEXT_KEYS] : style === "full" ? ["button"] : [];
  return destination === "none" ? keys.filter((key) => key !== "button") : keys;
};

/**
 * 앱에 보낼 글자. 꺼져 있으면 빈 글자(앱은 모달을 띄우지 않는다).
 * 빈 칸은 빼서 앱이 그 줄을 숨기게 한다. id 는 부르는 쪽이 정해 넘긴다(새 행사면 새 id).
 */
export function buildEventModal(form: EventModalForm, id: string): string {
  if (!form.on) return "";
  const keys = textKeysFor(form.style, form.destination);
  const text = (key: EventTextKey) => (keys.includes(key) ? textJson(form.text[key]) : undefined);
  const link = linkOf(form);
  const json = {
    id,
    style: form.style,
    position: form.position,
    image: form.imageUrl ? { url: form.imageUrl, ratio: ratioFor(form.style, form.cardRatio) } : undefined,
    badge: text("badge"),
    title: text("title"),
    body: text("body"),
    button: link ? { label: text("button"), link } : undefined,
    dismiss: form.dismiss,
    from: timeJson(form.from),
    until: timeJson(form.until),
  };
  // undefined 칸은 JSON.stringify 가 뺀다
  return JSON.stringify(json);
}

// ── 예시 ──
// 빈 칸에서 시작하면 무엇을 적어야 할지 막막해서, 처음 띄울 때 예시로 채워 결과를 보면서 고치게 한다.
// 예시 그대로 나가면 안 되니 예시 문구가 남은 칸은 저장을 막는다(validateEventModal)

export const EVENT_EXAMPLE_TEXT: Record<EventTextKey, TextForm> = {
  badge: { ko: "크리스마스 이벤트", en: "Christmas event", ja: "クリスマスイベント" },
  title: { ko: "산타를 잡아라", en: "Catch Santa", ja: "サンタを捕まえよう" },
  body: {
    ko: "크리스마스에 산타 차림의 도둑이 나타나요.\n친구들과 함께 잡아 보세요.",
    en: "A thief in a Santa suit is here.\nCatch them with friends.",
    ja: "クリスマスにサンタ姿の泥棒が現れます。\n友だちと一緒に捕まえよう。",
  },
  button: { ko: "참여하러 가기", en: "Join now", ja: "参加する" },
};

const EXAMPLE_DAYS = 7;

/** 예시로 채운 칸. 오늘(한국 시간) 0시부터 7일 뒤 0시까지 띄우는 카드형. 그림은 올려야 해서 비워 둔다 */
export function exampleEventModalForm(nowMs: number): EventModalForm {
  const day = (offset: number) => kstIso(nowMs + offset * 24 * 60 * 60_000).slice(0, 10);
  const text = Object.fromEntries(EVENT_TEXT_KEYS.map((key) => [key, { ...EVENT_EXAMPLE_TEXT[key] }])) as Record<EventTextKey, TextForm>;
  return {
    ...emptyEventModalForm(),
    on: true,
    text,
    destination: "community",
    from: { date: day(0), time: "00:00" },
    until: { date: day(EXAMPLE_DAYS), time: "00:00" },
  };
}

/** 이 칸이 예시 문구 그대로인가 */
export const isExampleText = (key: EventTextKey, lang: EventLang, value: string) => value.trim() !== "" && value.trim() === EVENT_EXAMPLE_TEXT[key][lang].trim();

/**
 * 옆 폰에만 쓰는 예시 그림 주소. 그림을 아직 안 올렸을 때 그림 자리를 보여 주려고 넣는다.
 * 저장 값에는 들어가지 않고(buildEventModal 은 form.imageUrl 만 쓴다), 들어가도 서버가 우리 폴더 주소가 아니라 막는다.
 */
export const EVENT_EXAMPLE_IMAGE = "https://example.invalid/event-modal-example";

/**
 * 옆 폰에 그릴 값. 그림이 꼭 있어야 하는 모양(그림형, 꽉 찬 그림)인데 아직 안 올렸으면 예시 그림 자리를 넣는다.
 * 카드형은 그림 없이도 뜨니, 넣지 않아야 저장했을 때 모습(글만 있는 카드)과 같다
 */
export const previewEventModal = (form: EventModalForm, id: string) =>
  buildEventModal(form.imageUrl || form.style === "card" ? form : { ...form, imageUrl: EVENT_EXAMPLE_IMAGE }, id);

/** 새 행사 id. 한국 날짜와 짧은 무작위 글자. 닫은 기록이 이 값으로 남아, 바뀌면 닫았던 사람에게도 다시 뜬다 */
export function newEventId(nowMs: number, random: () => number = Math.random) {
  const date = kstIso(nowMs).slice(0, 10).replace(/-/g, "");
  const tail = Array.from({ length: 4 }, () => "abcdefghijkmnpqrstuvwxyz23456789"[Math.floor(random() * 32)]).join("");
  return `ev-${date}-${tail}`;
}

// ── 앱이 보는 모양 ──

export type AppEventModal = {
  id: string;
  style: EventStyle;
  position: EventPosition;
  imageUrl: string | null;
  ratio: EventRatio;
  badge: LocalizedText;
  title: LocalizedText;
  body: LocalizedText;
  button: { label: LocalizedText; link: string } | null;
  dismiss: EventDismiss;
  from: number | null;
  until: number | null;
};

const textOf = (raw: unknown): LocalizedText => {
  const out: LocalizedText = {};
  for (const [key, value] of Object.entries(asObject(raw))) {
    if ((EVENT_LANGS as readonly string[]).includes(key) && typeof value === "string" && value.trim()) out[key as EventLang] = value.trim();
  }
  return out;
};

const timeOf = (raw: unknown) => {
  if (typeof raw !== "string") return null;
  const ms = Date.parse(raw.trim());
  return Number.isNaN(ms) ? null : ms;
};

/**
 * 앱의 HomeEventModalModel.tryParse 와 같다. 앱이 띄우지 않는 값이면 null.
 * 옆 폰이 이 결과로 그리고, 서버는 null 이 되는 값을 받지 않는다.
 */
export function readForApp(raw: string): AppEventModal | null {
  if (!raw.trim()) return null;
  let decoded: unknown;
  try {
    decoded = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!decoded || typeof decoded !== "object" || Array.isArray(decoded)) return null;
  const json = decoded as Record<string, unknown>;
  if (typeof json.id !== "string" || !json.id.trim()) return null;
  const image = asObject(json.image);
  const buttonJson = json.button && typeof json.button === "object" && !Array.isArray(json.button) ? (json.button as Record<string, unknown>) : null;
  const link = buttonJson && typeof buttonJson.link === "string" && isAllowedLink(buttonJson.link) ? buttonJson.link.trim() : null;
  const imageUrl = typeof image.url === "string" && isHttps(image.url.trim()) ? image.url.trim() : null;
  const modal: AppEventModal = {
    id: json.id.trim(),
    style: pick(EVENT_STYLES, json.style, "card"),
    position: pick(EVENT_POSITIONS, json.position, "center"),
    imageUrl,
    ratio: pick(EVENT_RATIOS, image.ratio, "16:9"),
    badge: textOf(json.badge),
    title: textOf(json.title),
    body: textOf(json.body),
    button: buttonJson && link ? { label: textOf(buttonJson.label), link } : null,
    dismiss: pick(EVENT_DISMISS, json.dismiss, "forever"),
    from: timeOf(json.from),
    until: timeOf(json.until),
  };
  if (modal.style !== "card" && !modal.imageUrl) return null;
  if (!modal.imageUrl && Object.keys(modal.title).length === 0) return null;
  return modal;
}

/** 앱의 showsButton. 그림형은 그림 자체가 버튼이라 따로 그리지 않고, 버튼 글자가 비면 그리지 않는다 */
export const showsButton = (m: AppEventModal, lang: EventLang) => m.button !== null && m.style !== "poster" && resolveText(m.button.label, lang) !== "";

/** 앱의 카드 글 칸. 카드형에서 제목이나 설명이 있을 때만 칩, 제목, 설명, 버튼을 그린다 */
export const showsText = (m: AppEventModal, lang: EventLang) => m.style === "card" && (resolveText(m.title, lang) !== "" || resolveText(m.body, lang) !== "");

/** 기간 안인가. 시작은 포함, 끝은 빼고. 앱의 isActiveAt 과 같다 */
export const isActiveAt = (m: Pick<AppEventModal, "from" | "until">, nowMs: number) => (m.from === null || nowMs >= m.from) && (m.until === null || nowMs < m.until);

// ── 검사 ──

export type EventModalField = "image" | "destination" | "period" | `${EventTextKey}.${EventLang}`;
export type EventModalErrors = Partial<Record<EventModalField, string>>;

const atOf = (t: KstDateTime | null) => (t && t.date && t.time ? Date.parse(`${t.date}T${t.time}:00+09:00`) : null);

/**
 * 칸마다 틀린 까닭. 꺼져 있으면 볼 게 없다.
 * nowMs 를 주면 이미 끝난 기간도 막는다(화면). 서버는 시계가 다를 수 있어 넘기지 않는다.
 */
export const EXAMPLE_LEFT = "예시 문구예요. 행사에 맞게 바꿔 주세요.";

export function validateEventModal(form: EventModalForm, nowMs?: number): EventModalErrors {
  const errors: EventModalErrors = {};
  if (!form.on) return errors;
  const keys = textKeysFor(form.style, form.destination);
  const has = (key: EventTextKey) => keys.includes(key) && form.text[key].ko.trim() !== "";

  for (const key of keys) {
    const def = EVENT_TEXT[key];
    for (const lang of EVENT_LANGS) {
      const value = form.text[key][lang];
      const lines = value.split("\n");
      if (lines.length > def.lines) errors[`${key}.${lang}`] = `${def.lines}줄까지 쓸 수 있어요.`;
      else if (value.trim().length > def.max) errors[`${key}.${lang}`] = `${def.max}자까지 쓸 수 있어요.`;
      // 한국어는 다른 언어가 비었을 때 마지막으로 보이는 기본 문구라, 다른 언어만 채우면 한국어 사용자에게 빈 줄이 된다
      else if (lang !== "ko" && value.trim() && !form.text[key].ko.trim()) errors[`${key}.ko`] = "한국어 문구를 먼저 적어 주세요.";
      else if (isExampleText(key, lang, value)) errors[`${key}.${lang}`] = EXAMPLE_LEFT;
    }
  }

  if (form.imageUrl && !isHttps(form.imageUrl)) errors.image = "이 그림은 쓸 수 없어요. 새로 올려 주세요.";
  else if (form.style !== "card" && !form.imageUrl) errors.image = "이 모양을 쓰려면 그림을 올려 주세요.";
  else if (form.style === "card" && !form.imageUrl && !has("title") && !errors["title.ko"]) errors["title.ko"] = "그림 없이 띄우려면 제목을 적어 주세요.";

  if (form.destination === "post" && !/^[1-9]\d{0,9}$/.test(form.postId)) errors.destination = "모집글 번호를 숫자로 적어 주세요.";
  else if (form.destination === "web" && !isHttps(form.webUrl)) errors.destination = "웹 주소를 다시 확인해 주세요.";
  else if (form.destination !== "none" && form.style !== "poster") {
    // 버튼 글자가 없으면 앱은 버튼을 그리지 않는다. 고른 곳으로 갈 길이 없어진다
    if (!has("button") && !errors["button.ko"]) errors["button.ko"] = "버튼에 보일 글자를 적어 주세요.";
    // 카드형 버튼은 제목, 설명 아래에 붙어서 둘 다 비면 버튼도 사라진다
    else if (form.style === "card" && !has("title") && !has("body") && !errors["title.ko"]) errors["title.ko"] = "버튼을 띄우려면 제목이나 설명을 적어 주세요.";
  }
  // 칩도 같은 칸에 있어 제목, 설명이 없으면 함께 사라진다
  if (form.style === "card" && has("badge") && !has("title") && !has("body") && !errors["title.ko"]) errors["title.ko"] = "제목 위 짧은 글을 띄우려면 제목이나 설명을 적어 주세요.";

  const from = atOf(form.from);
  const until = atOf(form.until);
  if ((form.from && from === null) || (form.until && until === null)) errors.period = "날짜와 시각을 모두 골라 주세요.";
  else if (from !== null && until !== null && until <= from) errors.period = "끝나는 날짜와 시각을 시작보다 나중으로 골라 주세요.";
  else if (nowMs !== undefined && until !== null && until <= nowMs) errors.period = "끝나는 시각이 이미 지났어요. 다시 골라 주세요.";

  return errors;
}

/**
 * 서버와 목이 저장 전에 보는 한 줄. 빈 값(끄기)은 괜찮다.
 * 앱이 띄우지 못하는 값, 화면 규칙에 어긋나는 값(콘솔에서 고쳐 보낸 값 포함)이면 까닭을 돌려준다.
 */
export function eventModalError(raw: string): string | null {
  if (!raw) return null;
  const { form, readable } = parseEventModal(raw);
  if (!readable || !form.id) return "이 설정은 저장할 수 없어요. 행사 모달을 다시 만들어 주세요.";
  const first = Object.values(validateEventModal(form))[0];
  if (first) return first;
  if (!readForApp(raw)) return "이대로는 앱에 모달이 뜨지 않아요. 그림이나 제목을 확인해 주세요.";
  return null;
}

// ── 그림 ──

export const EVENT_MODAL_PREFIX = "event-modals/";
/** 홈을 열 때 받아 두고 띄운다. 배너와 같은 2MB 로 막는다 */
export const MAX_EVENT_MODAL_BYTES = 2 * 1024 * 1024;

/** 권장 크기. 모달 폭은 393 화면에서 321(아래 시트면 393)이라 3배 화면에서도 흐리지 않을 폭이다 */
export const EVENT_IMAGE_SIZE: Record<EventRatio, { width: number; height: number }> = {
  "16:9": { width: 1200, height: 675 },
  "4:5": { width: 1200, height: 1500 },
  "1:1": { width: 1200, height: 1200 },
};
const EVENT_MIN_WIDTH = 963; // 321 의 3배
const EVENT_RATIO_TOLERANCE = 0.03;

/** 우리 저장소의 event-modals 폴더 그림인가. 서버가 다른 주소를 앱에 내보내지 않게 확인한다 */
export const isOurEventModalUrl = (url: string, bucket: string) =>
  url.startsWith(`https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(EVENT_MODAL_PREFIX)}`);

/** 올린 그림이 고른 비율과 다르거나 작으면 까닭을 돌려준다. 올리는 걸 막지는 않는다(앱은 비율에 맞춰 잘라 채운다) */
export function checkEventImage(width: number, height: number, ratio: EventRatio) {
  const actual = width / height;
  const target = RATIO_VALUE[ratio];
  const size = `${width} × ${height}px`;
  const recommended = `${EVENT_IMAGE_SIZE[ratio].width} × ${EVENT_IMAGE_SIZE[ratio].height}px`;
  if (Math.abs(actual - target) / target > EVENT_RATIO_TOLERANCE) {
    return `이 그림은 ${size}예요. 앱에 띄우면 ${actual < target ? "위아래" : "좌우"}가 잘려요. ${ratio} 비율(${recommended})로 맞춰 주세요.`;
  }
  if (width < EVENT_MIN_WIDTH) return `이 그림은 ${size}예요. 앱에서 흐려 보일 수 있어요. 권장 크기는 ${recommended}예요.`;
  return null;
}
