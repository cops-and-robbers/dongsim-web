/**
 * @generated SignedSource<<1762fb8915af06e8cef0903507154e08>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AreaType = "CIRCLE" | "POLYGON" | "%future added value";
export type GameEndReason = "ALL_ARRESTED" | "CHASER_FORFEITED" | "RUNNER_FORFEITED" | "TIME_OVER" | "%future added value";
export type GameMode = "COPS_AND_ROBBERS" | "TAG" | "ZOMBIE" | "%future added value";
export type GameStatus = "CANCELED" | "FINISHED" | "IN_PROGRESS" | "WAITING" | "%future added value";
export type ParticipantStatus = "ALIVE" | "CHASER_WAITING" | "JAILED" | "WAITING" | "%future added value";
export type Team = "CHASER" | "RUNNER" | "%future added value";
export type AdminGame$variables = {
  id: string;
};
export type AdminGame$data = {
  readonly adminGame: {
    readonly area: {
      readonly areaType: AreaType;
      readonly jailCenterLat: number | null | undefined;
      readonly jailCenterLng: number | null | undefined;
      readonly jailPolygon: ReadonlyArray<{
        readonly latitude: number;
        readonly longitude: number;
      }> | null | undefined;
      readonly jailRadiusInMeters: number | null | undefined;
      readonly playgroundCenterLat: number | null | undefined;
      readonly playgroundCenterLng: number | null | undefined;
      readonly playgroundPolygon: ReadonlyArray<{
        readonly latitude: number;
        readonly longitude: number;
      }> | null | undefined;
      readonly playgroundRadiusInMeters: number | null | undefined;
    } | null | undefined;
    readonly chaserWaitMinutes: number;
    readonly createdAt: string;
    readonly gameMode: GameMode;
    readonly id: string;
    readonly inviteCode: string;
    readonly isEventGame: boolean;
    readonly locationRevealIntervalMinutes: number;
    readonly maxParticipants: number;
    readonly participants: ReadonlyArray<{
      readonly isHost: boolean;
      readonly nickname: string;
      readonly status: ParticipantStatus;
      readonly team: Team | null | undefined;
      readonly userId: string;
    }>;
    readonly result: {
      readonly arrestedRunnerCount: number;
      readonly durationSeconds: number;
      readonly endReason: GameEndReason;
      readonly totalChaserCount: number;
      readonly totalRunnerCount: number;
      readonly winnerTeam: Team;
    } | null | undefined;
    readonly results: ReadonlyArray<{
      readonly arrestedRunnerCount: number;
      readonly durationSeconds: number;
      readonly endReason: GameEndReason;
      readonly endedAt: string | null | undefined;
      readonly roundNumber: number | null | undefined;
      readonly totalRunnerCount: number;
      readonly winnerTeam: Team;
    }>;
    readonly roundDurationMinutes: number;
    readonly startedAt: string | null | undefined;
    readonly status: GameStatus;
  } | null | undefined;
};
export type AdminGame = {
  response: AdminGame$data;
  variables: AdminGame$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "status",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "winnerTeam",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "endReason",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalRunnerCount",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "arrestedRunnerCount",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "durationSeconds",
  "storageKey": null
},
v7 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "latitude",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "longitude",
    "storageKey": null
  }
],
v8 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "id"
      }
    ],
    "concreteType": "AdminGame",
    "kind": "LinkedField",
    "name": "adminGame",
    "plural": false,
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
        "name": "roundDurationMinutes",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "locationRevealIntervalMinutes",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "chaserWaitMinutes",
        "storageKey": null
      },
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
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "GameResult",
        "kind": "LinkedField",
        "name": "result",
        "plural": false,
        "selections": [
          (v2/*:: as any*/),
          (v3/*:: as any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "totalChaserCount",
            "storageKey": null
          },
          (v4/*:: as any*/),
          (v5/*:: as any*/),
          (v6/*:: as any*/)
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "GameResult",
        "kind": "LinkedField",
        "name": "results",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "roundNumber",
            "storageKey": null
          },
          (v2/*:: as any*/),
          (v3/*:: as any*/),
          (v4/*:: as any*/),
          (v5/*:: as any*/),
          (v6/*:: as any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "endedAt",
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "GameArea",
        "kind": "LinkedField",
        "name": "area",
        "plural": false,
        "selections": [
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
            "name": "playgroundCenterLat",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "playgroundCenterLng",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "playgroundRadiusInMeters",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "jailCenterLat",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "jailCenterLng",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "jailRadiusInMeters",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "Coordinate",
            "kind": "LinkedField",
            "name": "playgroundPolygon",
            "plural": true,
            "selections": (v7/*:: as any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "Coordinate",
            "kind": "LinkedField",
            "name": "jailPolygon",
            "plural": true,
            "selections": (v7/*:: as any*/),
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
    "name": "AdminGame",
    "selections": (v8/*:: as any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "AdminGame",
    "selections": (v8/*:: as any*/)
  },
  "params": {
    "cacheID": "8b4c4c789aedd51717d17b30c590118a",
    "id": null,
    "metadata": {},
    "name": "AdminGame",
    "operationKind": "query",
    "text": "query AdminGame(\n  $id: ID!\n) {\n  adminGame(id: $id) {\n    id\n    inviteCode\n    status\n    roundDurationMinutes\n    locationRevealIntervalMinutes\n    chaserWaitMinutes\n    maxParticipants\n    gameMode\n    isEventGame\n    createdAt\n    startedAt\n    participants {\n      userId\n      nickname\n      team\n      status\n      isHost\n    }\n    result {\n      winnerTeam\n      endReason\n      totalChaserCount\n      totalRunnerCount\n      arrestedRunnerCount\n      durationSeconds\n    }\n    results {\n      roundNumber\n      winnerTeam\n      endReason\n      totalRunnerCount\n      arrestedRunnerCount\n      durationSeconds\n      endedAt\n    }\n    area {\n      areaType\n      playgroundCenterLat\n      playgroundCenterLng\n      playgroundRadiusInMeters\n      jailCenterLat\n      jailCenterLng\n      jailRadiusInMeters\n      playgroundPolygon {\n        latitude\n        longitude\n      }\n      jailPolygon {\n        latitude\n        longitude\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "4fcce56e812226f7c0f6fda82ed8512a";

export default node;
