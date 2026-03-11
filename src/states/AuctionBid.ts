import { Game } from "../pacts";
import { State } from "./State";

export class AuctionBid extends State<Args> {
  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    if (!isCurrentPlayerActive) {
      return;
    }

    this.game.addButton(_("bid"), () => {
      this.game.performAction("actBid");
    });
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {}
}

interface Args {}
