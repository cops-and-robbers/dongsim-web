/**
 * 어드민 문의함의 값과 규칙 (docs/admin-ui.md "문의"). 서버와 화면이 같이 쓴다.
 * 메일은 Cloudflare Email Worker(workers/inbox)가 읽어 /api/inbox 로 보낸다.
 */

export type Attachment = { name: string; type: string; size: number };

export type Mail = {
  id: number;
  messageId: string;
  fromAddress: string;
  fromName: string;
  toAddress: string;
  subject: string;
  body: string;
  attachments: Attachment[];
  receivedAt: string;
  doneBy: string | null;
  doneAt: string | null;
};

export type Inbox = { mails: Mail[]; writable: boolean };
export type Tab = "waiting" | "done" | "all";

/** Worker 가 보내는 값. 메일 하나에 한 번 온다 */
export type Incoming = {
  messageId: string;
  fromAddress: string;
  fromName: string;
  toAddress: string;
  subject: string;
  body: string;
  attachments: Attachment[];
  receivedAt: string;
};

// 본문이 아주 긴 메일(뉴스레터, 긴 답장 인용)도 표 한 칸이 커지지 않게 자른다. 원본은 Gmail 에 있다
export const BODY_MAX = 20_000;
const SHORT_MAX = 500;
const ATTACHMENTS_MAX = 20;

const text = (v: unknown, max = SHORT_MAX) => (typeof v === "string" ? v.slice(0, max) : "");

/** Worker 가 보낸 값을 확인한다. 빠진 칸이 있으면 null */
export function readIncoming(raw: unknown): Incoming | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const messageId = text(o.messageId);
  const fromAddress = text(o.fromAddress).trim().toLowerCase();
  const toAddress = text(o.toAddress).trim().toLowerCase();
  if (!messageId || !fromAddress.includes("@") || !toAddress.includes("@")) return null;
  const at = typeof o.receivedAt === "string" ? new Date(o.receivedAt) : null;
  const attachments = (Array.isArray(o.attachments) ? o.attachments : []).slice(0, ATTACHMENTS_MAX).map((a) => {
    const x = (a ?? {}) as Record<string, unknown>;
    return { name: text(x.name, 200), type: text(x.type, 100), size: typeof x.size === "number" && x.size >= 0 ? Math.round(x.size) : 0 };
  });
  return {
    messageId,
    fromAddress,
    fromName: text(o.fromName, 200).trim(),
    toAddress,
    subject: text(o.subject).trim(),
    body: text(o.body, BODY_MAX),
    attachments,
    receivedAt: at && !Number.isNaN(at.getTime()) ? at.toISOString() : new Date().toISOString(),
  };
}

export const isDone = (m: Mail) => m.doneAt !== null;

/** 처리 대기는 오래된 것부터(먼저 온 문의에 먼저 답한다), 끝남과 전체는 최근 것부터 */
export function listFor(tab: Tab, mails: Mail[]): Mail[] {
  const picked = tab === "all" ? mails : mails.filter((m) => (tab === "done" ? isDone(m) : !isDone(m)));
  const sorted = [...picked].sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));
  return tab === "waiting" ? sorted.reverse() : sorted;
}

export const waitingCount = (mails: Mail[]) => mails.filter((m) => !isDone(m)).length;

// 답장 메일 아래 붙는 이전 메일 인용이 시작되는 줄. Gmail, 네이버, 아웃룩 모양을 본다
const QUOTE_START = [/^On .+ wrote:\s*$/i, /^\d{4}년 .+(작성|보냄|wrote):?\s*$/, /^-{2,}\s*(Original Message|원본 메일|Forwarded message|전달된 메시지)/i, /^-{5,}\s*$/, /^(보낸 사람|From)\s*:/i];

/** 본문을 새로 쓴 부분과 이전 메일 인용으로 나눈다. 인용이 없으면 quoted 는 빈 문자열 */
export function splitQuoted(body: string): { main: string; quoted: string } {
  const lines = body.replace(/\r\n/g, "\n").split("\n");
  let at = lines.findIndex((l, i) => i > 0 && QUOTE_START.some((re) => re.test(l.trim())));
  if (at < 0) {
    // 인용 머리줄 없이 > 로만 이어진 꼬리
    let tail = lines.length;
    while (tail > 0 && (lines[tail - 1].startsWith(">") || !lines[tail - 1].trim())) tail--;
    at = tail < lines.length && lines.slice(tail).some((l) => l.startsWith(">")) ? tail : -1;
  }
  if (at <= 0) return { main: body.trim(), quoted: "" };
  const main = lines.slice(0, at).join("\n").trim();
  return main ? { main, quoted: lines.slice(at).join("\n").trim() } : { main: body.trim(), quoted: "" };
}

/** 이만큼 지나면 처리 대기에서 눈에 띄게 한다. 하루 안에 답하는 걸 기준으로 잡았다 */
export const LATE_HOURS = 24;
export const isLate = (m: Mail, now = Date.now()) => !isDone(m) && now - new Date(m.receivedAt).getTime() >= LATE_HOURS * 3_600_000;

/** 문의가 넘어가는 Gmail. 답장은 여기서 쓴다(Cloudflare Email Routing 규칙과 같은 주소) */
export const FORWARD_ACCOUNT = "copsnro66ers@gmail.com";

/** 이 메일을 경도 Gmail 에서 바로 연다. 여러 계정에 로그인했어도 authuser 로 그 계정을 고른다 */
export const gmailLink = (m: Pick<Mail, "messageId">) =>
  `https://mail.google.com/mail/?authuser=${encodeURIComponent(FORWARD_ACCOUNT)}#search/${encodeURIComponent(`rfc822msgid:${m.messageId.replace(/^<|>$/g, "")}`)}`;

export function sizeText(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)}KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)}MB`;
}
