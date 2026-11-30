import { NextResponse } from "next/server";
import { readServerStatus } from "@/lib/admin/server/grafana";
import { guard, noStore } from "@/lib/event/adminApi";
import { isRangeKey } from "@/lib/admin/serverStatus";

/**
 * 어드민 "서버" 화면 (docs/admin-ui.md "서버"). 그라파나의 경고 상태, 지금 값, 고른 기간 추이와 경로별 요청, 4주 이용 흐름,
 * 최근 30일 경고 기록을 한 번에 돌려준다. 부분마다 따로 실패할 수 있어서 실패한 칸만 errors 에 적는다.
 * 그라파나 토큰은 이 경로 뒤에서만 쓰고 화면으로 내려보내지 않는다
 */
export const maxDuration = 30;

export async function GET(req: Request): Promise<NextResponse> {
  const checked = await guard(req);
  if (checked instanceof NextResponse) return checked;
  // ?fresh=1 은 새로고침 버튼. 캐시를 건너뛰고 그라파나에 바로 묻는다
  const params = new URL(req.url).searchParams;
  const fresh = params.get("fresh") === "1";
  // 기간은 정해 둔 넷 중 하나만 받는다(조회문에 그대로 들어가지 않게)
  const raw = params.get("range");
  const range = isRangeKey(raw) ? raw : "24h";
  return NextResponse.json(await readServerStatus(range, fresh), noStore);
}
