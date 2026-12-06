/**
 * @generated SignedSource<<61a9be89d6735d3909a57f9adf5071f2>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type GameMode = "COPS_AND_ROBBERS" | "TAG" | "ZOMBIE" | "%future added value";
export type AdminRoomMode$variables = {
  id: string;
};
export type AdminRoomMode$data = {
  readonly adminGame: {
    readonly gameMode: GameMode;
    readonly id: string;
  } | null | undefined;
};
export type AdminRoomMode = {
  response: AdminRoomMode$data;
  variables: AdminRoomMode$variables;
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
        "name": "gameMode",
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
    "name": "AdminRoomMode",
    "selections": (v1/*:: as any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "AdminRoomMode",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "4848b2c2fa5f005926264e16eee48148",
    "id": null,
    "metadata": {},
    "name": "AdminRoomMode",
    "operationKind": "query",
    "text": "query AdminRoomMode(\n  $id: ID!\n) {\n  adminGame(id: $id) {\n    id\n    gameMode\n  }\n}\n"
  }
};
})();

(node as any).hash = "6f8a094dc0ebf20e3ad0f92c1061b8ad";

export default node;
