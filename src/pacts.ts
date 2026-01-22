import { PactsGamedatas } from "./pacts.d";

export class Game {
  public bga: Bga;
  private gamedatas: PactsGamedatas;

  constructor(bga: Bga<PactsGamedatas>) {
    this.bga = bga;
  }

  public setup(gamedatas: PactsGamedatas) {
    this.gamedatas = gamedatas;
    this.setupNotifications();
  }
  public setupNotifications() {}
}