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

    const { courtHand: cards } = args._private;
    const { courtHand } = this.game.pacts.stocks;

    courtHand.setSelectionMode("single");
    courtHand.setSelectableCards(cards);
    courtHand.onSelectionChange = (selection, card) => {
      document.getElementById("pac_confirmCard")?.remove();

      if (selection.length === 0) {
        return;
      }

      this.bga.statusBar.addActionButton(
        _("confirm"),
        () => {
          this.bga.actions.performAction("actChooseCourt", {
            cardId: card.id,
          });
        },
        {
          id: "pac_confirmCard",
        },
      );
    };
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    const { courtHand } = this.game.pacts.stocks;
    courtHand.setSelectionMode("none");
  }

  protected onPlayerInactivation(args: Args): void {
    this.onLeavingState(args, false);
  }
}

interface Args {
  _private: {
    courtHand: PactCard[];
  };
}
