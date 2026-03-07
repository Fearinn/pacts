import { REGION } from "../../components/regions/types";
import { Game } from "../../pacts";
import { State } from "../State";

export class SluaghActive extends State<Args> {
  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    if (!isCurrentPlayerActive) {
      return;
    }

    this.restoreButtons();

    const { board } = this.game.regions.stocks;
    const { selectableRegionsIds } = args;

    board.setSelectionMode("multiple");
    board.setSelectableCards(
      selectableRegionsIds.map((id) => {
        return { id };
      }),
    );

    board.onSelectionChange = (selection, card) => {
      this.bga.statusBar.removeActionButtons();

      if (selection.length === 0) {
        this.restoreButtons();
        return;
      }
      if (selection.length > 3) {
        this.bga.dialogs.showMessage(
          _("You must select up to 3 regions"),
          "error",
        );
        board.unselectCard(card, true);
        return;
      }

      this.game.addConfirmation(_("confirm"), () => {
        this.game.performAction("actSluaghActive", {
          regionsIds: selection.map(({ id: regionId }) => {
            return regionId;
          }),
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

interface Args {
  selectableRegionsIds: REGION["id"][];
}
