/// <reference path="../bga-framework.d.ts" />

import type { Tiles } from "./components/tiles/types";

export interface PactsGamedatas extends Gamedatas<PactsPlayer> {
  tileCards: TileCard[];
}

interface PactsPlayer extends Player {}

export interface Game {
  tiles: Tiles;
}
