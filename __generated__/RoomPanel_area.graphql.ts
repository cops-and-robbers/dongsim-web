/**
 * @generated SignedSource<<f93d569789a5dfbb1c49851bc4ed9eab>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type AreaType = "CIRCLE" | "POLYGON" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type RoomPanel_area$data = {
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
  readonly id: string;
  readonly " $fragmentType": "RoomPanel_area";
};
export type RoomPanel_area$key = {
  readonly " $data"?: RoomPanel_area$data;
  readonly " $fragmentSpreads": FragmentRefs<"RoomPanel_area">;
};

const node: ReaderFragment = (function(){
var v0 = [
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
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "RoomPanel_area",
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
          "selections": (v0/*:: as any*/),
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "Coordinate",
          "kind": "LinkedField",
          "name": "jailPolygon",
          "plural": true,
          "selections": (v0/*:: as any*/),
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "AdminGame",
  "abstractKey": null
};
})();

(node as any).hash = "50b6bbd66e17e97cc0d0aee60d048f78";

export default node;
