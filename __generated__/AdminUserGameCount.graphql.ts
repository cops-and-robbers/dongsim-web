/**
 * @generated SignedSource<<75fee4795b9e02037876d023a0f41032>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AdminUserGameCount$variables = {
  id: string;
};
export type AdminUserGameCount$data = {
  readonly adminUser: {
    readonly gameCount: number;
    readonly id: string;
  } | null | undefined;
};
export type AdminUserGameCount = {
  response: AdminUserGameCount$data;
  variables: AdminUserGameCount$variables;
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
    "concreteType": "AdminUser",
    "kind": "LinkedField",
    "name": "adminUser",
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
        "name": "gameCount",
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
    "name": "AdminUserGameCount",
    "selections": (v1/*:: as any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "AdminUserGameCount",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "bfee4499ea5730a1e8505549eca1b4a5",
    "id": null,
    "metadata": {},
    "name": "AdminUserGameCount",
    "operationKind": "query",
    "text": "query AdminUserGameCount(\n  $id: ID!\n) {\n  adminUser(id: $id) {\n    id\n    gameCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "5b4fe9feabfa1a38acf31dbac1afe0b3";

export default node;
