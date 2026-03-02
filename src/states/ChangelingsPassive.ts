import { PactCard } from "../components/pacts/types";
import { Game } from "../pacts";
import { State } from "./State";

export class ChangelingsPassive extends State<Args> {
  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    if (!isCurrentPlayerActive) {
      return;
    }

    this.game.addUndo("actRestartTurn");

    const { board } = this.game.regions.stocks;
    board.setSelectionMode("single");

    board.onSelectionChange = (selection, { id: regionId }) => {
      this.game.removeConfirmation();

      if (selection.length === 0) {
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
}

interface Args {}
