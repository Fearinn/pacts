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

    this.restoreButtons();

    const { board } = this.game.regions.stocks;
    const { occupiedRegionsIds, stepsLeft } = args;

    board.setSelectionMode("multiple");
    board.setSelectableCards(
      occupiedRegionsIds.map((id) => {
        return { id };
      }),
    );

    board.onSelectionChange = (selection, { id: regionId }) => {
      this.bga.statusBar.removeActionButtons();

      if (selection.length === 0) {
        this.restoreButtons();
        return;
      }

      for (let nbr = 1; nbr <= stepsLeft; nbr++) {
        this.game.addButton(
          this.bga.gameui.format_string_recursive(_("${nbr} ${oppCubeIcon}"), {
            nbr,
          }),
          () => {
            this.game.performAction("actBansheesActive", {
              regionId,
              nbr,
            });
          },
        );
      }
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
  occupiedRegionsIds: REGION["id"][];
  stepsLeft: number;
}
