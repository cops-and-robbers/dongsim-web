import { graphql } from "react-relay";

// 유저 상세의 "지금 방"에 붙일 게임 모드(#379). 유저의 방 참여(participations)에는 모드가 없어 그 방에서 모드만 따로 묻는다.
// 방 상세(AdminGame)를 통째로 읽으면 명단과 라운드까지 읽어서 이 칸 하나만 받는다
export const AdminRoomModeQuery = graphql`
  query AdminRoomMode($id: ID!) {
    adminGame(id: $id) {
      id
      gameMode
    }
  }
`;
