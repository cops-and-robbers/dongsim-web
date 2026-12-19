import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { readIncoming } from "@/lib/inbox/model";
import { saveMail } from "@/lib/inbox/server";

/**
 * 문의 메일 받기 (#400, docs/admin-ui.md "문의").
 *
 * help@copsandrobbers.app 으로 온 메일을 Cloudflare Email Worker(workers/inbox)가 읽어 여기로 보낸다.
 * 공개 주소라 시크릿(INBOX_SECRET)으로 막고, 헤더로만 받는다. 같은 값을 Worker 시크릿에도 둔다.
 * 실패하면 500 이라 Worker 로그에 남는다. 메일 원본은 이미 Gmail 로 갔다.
 */

function authorized(req: Request): boolean {
  const secret = process.env.INBOX_SECRET;
  const given = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!secret || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: Request): Promise<NextResponse> {
  if (!authorized(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const mail = readIncoming(await req.json().catch(() => null));
  if (!mail) return NextResponse.json({ error: "bad mail" }, { status: 400 });
  try {
    await saveMail(mail);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[inbox] 저장", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "save failed" }, { status: 500 });
  }
}
