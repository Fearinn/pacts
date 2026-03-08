import { IPacts } from "../components/pacts/types";
import { REGION } from "../components/regions/types";
import { Game } from "../pacts";
import { State } from "./State";

export class RemoveCubes extends State<Args> {
  protected readonly pacts: IPacts;

  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    if (!isCurrentPlayerActive) {
      return;
    }

    this.restoreButtons(args);
    this.game.addUndo("actRestartTurn");

    const { selectableRegionsIds } = args;

    const { board } = this.game.regions.stocks;
    board.setSelectionMode("single");

    board.setSelectableCards(
      selectableRegionsIds.map((id) => {
        return { id };
      }),
    );

    board.onSelectionChange = (selection, { id }) => {
      this.bga.statusBar.removeActionButtons();

      if (selection.length === 0) {
        this.restoreButtons(args);
        return;
      }

      this.game.addConfirmation(_("confirm"), () => {
        this.game.performAction("actRemove", {
          originId: id,
        });
      });
    };
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    this.game.removeUndo();

    const { board } = this.game.regions.stocks;
    board.setSelectionMode("none");
  }

  private restoreButtons(args: Args): void {
    this.game.addButton(
      _("finish"),
      () => {
        this.game.performAction("actSkipRemoval");
      },
      { id: "pac_skipButton", type: "alert" },
    );
  }
}

interface Args {
  selectableRegionsIds: REGION["id"][];
}
