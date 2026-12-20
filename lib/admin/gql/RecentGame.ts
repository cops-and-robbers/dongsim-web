import { graphql } from "react-relay";

// 유저의 최근 판(BE #274). 지난 게임 참가자 줄과 유저 목록이 같은 칸을 받도록 한 곳에서 정한다.
// 따로 묻는 쿼리는 fetchQuery 로 읽어 저장소에 붙잡아 두지 않으므로, useFragment 대신 @inline 으로 받아 readInlineData 로 꺼낸다
export const RecentGameFragment = graphql`
  fragment RecentGame_game on UserGameHistory @inline {
    gameResultId
    endedAt
  }
`;
