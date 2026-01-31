import { Manager as AnimationManager } from "../bga-animations";
import { IFactions } from "./components/factions/types";
import { Pacts } from "./components/pacts/Pacts";
import type { IPacts } from "./components/pacts/types";
import { Tiles } from "./components/tiles/Tiles";
import type { ITiles } from "./components/tiles/types";
import { TimeMarker } from "./components/timeMarker/timeMarker";
import type { ITimeMarker } from "./components/timeMarker/types";
import { BgaAnimations, BgaZoom } from "./libs";
import type { PactsGamedatas } from "./pacts.d";

export class Game {
  public bga: Bga<PactsGamedatas>;
  public gamedatas: PactsGamedatas;
  public animations: AnimationManager;
  public tiles: ITiles;
  public timeMarker: ITimeMarker;
  public pacts: IPacts;
  public factions: IFactions;

  constructor(bga: Bga<PactsGamedatas>) {
    this.bga = bga;
  }

  public setup(gamedatas: PactsGamedatas) {
    this.gamedatas = gamedatas;
    this.animations = new BgaAnimations.Manager({
      animationsActive: () => this.bga.gameui.bgaAnimationsActive(),
    });

    this.setupTemplate();
    this.setupStocks();

    this.setupNotifications();
  }

  public setupNotifications() {
    this.bga.notifications.setupPromiseNotifications();
  }

  private setupTemplate() {
    const gameAreaContainer = this.bga.gameArea.getElement();
    gameAreaContainer.insertAdjacentHTML(
      "beforeend",
      /* html */
      `<div id="pac_gameArea" class="pac_gameArea">
        <div id="pac_courtHandWrapper" class="pac_courtHandWrapper">
          <h3 id="pac_courtHandTitle" class="pac_title pac_courtHandTitle">${_("Hand (Court cards)")}</h3>
          <div id="pac_courtHand" class="pac_courtHand"></div>
        </div>
        <div id="pac_pactHand" class="pac_pactHand"></div>
        <div id="pac_main" class="pac_main">
          <div id="pac_decks" class="pac_decks">
          <div id="pac_regularDeck" class="pac_deck"></div>
          <div id="pac_specialDeck" class="pac_deck"></div>
        </div>
        <div id="pac_mat" class="pac_mat">
          <div id="pac_regions" class="pac_regions"></div>
          <div id="pac_tiles" class="pac_tiles"></div>
          <div id="pac_timeTrack" class="pac_timeTrack"></div>
        </div>
      </div>`,
    );

    const gameArea = document.getElementById("pac_gameArea");

    new BgaZoom.ZoomManager({
      element: gameArea,
      localStorageZoomKey: "bga-zoom_pacts",
      zoomLevels: [0.3, 0.375, 0.5, 0.625, 0.75, 0.875, 1, 1.125, 1.25, 1.5],
      defaultZoom: window.innerWidth <= 400 ? 0.3 : 1,
    });
  }

  private setupStocks() {
    const TileManager = new Tiles(this);
    TileManager.setup();

    const TimeMarkerManager = new TimeMarker(this);
    TimeMarkerManager.setup();

    const PactManager = new Pacts(this);
    PactManager.setup();
  }
}
