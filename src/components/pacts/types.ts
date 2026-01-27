import type { SlotStock, Manager, Deck } from "../../../bga-cards";
import type { Card } from "../Cards";

export interface IPacts {
  manager: Manager<PactCard>;
  stocks: { regularDeck: Deck<PactCard>; specialDeck: Deck<PactCard> };
}

export interface PactCard extends Card {
  id: number;
  type: "court" | "regular" | "special";
  location: "regularDeck" | "specialDeck" | "hand" | "board" | "discard";
}
