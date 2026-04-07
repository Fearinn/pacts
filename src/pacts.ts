import { Manager as AnimationManager } from "../bga-animations";
import { Cubes } from "./components/cubes/Cubes";
import { NotifCubes } from "./components/cubes/NotifCubes";
import type { ICubes } from "./components/cubes/types";
import { Factions } from "./components/factions/Factions";
import { NotifFactions } from "./components/factions/NotifFactions";
import type { IFactions } from "./components/factions/types";
import { Moves } from "./components/moves/Moves";
import type { IMoves } from "./components/moves/types";
import { NotifPacts } from "./components/pacts/NotifPacts";
import { Pacts } from "./components/pacts/Pacts";
import type { IPacts } from "./components/pacts/types";
import { Regions } from "./components/regions/Regions";
import { IRegions } from "./components/regions/types";
import { NotifTiles } from "./components/tiles/NotifTiles";
import { Tiles } from "./components/tiles/Tiles";
import type { ITiles } from "./components/tiles/types";
import { TimeMarker } from "./components/timeMarker/timeMarker";
import type { ITimeMarker } from "./components/timeMarker/types";
import { BgaAnimations, BgaZoom } from "./libs";
import { NotifCommon } from "./NotifCommon";
import type { PactsGamedatas, PactsPlayer } from "./pacts.d";
import { AuctionBid } from "./states/auction/AuctionBid";
import { AuctionChoose } from "./states/auction/AuctionChoose";
import { AuctionPlace } from "./states/auction/AuctionPlace";
import { ChooseCourt } from "./states/ChooseCourt";
import { ChooseFaction } from "./states/ChooseFaction";
import { ChooseMoveOrigin } from "./states/ChooseMoveOrigin";
import { ChooseMoveTarget } from "./states/ChooseMoveTarget";
import { ChoosePile } from "./states/ChoosePile";
import { ChooseRegionToPlace } from "./states/ChooseRegionToPlace";
import { BansheesActive } from "./states/factions/BansheesActive";
import { ChangelingsActive } from "./states/factions/ChangelingsActive";
import { ChangelingsPassive } from "./states/factions/ChangelingsPassive";
import { CuSidheActive } from "./states/factions/CuSidheActive";
import { DragonsActive } from "./states/factions/DragonsActive";
import { FirBolgActive } from "./states/factions/FirBolgActive";
import { FirBolgTarget } from "./states/factions/FirBolgTarget";
import { FomoriansActive } from "./states/factions/FomoriansActive";
import { FomoriansPassive } from "./states/factions/FomoriansPassive";
import { KelpiesActive } from "./states/factions/KelpiesActive";
import { SelkiesActive } from "./states/factions/SelkiesActive";
import { SluaghActive } from "./states/factions/SluaghActive";
import { TuathDeActive } from "./states/factions/TuathDeActive";
import { TuathDeActive2 } from "./states/factions/TuathDeActive2";
import { TuathDeTarget } from "./states/factions/TuathDeTarget";
import { PlayerTurn } from "./states/PlayerTurn";
import { RemoveCubes } from "./states/RemoveCubes";
import { SplitPacts } from "./states/SplitPacts";

export class Game {
  public bga: Bga<PactsPlayer, PactsGamedatas>;
  public gamedatas: PactsGamedatas;
  public animations: AnimationManager;
  public tiles: ITiles;
  public timeMarker: ITimeMarker;
  public pacts: IPacts;
  public factions: IFactions;
  public cubes: ICubes;
  public regions: IRegions;
  public moves: IMoves;

  constructor(bga: Bga<PactsPlayer, PactsGamedatas>) {
    this.bga = bga;
    this.registerStates();
  }

  public setup(gamedatas: PactsGamedatas) {
    this.gamedatas = gamedatas;

    this.animations = new BgaAnimations.Manager({
      animationsActive: () => this.bga.gameui.bgaAnimationsActive(),
    });

    this.preloadImages();
    this.setupTemplate();
    this.setupStocks();
    this.setupNotifications();
  }

