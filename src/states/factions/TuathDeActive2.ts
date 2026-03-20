import { REGION } from "../../components/regions/types";
import { Game } from "../../pacts";
import { State } from "./../State";

export class TuathDeActive2 extends State<Args> {
  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    if (!isCurrentPlayerActive) {
      return;
    }

    this.restoreButtons(args);

    const { selectableRegionsIds, playerId } = args;
    const { regions, cubes, gamedatas } = this.game;
    const { board } = regions.stocks;

    const selectableCards = selectableRegionsIds.map((id) => {
      return { id };
    });

    board.setSelectionMode("single");
    board.setSelectableCards(selectableCards);

    board.onSelectionChange = (selection, { id: regionId }) => {
      this.bga.statusBar.removeActionButtons();

      if (selection.length === 0) {
        this.restoreButtons(args);
        return;
      }

      const { court } = gamedatas.players[playerId];
      const cubeCount = cubes.stocks.board[court][regionId].getCardCount();

      for (let nbr = 1; nbr <= cubeCount && nbr <= 3; nbr++) {
        const button = this.game.addButton(`${nbr}`, () => {
          this.bga.states.setClientState("TuathDeTarget", {
            descriptionmyturn: _("You may move up to ${nbr} ${cubeIcon}"),
            args: { originId: regionId, nbr },
          });
        });

        if (cubeCount === 1) {
          button.click();
          break;
        }
      }
    };
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    this.game.removeUndo();

    const { board } = this.game.regions.stocks;
    board.setSelectionMode("none");
  }

  protected restoreButtons(args: Args): void {
    this.game.addUndo("actRestartTurn");
    this.game.addButton(
      _("skip"),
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
  playerId: number;
  selectableRegionsIds: REGION["id"][];
}
