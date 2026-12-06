import { graphql } from "react-relay";

// 개요 "게임 모드" 카드(#379). 최근 끝난 판 한 쪽에서 모드와 이긴 팀만 읽는다.
// 개요의 다른 게임 값(adminDashboard)은 모드를 나누지 않아서 끝난 판 목록으로 센다. 한 쪽 최대가 100이다
export const AdminModeShareQuery = graphql`
  query AdminModeShare($size: Int) {
    adminGameHistories(page: 0, size: $size, sortDirection: DESC) {
      content {
        id
        gameMode
        winnerTeam
        isEventGame
      }
    }
  }
`;
