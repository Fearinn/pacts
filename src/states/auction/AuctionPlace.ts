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

    const { board } = this.game.regions.stocks;
    board.setSelectionMode("single");

    board.onSelectionChange = (selection, { id: regionId }) => {
      this.game.removeConfirmation();

      if (selection.length === 0) {
        return;
      }

      this.game.addConfirmation(_("confirm"), () => {
        this.game.performAction("actAuctionPlace", {
          regionId,
        });
      });
    };
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    const { board } = this.game.regions.stocks;
    board.setSelectionMode("none");
  }
}

interface Args {}
