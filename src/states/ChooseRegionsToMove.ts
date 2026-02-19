import { MoveCard } from "../components/moves/types";
import { PactCard } from "../components/pacts/types";
import { REGION } from "../components/regions/types";
import { Game } from "../pacts";
import { State } from "./State";

export class ChooseRegionsToMove extends State<Args> {
  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    if (!isCurrentPlayerActive) {
      return;
    }

    const { occupiedRegions } = args;
    const { board } = this.game.moves.stocks;

    occupiedRegions.forEach((originId) => {
      const { borders } = this.game.gamedatas.REGIONS[originId];

      borders.forEach((targetId) => {
        board.addCard({ originId, targetId });
      });
    });

    board.setSelectionMode("single");
    board.setSelectableCards();
    board.onCardClick = ({ originId, targetId }) => {
      this.game.performAction("actMove", {
        originId,
        targetId,
      });
    };
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    const { board } = this.game.moves.stocks;
    board.setSelectionMode("none");
  }
}

interface Args {
  pactCard: PactCard;
  pile: 1 | 2;
  occupiedRegions: REGION["id"][];
}
