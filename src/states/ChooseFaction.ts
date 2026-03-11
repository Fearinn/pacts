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

    this.game.removeUndo();

    const { factions, gamedatas } = this.game;
    const { hand } = factions.stocks;
    const { FACTIONS } = gamedatas;

    hand.setSelectionMode("single");
    hand.onSelectionChange = (
      selection,
      { id: cardId, type_arg: factionId },
    ) => {
      this.game.removeConfirmation();

      if (selection.length === 0) {
        return;
      }

      this.game.addConfirmation(
        this.bga.gameui.format_string_recursive(_("keep ${factionLabel}"), {
          factionLabel: _(FACTIONS[factionId].label),
        }),
        () => {
          this.game.performAction("actChooseFaction", {
            cardId: cardId,
          });
        },
      );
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

    const { hand } = this.game.factions.stocks;
    hand.setSelectionMode("none");
  }

  protected onPlayerInactivation(args: Args): void {
    this.game.addUndo("actChooseFactionUndo");

    const { hand } = this.game.factions.stocks;
    hand.setSelectionMode("none");
  }
}

interface Args {
  _private: {
    factionHand: FactionCard[];
  };
}
