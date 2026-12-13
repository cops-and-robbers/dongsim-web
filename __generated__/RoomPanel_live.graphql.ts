/**
 * @generated SignedSource<<e9224e143fae456686861580ccf2fc40>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type GameMode = "COPS_AND_ROBBERS" | "TAG" | "ZOMBIE" | "%future added value";
export type GameStatus = "CANCELED" | "FINISHED" | "IN_PROGRESS" | "WAITING" | "%future added value";
export type ParticipantStatus = "ALIVE" | "CHASER_WAITING" | "JAILED" | "WAITING" | "%future added value";
export type Team = "CHASER" | "RUNNER" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type RoomPanel_live$data = {
  readonly createdAt: string;
  readonly gameMode: GameMode;
  readonly id: string;
  readonly inviteCode: string;
  readonly isEventGame: boolean;
  readonly maxParticipants: number;
  readonly participants: ReadonlyArray<{
    readonly isHost: boolean;
    readonly nickname: string;
    readonly status: ParticipantStatus;
    readonly team: Team | null | undefined;
    readonly userId: string;
  }>;
  readonly results: ReadonlyArray<{
    readonly roundNumber: number | null | undefined;
    readonly winnerTeam: Team;
  }>;
  readonly status: GameStatus;
  readonly " $fragmentType": "RoomPanel_live";
};
export type RoomPanel_live$key = {
  readonly " $data"?: RoomPanel_live$data;
  readonly " $fragmentSpreads": FragmentRefs<"RoomPanel_live">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "status",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "RoomPanel_live",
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
    (v0/*:: as any*/),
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
        (v0/*:: as any*/),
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
    }
  ],
  "type": "AdminGame",
  "abstractKey": null
};
})();

(node as any).hash = "d792b23552ed732489654bed6821690a";

export default node;
