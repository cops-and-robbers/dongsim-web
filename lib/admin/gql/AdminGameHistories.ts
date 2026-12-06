import { graphql } from "react-relay";

// 지난 게임 기록. BE PR #151 계약. 모드(gameMode)와 감염 시각(infectedAt)은 BE v4.6.0(#379)
export const AdminGameHistoriesQuery = graphql`
  query AdminGameHistories(
    $page: Int
    $size: Int
    $endReason: GameEndReason
    $gameMode: GameMode
    $sortDirection: SortDirection
  ) {
    adminGameHistories(
      page: $page
      size: $size
      endReason: $endReason
      gameMode: $gameMode
      sortDirection: $sortDirection
    ) {
      content {
        id
        gameId
        roundNumber
        winnerTeam
        endReason
        totalPoliceCount
        totalRobberCount
        arrestedRobberCount
        totalArrestCount
        durationSeconds
        areaType
        createdAt
        startedAt
        endedAt
        gameMode
        isEventGame
        hostUserId
        participants {
          userId
          nickname
          team
          status
          infectedAt
        }
      }
      totalElements
      totalPages
      page
      size
    }
  }
`;
