/**
 * @generated SignedSource<<9e1dd3eddb5053c8c4a340ba8a4b3d39>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type GameMode = "COPS_AND_ROBBERS" | "TAG" | "ZOMBIE" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type RoomPanel_settings$data = {
  readonly chaserWaitMinutes: number;
  readonly gameMode: GameMode;
  readonly isEventGame: boolean;
  readonly locationRevealIntervalMinutes: number;
  readonly maxParticipants: number;
  readonly roundDurationMinutes: number;
  readonly " $fragmentType": "RoomPanel_settings";
};
export type RoomPanel_settings$key = {
  readonly " $data"?: RoomPanel_settings$data;
  readonly " $fragmentSpreads": FragmentRefs<"RoomPanel_settings">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "RoomPanel_settings",
  "selections": [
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
      "name": "maxParticipants",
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
  "type": "AdminGame",
  "abstractKey": null
};

(node as any).hash = "54bbc865406a651c638389109613e334";

export default node;
