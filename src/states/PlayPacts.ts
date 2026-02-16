import type { Pact } from "../components/pacts/types";
import { Game } from "../pacts";
import type { PactsGamedatas } from "../pacts.d";
import { State } from "./State";

export class PlayPacts extends State<Args> {
  protected readonly PACTS: PactsGamedatas["PACTS"];

  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    if (!isCurrentPlayerActive) {
      return;
    }

    const { gamedatas, pacts } = this.game;
    const { PACTS } = gamedatas;

    const { pile } = args;
    const pileStock = pacts.stocks[`pile${pile}`];

    pileStock.setSelectionMode("single");
    pileStock.onSelectionChange = (
      selection,
      { id: cardId, type_arg: pactId },
    ) => {
      this.bga.statusBar.removeActionButtons();
      const { effectId } = PACTS[pactId];

      if (effectId === 3) {
        this.game.addButton(_("score 3 points"), () => {
          this.game.performAction("actPoints", { cardId });
        });
        return;
      }
    };
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    const { pile } = args;
    const pileStock = this.game.pacts.stocks[`pile${pile}`];
    pileStock.setSelectionMode("none");
    pileStock.onSelectionChange = null;
  }
}

interface Args {
  pile: 1 | 2;
}
