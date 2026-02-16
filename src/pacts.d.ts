/// <reference path="../bga-framework.d.ts" />

import { CubeCard } from "./components/cubes/types";
import type { FactionCard, IFactions } from "./components/factions/types";
import { IPacts } from "./components/pacts/types";
import type { ITiles } from "./components/tiles/types";

export interface PactsGamedatas extends Gamedatas<PactsPlayer> {
  TILES: Record<number, Tile>;
  tileCards: TileCard[];
  time: number;
  regularDeckCount: number;
  specialDeckCount: number;
  PACTS: Record<number, Pact>;
  publicPacts: PactCard[];
  courtHand: PactCard[];
  chosenCourt: PactCard | null;
  pactBoard: PactCard[];
  factionHand: FactionCard[];
  factionBoard: FactionCard[];
  cubeBoard: CubeCard[];
}

interface PactsPlayer extends Player {
  court: "seelie" | "unseelie";
}

type ActionName =
  | "actSkip"
  | "actChooseCourt"
  | "actChooseFaction"
  | "actSplitPacts"
  | "actChoosePile"
  | "actPoints"
  | "actPlace";
