import { Game } from "../pacts";
import type { PactsGamedatas } from "../pacts.d";
import { State } from "./State";

export class PlayerTurn extends State<Args> {
  protected readonly PACTS: PactsGamedatas["PACTS"];

  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    this.restoreButtons(args, isCurrentPlayerActive);

    if (!isCurrentPlayerActive) {
      return;
    }

    const { pileId, factionId } = args;
    const { gamedatas, pacts } = this.game;
    const { PACTS } = gamedatas;

    const pile = pacts.stocks[`pile${pileId}`];
    pile.setSelectionMode("single");

    pile.onSelectionChange = (selection, pactCard) => {
      this.bga.statusBar.removeActionButtons();

      const { id: cardId, type_arg: pactId } = pactCard;

      if (selection.length === 0) {
        this.restoreButtons(args, isCurrentPlayerActive);
        return;
      }

      const { effectId, value: nbr } = PACTS[pactId];

      if (effectId === 1) {
        this.bga.states.setClientState("ChooseRegionToPlace", {
          descriptionmyturn: _(
            "${you} may place ${nbr} ${cubeIcon} in 1 region",
          ),
          args: { pactCard, pileId, nbr },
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
                  "Selkies: ${you} may place 4 ${cubeIcon} in 1 region",
                ),
                args: { pactCard, pileId },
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
        this.game.performAction("actAbility", { cardId });
      }
    };
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    this.game.removeUndo();

    const { pileId } = args;
    const pile = this.game.pacts.stocks[`pile${pileId}`];
    pile.setSelectionMode("none");
    pile.onSelectionChange = null;
  }

  private restoreButtons(args: Args, isCurrentPlayerActive: boolean): void {
    const { pileId, gChangelingsPassive, mustFinish } = args;

    if (mustFinish) {
      this.bga.statusBar.setTitle(
        isCurrentPlayerActive
          ? _("${you} may finish or restart your turn")
          : _("${actplayer} may finish or restart his turn"),
      );
    }

    if (!isCurrentPlayerActive) {
      return;
    }

    if (gChangelingsPassive) {
      this.game.addButton(
        _("PLACE 1 WILD (Changelings)"),
        () => {
          this.bga.states.setClientState("ChangelingsPassive", {
            descriptionmyturn: _(
              "Changelings: ${you} may place 1 ${cubeIcon} in 1 region",
            ),
            args: { pileId },
          });
        },
        {
          color: "secondary",
        },
      );
    }

    this.game.addButton(
      _("finish"),
      () => {
        this.game.performAction("actFinishTurn");
      },
      {
        color: mustFinish ? "secondary" : "alert",
        confirm: () => {
          if (!mustFinish) {
            return _("Your remaining cards will be discarded");
          }
        },
      },
    );

    this.game.addUndo("actRestartTurn");
  }
}

interface Args {
  pileId: 1 | 2;
  factionId: number;
  gChangelingsPassive: boolean;
  mustFinish: boolean;
}
