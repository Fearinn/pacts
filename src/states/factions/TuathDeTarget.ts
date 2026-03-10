import { REGION } from "../../components/regions/types";
import { Game } from "../../pacts";
import { State } from "../State";

export class TuathDeTarget extends State<Args> {
  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    if (!isCurrentPlayerActive) {
      return;
    }

    this.restoreButtons(args);

    const { originId, nbr } = args;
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
      this.game.performAction("actTuathDeActive2", {
        originId,
        targetId,
        nbr,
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

  protected restoreButtons(args: Args): void {
    this.game.addUndo("actRestartTurn");
    this.game.addButton(
      _("cancel"),
      () => {
        this.bga.states.restoreServerGameState();
      },
      {
        type: "alert",
      },
    );
  }
}

interface Args {
  originId: REGION["id"];
  nbr: 1 | 2 | 3;
}