  public setupNotifications() {
    this.bga.notifications.setupPromiseNotifications({
      handlers: [
        new NotifCommon(this),
        new NotifFactions(this),
        new NotifPacts(this),
        new NotifCubes(this),
        new NotifTiles(this),
      ],
    });
  }

  private preloadImages(): void {
    this.bga.images.preloadImages([
      "pacts/courtPact_0-seelie.jpg",
      "pacts/courtPact_0-unseelie.jpg",
      "pacts/regularPact_0.jpg",
      "pacts/specialPact_0.jpg",
      "cubes/seelieCube.png",
      "cubes/unseelieCube.png",
    ]);

    for (let i = 1; i <= 7; i++) {
      this.bga.images.preloadImage(`pacts/courtPact_${i}.jpg`);
    }

    for (let i = 8; i <= 17; i++) {
      this.bga.images.preloadImage(`pacts/regularPact_${i}.jpg`);
    }

    for (let i = 18; i <= 20; i++) {
      this.bga.images.preloadImage(`pacts/specialPact_${i}.jpg`);
    }

    for (let i = 1; i <= 5; i++) {
      this.bga.images.preloadImage(`tiles/tileBack_${i}.jpg`);
    }

    for (let i = 3; i <= 7; i++) {
      this.bga.images.preloadImage(`tiles/tileFront_${i}.jpg`);
    }
  }

  private setupTemplate(): void {
    const { pilesToCourts } = this.gamedatas;

    document.getElementById("gotonexttable_wrap").insertAdjacentHTML(
      "afterend",
      /* html */
      `<div id="pac_undoActions" class="pac_undoActions"></div>`,
    );
    const gameAreaContainer = this.bga.gameArea.getElement();
    gameAreaContainer.insertAdjacentHTML(
      "beforeend",
      /* html */
      `<div id="pac_gameArea" class="pac_gameArea">
        <div id="pac_factionHand" class="pac_factionHand"></div>
        <div id="pac_main" class="pac_main">
          <div id="pac_mat" class="pac_mat">
            <div id="pac_scoreTrack" class="pac_scoreTrack"></div>
            <div id="pac_timeTrack" class="pac_timeTrack"></div>
            <div id="pac_cubes" class="pac_cubes"></div>
            <div id="pac_tiles" class="pac_tiles"></div>
            <div id="pac_moves" class="pac_moves"></div>
            <div id="pac_regions" class="pac_regions"></div>
          </div>
          <div id="pac_battleground" class="pac_battleground">
            <div id="pac_pile-1" class="pac_pile" data-pile="1" data-court=${pilesToCourts[1]}></div>
            <div id="pac_pile-2" class="pac_pile" data-pile="2" data-court=${pilesToCourts[2]}>
              <div id="pac_pileMarker" class="pac_pileMarker pac_card"></div>
            </div>
            <div id="pac_handWrapper" class="pac_handWrapper pac_handWrapper">
              <h3 id="pac_handTitle" class="pac_title pac_handTitle">${_("COURT cards")}</h3>
              <div id="pac_hand" class="pac_hand"></div>
            </div>
          </div>
        </div>
        <div id="pac_assets" class="pac_assets">
          <div id="pac_factionBoard" class="pac_factionBoard"></div>
          <div id="pac_decks" class="pac_decks">
              <div id="pac_regularDeck" class="pac_deck"></div>
              <div id="pac_specialDeck" class="pac_deck"></div>
              <div id="pac_discard" class="pac_discard"></div> 
          </div>
        </div>
      </div>`,
    );

    if (this.bga.players.isCurrentPlayerSpectator()) {
      document.getElementById("pac_handWrapper").style.display = "none";
    }

    this.bga.gameui.addTooltip("pac_pileMarker", _("2nd Player marker"), "");
    const { players } = this.gamedatas;

    this.keysToNumbers(players).forEach((playerId) => {
      const { court } = players[playerId];

      document.getElementById("pac_decks").insertAdjacentHTML(
        "beforeend",
        /* html */
        `<div id="pac_courtDiscard-${playerId}" class="pac_discard"></div>`,
      );

      this.bga.gameui.addTooltip(
        `pac_courtDiscard-${playerId}`,
        this.bga.gameui.format_string_recursive("${court} Court cards", {
          court: court === "seelie" ? _("Seelie") : _("Unseelie"),
        }),
        "",
      );

      [1, 2, 3, 4, 5, 6].forEach((regionId) => {
        document.getElementById("pac_cubes").insertAdjacentHTML(
          "beforeend",
          `<div id="pac_cubeWrapper-${regionId}-${court}" class="pac_cubeWrapper"
          data-region="${regionId}" data-court="${court}">
            <div id="pac_cubeSlot-${regionId}-${court}" class="pac_cubeSlot"
            data-region="${regionId}" data-court="${court}"></div>
            <div id="pac_cubeCount-${regionId}-${court}" class="pac_cubeCounter" 
            data-region="${regionId}" data-court="${court}"></div>
          </div>`,
        );

        this.bga.gameui.addTooltip(
          `pac_cubeCount-${regionId}-${court}`,
          this.bga.gameui.format_string(_("${court} cubes"), {
            court: court === "seelie" ? _("Seelie") : _("Unseelie"),
          }),
          "",
        );
      });
    });

    const gameArea = document.getElementById("pac_gameArea");

    new BgaZoom.ZoomManager({
      element: gameArea,
      localStorageZoomKey: "bga-zoom_pacts",
      zoomLevels: [
        0.25, 0.275, 0.3, 0.35, 0.375, 0.5, 0.625, 0.75, 0.875, 1, 1.125, 1.25,
        1.5,
      ],
      defaultZoom: window.innerWidth <= 400 ? 0.3 : 1,
    });
  }

