/**
 * 어드민 문의함의 저장과 읽기 (docs/admin-ui.md "문의"). 서버 전용이다.
 */
import { db } from "@/lib/metrics/db";
import type { Attachment, Incoming, Inbox, Mail } from "./model";

const TABLE = "inbox_mails";
const COLUMNS = "id,message_id,from_address,from_name,to_address,subject,body,attachments,received_at,done_by,done_at";
// 문의가 하루 몇 건이라 최근 300건이면 충분하다. 더 쌓이면 쪽 넘기기를 붙인다
const LIST_MAX = 300;

type Row = { id: number; message_id: string; from_address: string; from_name: string; to_address: string; subject: string; body: string; attachments: Attachment[] | null; received_at: string; done_by: string | null; done_at: string | null };

const toMail = (r: Row): Mail => ({ id: r.id, messageId: r.message_id, fromAddress: r.from_address, fromName: r.from_name, toAddress: r.to_address, subject: r.subject, body: r.body, attachments: r.attachments ?? [], receivedAt: r.received_at, doneBy: r.done_by, doneAt: r.done_at });

/** Worker 가 보낸 메일을 쌓는다. 같은 메일이 두 번 오면(재시도) 처음 것을 둔다 */
export async function saveMail(m: Incoming): Promise<void> {
  const { error } = await db()
    .from(TABLE)
    .upsert(
      { message_id: m.messageId, from_address: m.fromAddress, from_name: m.fromName, to_address: m.toAddress, subject: m.subject, body: m.body, attachments: m.attachments, received_at: m.receivedAt },
      { onConflict: "message_id", ignoreDuplicates: true },
    );
  if (error) throw new Error(error.message);
}

export async function inbox(): Promise<Inbox> {
  const { data, error } = await db().from(TABLE).select(COLUMNS).order("received_at", { ascending: false }).limit(LIST_MAX);
  if (error) throw new Error(error.message);
  return { mails: ((data ?? []) as Row[]).map(toMail), writable: process.env.VERCEL_ENV === "production" };
}

/** 메뉴 숫자. 본문은 읽지 않고 개수만 받는다. 못 세면 null */
export async function waitingTotal(): Promise<number | null> {
  const { count, error } = await db().from(TABLE).select("id", { count: "exact", head: true }).is("done_at", null);
  return error ? null : (count ?? 0);
}

async function update(id: number, values: { done_by: string | null; done_at: string | null }): Promise<Mail> {
  const { data, error } = await db().from(TABLE).update(values).eq("id", id).select(COLUMNS).single();
  if (error) throw new Error(error.message);
  return toMail(data as Row);
}

export const markDone = (id: number, by: string) => update(id, { done_by: by, done_at: new Date().toISOString() });
export const reopenMail = (id: number) => update(id, { done_by: null, done_at: null });
