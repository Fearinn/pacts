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
    await this.bga.gameui.wait(500);

    window.location.reload();
  }
}
