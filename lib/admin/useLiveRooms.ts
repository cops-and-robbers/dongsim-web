"use client";

import { useEffect, useState } from "react";
import { fetchQuery, useRelayEnvironment } from "react-relay";
import type { AdminGamesPlaceNames } from "@/__generated__/AdminGamesPlaceNames.graphql";
import type { AdminLiveRooms } from "@/__generated__/AdminLiveRooms.graphql";
import { AdminGamesPlaceNamesQuery } from "@/lib/admin/gql/AdminGamesPlaceNames";
import { AdminLiveRoomsQuery } from "@/lib/admin/gql/AdminLiveRooms";
import { needsPlace, type PlaceMemo } from "@/lib/admin/liveRoomsPlan";
import { mayHaveMissed, roomsInterval, roundEnded } from "@/lib/admin/refreshPlan";
import { useLiveRefresh } from "@/lib/admin/useLiveRefresh";

export type LiveRoomPerson = { userId: string; nickname: string; team: string | null | undefined; status: string; isHost: boolean };

export type LiveRoom = {
  id: string;
  inviteCode: string;
  live: boolean;
  /** 게임 모드(경찰과 도둑, 술래잡기, 좀비). #379 */
  gameMode: string;
  isEventGame: boolean;
  maxParticipants: number;
  participantCount: number;
  roundNumber: number;
  createdAt: string;
  startedAt: string | null;
  people: LiveRoomPerson[];
  placeName: string | null;
  /** 플레이 구역의 국가(BE #241). 모르면 null */
  countryCode: string | null;
};

// 방은 하루 평균 4.6개만 만들어진다(10/13~11/8). 한 번에 열린 방이 이보다 많을 일은 거의 없어 쪽을 넘기지 않는다
const MAX_ROOMS = 50;

/* 게임 목록과 유저 목록이 같은 값을 나눠 쓴다(화면을 옮겨도 다시 묻지 않는다). 탭을 닫으면 사라지는 메모리 값이다 */
const places = new Map<string, PlaceMemo>();

/**
 * 지금 열린 방 (#315). 게임 목록 맨 위와, 유저 목록의 "지금 게임 중" 표시에 같이 쓴다.
 * 목록 한 번에 명단과 시작 시각까지 온다(BE #262). 예전에는 방마다 상세(AdminGame)를 더 읽었다(#369).
 * 서버가 끝난 판을 다시 대기 중으로 돌리고 빈 방은 지우므로, 남는 상태는 대기 중과 진행 중뿐이다
 *
 * 언제 다시 읽을지도 여기서 정한다(#381, lib/admin/refreshPlan.ts). 열린 방이 있으면 30초, 없으면 5분마다 읽고,
 * 게임 중인 방이 있으면 입력이 없어도 멈추지 않는다(행사에서는 손대지 않고 지켜본다).
 * doneKey 는 판이 끝난 것을 알았을 때와 오래 쉬다 읽었을 때만 올라간다. 끝난 판 목록은 이 값이 바뀔 때만 다시 읽는다
 */
export function useLiveRooms() {
  const environment = useRelayEnvironment();
  const [state, setState] = useState<{ rooms: LiveRoom[]; status: "loading" | "ready" | "error"; syncedAt: number | null; doneKey: number }>({
    rooms: [],
    status: "loading",
    syncedAt: null,
    doneKey: 0,
  });
  const refreshKey = useLiveRefresh(roomsInterval(state.status === "ready" ? state.rooms.length : null), { always: state.rooms.some((r) => r.live) });

  useEffect(() => {
    let alive = true;
    const vars = { page: 0, size: MAX_ROOMS, sortDirection: "DESC" as const };
    (async () => {
      const list = await fetchQuery<AdminLiveRooms>(environment, AdminLiveRoomsQuery, vars, { fetchPolicy: "network-only" }).toPromise();
      const open = (list?.adminGames.content ?? []).filter((g) => g.status === "WAITING" || g.status === "IN_PROGRESS");
      // 동네 이름은 바뀌지 않아 한 번 찾으면 다시 묻지 않는다. 실패하면 비워 둔다
      if (open.some((g) => needsPlace(places.get(g.id)))) {
        await fetchQuery<AdminGamesPlaceNames>(environment, AdminGamesPlaceNamesQuery, vars, { fetchPolicy: "network-only" })
          .toPromise()
          .then((d) => {
            for (const g of d?.adminGames.content ?? []) {
              const before = places.get(g.id);
              places.set(g.id, { name: g.placeName ?? null, country: g.countryCode ?? null, tries: (before?.tries ?? 0) + 1 });
            }
          })
          .catch(() => {});
      }
      const rooms: LiveRoom[] = open.map((g) => {
        const place = places.get(g.id);
        return {
          id: g.id,
          inviteCode: g.inviteCode,
          live: g.status === "IN_PROGRESS",
          gameMode: g.gameMode,
          isEventGame: g.isEventGame,
          maxParticipants: g.maxParticipants,
          participantCount: g.participants.length,
          roundNumber: g.roundNumber,
          createdAt: g.createdAt,
          startedAt: g.startedAt ?? null,
          people: g.participants.map((p) => ({ userId: p.userId, nickname: p.nickname, team: p.team, status: p.status, isHost: p.isHost })),
          placeName: place?.name ?? null,
          countryCode: place?.country ?? null,
        };
      });
      // 게임 중인 방을 위로, 같은 상태끼리는 최근에 만든 방을 위로
      rooms.sort((a, b) => Number(b.live) - Number(a.live) || b.createdAt.localeCompare(a.createdAt));
      return rooms;
    })().then(
      (rooms) => {
        if (!alive) return;
        const now = Date.now();
        setState((s) => ({
          rooms,
          status: "ready",
          syncedAt: now,
          doneKey: s.syncedAt !== null && (roundEnded(s.rooms, rooms) || mayHaveMissed(s.syncedAt, now)) ? s.doneKey + 1 : s.doneKey,
        }));
      },
      () => alive && setState((s) => ({ ...s, status: s.syncedAt ? s.status : "error" })),
    );
    return () => {
      alive = false;
    };
  }, [environment, refreshKey]);

  return state;
}

/** 회원 번호로 지금 들어가 있는 방을 찾는다. 한 사람이 두 방에 있을 수는 없다(서버가 막는다) */
export function roomsByUser(rooms: readonly LiveRoom[]): Map<string, { room: LiveRoom; person: LiveRoomPerson }> {
  const map = new Map<string, { room: LiveRoom; person: LiveRoomPerson }>();
  for (const room of rooms) for (const person of room.people) map.set(person.userId, { room, person });
  return map;
}
