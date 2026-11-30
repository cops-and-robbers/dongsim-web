/**
 * 어드민 액세스 토큰이 진짜 어드민 것인지 백엔드에 묻는다 (#109, #145).
 *
 * 서버 라우트가 시크릿이나 서비스 키를 쓰는 일을 대신해 줄 때, 요청한 사람이
 * 어드민인지 이걸로 확인한다. 백엔드 수정 없이 기존 것을 재사용한다 - 어드민 전용
 * GraphQL(__typename)을 그 토큰으로 호출해 보면, 토큰이 유효한지와 어드민인지가
 * 한 번에 검증된다. 일반 유저 토큰이면 백엔드가 거부한다.
 *
 * 결과는 셋이다. 토큰이 만료됐을 때(백엔드 401)를 "어드민 아님"과 섞으면, 화면은 403 을 받고
 * 재발급을 시도하지 않아 다시 로그인할 때까지 막힌다. 만료는 "expired" 로 돌려 라우트가 401 을 주게 한다.
 * 화면은 401 이면 한 번 재발급하고 다시 묻는다(lib/relay/environment.ts 와 같은 방식).
 *
 * 서버 전용이다. 브라우저 코드에서 부르지 않는다.
 */
export type AdminCheck = "ok" | "expired" | "denied";

/*
  확인 결과 기억. 어드민 서버 경로는 화면마다 30초~1분마다 불려서(개요, 서버, 온라인 게임 모니터링 등) 확인도 그만큼 나갔다.
  같은 토큰이 "어드민 맞음"이면 1분 동안은 다시 묻지 않는다. 만료와 거절은 기억하지 않는다(재발급 직후 바로 통과해야 한다).
  서버리스 함수 인스턴스마다 따로라 완벽하지 않지만, 한 사람이 보는 동안 같은 인스턴스로 이어지는 경우가 많다
*/
const OK_TTL_MS = 60_000;
const MAX_REMEMBERED = 200;
const okUntil = new Map<string, number>();

export async function checkAdmin(token: string): Promise<AdminCheck> {
  const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!apiBase) return "denied";
  const now = Date.now();
  if ((okUntil.get(token) ?? 0) > now) return "ok";

  try {
    const res = await fetch(`${apiBase}/graphql`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        // 백엔드는 /graphql 입구에서 토큰의 역할로 어드민인지 거른다(AdminInterceptor). 데이터는 필요 없어 __typename 만 묻는다.
        // 예전에는 adminDashboard 를 물었는데, 백엔드가 요청한 칸과 상관없이 대시보드 계산(DB 조회 11개)을 다 돌렸다
        query: "query AdminPing { __typename }",
        operationName: "AdminPing",
      }),
      cache: "no-store",
    });
    if (res.status === 401) return "expired";
    if (!res.ok) return "denied";
    const data = (await res.json()) as { errors?: unknown[] };
    if (data.errors) return "denied";
    if (okUntil.size >= MAX_REMEMBERED) okUntil.clear();
    okUntil.set(token, now + OK_TTL_MS);
    return "ok";
  } catch {
    return "denied";
  }
}
