import type { SlotStock, Manager } from "../../../bga-cards";
import type { Card } from "../Cards";

export interface ITiles {
  manager: Manager<TileCard>;
  stocks: { regions: SlotStock<TileCard> };
}

export interface TileCard extends Card {
  type: "front" | "back";
  location: "region" | "box";
  value: number;
}

export interface TILE {}
