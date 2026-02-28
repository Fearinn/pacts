import { Game } from "./pacts";

export class NotifCommon {
  protected readonly game: Game;
  protected readonly bga: Bga;

  constructor(game: Game) {
    this.game = game;
    this.bga = game.bga;
  }

  public async notif_incTime(args: { time: number }): Promise<void> {
    const { time } = args;
    const { board } = this.game.timeMarker.stocks;
    board.addCard({ id: 1, location_arg: time });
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
