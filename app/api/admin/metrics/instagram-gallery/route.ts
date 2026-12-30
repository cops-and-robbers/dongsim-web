import { NextResponse } from "next/server";
import { checkAdmin } from "@/lib/admin/server/checkAdmin";
import { db } from "@/lib/metrics/db";
import { accountOf } from "@/lib/metrics/instagram/accounts";
import { fetchGallery } from "@/lib/metrics/instagram/api";
import { readToken } from "@/lib/metrics/instagram/store";

/**
 * 인스타 계정 하나의 프로필 사진과 게시물 표지 그림 주소 (#145). 지표 화면의 인스타그램 탭이 연다.
 *
 * 인스타 이미지 주소(CDN)는 서명이 붙어 며칠 뒤 만료돼서 저장하지 않고, 탭을 열 때마다 받는다.
 * 게시물을 통째로 띄우는 임베드는 쓰지 않는다. 인스타 스크립트와 추적 쿠키가 같이 들어오고,
 * 좁은 창에서 레이아웃이 깨지거나 로그인 화면이 뜬다. 지표 화면에서 필요한 건 "어떤 게시물인지" 알아보는 것이다.
 * 수집기가 쓰는 인스타 토큰(metrics_tokens)을 서버에서만 쓰고, 브라우저에는 이미지 주소만 내려준다.
 *
 * GET ?account=ko|en
 */

export async function GET(req: Request): Promise<NextResponse> {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return NextResponse.json({ error: "로그인이 필요해요." }, { status: 401 });
  const admin = await checkAdmin(token);
  if (admin === "expired") return NextResponse.json({ error: "로그인이 필요해요." }, { status: 401 });
  if (admin === "denied") return NextResponse.json({ error: "어드민만 볼 수 있어요." }, { status: 403 });

  const account = accountOf(new URL(req.url).searchParams.get("account"));
  if (!account) return NextResponse.json({ error: "계정을 다시 골라 주세요." }, { status: 400 });

  try {
    const stored = await readToken(db(), account.provider);
    if (!stored) return NextResponse.json({ error: "인스타 토큰이 아직 없어요." }, { status: 503 });
    return NextResponse.json(await fetchGallery(stored.accessToken), { headers: { "Cache-Control": "private, max-age=3600" } });
  } catch {
    // 오류에는 토큰이 섞일 수 있어 그대로 넘기지 않는다
    return NextResponse.json({ error: "인스타에서 이미지를 못 받았어요." }, { status: 502 });
  }
}
