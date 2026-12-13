/**
 * @generated SignedSource<<60df6db7b8b7361d28f5f411bfbbf162>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type GameStatus = "CANCELED" | "FINISHED" | "IN_PROGRESS" | "WAITING" | "%future added value";
export type AdminGame$variables = {
  id: string;
};
export type AdminGame$data = {
  readonly adminGame: {
    readonly id: string;
    readonly inviteCode: string;
    readonly status: GameStatus;
    readonly " $fragmentSpreads": FragmentRefs<"RoomPanel_area" | "RoomPanel_live" | "RoomPanel_settings">;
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
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "inviteCode",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "status",
  "storageKey": null
},
v5 = [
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
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminGame",
    "selections": [
      {
        "alias": null,
        "args": (v1/*:: as any*/),
        "concreteType": "AdminGame",
        "kind": "LinkedField",
        "name": "adminGame",
        "plural": false,
        "selections": [
          (v2/*:: as any*/),
          (v3/*:: as any*/),
          (v4/*:: as any*/),
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "RoomPanel_live"
          },
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "RoomPanel_area"
          },
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "RoomPanel_settings"
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "AdminGame",
    "selections": [
      {
        "alias": null,
        "args": (v1/*:: as any*/),
        "concreteType": "AdminGame",
        "kind": "LinkedField",
        "name": "adminGame",
        "plural": false,
        "selections": [
          (v2/*:: as any*/),
          (v3/*:: as any*/),
          (v4/*:: as any*/),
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
            "name": "maxParticipants",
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
              (v4/*:: as any*/),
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
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "winnerTeam",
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
                "selections": (v5/*:: as any*/),
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "Coordinate",
                "kind": "LinkedField",
                "name": "jailPolygon",
                "plural": true,
                "selections": (v5/*:: as any*/),
                "storageKey": null
              }
            ],
            "storageKey": null
          },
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
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "a463cdcf30510ff2e8dd078235d660df",
    "id": null,
    "metadata": {},
    "name": "AdminGame",
    "operationKind": "query",
    "text": "query AdminGame(\n  $id: ID!\n) {\n  adminGame(id: $id) {\n    id\n    inviteCode\n    status\n    ...RoomPanel_live\n    ...RoomPanel_area\n    ...RoomPanel_settings\n  }\n}\n\nfragment RoomPanel_area on AdminGame {\n  id\n  area {\n    areaType\n    playgroundCenterLat\n    playgroundCenterLng\n    playgroundRadiusInMeters\n    jailCenterLat\n    jailCenterLng\n    jailRadiusInMeters\n    playgroundPolygon {\n      latitude\n      longitude\n    }\n    jailPolygon {\n      latitude\n      longitude\n    }\n  }\n}\n\nfragment RoomPanel_live on AdminGame {\n  id\n  inviteCode\n  status\n  gameMode\n  isEventGame\n  createdAt\n  maxParticipants\n  participants {\n    userId\n    nickname\n    team\n    status\n    isHost\n  }\n  results {\n    roundNumber\n    winnerTeam\n  }\n}\n\nfragment RoomPanel_settings on AdminGame {\n  gameMode\n  isEventGame\n  maxParticipants\n  roundDurationMinutes\n  locationRevealIntervalMinutes\n  chaserWaitMinutes\n}\n"
  }
};
})();

(node as any).hash = "132c0e633db41d5d7a9045f6a8dd789c";

export default node;
