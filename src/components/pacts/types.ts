import type { Deck, DiscardDeck, LineStock, Manager } from "../../../bga-cards";
import type { Card } from "../Cards";

export interface IPacts {
  manager: Manager<PactCard>;
  stocks: {
    regularDeck: Deck<PactCard>;
    specialDeck: Deck<PactCard>;
    hand: LineStock<PactCard>;
    pile1: LineStock<PactCard>;
    pile2: LineStock<PactCard>;
    discard: DiscardDeck<PactCard>;
    courtDiscards: Record<number, DiscardDeck<PactCard>>;
  };
  counters: Record<number, { hand: Counter }>;
}

export interface PactCard extends Card {
  type: "court" | "regular" | "special";
  location:
    | "regularDeck"
    | "specialDeck"
    | "hand"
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
