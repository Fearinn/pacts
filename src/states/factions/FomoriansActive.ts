import { REGION } from "../../components/regions/types";
import { Game } from "../../pacts";
import { State } from "../State";

export class FomoriansActive extends State<Args> {
  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    if (!isCurrentPlayerActive) {
      return;
    }

    this.game.addUndo("actRestartTurn");

    const { board } = this.game.regions.stocks;
    const { occupiedRegionsIds } = args;

    board.setSelectionMode("single");
    board.setSelectableCards(
      occupiedRegionsIds.map((id) => {
        return { id };
      }),
    );

    board.onSelectionChange = (selection, { id: regionId }) => {
      this.game.removeConfirmation();

      if (selection.length === 0) {
        return;
      }

      this.game.addConfirmation(_("confirm"), () => {
        this.game.performAction("actFomoriansActive", {
          regionId,
        });
      });
    };
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    this.game.removeUndo();

    const { board } = this.game.regions.stocks;
    board.setSelectionMode("none");
  }
}

interface Args {
  occupiedRegionsIds: REGION["id"][];
}
