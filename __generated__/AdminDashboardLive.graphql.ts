/**
 * @generated SignedSource<<49f9ac69f848a4b27b06089a6bf8cf03>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AdminDashboardLive$variables = Record<PropertyKey, never>;
export type AdminDashboardLive$data = {
  readonly adminDashboard: {
    readonly inProgressGameCount: number;
  };
};
export type AdminDashboardLive = {
  response: AdminDashboardLive$data;
  variables: AdminDashboardLive$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "AdminDashboard",
    "kind": "LinkedField",
    "name": "adminDashboard",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "inProgressGameCount",
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminDashboardLive",
    "selections": (v0/*:: as any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "AdminDashboardLive",
    "selections": (v0/*:: as any*/)
  },
  "params": {
    "cacheID": "67c1728b657c28231755141878f57e6b",
    "id": null,
    "metadata": {},
    "name": "AdminDashboardLive",
    "operationKind": "query",
    "text": "query AdminDashboardLive {\n  adminDashboard {\n    inProgressGameCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "bf9b046cf3140a13be4709efbba57013";

export default node;
