import type { CardStock, Manager } from "../../../bga-cards";
import type { Card } from "../Cards";

export interface IRegions {
  manager: Manager<RegionCard>;
  stocks: {
    board: CardStock<RegionCard>;
  };
}

export interface RegionCard extends Card {}

export interface Region {
  id: number;
}
