import { graphql } from "react-relay";

// 유저의 총 판수(BE #287). 운영 서버에 아직 없을 수 있어 유저 상세(AdminUser)와 나눠서 묻는다.
export const AdminUserGameCountQuery = graphql`
  query AdminUserGameCount($id: ID!) {
    adminUser(id: $id) {
      id
      gameCount
    }
  }
`;
