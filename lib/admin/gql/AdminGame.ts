import { graphql } from "react-relay";

// 방 상세 (components/admin/games/RoomPanel.tsx). 칸은 화면 조각마다 프래그먼트로 적는다(#390).
// 여기에는 조각을 고르는 데 쓰는 칸(상태)과 최근 본 목록에 남길 초대 코드만 둔다
export const AdminGameQuery = graphql`
  query AdminGame($id: ID!) {
    adminGame(id: $id) {
      id
      inviteCode
      status
      ...RoomPanel_live
      ...RoomPanel_area
      ...RoomPanel_settings
    }
  }
`;
