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

    const { factionHand } = args._private;
    const { board } = this.game.factions.stocks;

    board.setSelectionMode("single");
    board.setSelectableCards(factionHand);
    board.onSelectionChange = (selection, card) => {
      document.getElementById("pac_confirmFaction")?.remove();

      if (selection.length === 0) {
        return;
      }

      this.bga.statusBar.addActionButton(
        _("confirm"),
        () => {
          this.bga.actions.performAction("actChooseFaction", {
            cardId: card.id,
          });
        },
        { id: "pac_confirmFaction" },
      );
    };
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    const { board } = this.game.factions.stocks;
    board.setSelectionMode("none");
  }

  protected onPlayerInactivation(args: Args): void {
    this.onLeavingState(args, false);
  }
}

interface Args {
  _private: {
    factionHand: FactionCard[];
  };
}
