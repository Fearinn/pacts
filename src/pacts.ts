import { BgaZoom } from "./libs";
import type { PactsGamedatas } from "./pacts.d";
import type { ZoomManager } from "../bga-zoom";

export class Game {
  public bga: Bga;
  private gamedatas: PactsGamedatas;
  private zoomManager: ZoomManager;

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

    const gameArea = document.getElementById("pac_gameArea");

    this.zoomManager = new BgaZoom.ZoomManager({
      element: gameArea,
      localStorageZoomKey: "bga-zoom_pacts",
      zoomLevels: [0.3, 0.375, 0.5, 0.625, 0.75, 0.875, 1, 1.125, 1.25, 1.5],
      defaultZoom: window.innerWidth <= 400 ? 0.3 : 1,
    });

    this.setupNotifications();
  }
  public setupNotifications() {
    this.bga.notifications.setupPromiseNotifications();
  }

  private setupStocks() {}
}
