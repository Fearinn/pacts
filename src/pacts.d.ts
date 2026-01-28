/// <reference path="../bga-framework.d.ts" />

import type { Tiles } from "./components/tiles/types";

export interface PactsGamedatas extends Gamedatas<PactsPlayer> {
  TILES: Record<number, Tile>;
  tileCards: TileCard[];
  time: number;
  regularDeckCount: number;
  specialDeckCount: number;
  courtHand: PactCard[];
}

interface PactsPlayer extends Player {}

export interface Game {
  tiles: Tiles;
}
