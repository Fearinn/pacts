import { PactCard } from "../components/pacts/types";
import { REGION } from "../components/regions/types";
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

    const { occupiedRegions } = args;
    const { board } = this.game.regions.stocks;

    board.setSelectionMode("single");
    board.setSelectableCards(
      occupiedRegions.map((regionId) => {
        return { id: regionId };
      }),
    );

    board.onSelectionChange = (selection, { id: regionId }) => {
      if (selection.length === 0) {
        return;
      }

      this.bga.states.setClientState("ChooseMoveTarget", {
        descriptionmyturn: _("${you} must choose a region to move to"),
        args: {
          originId: regionId,
        },
      });
    };
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    const { board } = this.game.regions.stocks;
    board.setSelectionMode("none");
    board.onSelectionChange = null;
  }
}

interface Args {
  occupiedRegions: REGION["id"][];
}
