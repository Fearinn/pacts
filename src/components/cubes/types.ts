import type {
  Manager,
  ManualPositionStock,
  SlotStock,
} from "../../../bga-cards";
import type { Card } from "../Cards";

export interface ICubes {
  manager: Manager<CubeCard>;
  stocks: {
    board: Record<number, Record<number, ManualPositionStock<CubeCard>>>;
    scoreTrack: SlotStock<CubeCard>;
  };
  counters: Record<number, Record<number | "hand", Counter>>;
}

export interface CubeCard extends Card {
  location: "hand" | "board" | "scoreTrack";
  type: "seelie" | "unseelie";
}