  private setupStocks() {
    const _Tiles = new Tiles(this);
    _Tiles.setup();

    const _TimeMarker = new TimeMarker(this);
    _TimeMarker.setup();

    const _Cubes = new Cubes(this);
    _Cubes.setup();

    const _Pacts = new Pacts(this);
    _Pacts.setup();

    const _Factions = new Factions(this);
    _Factions.setup();

    const _Regions = new Regions(this);
    _Regions.setup();

    const _Moves = new Moves(this);
    _Moves.setup();
  }

  private registerStates(): void {
    const states = {
      ChooseFaction: new ChooseFaction(this),
      AuctionBid: new AuctionBid(this),
      AuctionPlace: new AuctionPlace(this),
      AuctionChoose: new AuctionChoose(this),
      ChooseCourt: new ChooseCourt(this),
      SplitPacts: new SplitPacts(this),
      ChoosePile: new ChoosePile(this),
      PlayerTurn: new PlayerTurn(this),
      ChooseRegionToPlace: new ChooseRegionToPlace(this),
      ChooseMoveOrigin: new ChooseMoveOrigin(this),
      ChooseMoveTarget: new ChooseMoveTarget(this),
      RemoveCubes: new RemoveCubes(this),
      KelpiesActive: new KelpiesActive(this),
      ChangelingsActive: new ChangelingsActive(this),
      ChangelingsPassive: new ChangelingsPassive(this),
      FirBolgActive: new FirBolgActive(this),
      FirBolgTarget: new FirBolgTarget(this),
      SluaghActive: new SluaghActive(this),
      DragonsActive: new DragonsActive(this),
      BansheesActive: new BansheesActive(this),
      CuSidheActive: new CuSidheActive(this),
      SelkiesActive: new SelkiesActive(this),
      FomoriansActive: new FomoriansActive(this),
      FomoriansPassive: new FomoriansPassive(this),
      TuathDeActive: new TuathDeActive(this),
      TuathDeActive2: new TuathDeActive2(this),
      TuathDeTarget: new TuathDeTarget(this),
    };

    for (const stateName in states) {
      const stateClass = states[stateName];
      this.bga.states.register(stateName, stateClass);
    }
  }

  public keysToNumbers(object: Record<string, any>): number[] {
    return Object.keys(object).map((key) => {
      return Number(key);
    });
  }

