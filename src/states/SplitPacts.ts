import { Game } from "../pacts";
import { State } from "./State";

export class SplitPacts extends State<Args> {
  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    if (!isCurrentPlayerActive) {
      return;
    }

    document
      .getElementById("pac_battleground")
      .classList.add("pac_battleground-visible");

    const { pile1, pile2 } = this.game.pacts.stocks;

    pile1.setSelectionMode("single");
    pile1.onCardClick = async (card) => {
      await pile2.addCard(card);
    };

    pile2.setSelectionMode("single");
    pile2.onCardClick = async (card) => {
      await pile1.addCard(card);
    };

    this.game.addButton(
      _("confirm split"),
      () => {
        const pile1Ids = pile1.getCards().map((card) => {
          return card.id;
        });
        const pile2Ids = pile2.getCards().map((card) => {
          return card.id;
        });

        this.game.performAction("actSplitPacts", {
          pile1Ids,
          pile2Ids,
        });
      },
      {
        confirm: () => {
          return pile1.getCards().length === 0 || pile2.getCards().length === 0
            ? _("One of the piles is empty")
            : null;
        },
      },
    );
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    const { pile1, pile2 } = this.game.pacts.stocks;
    pile1.setSelectionMode("none");
    pile1.onCardClick = null;

    pile2.setSelectionMode("none");
    pile2.onCardClick = null;
  }
}

interface Args {}
