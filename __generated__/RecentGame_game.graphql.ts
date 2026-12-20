/**
 * @generated SignedSource<<fd57764ef9d92ef481f87e66f8d1beec>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderInlineDataFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type RecentGame_game$data = {
  readonly endedAt: string | null | undefined;
  readonly gameResultId: string;
  readonly " $fragmentType": "RecentGame_game";
};
export type RecentGame_game$key = {
  readonly " $data"?: RecentGame_game$data;
  readonly " $fragmentSpreads": FragmentRefs<"RecentGame_game">;
};

const node: ReaderInlineDataFragment = {
  "kind": "InlineDataFragment",
  "name": "RecentGame_game"
};

(node as any).hash = "72efbc2d76a003d997d65b2674303c80";

export default node;
