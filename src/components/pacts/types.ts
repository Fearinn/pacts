import type { Deck, DiscardDeck, LineStock, Manager } from "../../../bga-cards";
import type { Card } from "../Cards";

export interface IPacts {
  manager: Manager<PactCard>;
  stocks: {
    regularDeck: Deck<PactCard>;
    specialDeck: Deck<PactCard>;
    courtHand: LineStock<PactCard>;
    pile1: LineStock<PactCard>;
    pile2: LineStock<PactCard>;
    discard: DiscardDeck<PactCard>;
  };
}

export interface PactCard extends Card {
  type: "court" | "regular" | "special";
  location:
    | "regularDeck"
    | "specialDeck"
    | "courtHand"
    | "chosenCourt"
    | "board"
    | "pile1"
    | "pile2"
    | "discard";
}

export interface PACT {
  id: number;
  type: "court" | "regular" | "special";
  label: string;
  effectId: 1 | 2 | 3 | 4;
  colorId: 0 | 1 | 2 | 3;
  value: number;
}
