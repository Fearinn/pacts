import type { Manager, ManualPositionStock } from "../../../bga-cards";
import type { Card } from "../Cards";

export interface ICubes {
  manager: Manager<CubeCard>;
  stocks: {
    board: Record<number, Record<number, ManualPositionStock<CubeCard>>>;
  };
  counters: Record<number, Record<number | "hand", Counter>>;
}

export interface CubeCard extends Card {
  location: "hand" | "board";
  type: "seelie" | "unseelie";
}
