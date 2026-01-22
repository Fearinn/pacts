import { PactsGamedatas } from "./pacts.d";

export class Game {
  public bga: Bga;
  private gamedatas: PactsGamedatas;

  constructor(bga: Bga<PactsGamedatas>) {
    this.bga = bga;
  }

  public setup(gamedatas: PactsGamedatas) {
    this.gamedatas = gamedatas;

    const gameAreaContainer = this.bga.gameArea.getElement();
    gameAreaContainer.insertAdjacentHTML(
      "beforeend",
      /* html */
      `<div id="pac_gameArea" class="pac_gameArea">
        <div id="pac_courtHand" class="pac_courtHand"></div>
        <div id="pac_pactHand" class="pac_pactHand"></div>
        <div id="pac_main" class="pac_main">
          <div id="pac_decks" class="pac_decks">
            <div id="pac_deck-common" class="pac_deck"></div>
            <div id="pac_deck-special" class="pac_deck"></div>
          </div>
          <div id="pac_mat" class="pac_mat"></div>
      </div>`,
    );

    this.setupNotifications();
  }
  public setupNotifications() {
    this.bga.notifications.setupPromiseNotifications();
  }

  private setupStocks() {}
}
