import { Game } from "../pacts";
import { State } from "./State";

export class RevealPacts extends State<Args> {
  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    document
      .getElementById("pac_battleground")
      .classList.add("pac_battleground-visible");
  }
}

interface Args {}
