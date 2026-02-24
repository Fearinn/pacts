import { PactsGamedatas, PactsPlayer } from "../pacts.d";
import { Game } from "../pacts";

export class Cards {
  protected readonly game: Game;
  protected readonly bga: Bga<PactsPlayer, PactsGamedatas>;
  protected readonly gamedatas: PactsGamedatas;

  constructor(game: Game) {
    this.game = game;
    this.bga = game.bga;
    this.gamedatas = game.gamedatas;
  }
}

export function formatCard(card: Card) {
  const numericFields = ["id", "type_arg", "location_arg"];
  Object.keys(card).forEach((key) => {
    if (numericFields.includes(key)) {
      card[key] = Number(card[key]);
    }
  });
}

export interface Card {
  id: number;
  type?: string;
  type_arg?: number;
  location?: string;
  location_arg?: number;
}
