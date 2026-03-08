import { REGION } from "../../components/regions/types";
import { Game } from "../../pacts";
import { State } from "../State";

export class BansheesActive extends State<Args> {
  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    if (!isCurrentPlayerActive) {
      return;
    }

    this.restoreButtons(args);

    const { board } = this.game.regions.stocks;
    const { selectableRegionsIds } = args;

    board.setSelectionMode("single");
    board.setSelectableCards(
      selectableRegionsIds.map((id) => {
        return { id };
      }),
    );

    board.onSelectionChange = (selection, { id: regionId }) => {
      this.bga.statusBar.removeActionButtons();

      if (selection.length === 0) {
        this.restoreButtons(args);
        return;
      }

      this.game.addConfirmation(_("confirm"), () => {
        this.game.performAction("actBansheesActive", {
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

  private restoreButtons(args: Args): void {
    this.game.addUndo("actRestartTurn");

    const { stepsLeft } = args;
    const title = stepsLeft === 3 ? _("cancel") : _("finish");

    this.game.addButton(
      title,
      () => {
        this.game.performAction("actCancelAbility");
      },
      {
        type: "alert",
      },
    );
  }
}

interface Args {
  selectableRegionsIds: REGION["id"][];
  stepsLeft: number;
}
