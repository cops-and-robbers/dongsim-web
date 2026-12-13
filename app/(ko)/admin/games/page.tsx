"use client";

import { useCallback, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { GameEndReason, GameMode } from "@/__generated__/AdminGameHistories.graphql";
import QueryBoundary from "@/components/admin/QueryBoundary";
import { GAME_FILTERS, GameList, MODE_FILTERS, type GameTab } from "@/components/admin/games/GameList";
import { HistoryPanel } from "@/components/admin/games/HistoryPanel";
import { GamesTable } from "@/components/admin/games/GamesTable";
import { useListView } from "@/components/admin/ListViewProvider";
import { RoomPanel } from "@/components/admin/games/RoomPanel";
import { DetailState, PanelSkeleton, setSameScreenUrl } from "@/components/admin/split/SplitParts";
import { SplitView } from "@/components/admin/split/SplitView";
import { useLiveRooms } from "@/lib/admin/useLiveRooms";

// 방 상세와 판 상세는 memo 로 감싸 있어서, 그릴 때마다 새 함수를 넘기면 방 목록을 받을 때마다 따라 그린다(#392)
const userHref = (userId: string) => `/admin/users?u=${userId}`;

// 게임 (#315, docs/admin-ui.md "유저와 게임 두 칸 화면"). 끝난 판과 지금 방을 두 탭으로 보고 오른쪽에서 연다(#323).
// 탭, 거르기(끝난 이유 ?f=, 모드 ?m=), 고른 방과 판을 주소(?tab=, ?room=, ?h=)에 남겨 새로 고치거나 링크로 보내도 같은 화면이 열린다.
export default function GamesPage() {
  const pathname = usePathname();
  const params = useSearchParams();
  const f = params.get("f");
  const filter = (GAME_FILTERS.some((x) => x === f) ? f : "") as GameEndReason | "";
  const m = params.get("m");
  const mode = (MODE_FILTERS.some((x) => x.value === m) ? m : "") as GameMode | "";
  const room = params.get("room");
  const history = room ? null : params.get("h");
  // 탭을 적지 않은 방 링크(유저 상세의 "○○ 방에서 게임 중")는 방이 보이는 지금 방 탭으로 연다
  const t = params.get("tab");
  const tab: GameTab = t === "rooms" || (t === null && room) ? "rooms" : "done";

  const hrefWith = useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(patch)) {
        if (v === null || v === "") next.delete(k);
        else next.set(k, v);
      }
      const q = next.toString();
      return q ? `${pathname}?${q}` : pathname;
    },
    [params, pathname],
  );

  // 방 상태는 앱에서 바뀌어 화면을 보는 동안 새로 받는다(주기는 lib/admin/useLiveRooms.ts). 끝난 판 첫 쪽은 판이 끝난 것을 알았을 때만 다시 읽어 새 판을 붙인다(#381)
  const rooms = useLiveRooms();
  const live = rooms.doneKey;

  // 표로 보기를 고른 사람은 표로 본다(docs/admin-ui.md "목록 보기 고르기"). 다른 화면의 "이 방 보기"(?room=, ?h=)로
  // 들어오면 표에는 옆 칸이 없으니 그 방이나 판을 전체 화면으로 연다
  const { view } = useListView();
  const router = useRouter();
  const full = view !== "table" ? null : room ? `/admin/games/${room}` : history ? `/admin/games/history/${history}` : null;
  useEffect(() => {
    if (full) router.replace(full);
  }, [full, router]);
  if (full) return null;
  if (view === "table") return <GamesTable rooms={rooms.rooms} roomsReady={rooms.status !== "loading"} refreshKey={live} />;

  return (
    <SplitView
      listLabel="게임 목록"
      detailLabel="게임 상세"
      selectionKey={room ? `room-${room}` : history ? `h-${history}` : null}
      closeHref={hrefWith({ room: null, h: null })}
      list={
        <GameList
          tab={tab}
          // 탭과 거르기는 서버를 다녀오지 않고 주소만 바꿔 누르는 즉시 바뀐다(#325)
          onTab={(v) => setSameScreenUrl(hrefWith({ tab: v === "rooms" ? "rooms" : room ? "done" : null }))}
          filter={filter}
          onFilter={(v) => setSameScreenUrl(hrefWith({ f: v || null }))}
          mode={mode}
          onMode={(v) => setSameScreenUrl(hrefWith({ m: v || null }))}
          rooms={rooms.rooms}
          roomsReady={rooms.status !== "loading"}
          syncedAt={rooms.syncedAt}
          refreshKey={live}
          selected={{ room, history }}
          roomHref={(id) => hrefWith({ room: id, h: null })}
          historyHref={(id) => hrefWith({ h: id, room: null })}
        />
      }
      detail={
        room ? (
          <QueryBoundary key={`room-${room}`} pending={<PanelSkeleton />}>
            <RoomPanel id={room} userHref={userHref} />
          </QueryBoundary>
        ) : history ? (
          <QueryBoundary key={`h-${history}`} pending={<PanelSkeleton />}>
            <HistoryPanel id={history} userHref={userHref} />
          </QueryBoundary>
        ) : (
          <DetailState
            title={tab === "rooms" ? "왼쪽에서 방을 골라 주세요" : "왼쪽에서 판을 골라 주세요"}
            body={tab === "rooms" ? "게임 중인 방이 위에, 대기 중인 방이 아래에 있어요." : "끝난 판은 날짜별로 이어져요. 지금 열린 방은 \"지금 방\"에 있어요."}
          />
        )
      }
    />
  );
}
