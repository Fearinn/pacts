import type { PactsPlayer } from "./pacts.d";
import { Game } from "./pacts";

export class NotifCommon {
  protected readonly game: Game;
  protected readonly bga: Bga;

  constructor(game: Game) {
    this.game = game;
    this.bga = game.bga;
  }

  public async notif_incRound(args: { round: number }): Promise<void> {
    const { round } = args;
    const { board } = this.game.timeMarker.stocks;
    board.addCard({ id: 1, location_arg: round });
  }

  public async notif_restartTurn(): Promise<void> {
    this.bga.dialogs.showMessage(
      _("Undo triggered. Reload in progress..."),
      "info",
    );

    window.location.reload();
  }

  public async notif_auctionChoose(args: {
    players: Record<number, PactsPlayer>;
  }): Promise<void> {
    const { players } = args;
    this.game.gamedatas.players = players;

    const { board, hand } = this.game.factions.stocks;
    await board.addCards(hand.getCards());
  }
}
