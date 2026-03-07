import { Game } from "../pacts";
import { State } from "./State";

export class ChoosePile extends State<Args> {
  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    if (!isCurrentPlayerActive) {
      return;
    }

    const pileElements = document.querySelectorAll(".pac_pile");
    pileElements.forEach((pileElement: HTMLElement) => {
      pileElement.classList.add("pac_pile-selectable");
      const className = "pac_pile-selected";

      pileElement.onclick = () => {
        this.game.removeConfirmation();

        const selectedPile = document.querySelector(`.${className}`);
        if (selectedPile?.id === pileElement.id) {
          selectedPile.classList.remove(className);
          return;
        }

        const pile = Number(pileElement.dataset.pile);

        this.game.addConfirmation(
          this.bga.gameui.format_string_recursive(
            _("confirm (play ${firstOrSecond})"),
            {
              firstOrSecond: pile === 1 ? _("first") : _("second"),
            },
          ),
          () => {
            this.game.performAction("actChoosePile", {
              pileId: pile,
            });
          },
        );

        document.querySelectorAll(`.${className}`).forEach((element) => {
          element.classList.remove(className);
        });

        pileElement.classList.toggle(className);
      };
    });
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    document
      .querySelectorAll(".pac_pile")
      .forEach((pileElement: HTMLElement) => {
        pileElement.classList.remove(
          "pac_pile-selectable",
          "pac_pile-selected",
        );
        pileElement.onclick = null;
      });
  }
}

interface Args {}
