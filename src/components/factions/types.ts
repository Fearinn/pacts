import type { LineStock, Manager } from "../../../bga-cards";
import type { Card } from "../Cards";

export interface IFactions {
  manager: Manager<FactionCard>;
  stocks: {
    hand: LineStock<FactionCard>;
    board: LineStock<FactionCard>;
  };
}

export interface FactionCard extends Card {
  location: "hand" | "board";
}

export interface FACTION {
  id: number;
  label: string;
  subtitle: string;
  passiveAbility: string;
  activeAbility: string;
}
