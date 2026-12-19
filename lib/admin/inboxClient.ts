// 어드민 화면에서 문의함을 부른다. 토큰이 만료됐으면 한 번 재발급하고 다시 묻는다(reviewsClient 와 같은 방식).
import { getAccessToken } from "@/lib/admin/auth/tokens";
import { reissue } from "@/lib/admin/auth/session";
import type { Inbox, Mail } from "@/lib/inbox/model";

const API = "/api/admin/inbox";

async function send(url: string, init: RequestInit = {}): Promise<Response> {
  const go = () => fetch(url, { ...init, headers: { Authorization: `Bearer ${getAccessToken() ?? ""}`, ...(init.body ? { "Content-Type": "application/json" } : {}) }, cache: "no-store" });
  const res = await go();
  if (res.status === 401 && (await reissue())) return go();
  return res;
}

async function json<T>(res: Response, fallback: string): Promise<T> {
  const body = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(body.error ?? fallback);
  return body;
}

export async function fetchInbox(): Promise<Inbox> {
  return json<Inbox>(await send(API), "문의를 불러오지 못했어요. 잠시 뒤 다시 확인해 주세요.");
}

export async function fetchInboxWaiting(): Promise<number> {
  return (await json<{ waiting: number }>(await send(`${API}?count=1`), "")).waiting;
}

const patch = async (id: number, action: "done" | "reopen") => (await json<{ mail: Mail }>(await send(API, { method: "PATCH", body: JSON.stringify({ id, action }) }), "처리 상태를 바꾸지 못했어요. 잠시 뒤 다시 시도해 주세요.")).mail;

export const markDone = (id: number) => patch(id, "done");
export const reopen = (id: number) => patch(id, "reopen");
