import { FactionCard, IFactions } from "../components/factions/types";
import { Game } from "../pacts";
import { State } from "./State";

export class ChooseFaction extends State<Args> {
  protected readonly factions: IFactions;

  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    if (!isCurrentPlayerActive) {
      return;
    }

    const { hand } = this.game.factions.stocks;

    hand.setSelectionMode("single");
    hand.onSelectionChange = (selection, card) => {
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
    const { hand } = this.game.factions.stocks;
    hand.setSelectionMode("none");
  }

  protected onPlayerInactivation(args: Args): void {
    this.game.addButton(
      `<i class="fa6 fa6-backward"></i>`,
      () => {
        this.game.performAction(
          "actChooseFactionUndo",
          {},
          { checkAction: false, checkPossibleActions: true },
        );
      },
      {
        type: "undo",
        confirm: () => {
          return _("Your turn will be restarted");
        },
      },
    );

    const { hand } = this.game.factions.stocks;
    hand.setSelectionMode("none");
  }
}

interface Args {
  _private: {
    factionHand: FactionCard[];
  };
}
