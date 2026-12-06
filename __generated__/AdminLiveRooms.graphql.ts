/**
 * @generated SignedSource<<be3eef9cd154f85ad1e425f614e9418f>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type GameMode = "COPS_AND_ROBBERS" | "TAG" | "ZOMBIE" | "%future added value";
export type GameStatus = "CANCELED" | "FINISHED" | "IN_PROGRESS" | "WAITING" | "%future added value";
export type ParticipantStatus = "ALIVE" | "JAILED" | "POLICE_WAITING" | "WAITING" | "%future added value";
export type SortDirection = "ASC" | "DESC" | "%future added value";
export type Team = "POLICE" | "ROBBER" | "%future added value";
export type AdminLiveRooms$variables = {
  page?: number | null | undefined;
  size?: number | null | undefined;
  sortDirection?: SortDirection | null | undefined;
};
export type AdminLiveRooms$data = {
  readonly adminGames: {
    readonly content: ReadonlyArray<{
      readonly createdAt: string;
      readonly gameMode: GameMode;
      readonly id: string;
      readonly inviteCode: string;
      readonly isEventGame: boolean;
      readonly maxParticipants: number;
      readonly participantCount: number;
      readonly participants: ReadonlyArray<{
        readonly isHost: boolean;
        readonly nickname: string;
        readonly status: ParticipantStatus;
        readonly team: Team | null | undefined;
        readonly userId: string;
      }>;
      readonly roundNumber: number;
      readonly startedAt: string | null | undefined;
      readonly status: GameStatus;
    }>;
  };
};
export type AdminLiveRooms = {
  response: AdminLiveRooms$data;
  variables: AdminLiveRooms$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "page"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "size"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "sortDirection"
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "status",
  "storageKey": null
},
v2 = [
  {
    "alias": null,
    "args": [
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
    "concreteType": "AdminGamePage",
    "kind": "LinkedField",
    "name": "adminGames",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "AdminGameSummary",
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
            "name": "inviteCode",
            "storageKey": null
          },
          (v1/*:: as any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "maxParticipants",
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
            "name": "participantCount",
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
            "concreteType": "AdminParticipant",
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
              (v1/*:: as any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "isHost",
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminLiveRooms",
    "selections": (v2/*:: as any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "AdminLiveRooms",
    "selections": (v2/*:: as any*/)
  },
  "params": {
    "cacheID": "c1c9aa02a4a23bd054241819ed6eeb39",
    "id": null,
    "metadata": {},
    "name": "AdminLiveRooms",
    "operationKind": "query",
    "text": "query AdminLiveRooms(\n  $page: Int\n  $size: Int\n  $sortDirection: SortDirection\n) {\n  adminGames(page: $page, size: $size, sortDirection: $sortDirection) {\n    content {\n      id\n      inviteCode\n      status\n      maxParticipants\n      gameMode\n      isEventGame\n      participantCount\n      roundNumber\n      createdAt\n      startedAt\n      participants {\n        userId\n        nickname\n        team\n        status\n        isHost\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "5f0ee5e6d9e9258a2e2c6929d9192376";

export default node;
