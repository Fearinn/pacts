import { Game } from "../../pacts";
import { State } from "../State";

export class TuathDeActive extends State<Args> {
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
        this.game.performAction("actTuathDeActive", {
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
      _("cancel"),
      () => {
        this.game.performAction("actCancelAbility");
      },
      {
        type: "alert",
      },
    );
  }
}

interface Args {}
