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

    this.game.addUndo("actRestartTurn");

    const { pacts, regions, gamedatas } = this.game;
    const { pactCard, pile } = args;

    const pileStock = pacts.stocks[`pile${pile}`];
    pileStock.setSelectionMode("single");
    pileStock.selectCard(pactCard, true);

    pileStock.onSelectionChange = (selection, card) => {
      this.bga.states.restoreServerGameState();
    };

    const { board } = regions.stocks;
    board.setSelectionMode("single");

    board.setSelectableCards(
      board.getCards().filter(({ id: regionId }) => {
        const { type_arg: pactId } = pactCard;
        const PACT = gamedatas.PACTS[pactId];

        if (PACT.colorId === 0) {
          return true;
        }

        const REGION = gamedatas.REGIONS[regionId];
        return REGION.colorId === PACT.colorId;
      }),
    );

    board.onSelectionChange = (selection, { id: regionId }) => {
      this.game.removeConfirmation();

      if (selection.length === 0) {
        return;
      }

      this.game.addConfirmation(_("confirm"), () => {
        this.game.performAction("actPlace", {
          cardId: pactCard.id,
          regionId,
        });
      });
    };
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    this.game.removeUndo();

    const { pile } = args;
    const pileStock = this.game.pacts.stocks[`pile${pile}`];
    pileStock.setSelectionMode("none");

    const { board } = this.game.regions.stocks;
    board.setSelectionMode("none");
  }
}

interface Args {
  pactCard: PactCard;
  pile: 1 | 2;
}
