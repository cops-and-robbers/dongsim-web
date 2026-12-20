/**
 * @generated SignedSource<<2ddf4aea45f582b134542d21f6daa289>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type AdminGameHistoryRecent$variables = {
  id: string;
};
export type AdminGameHistoryRecent$data = {
  readonly adminGameHistory: {
    readonly id: string;
    readonly participants: ReadonlyArray<{
      readonly user: {
        readonly id: string;
        readonly recentGame: {
          readonly " $fragmentSpreads": FragmentRefs<"RecentGame_game">;
        } | null | undefined;
      } | null | undefined;
      readonly userId: string | null | undefined;
    }>;
  };
};
export type AdminGameHistoryRecent = {
  response: AdminGameHistoryRecent$data;
  variables: AdminGameHistoryRecent$variables;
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
  "name": "userId",
  "storageKey": null
},
v4 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "gameResultId",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "endedAt",
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminGameHistoryRecent",
    "selections": [
      {
        "alias": null,
        "args": (v1/*:: as any*/),
        "concreteType": "AdminGameHistory",
        "kind": "LinkedField",
        "name": "adminGameHistory",
        "plural": false,
        "selections": [
          (v2/*:: as any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "AdminGameHistoryParticipant",
            "kind": "LinkedField",
            "name": "participants",
            "plural": true,
            "selections": [
              (v3/*:: as any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "AdminUser",
                "kind": "LinkedField",
                "name": "user",
                "plural": false,
                "selections": [
                  (v2/*:: as any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "UserGameHistory",
                    "kind": "LinkedField",
                    "name": "recentGame",
                    "plural": false,
                    "selections": [
                      {
                        "kind": "InlineDataFragmentSpread",
                        "name": "RecentGame_game",
                        "selections": (v4/*:: as any*/),
                        "args": null,
                        "argumentDefinitions": []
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
    "name": "AdminGameHistoryRecent",
    "selections": [
      {
        "alias": null,
        "args": (v1/*:: as any*/),
        "concreteType": "AdminGameHistory",
        "kind": "LinkedField",
        "name": "adminGameHistory",
        "plural": false,
        "selections": [
          (v2/*:: as any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "AdminGameHistoryParticipant",
            "kind": "LinkedField",
            "name": "participants",
            "plural": true,
            "selections": [
              (v3/*:: as any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "AdminUser",
                "kind": "LinkedField",
                "name": "user",
                "plural": false,
                "selections": [
                  (v2/*:: as any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "UserGameHistory",
                    "kind": "LinkedField",
                    "name": "recentGame",
                    "plural": false,
                    "selections": (v4/*:: as any*/),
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
    ]
  },
  "params": {
    "cacheID": "fe6aad2c87cb3394c59ea53b49198a46",
    "id": null,
    "metadata": {},
    "name": "AdminGameHistoryRecent",
    "operationKind": "query",
    "text": "query AdminGameHistoryRecent(\n  $id: ID!\n) {\n  adminGameHistory(id: $id) {\n    id\n    participants {\n      userId\n      user {\n        id\n        recentGame {\n          ...RecentGame_game\n        }\n      }\n    }\n  }\n}\n\nfragment RecentGame_game on UserGameHistory {\n  gameResultId\n  endedAt\n}\n"
  }
};
})();

(node as any).hash = "b29e473caaa37e071bd6ff33a1234411";

export default node;
