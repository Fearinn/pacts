import { REGION } from "../components/regions/types";
import { Game } from "../pacts";
import { State } from "./State";

export class ChooseMoveTarget extends State<Args> {
  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    if (!isCurrentPlayerActive) {
      return;
    }

    this.restoreButtons();

    const { originId } = args;
    const { moves, gamedatas } = this.game;
    const { board } = moves.stocks;
    const { borders } = gamedatas.REGIONS[originId];

    board.setSelectionMode("single");
    const selectableCards = borders.map((targetId) => {
      const card = { originId, targetId };
      board.setCardVisible(card, true);
      return card;
    });

    board.setSelectableCards(selectableCards);

    board.onCardClick = ({ originId, targetId }) => {
      this.game.performAction("actMove", {
        originId,
        targetId,
      });
    };
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    this.game.removeUndo();

    const { board } = this.game.moves.stocks;
    board.setSelectionMode("none");
    board.getCards().forEach((card) => {
      board.setCardVisible(card, false);
    });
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

interface Args {
  originId: REGION["id"];
}
