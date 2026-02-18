import { Game } from "../pacts";
import { State } from "./State";

export class RevealFactions extends State<Args> {
  constructor(game: Game) {
    super(game);
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    document.getElementById("pac_assets").style.removeProperty("order");
  }
}

interface Args {}
