import { graphql } from "react-relay";

// 메뉴에 띄울 미처리 건수. 목록은 필요 없어 한 줄만 받고 전체 건수를 읽는다.
// 신고는 통합 신고에서 센다. adminDashboard.pendingReportCount 도 BE #263 부터 같은 값이지만,
// 개요를 다 계산하지 않고 건수만 묻는 이쪽이 가볍다
export const AdminPendingCountsQuery = graphql`
  query AdminPendingCounts {
    adminAllReports(page: 0, size: 1, status: PENDING) {
      totalElements
    }
    adminBugReports(page: 0, size: 1, status: PENDING) {
      totalElements
    }
  }
`;
