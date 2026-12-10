// 어드민이 값을 언제 다시 읽을지 정하는 규칙 (#381). 화면과 시험(refreshPlan.test.mjs)이 같이 쓴다. 그래서 "@/" 경로를 쓰지 않는다.
// 값마다 바뀌는 때가 다르다. 방 상태는 앱에서 수시로 바뀌고, 끝난 판과 집계는 판이 끝날 때만 바뀐다.
// 전부 같은 주기로 읽으면 열어 두기만 해도 운영 백엔드에 요청이 쌓인다. 설계는 docs/admin-ui.md "다시 읽는 때"

/** 이만큼 입력이 없으면 자리를 비운 것으로 보고 다시 읽기를 멈춘다 */
export const IDLE_AFTER_MS = 5 * 60_000;
export const isIdle = (lastInputAt: number, now: number) => now - lastInputAt >= IDLE_AFTER_MS;

/** 바뀔 일이 드문 값의 주기. 판이 끝난 것을 놓쳤을 때를 대비한 바닥값이기도 하다 */
export const SLOW_MS = 5 * 60_000;

/** 방 목록. 방은 하루에 몇 개만 만들어져서, 열린 방이 없으면 드물게 읽는다. 아직 모르면(null) 있는 것으로 본다 */
export const roomsInterval = (openRooms: number | null) => (openRooms === 0 ? SLOW_MS : 30_000);

/** 방 상세. 대기 중에는 사람이 들어오고 곧 시작해서 자주, 게임 중에는 잡힐 때와 끝날 때만 바뀐다 */
export const roomInterval = (status: string | null | undefined) => (status === "WAITING" ? 15_000 : 30_000);

/** 유저 상세. 방에 있는 사람은 상태가 바뀌고, 방에 없는 사람은 들어갈 때만 바뀐다 */
export const userInterval = (inRoom: boolean) => (inRoom ? 30_000 : SLOW_MS);

export type RoomMark = { id: string; live: boolean; roundNumber: number };

/** 두 번 읽는 사이에 판이 끝났나. 게임 중이던 방이 대기로 돌아갔거나 사라졌거나, 라운드 번호가 바뀌었으면 끝난 것이다 */
export function roundEnded(before: readonly RoomMark[], after: readonly RoomMark[]): boolean {
  const now = new Map(after.map((r) => [r.id, r]));
  for (const b of before) {
    const a = now.get(b.id);
    if (!a) {
      if (b.live) return true;
      continue;
    }
    if (a.roundNumber !== b.roundNumber || (b.live && !a.live)) return true;
  }
  return false;
}

/** 지난번에 읽은 지 오래됐으면(쉬다 돌아옴, 드문 주기) 그 사이 시작해서 끝난 판이 있을 수 있다 */
export const mayHaveMissed = (lastReadAt: number, now: number) => now - lastReadAt > 90_000;

/** 구역이 같은 동안 같은 값. 동네 이름은 구역이 바뀔 때만 다시 묻는다 */
export const areaKey = (area: unknown) => (area == null ? "" : JSON.stringify(area));

/** 유저가 들어가 있는 방과 그 상태. 바뀌면 판이 끝났거나 방을 옮긴 것이라 게임 기록을 다시 읽는다 */
export const participationKey = (room: { gameId: string; status: string } | null | undefined) => (room ? `${room.gameId}:${room.status}` : "");
