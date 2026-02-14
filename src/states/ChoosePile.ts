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

      pileElement.onclick = () => {
        this.game.removeConfirmation();

        this.game.addConfirmation(_("confirm"), () => {
          this.game.performAction("actChoosePile", {
            pile: pileElement.dataset.pile,
          });
        });

        document.querySelectorAll(".pac_pile-selected").forEach((element) => {
          element.classList.remove("pac_pile-selected");
        });

        pileElement.classList.toggle("pac_pile-selected");
      };
    });
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    document
      .querySelectorAll(".pac_pile")
      .forEach((pileElement: HTMLElement) => {
        pileElement.classList.remove("pac_selectable", "pac_selected");
        pileElement.onclick = null;
      });
  }
}

interface Args {}
