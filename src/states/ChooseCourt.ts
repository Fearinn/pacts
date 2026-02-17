import { IPacts, PactCard } from "../components/pacts/types";
import { Game } from "../pacts";
import { State } from "./State";

export class ChooseCourt extends State<Args> {
  protected readonly pacts: IPacts;

  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    this.onPlayerActivationChange(args, isCurrentPlayerActive);
  }

  protected onPlayerActivationChange(
    args: Args,
    isCurrentPlayerActive: boolean,
  ): void {
    if (!isCurrentPlayerActive) {
      this.onPlayerInactivation(args);
      return;
    }

    document.getElementById("pac_courtHandWrapper").style.order = "-2";

    this.game.addButton(
      _("skip"),
      () => {
        this.bga.actions.performAction("actSkip");
      },
      { type: "alert", id: "pac_skipButton" },
    );

    const { courtHand: cards } = args._private;
    const { courtHand } = this.game.pacts.stocks;

    courtHand.setSelectionMode("single");
    courtHand.setSelectableCards(cards);
    courtHand.onSelectionChange = (selection, card) => {
      if (selection.length === 0) {
        this.game.removeConfirmation();
        return;
      }

      this.game.addConfirmation(_("confirm"), () => {
        this.game.performAction("actChooseCourt", {
          cardId: card.id,
        });
      });
    };
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    this.onPlayerInactivation(args);

    document
      .getElementById("pac_courtHandWrapper")
      .style.removeProperty("order");
  }

  protected onPlayerInactivation(args: Args): void {
    const { courtHand } = this.game.pacts.stocks;
    courtHand.setSelectionMode("none");
  }
}

interface Args {
  _private: {
    courtHand: PactCard[];
  };
}
