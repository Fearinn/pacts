import { Game } from "../pacts";

export class NotifCommon {
  protected readonly game: Game;
  protected readonly bga: Bga;

  constructor(game: Game) {
    this.game = game;
    this.bga = game.bga;
  }
}
