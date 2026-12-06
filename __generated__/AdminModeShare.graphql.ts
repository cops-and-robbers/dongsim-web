/**
 * @generated SignedSource<<64d510cd3b26c69fa2207088eff595fe>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type GameMode = "COPS_AND_ROBBERS" | "TAG" | "ZOMBIE" | "%future added value";
export type Team = "POLICE" | "ROBBER" | "%future added value";
export type AdminModeShare$variables = {
  size?: number | null | undefined;
};
export type AdminModeShare$data = {
  readonly adminGameHistories: {
    readonly content: ReadonlyArray<{
      readonly gameMode: GameMode;
      readonly id: string;
      readonly isEventGame: boolean | null | undefined;
      readonly winnerTeam: Team;
    }>;
  };
};
export type AdminModeShare = {
  response: AdminModeShare$data;
  variables: AdminModeShare$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "size"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Literal",
        "name": "page",
        "value": 0
      },
      {
        "kind": "Variable",
        "name": "size",
        "variableName": "size"
      },
      {
        "kind": "Literal",
        "name": "sortDirection",
        "value": "DESC"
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
            "name": "gameMode",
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
            "name": "isEventGame",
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
    "name": "AdminModeShare",
    "selections": (v1/*:: as any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "AdminModeShare",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "38be9daaf25b0fb917e71f713fee7638",
    "id": null,
    "metadata": {},
    "name": "AdminModeShare",
    "operationKind": "query",
    "text": "query AdminModeShare(\n  $size: Int\n) {\n  adminGameHistories(page: 0, size: $size, sortDirection: DESC) {\n    content {\n      id\n      gameMode\n      winnerTeam\n      isEventGame\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "6564372e3d8e083eb720184406aecb56";

export default node;