  public async performAction(
    actionName:
      | "actSkipCourt"
      | "actChooseCourt"
      | "actChooseCourtUndo"
      | "actChooseFaction"
      | "actChooseFactionUndo"
      | "actBid"
      | "actDeclineBid"
      | "actAuctionPlace"
      | "actAuctionChoose"
      | "actSplitPacts"
      | "actChoosePile"
      | "actPoints"
      | "actPlace"
      | "actStartMove"
      | "actMove"
      | "actFinishMove"
      | "actSkipTurn"
      | "actRestartTurn"
      | "actRemove"
      | "actSkipRemoval"
      | "actAbility"
      | "actKelpiesActive"
      | "actChangelingsActive"
      | "actChangelingsPassive"
      | "actFirBolgActive"
      | "actSluaghActive"
      | "actDragonsActive"
      | "actBansheesActive"
      | "actCuSidheActive"
      | "actFomoriansActive"
      | "actFomoriansPassive"
      | "actTuathDeActive"
      | "actTuathDeActive2"
      | "actCancelAbility",
    args?: Record<string, any>,
    params?: {
      checkAction: boolean;
      checkPossibleActions: boolean;
    },
  ): Promise<void> {
    await this.bga.actions.performAction(actionName, args, params).catch(() => {
      this.bga.states.restoreServerGameState();
    });
  }

  public addButton(
    label: string,
    callback: () => void,
    params: {
      type?: "general" | "alert" | "undo";
      color?: "primary" | "secondary" | "alert";
      id?: string;
      classes?: string | string[];
      destination?: HTMLElement;
      disabled?: boolean;
      tooltip?: string;
      confirm?: () => string | null;
    } = {},
  ): HTMLButtonElement {
    let { type = "general" } = params;

    if (type === "alert" || type === "undo") {
      params.color = "alert";

      if (type === "undo") {
        params.destination = document.getElementById("pac_undoActions");
      }
    }

    document.getElementById(params.id)?.remove();
    return this.bga.statusBar.addActionButton(label, callback, params);
  }

  public addConfirmation(label: string, callback: () => void) {
    const button = this.addButton(label, callback, {
      id: "pac_confirmationBtn",
    });
    document
      .getElementById("generalactions")
      .insertAdjacentElement("afterbegin", button);
  }

  public removeConfirmation(): void {
    document.getElementById("pac_confirmationBtn")?.remove();
  }

  public addUndo(
    actionName:
      | "actRestartTurn"
      | "actChooseCourtUndo"
      | "actChooseFactionUndo",
  ): HTMLButtonElement {
    return this.addButton(
      `<i class="fa6 fa6-backward-fast"></i>`,
      () => {
        this.bga.states.restoreServerGameState();

        this.performAction(
          actionName,
          {},
          { checkAction: false, checkPossibleActions: true },
        );
      },
      {
        id: "pac_undoButton",
        type: "undo",
        confirm: () => {
          return _("Your turn will be restarted");
        },
        tooltip: _("restart turn"),
      },
    );
  }

  public removeUndo(): void {
    document.getElementById("pac_undoActions").innerHTML = "";
  }

  public bgaFormatText(
    log: string,
    args: Record<string, any>,
  ): { log: string; args: Record<string, any> } {
    try {
      args.cubeIcon = _("cube(s)");
      args.oppCubeIcon = _("opposing cube(s)");

      const keys = Object.keys(args);
      keys.forEach((key) => {
        if (key.includes("Label")) {
          args[key] =
            /* html */ `<span class="pac_logHighlight">${_(args[key])}</span>`;
        }

        if (key === "cubeIcon" || key === "oppCubeIcon") {
          const playerId =
            args.playerId || this.bga.players.getCurrentPlayerId();

          let { court } = this.bga.players.getPlayer(playerId);

          if (key === "oppCubeIcon") {
            court = court === "seelie" ? "unseelie" : "seelie";
          }

          const backgroundImage = `url(${g_gamethemeurl}img/cubes/${court}Cube.png)`;

          args[key] =
            /* html */ `<span class="pac_cubeIcon pac_card" style="background-image: ${backgroundImage};"></span>`;
        }
      });
    } catch (error) {
      console.error(error);
    }

    return { log, args };
  }
}
