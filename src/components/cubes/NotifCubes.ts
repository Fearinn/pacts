import { NotifCommon } from "../../NotifCommon";
import { Game } from "../../pacts";
import { CubeCard, ICubes } from "./types";

export class NotifCubes extends NotifCommon {
  cubes: ICubes;

  constructor(game: Game) {
    super(game);
    this.cubes = this.game.cubes;
  }

  public async notif_placeCubes(args: {
    cubeCards: CubeCard[];
  }): Promise<void> {
    const { cubeCards } = args;
    await this.cubes.manager.placeCards(cubeCards);
  }
}
