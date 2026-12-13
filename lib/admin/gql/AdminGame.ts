import { graphql } from "react-relay";

// 게임 상세 (참가자·결과·구역 포함).
export const AdminGameQuery = graphql`
  query AdminGame($id: ID!) {
    adminGame(id: $id) {
      id
      inviteCode
      status
      roundDurationMinutes
      locationRevealIntervalMinutes
      chaserWaitMinutes
      maxParticipants
      gameMode
      isEventGame
      createdAt
      startedAt
      participants {
        userId
        nickname
        team
        status
        isHost
      }
      result {
        winnerTeam
        endReason
        totalChaserCount
        totalRunnerCount
        arrestedRunnerCount
        durationSeconds
      }
      results {
        roundNumber
        winnerTeam
        endReason
        totalRunnerCount
        arrestedRunnerCount
        durationSeconds
        endedAt
      }
      area {
        areaType
        playgroundCenterLat
        playgroundCenterLng
        playgroundRadiusInMeters
        jailCenterLat
        jailCenterLng
        jailRadiusInMeters
        playgroundPolygon {
          latitude
          longitude
        }
        jailPolygon {
          latitude
          longitude
        }
      }
    }
  }
`;
