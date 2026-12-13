/**
 * @generated SignedSource<<18b6f4e1759a48258ab9519aaeec3ab0>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AreaType = "CIRCLE" | "POLYGON" | "%future added value";
export type GameEndReason = "ALL_ARRESTED" | "CHASER_FORFEITED" | "RUNNER_FORFEITED" | "TIME_OVER" | "%future added value";
export type GameMode = "COPS_AND_ROBBERS" | "TAG" | "ZOMBIE" | "%future added value";
export type ParticipantStatus = "ALIVE" | "CHASER_WAITING" | "JAILED" | "WAITING" | "%future added value";
export type SortDirection = "ASC" | "DESC" | "%future added value";
export type Team = "CHASER" | "RUNNER" | "%future added value";
export type AdminGameHistories$variables = {
  endReason?: GameEndReason | null | undefined;
  gameMode?: GameMode | null | undefined;
  page?: number | null | undefined;
  size?: number | null | undefined;
  sortDirection?: SortDirection | null | undefined;
};
export type AdminGameHistories$data = {
  readonly adminGameHistories: {
    readonly content: ReadonlyArray<{
      readonly areaType: AreaType;
      readonly arrestedRunnerCount: number;
      readonly createdAt: string;
      readonly durationSeconds: number;
      readonly endReason: GameEndReason;
      readonly endedAt: string | null | undefined;
      readonly gameId: string;
      readonly gameMode: GameMode;
      readonly hostUserId: string | null | undefined;
      readonly id: string;
      readonly isEventGame: boolean | null | undefined;
      readonly participants: ReadonlyArray<{
        readonly infectedAt: string | null | undefined;
        readonly nickname: string;
        readonly status: ParticipantStatus;
        readonly team: Team;
        readonly userId: string | null | undefined;
      }>;
      readonly roundNumber: number | null | undefined;
      readonly startedAt: string | null | undefined;
      readonly totalArrestCount: number;
      readonly totalChaserCount: number;
      readonly totalRunnerCount: number;
      readonly winnerTeam: Team;
    }>;
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
  };
};
export type AdminGameHistories = {
  response: AdminGameHistories$data;
  variables: AdminGameHistories$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "endReason"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "gameMode"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "page"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "size"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "sortDirection"
},
v5 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "endReason",
        "variableName": "endReason"
      },
      {
        "kind": "Variable",
        "name": "gameMode",
        "variableName": "gameMode"
      },
      {
        "kind": "Variable",
        "name": "page",
        "variableName": "page"
      },
      {
        "kind": "Variable",
        "name": "size",
        "variableName": "size"
      },
      {
        "kind": "Variable",
        "name": "sortDirection",
        "variableName": "sortDirection"
      }
    ],
    "concreteType": "AdminGameHistoryPage",
    "kind": "LinkedField",
    "name": "adminGameHistories",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "AdminGameHistory",
        "kind": "LinkedField",
        "name": "content",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "gameId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "roundNumber",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "winnerTeam",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "endReason",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "totalChaserCount",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "totalRunnerCount",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "arrestedRunnerCount",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "totalArrestCount",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "durationSeconds",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "areaType",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "createdAt",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "startedAt",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "endedAt",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "gameMode",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "isEventGame",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "hostUserId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "AdminGameHistoryParticipant",
            "kind": "LinkedField",
            "name": "participants",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "userId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "nickname",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "team",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "status",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "infectedAt",
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "totalElements",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "totalPages",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "page",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "size",
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*:: as any*/),
      (v1/*:: as any*/),
      (v2/*:: as any*/),
      (v3/*:: as any*/),
      (v4/*:: as any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminGameHistories",
    "selections": (v5/*:: as any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v2/*:: as any*/),
      (v3/*:: as any*/),
      (v0/*:: as any*/),
      (v1/*:: as any*/),
      (v4/*:: as any*/)
    ],
    "kind": "Operation",
    "name": "AdminGameHistories",
    "selections": (v5/*:: as any*/)
  },
  "params": {
    "cacheID": "bd9735501caeeb94925ff9a90753f1f7",
    "id": null,
    "metadata": {},
    "name": "AdminGameHistories",
    "operationKind": "query",
    "text": "query AdminGameHistories(\n  $page: Int\n  $size: Int\n  $endReason: GameEndReason\n  $gameMode: GameMode\n  $sortDirection: SortDirection\n) {\n  adminGameHistories(page: $page, size: $size, endReason: $endReason, gameMode: $gameMode, sortDirection: $sortDirection) {\n    content {\n      id\n      gameId\n      roundNumber\n      winnerTeam\n      endReason\n      totalChaserCount\n      totalRunnerCount\n      arrestedRunnerCount\n      totalArrestCount\n      durationSeconds\n      areaType\n      createdAt\n      startedAt\n      endedAt\n      gameMode\n      isEventGame\n      hostUserId\n      participants {\n        userId\n        nickname\n        team\n        status\n        infectedAt\n      }\n    }\n    totalElements\n    totalPages\n    page\n    size\n  }\n}\n"
  }
};
})();

(node as any).hash = "bc5b9494f69b492b68188e3b67da75df";

export default node;
