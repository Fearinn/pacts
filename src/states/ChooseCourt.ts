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

    this.restoreButtons(args);

    const { hand } = this.game.pacts.stocks;

    hand.setSelectionMode("single");
    hand.onSelectionChange = (selection, card) => {
      this.bga.statusBar.removeActionButtons();

      if (selection.length === 0) {
        this.restoreButtons(args);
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

    const { hand } = this.game.pacts.stocks;
    hand.setSelectionMode("none");
  }

  private onPlayerInactivation(args: Args): void {
    this.game.addUndo("actChooseCourtUndo");

    const { hand } = this.game.pacts.stocks;
    hand.setSelectionMode("none");
  }

  private restoreButtons(args: Args): void {
    this.game.addButton(
      _("skip"),
      () => {
        this.game.performAction("actSkipCourt");
      },
      { id: "pac_skipButton", type: "alert" },
    );
  }
}

interface Args {}
