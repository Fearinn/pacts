import type { REGION } from "../components/regions/types";
import { Game } from "../pacts";
import { State } from "./State";

export class ChooseMoveOrigin extends State<Args> {
  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    if (!isCurrentPlayerActive) {
      return;
    }

    this.game.addUndo("actRestartTurn");

    this.game.addButton(
      _("finish"),
      () => {
        this.game.performAction("actFinishMove");
      },
      { id: "pac_finishButton", type: "alert" },
    );

    const { selectableRegionsIds } = args;
    const { board } = this.game.regions.stocks;

    board.setSelectionMode("single");
    board.setSelectableCards(
      selectableRegionsIds.map((regionId) => {
        return { id: regionId };
      }),
    );

    board.onSelectionChange = (selection, { id: regionId }) => {
      if (selection.length === 0) {
        return;
      }

      this.bga.states.setClientState("ChooseMoveTarget", {
        descriptionmyturn: _("${you} may move a cube into a neighbor region"),
        args: {
          originId: regionId,
        },
      });
    };
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    this.game.removeUndo();

    const { board } = this.game.regions.stocks;
    board.setSelectionMode("none");
    board.onSelectionChange = null;
  }
}

interface Args {
  selectableRegionsIds: REGION["id"][];
}
