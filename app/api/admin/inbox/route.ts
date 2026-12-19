import { NextResponse } from "next/server";
import { actorName } from "@/lib/admin/server/remoteConfig";
import { guard, noStore } from "@/lib/event/adminApi";
import { inbox, markDone, reopenMail, waitingTotal } from "@/lib/inbox/server";

/**
 * 어드민 문의함 (#400, docs/admin-ui.md "문의").
 *
 * GET   문의 목록. ?count=1 이면 처리 대기 수만          Inbox | { waiting }
 * PATCH { id, action: "done" | "reopen" }               { mail }
 */

const bad = (error: string) => NextResponse.json({ error }, { status: 400 });

export async function GET(req: Request): Promise<NextResponse> {
  const checked = await guard(req);
  if (checked instanceof NextResponse) return checked;
  if (new URL(req.url).searchParams.get("count") === "1") {
    // 못 세면 0 대신 오류를 돌려 메뉴가 마지막 숫자를 그대로 두게 한다
    const waiting = await waitingTotal();
    return waiting === null ? NextResponse.json({ error: "문의 수를 확인하지 못했어요. 잠시 뒤 다시 확인해 주세요." }, { status: 502 }) : NextResponse.json({ waiting }, noStore);
  }
  try {
    return NextResponse.json(await inbox(), noStore);
  } catch (e) {
    console.error("[inbox] 읽기", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "문의를 불러오지 못했어요. 잠시 뒤 다시 확인해 주세요." }, { status: 502 });
  }
}

export async function PATCH(req: Request): Promise<NextResponse> {
  const checked = await guard(req);
  if (checked instanceof NextResponse) return checked;
  if (process.env.VERCEL_ENV !== "production") return NextResponse.json({ error: "운영 어드민에서만 처리 상태를 바꿀 수 있어요." }, { status: 403 });
  const { id, action } = (await req.json().catch(() => ({}))) as { id?: unknown; action?: unknown };
  if (typeof id !== "number" || !Number.isInteger(id)) return bad("문의를 찾지 못했어요. 목록을 다시 확인해 주세요.");
  if (action !== "done" && action !== "reopen") return bad("처리 상태를 바꿀 수 없어요.");
  try {
    const mail = action === "done" ? await markDone(id, await actorName(checked.token)) : await reopenMail(id);
    return NextResponse.json({ mail }, noStore);
  } catch (e) {
    console.error("[inbox] 저장", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "처리 상태를 바꾸지 못했어요. 잠시 뒤 다시 시도해 주세요." }, { status: 502 });
  }
}
