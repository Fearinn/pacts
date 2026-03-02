import { Game } from "../pacts";
import type { PactsGamedatas } from "../pacts.d";
import { State } from "./State";

export class PlayerTurn extends State<Args> {
  protected readonly PACTS: PactsGamedatas["PACTS"];

  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    if (!isCurrentPlayerActive) {
      return;
    }

    this.game.addButton(
      _("skip"),
      () => {
        this.game.performAction("actSkipTurn");
      },
      { type: "alert" },
    );

    this.game.addUndo("actRestartTurn");

    const { gamedatas, pacts } = this.game;
    const { PACTS } = gamedatas;
    const { pile, factionId } = args;
    const pileStock = pacts.stocks[`pile${pile}`];

    pileStock.setSelectionMode("single");
    pileStock.onSelectionChange = (selection, pactCard) => {
      this.bga.statusBar.removeActionButtons();

      const { id: cardId, type_arg: pactId } = pactCard;

      if (selection.length === 0) {
        return;
      }

      const { effectId } = PACTS[pactId];

      if (effectId === 1) {
        this.bga.states.setClientState("ChooseRegionToPlace", {
          descriptionmyturn: _("${you} may place cubes in a region"),
          args: { pactCard, pile },
        });
        return;
      }

      if (effectId === 2) {
        this.game.performAction("actStartMove", { cardId });
        return;
      }

      if (effectId === 3) {
        this.game.addConfirmation(_("confirm"), () => {
          this.game.performAction("actPoints", { cardId });
        });

        if (factionId === 8) {
          this.game.addButton(
            _("PLACE 4 WILD (Selkies)"),
            () => {
              this.bga.states.setClientState("ChooseRegionToPlace", {
                descriptionmyturn: _(
                  "Selkies: ${you} may place 4 cubes in a region",
                ),
                args: { pactCard, pile },
              });
            },
            {
              color: "secondary",
            },
          );
        }

        return;
      }
    };
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    this.game.removeUndo();

    const { pile } = args;
    const pileStock = this.game.pacts.stocks[`pile${pile}`];
    pileStock.setSelectionMode("none");
    pileStock.onSelectionChange = null;
  }
}

interface Args {
  pile: 1 | 2;
  factionId: number;
}
