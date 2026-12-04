import { graphql } from "react-relay";

// 대시보드(개요) 집계. PR #141 계약.
// 백엔드는 물은 칸만 계산한다(BE #263). 처리 대기 수는 메뉴와 같은 값을 usePendingCounts 에서 나눠 쓰니 여기서 묻지 않는다(#369)
export const AdminDashboardQuery = graphql`
  query AdminDashboard {
    adminDashboard {
      todayGameCount
      weeklyGameCount
      inProgressGameCount
      totalUserCount
      todayNewUserCount
      averageGameDurationSeconds
      endReasonDistribution {
        endReason
        count
      }
      winRateByTeam {
        policeWinRate
        robberWinRate
      }
    }
  }
`;
