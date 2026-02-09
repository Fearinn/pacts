import type { LineStock, Manager, Deck, HandStock } from "../../../bga-cards";
import type { Card } from "../Cards";

export interface IPacts {
  manager: Manager<PactCard>;
  stocks: {
    regularDeck: Deck<PactCard>;
    specialDeck: Deck<PactCard>;
    courtHand: LineStock<PactCard>;
    pactHand: LineStock<PactCard>;
    board: LineStock<PactCard>;
  };
}

export interface PactCard extends Card {
  type: "court" | "regular" | "special";
  location:
    | "regularDeck"
    | "specialDeck"
    | "pactHand"
    | "courtHand"
    | "choosenCourt"
    | "board"
    | "pile1"
    | "pile2"
    | "discard";
}
