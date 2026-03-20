import { PactCard } from "../../components/pacts/types";
import { Game } from "../../pacts";
import { PlayerTurn } from "../PlayerTurn";
import { State } from "../State";

export class SelkiesActive extends State<Args> {
  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    if (!isCurrentPlayerActive) {
      return;
    }

    this.restoreButtons(args);

    const { gamedatas, pacts } = this.game;
    const { PACTS } = gamedatas;
    const { pileId, selectableCards } = args;

    const pile = pacts.stocks[`pile${pileId}`];
    pile.setSelectionMode("single");
    pile.setSelectableCards(selectableCards);

    pile.onSelectionChange = (selection, pactCard) => {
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
            "${you} may place ${nbr} ${cubeIcon} in 1 region",
          ),
          args: { pactCard, pileId, nbr, selectableCards },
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

        return;
      }
    };
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    this.game.removeUndo();

    const { pile1, pile2 } = this.game.pacts.stocks;
    pile1.setSelectionMode("none");
    pile2.setSelectionMode("none");
  }

  private restoreButtons(args: Args): void {
    this.game.addUndo("actRestartTurn");

    const { stepsLeft } = args;
    const title = stepsLeft === 2 ? _("cancel") : _("finish");

    this.game.addButton(
      title,
      () => {
        this.game.performAction("actCancelAbility");
      },
      {
        type: "alert",
      },
    );
  }
}

interface Args {
  pileId: 1 | 2;
  stepsLeft: number;
  selectableCards: PactCard[];
}
