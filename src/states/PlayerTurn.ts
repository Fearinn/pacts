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

    const { pile, factionId } = args;
    if (pile === 0) {
      return;
    }

    this.restoreButtons(args);

    const { gamedatas, pacts } = this.game;
    const { PACTS } = gamedatas;
    const pileStock = pacts.stocks[`pile${pile}`];

    pileStock.setSelectionMode("single");
    pileStock.onSelectionChange = (selection, pactCard) => {
      this.bga.statusBar.removeActionButtons();

      const { id: cardId, type_arg: pactId } = pactCard;

      if (selection.length === 0) {
        this.restoreButtons(args);
        return;
      }

      const { effectId, value: nbr } = PACTS[pactId];

      if (effectId === 1) {
        this.bga.states.setClientState("ChooseRegionToPlace", {
          descriptionmyturn: _(
            "${you} may place ${nbr} ${cubeIcon} in a region",
          ),
          args: { pactCard, pile, nbr, cubeIcon: _("cube(s)") },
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
                  "Selkies: ${you} may place 4 ${cubeIcon} in a region",
                ),
                args: { pactCard, pile, cubeIcon: _("cube(s)") },
              });
            },
            {
              color: "secondary",
            },
          );
        }

        return;
      }

      if (effectId === 4) {
        this.game.addConfirmation(_("confirm"), () => {
          this.game.performAction("actAbility", { cardId });
        });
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

  private restoreButtons(args: Args): void {
    const { pile, gChangelingsPassive } = args;

    if (gChangelingsPassive) {
      this.game.addButton(
        _("PLACE 1 WILD (Changelings)"),
        () => {
          this.bga.states.setClientState("ChangelingsPassive", {
            descriptionmyturn: _(
              "Changelings: ${you} may place 1 ${cubeIcon} in a region",
            ),
            args: { pile, cubeIcon: _("cube") },
          });
        },
        {
          color: "secondary",
        },
      );
    }

    this.game.addButton(
      _("skip"),
      () => {
        this.game.performAction("actSkipTurn");
      },
      { type: "alert" },
    );

    this.game.addUndo("actRestartTurn");
  }
}

interface Args {
  pile: 0 | 1 | 2;
  factionId: number;
  gChangelingsPassive: boolean;
}
