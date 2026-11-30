// 어드민 화면에서 서버 상태 경로를 부른다. 토큰이 만료됐으면 한 번 재발급하고 다시 묻는다(webgameClient 와 같은 방식).
import { getAccessToken } from "@/lib/admin/auth/tokens";
import { reissue } from "@/lib/admin/auth/session";
import type { RangeKey, ServerStatus } from "@/lib/admin/serverStatus";

/** fresh 는 새로고침 버튼(캐시 건너뛰기). scenario 는 로컬 예시 값을 고르는 열쇠다(lib/admin-mock/server.ts). 운영에서는 붙이지 않는다 */
export async function fetchServerStatus({ fresh = false, scenario, range = "24h" }: { fresh?: boolean; scenario?: string | null; range?: RangeKey } = {}): Promise<ServerStatus> {
  const q = new URLSearchParams({ range });
  if (fresh) q.set("fresh", "1");
  if (scenario && process.env.NODE_ENV !== "production") q.set("scenario", scenario);
  const url = q.size ? `/api/admin/server?${q}` : "/api/admin/server";
  const send = () => fetch(url, { headers: { Authorization: `Bearer ${getAccessToken() ?? ""}` }, cache: "no-store" });
  let res = await send();
  if (res.status === 401 && (await reissue())) res = await send();
  const body = (await res.json().catch(() => ({}))) as ServerStatus & { error?: string };
  if (!res.ok) throw new Error(body.error ?? "잠시 뒤 다시 시도해 주세요.");
  return body;
}
