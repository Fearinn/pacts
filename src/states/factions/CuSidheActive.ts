import { REGION } from "../../components/regions/types";
import { Game } from "../../pacts";
import { State } from "../State";

export class CuSidheActive extends State<Args> {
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

    board.setSelectionMode("multiple");
    board.setSelectableCards(
      occupiedRegionsIds.map((id) => {
        return { id };
      }),
    );

    board.onSelectionChange = (selection, card) => {
      this.game.removeConfirmation();

      if (selection.length < 2) {
        return;
      }

      if (selection.length > 2) {
        this.bga.dialogs.showMessage(
          _("You must select exactly 2 regions"),
          "error",
        );
        board.unselectCard(card, true);
        return;
      }

      this.game.addConfirmation(_("confirm"), () => {
        this.game.performAction("actCuSidheActive", {
          regionId1: selection[0].id,
          regionId2: selection[1].id,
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
