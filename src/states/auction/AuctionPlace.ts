import { Game } from "../../pacts";
import { State } from "../State";

export class AuctionPlace extends State<Args> {
  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    if (!isCurrentPlayerActive) {
      return;
    }
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {}
}

interface Args {}
