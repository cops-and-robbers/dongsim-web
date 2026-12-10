import { graphql } from "react-relay";

// 개요에서 1분마다 읽는 지금 상태 (#381). 백엔드는 물은 칸만 계산해서(BE #263) DB 조회 하나로 끝난다.
// AdminDashboard 와 같은 레코드에 쓰여, 받으면 개요의 진행 중 게임 수가 바로 바뀐다
export const AdminDashboardLiveQuery = graphql`
  query AdminDashboardLive {
    adminDashboard {
      inProgressGameCount
    }
  }
`;
