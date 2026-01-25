const BgaAnimations = await globalThis.importEsmLib("bga-animations", "1.x");
const BgaCards = await globalThis.importEsmLib("bga-cards", "1.x");
const [BgaHelp, BgaZoom] = await globalThis.importDojoLibs([
    g_gamethemeurl + "modules/js/bga-help.js",
    g_gamethemeurl + "modules/js/bga-zoom.js",
]);

class Cards {
    constructor(game) {
        this.game = game;
        this.bga = game.bga;
        this.gamedatas = game.gamedatas;
    }
}
function formatCard(card) {
    const numericFields = ["id", "type_arg", "location_arg"];
    Object.keys(card).forEach((key) => {
        if (numericFields.includes(key)) {
            card[key] = Number(card[key]);
        }
    });
}

class Tiles extends Cards {
    constructor(game) {
        super(game);
        this.TILES = this.gamedatas.TILES;
    }
    build() {
        const manager = new BgaCards.Manager({
            animationManager: this.game.animations,
            type: "pac_tile",
            cardHeight: 50,
            cardWidth: 50,
            isCardVisible: (card) => {
                return card.type === "front";
            },
            setupDiv: (card, element) => {
                element.classList.add("pac_card");
            },
            setupFrontDiv: (card, element) => {
                const { type, value } = card;
                if (type !== "front") {
                    return;
                }
                element.style.backgroundImage = `url(${g_gamethemeurl}img/tiles/tileFront-${value}.jpg)`;
            },
            setupBackDiv: (card, element) => {
                const { type, value } = card;
                if (type !== "back") {
                    return;
                }
                element.style.backgroundImage = `url(${g_gamethemeurl}img/tiles/tileBack-${value}.jpg)`;
            },
        });
        const stocks = {
            regions: new BgaCards.SlotStock(manager, document.getElementById("pac_tiles"), {
                slotsIds: [1, 2, 3, 4, 5, 6],
                mapCardToSlot: (card) => {
                    return card.location_arg;
                },
                autoPlace: (card) => {
                    return card.location === "region";
                },
            }),
        };
        this.game.tiles = {
            manager,
            stocks,
        };
    }
    setup() {
        this.build();
        const { manager } = this.game.tiles;
        const { tileCards } = this.gamedatas;
        console.log(tileCards);
        manager.placeCards(tileCards);
    }
}

class TimeMarker extends Cards {
    constructor(game) {
        super(game);
    }
    build() {
        const manager = new BgaCards.Manager({
            animationManager: this.game.animations,
            type: "pac_timeMarker",
            cardHeight: 50,
            cardWidth: 50,
            cardBorderRadius: "50%",
            isCardVisible: () => true,
            setupDiv: (card, element) => {
                element.classList.add("pac_card");
            },
        });
        const stocks = {
            board: new BgaCards.SlotStock(manager, document.getElementById("pac_timeTrack"), {
                gap: "4px",
                slotsIds: [1, 2, 3, 4, 5, 6],
                mapCardToSlot: (card) => {
                    return card.location_arg;
                },
                autoPlace: () => true,
            }),
        };
        this.game.timeMarker = {
            manager,
            stocks,
        };
    }
    setup() {
        this.build();
        const { manager } = this.game.timeMarker;
        const { time } = this.gamedatas;
        manager.placeCard({ id: 1, location_arg: time });
    }
}

class Game {
    constructor(bga) {
        this.bga = bga;
    }
    setup(gamedatas) {
        this.gamedatas = gamedatas;
        this.animations = new BgaAnimations.Manager({
            animationsActive: () => this.bga.gameui.bgaAnimationsActive(),
        });
        this.setupTemplate();
        this.setupStocks();
        this.setupNotifications();
    }
    setupNotifications() {
        this.bga.notifications.setupPromiseNotifications();
    }
    setupTemplate() {
        const gameAreaContainer = this.bga.gameArea.getElement();
        gameAreaContainer.insertAdjacentHTML("beforeend", 
        /* html */
        `<div id="pac_gameArea" class="pac_gameArea">
          <div id="pac_courtHand" class="pac_courtHand"></div>
          <div id="pac_pactHand" class="pac_pactHand"></div>
          <div id="pac_main" class="pac_main">
                <div id="pac_decks" class="pac_decks">
                <div id="pac_deck-common" class="pac_deck"></div>
                <div id="pac_deck-special" class="pac_deck"></div>
          </div>
          <div id="pac_mat" class="pac_mat">
            <div id="pac_regions" class="pac_regions"></div>
            <div id="pac_tiles" class="pac_tiles"></div>
            <div id="pac_timeTrack" class="pac_timeTrack"></div>
          </div>
      </div>`);
        const gameArea = document.getElementById("pac_gameArea");
        new BgaZoom.ZoomManager({
            element: gameArea,
            localStorageZoomKey: "bga-zoom_pacts",
            zoomLevels: [0.3, 0.375, 0.5, 0.625, 0.75, 0.875, 1, 1.125, 1.25, 1.5],
            defaultZoom: window.innerWidth <= 400 ? 0.3 : 1,
        });
    }
    setupStocks() {
        const TileManager = new Tiles(this);
        TileManager.setup();
        const TimeMarkerManager = new TimeMarker(this);
        TimeMarkerManager.setup();
    }
}

export { Game };
