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

    this.restoreButtons(args);
    console.log(args);

    const { selectableRegionsIds } = args;
    const { board } = this.game.regions.stocks;

    board.setSelectionMode("single");
    board.setSelectableCards(
      selectableRegionsIds.map((regionId) => {
        return { id: regionId };
      }),
    );

    board.onSelectionChange = (selection, { id: regionId }) => {
      this.bga.statusBar.removeActionButtons();

      if (selection.length === 0) {
        this.restoreButtons(args);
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
  }

  private restoreButtons(args: Args): void {
    this.game.addUndo("actRestartTurn");

    const { movesDone } = args;

    this.game.addButton(
      movesDone === 0 ? _("cancel") : _("finish"),
      () => {
        this.game.performAction("actFinishMove");
      },
      { id: "pac_finishButton", type: "alert" },
    );
  }
}

interface Args {
  selectableRegionsIds: REGION["id"][];
  movesDone: number;
}
