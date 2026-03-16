import { Game } from "../../pacts";
import { State } from "../State";

export class ChangelingsPassive extends State<Args> {
  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    if (!isCurrentPlayerActive) {
      return;
    }

    this.restoreButtons();

    const { board } = this.game.regions.stocks;
    board.setSelectionMode("single");

    board.onSelectionChange = (selection, { id: regionId }) => {
      this.bga.statusBar.removeActionButtons();

      if (selection.length === 0) {
        this.restoreButtons();
        return;
      }

      this.game.addConfirmation(_("confirm"), () => {
        this.game.performAction("actChangelingsPassive", {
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

  private restoreButtons(): void {
    this.game.addUndo("actRestartTurn");
    this.game.addButton(
      "cancel",
      () => {
        this.bga.states.restoreServerGameState();
      },
      { id: "pac_cancelButton", type: "alert" },
    );
  }
}

interface Args {}
