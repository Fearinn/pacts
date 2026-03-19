/// <reference path="../bga-framework.d.ts" />

import type { CubeCard } from "./components/cubes/types";
import type { Faction, FactionCard } from "./components/factions/types";
import type { PACT, PactCard } from "./components/pacts/types";
import type { REGION } from "./components/regions/types";
import type { TILE } from "./components/tiles/types";

export interface PactsGamedatas extends Gamedatas<PactsPlayer> {
  TILES: Record<number, TILE>;
  tileCards: TileCard[];
  round: number;
  regularDeckCount: number;
  specialDeckCount: number;
  PACTS: Record<number, PACT>;
  publicPacts: PactCard[];
  hand: PactCard[];
  chosenCourt: PactCard | null;
  pactBoard: PactCard[];
  FACTIONS: Record<number, Faction>;
  factionHand: FactionCard[];
  factionBoard: FactionCard[];
  factionId: number;
  cubeBoard: CubeCard[];
  cubeHandCounts: Record<number, number>;
  REGIONS: Record<REGION["id"], REGION>;
  hasAuction: boolean;
  pilesToCourts: Record<1 | 2, PactsPlayer["court"]>;
  regionsWinnersIds: Record<REGION["id"], number>;
}

interface PactsPlayer extends Player {
  court: "seelie" | "unseelie";
}
