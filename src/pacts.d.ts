/// <reference path="../bga-framework.d.ts" />

import type { FactionCard, IFactions } from "./components/factions/types";
import { IPacts } from "./components/pacts/types";
import type { ITiles } from "./components/tiles/types";

export interface PactsGamedatas extends Gamedatas<PactsPlayer> {
  TILES: Record<number, Tile>;
  tileCards: TileCard[];
  time: number;
  regularDeckCount: number;
  specialDeckCount: number;
  courtHand: PactCard[];
  factionHand: FactionCard[];
  factionBoard: FactionCard[];
}

interface PactsPlayer extends Player {}
