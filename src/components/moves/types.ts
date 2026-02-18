import type { CardStock, Manager } from "../../../bga-cards";
import { REGION } from "../regions/types";

export interface IMoves {
  manager: Manager<MoveCard>;
  stocks: {
    board: CardStock<MoveCard>;
  };
}

export interface MoveCard {
  originId: REGION["id"];
  targetId: REGION["id"];
  selectable?: boolean;
}
