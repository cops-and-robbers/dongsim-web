/**
 * @generated SignedSource<<7531e1e5d6867498bca877c1f1d6cbf6>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type SocialType = "APPLE" | "GOOGLE" | "KAKAO" | "%future added value";
export type SortDirection = "ASC" | "DESC" | "%future added value";
export type AdminUsersRecent$variables = {
  nickname?: string | null | undefined;
  page?: number | null | undefined;
  size?: number | null | undefined;
  socialType?: SocialType | null | undefined;
  sortDirection?: SortDirection | null | undefined;
};
export type AdminUsersRecent$data = {
  readonly adminUsers: {
    readonly content: ReadonlyArray<{
      readonly gameCount: number;
      readonly id: string;
      readonly recentGame: {
        readonly " $fragmentSpreads": FragmentRefs<"RecentGame_game">;
      } | null | undefined;
    }>;
  };
};
export type AdminUsersRecent = {
  response: AdminUsersRecent$data;
  variables: AdminUsersRecent$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "nickname"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "page"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "size"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "socialType"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "sortDirection"
},
v5 = [
  {
    "kind": "Variable",
    "name": "nickname",
    "variableName": "nickname"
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
    "name": "socialType",
    "variableName": "socialType"
  },
  {
    "kind": "Variable",
    "name": "sortDirection",
    "variableName": "sortDirection"
  }
],
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v7 = [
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
],
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "gameCount",
  "storageKey": null
};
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
    "name": "AdminUsersRecent",
    "selections": [
      {
        "alias": null,
        "args": (v5/*:: as any*/),
        "concreteType": "AdminUserPage",
        "kind": "LinkedField",
        "name": "adminUsers",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "AdminUser",
            "kind": "LinkedField",
            "name": "content",
            "plural": true,
            "selections": [
              (v6/*:: as any*/),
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
                    "selections": (v7/*:: as any*/),
                    "args": null,
                    "argumentDefinitions": []
                  }
                ],
                "storageKey": null
              },
              (v8/*:: as any*/)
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
    "argumentDefinitions": [
      (v1/*:: as any*/),
      (v2/*:: as any*/),
      (v0/*:: as any*/),
      (v3/*:: as any*/),
      (v4/*:: as any*/)
    ],
    "kind": "Operation",
    "name": "AdminUsersRecent",
    "selections": [
      {
        "alias": null,
        "args": (v5/*:: as any*/),
        "concreteType": "AdminUserPage",
        "kind": "LinkedField",
        "name": "adminUsers",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "AdminUser",
            "kind": "LinkedField",
            "name": "content",
            "plural": true,
            "selections": [
              (v6/*:: as any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "UserGameHistory",
                "kind": "LinkedField",
                "name": "recentGame",
                "plural": false,
                "selections": (v7/*:: as any*/),
                "storageKey": null
              },
              (v8/*:: as any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "de9d38d6a4739340a91a8734c6158d09",
    "id": null,
    "metadata": {},
    "name": "AdminUsersRecent",
    "operationKind": "query",
    "text": "query AdminUsersRecent(\n  $page: Int\n  $size: Int\n  $nickname: String\n  $socialType: SocialType\n  $sortDirection: SortDirection\n) {\n  adminUsers(page: $page, size: $size, nickname: $nickname, socialType: $socialType, sortDirection: $sortDirection) {\n    content {\n      id\n      recentGame {\n        ...RecentGame_game\n      }\n      gameCount\n    }\n  }\n}\n\nfragment RecentGame_game on UserGameHistory {\n  gameResultId\n  endedAt\n}\n"
  }
};
})();

(node as any).hash = "13dcb3f712efc5f61197275ee8cd94da";

export default node;
