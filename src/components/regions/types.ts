import type { CardStock, Manager } from "../../../bga-cards";
import type { Card } from "../Cards";

export interface IRegions {
  manager: Manager<RegionCard>;
  stocks: {
    board: CardStock<RegionCard>;
  };
}

export interface RegionCard extends Card {}

export interface REGION {
  id: 1 | 2 | 3 | 4 | 5 | 6;
  colorId: 1 | 2 | 3;
  borders: REGION["id"][];
}
