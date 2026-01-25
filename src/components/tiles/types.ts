import type { SlotStock, Manager } from "../../../bga-cards";
import type { Card } from "../Cards";

export interface ITiles {
  manager: Manager<TileCard>;
  stocks: { regions: SlotStock<TileCard> };
}

export interface TileCard extends Required<Card> {
  location: "regions" | "box";
}
