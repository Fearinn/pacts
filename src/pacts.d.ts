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
  REGIONS: Record<number, REGION>;
}

interface PactsPlayer extends Player {
  court: "seelie" | "unseelie";
}

type ActionName =
  | "actSkipCourt"
  | "actChooseCourt"
  | "actChooseCourtUndo"
  | "actChooseFaction"
  | "actChooseFactionUndo"
  | "actSplitPacts"
  | "actChoosePile"
  | "actPoints"
  | "actPlace"
  | "actStartMove"
  | "actMove"
  | "actFinishMove"
  | "actSkipTurn"
  | "actRestartTurn"
  | "actChangelingsPassive"
  | "actRemove"
  | "actSkipRemoval"
  | "actAbility"
  | "actKelpiesActive"
  | "actFomoriansActive";
