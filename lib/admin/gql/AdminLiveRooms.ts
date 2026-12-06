import { graphql } from "react-relay";

// 지금 방 목록(lib/admin/useLiveRooms.ts). 게임 목록 요약에 명단과 시작 시각이 같이 와서(BE #262)
// 방마다 상세를 더 읽지 않는다. 명단은 묻는 쿼리에서만 백엔드가 조회하니, 개요의 "최근 게임"이 쓰는 AdminGames 에는 넣지 않는다
export const AdminLiveRoomsQuery = graphql`
  query AdminLiveRooms(
    $page: Int
    $size: Int
    $sortDirection: SortDirection
  ) {
    adminGames(
      page: $page
      size: $size
      sortDirection: $sortDirection
    ) {
      content {
        id
        inviteCode
        status
        maxParticipants
        gameMode
        isEventGame
        participantCount
        roundNumber
        createdAt
        startedAt
        participants {
          userId
          nickname
          team
          status
          isHost
        }
      }
    }
  }
`;
