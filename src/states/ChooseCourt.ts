import { IPacts, PactCard } from "../components/pacts/types";
import { Game } from "../pacts";
import { State } from "./State";

export class ChooseCourt extends State<Args> {
  protected readonly pacts: IPacts;

  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    if (!isCurrentPlayerActive) {
      return;
    }

    this.game.removeUndo();

    this.game.addButton(
      _("skip"),
      () => {
        this.game.performAction("actSkipCourt");
      },
      { id: "pac_skipButton", type: "alert" },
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

  protected onPlayerActivationChange(
    args: Args,
    isCurrentPlayerActive: boolean,
  ): void {
    if (!isCurrentPlayerActive) {
      this.onPlayerInactivation(args);
      return;
    }

    this.onEnteringState(args, isCurrentPlayerActive);
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    this.game.removeUndo();

    const { courtHand } = this.game.pacts.stocks;
    courtHand.setSelectionMode("none");
  }

  protected onPlayerInactivation(args: Args): void {
    this.game.addUndo("actChooseCourtUndo");

    const { courtHand } = this.game.pacts.stocks;
    courtHand.setSelectionMode("none");
  }
}

interface Args {
  _private: {
    courtHand: PactCard[];
  };
}
