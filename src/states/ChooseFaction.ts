import { FactionCard, IFactions } from "../components/factions/types";
import { Game } from "../pacts";
import { State } from "./State";

export class ChooseFaction extends State<Args> {
  protected readonly factions: IFactions;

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

    document.getElementById("pac_assets").style.order = "-1";

    const { factionHand } = args._private;
    const { board } = this.game.factions.stocks;

    board.setSelectionMode("single");
    board.setSelectableCards(factionHand);
    board.onSelectionChange = (selection, card) => {
      if (selection.length === 0) {
        this.game.removeConfirmation();
        return;
      }

      this.game.addConfirmation(_("confirm"), () => {
        this.game.performAction("actChooseFaction", {
          cardId: card.id,
        });
      });
    };
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    this.onPlayerInactivation(args);
  }

  protected onPlayerInactivation(args: Args): void {
    const { board } = this.game.factions.stocks;
    board.setSelectionMode("none");
  }
}

interface Args {
  _private: {
    factionHand: FactionCard[];
  };
}
