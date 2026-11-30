// 지금 방 목록(useLiveRooms)이 방 상세를 언제 다시 읽을지 정하는 규칙. 화면과 시험(liveRoomsPlan.test.mjs)이 같이 쓴다.
// 그래서 "@/" 경로를 쓰지 않는다. 근거는 docs/admin-ui.md "지금 방 목록이 백엔드를 덜 부르게"
//
// 방 목록 요약에는 명단이 없어서 방마다 상세를 더 읽는다. 예전에는 30초마다 열린 방 전부를 다시 읽어서,
// 끝난 판이 대기 중으로 돌아가 남는 방이 쌓이면 바뀐 게 없어도 매번 수십 개를 읽었다(2026-11 운영 요청의 절반 가까이).
// 이제 목록의 요약이 바뀐 방과 진행 중인 방만 다시 읽는다

export type RoomSummary = { id: string; status: string; participantCount: number; roundNumber: number };
export type DetailMemo = { sig: string; at: number };

/** 진행 중인 방은 명단의 상태(체포, 탈옥)가 요약을 바꾸지 않고도 바뀐다. 그래서 이 간격마다 다시 읽는다 */
export const LIVE_DETAIL_MS = 30_000;
/** 대기 중인 방도 이따금은 다시 읽는다(요약에 안 잡히는 변화, 예: 방장 교체) */
export const IDLE_DETAIL_MS = 10 * 60_000;

/** 요약에서 명단이 바뀌었을 수 있다는 신호. 상태, 인원, 라운드 중 하나라도 바뀌면 다시 읽는다 */
export const sigOf = (r: RoomSummary) => `${r.status}|${r.participantCount}|${r.roundNumber}`;

export function needsDetail(r: RoomSummary, memo: DetailMemo | undefined, now: number): boolean {
  if (!memo || memo.sig !== sigOf(r)) return true;
  const every = r.status === "IN_PROGRESS" ? LIVE_DETAIL_MS : IDLE_DETAIL_MS;
  // 다시 읽기 주기(30초)와 딱 맞으면 한 번 건너뛸 수 있어 1초 여유를 둔다
  return now - memo.at >= every - 1_000;
}

export type PlaceMemo = { name: string | null; country: string | null; tries: number };
/** 동네 이름은 처음 보는 곳을 한 번에 몇 곳씩만 찾아서 몇 번 더 물어야 채워진다. 그래도 없으면(해외 바다, 주소 없음) 그만 묻는다 */
export const PLACE_TRIES = 3;

export const needsPlace = (memo: PlaceMemo | undefined) => !memo || (memo.name === null && memo.country === null && memo.tries < PLACE_TRIES);
