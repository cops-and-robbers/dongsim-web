// 지금 방 목록(useLiveRooms)이 동네 이름을 언제 다시 물을지 정하는 규칙. 화면과 시험(liveRoomsPlan.test.mjs)이 같이 쓴다.
// 그래서 "@/" 경로를 쓰지 않는다.
// 방 명단은 목록 한 번에 같이 와서(BE #262) 방마다 상세를 다시 읽는 규칙은 지웠다(#369)

export type PlaceMemo = { name: string | null; country: string | null; tries: number };
/** 동네 이름은 처음 보는 곳을 한 번에 몇 곳씩만 찾아서 몇 번 더 물어야 채워진다. 그래도 없으면(해외 바다, 주소 없음) 그만 묻는다 */
export const PLACE_TRIES = 3;

export const needsPlace = (memo: PlaceMemo | undefined) => !memo || (memo.name === null && memo.country === null && memo.tries < PLACE_TRIES);
