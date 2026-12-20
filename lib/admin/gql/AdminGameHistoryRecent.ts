import { graphql } from "react-relay";

// 지난 게임 참가자마다 그 사람의 최근 판(BE #274). 운영 서버에 아직 없을 수 있어 상세(AdminGameHistory)와 나눠서 묻는다.
// 최근 판은 사람마다 하나라 userId 로 본 쿼리의 줄과 짝짓는다(이벤트 게임에서 같은 사람이 두 줄이어도 같은 값)
export const AdminGameHistoryRecentQuery = graphql`
  query AdminGameHistoryRecent($id: ID!) {
    adminGameHistory(id: $id) {
      id
      participants {
        userId
        user {
          id
          recentGame {
            ...RecentGame_game
          }
        }
      }
    }
  }
`;
