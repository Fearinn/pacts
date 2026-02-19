import { PactCard } from "../components/pacts/types";
import { Game } from "../pacts";
import { State } from "./State";

export class ChooseRegionToPlace extends State<Args> {
  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    if (!isCurrentPlayerActive) {
      return;
    }

    const { pacts } = this.game;

    const { pactCard, pile } = args;
    const pileStock = pacts.stocks[`pile${pile}`];
    pileStock.setSelectionMode("single");
    pileStock.selectCard(pactCard, true);

    pileStock.onSelectionChange = (selection, card) => {
      this.bga.states.restoreServerGameState();
    };

    const { board } = this.game.moves.stocks;
    board.setSelectionMode("single");
    board.setSelectableCards([{ originId: 1, targetId: 2 }]);
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    const { pile } = args;
    const pileStock = this.game.pacts.stocks[`pile${pile}`];
    pileStock.setSelectionMode("none");

    const { board } = this.game.moves.stocks;
    board.setSelectionMode("none");
  }
}

interface Args {
  pactCard: PactCard;
  pile: 1 | 2;
}
