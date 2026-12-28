import { graphql } from "react-relay";

// 유저 목록의 최근 판(BE #274)과 총 판수(BE #287). 운영 서버에 아직 없을 수 있어 목록(AdminUsers)과 나눠서 같은 조건으로 묻는다.
// 서버는 목록의 유저를 한 번에 묶어 찾는다(playCountries 와 같은 방식)
export const AdminUsersRecentQuery = graphql`
  query AdminUsersRecent(
    $page: Int
    $size: Int
    $nickname: String
    $socialType: SocialType
    $sortDirection: SortDirection
  ) {
    adminUsers(
      page: $page
      size: $size
      nickname: $nickname
      socialType: $socialType
      sortDirection: $sortDirection
    ) {
      content {
        id
        recentGame {
          ...RecentGame_game
        }
        gameCount
      }
    }
  }
`;
