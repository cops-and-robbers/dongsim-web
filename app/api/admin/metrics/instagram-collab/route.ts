import { NextResponse } from "next/server";
import { checkAdmin } from "@/lib/admin/server/checkAdmin";
import { db } from "@/lib/metrics/db";

/**
 * 게시물을 두 계정에 함께 올렸는지 켜고 끈다. 지표 화면의 게시물 상세가 쓴다.
 *
 * 인스타는 공동 게시물을 올린 계정의 목록에만 준다. 상대 계정의 목록(collaborative_media)은
 * 페이스북 로그인 연결에서만 열려서, 지금 연결(인스타그램 로그인)로는 사람이 표시해야 한다.
 *
 * PUT { id, collab }
 */
export async function PUT(req: Request): Promise<NextResponse> {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return NextResponse.json({ error: "로그인이 필요해요." }, { status: 401 });
  const admin = await checkAdmin(token);
  if (admin === "expired") return NextResponse.json({ error: "로그인이 필요해요." }, { status: 401 });
  if (admin === "denied") return NextResponse.json({ error: "어드민만 바꿀 수 있어요." }, { status: 403 });

  const body = (await req.json().catch(() => ({}))) as { id?: unknown; collab?: unknown };
  if (typeof body.id !== "string" || !/^\d{1,30}$/.test(body.id) || typeof body.collab !== "boolean") {
    return NextResponse.json({ error: "게시물을 다시 골라 주세요." }, { status: 400 });
  }
  const { data, error } = await db().from("instagram_media").update({ collab: body.collab }).eq("id", body.id).select("id");
  if (error) {
    const missing = /collab|schema cache/i.test(error.message);
    return NextResponse.json({ error: missing ? "아직 저장할 수 없어요. 0037 마이그레이션을 실행해 주세요." : "저장하지 못했어요. 다시 시도해 주세요." }, { status: missing ? 503 : 500 });
  }
  if (!data?.length) return NextResponse.json({ error: "게시물을 찾지 못했어요." }, { status: 404 });
  return new NextResponse(null, { status: 204 });
}
