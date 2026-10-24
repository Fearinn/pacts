const BgaAnimations = await globalThis.importEsmLib("bga-animations", "1.x");
const BgaCards = await globalThis.importEsmLib("bga-cards", "1.x");
const [BgaHelp, BgaZoom] = (await globalThis.importDojoLibs([
    g_gamethemeurl + "modules/js/bga-help.js",
    g_gamethemeurl + "modules/js/bga-zoom.js",
]));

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

class Cubes extends Cards {
    constructor(game) {
        super(game);
    }
    build() {
        const manager = new BgaCards.Manager({
            animationManager: this.game.animations,
            type: "pac_cube",
            cardHeight: 30,
            cardWidth: 30,
            isCardVisible: (card) => {
                return true;
            },
            setupDiv: ({ type: court }, element) => {
                element.classList.add("pac_card");
                element.dataset.court = court;
                element.style.backgroundImage = `url(${this.bga.images.getImgUrl(`cubes/${court}Cube.png`)})`;
            },
        });
        const board = {
            seelie: {},
            unseelie: [],
        };
        const counters = {};
        const { players, cubeHandCounts, factionId, oppFactionId } = this.gamedatas;
        this.game.keysToNumbers(players).forEach((playerId) => {
            const { court } = players[playerId];
            this.bga.playerPanels.getElement(playerId).insertAdjacentHTML("beforeend", 
            /* html */
            `<div id="pac_cubeHandCounter-${playerId}" class="pac_cubeHandCounter">
          <i class="pac_cubeIcon pac_card" data-court="${court}"></i>
          <span id="pac_cubeHandCount-${playerId}"></span>
        </div>`);
            const handCounter = new ebg.counter();
            handCounter.create(`pac_cubeHandCount-${playerId}`, {
                value: cubeHandCounts[playerId],
            });
            this.bga.gameui.addTooltip(`pac_cubeHandCounter-${playerId}`, _("cube supply"), "");
            counters[playerId] = {
                hand: handCounter,
            };
            [1, 2, 3, 4, 5, 6].forEach((regionId) => {
                board[court][regionId] = new BgaCards.ManualPositionStock(manager, document.getElementById(`pac_cubeSlot-${regionId}-${court}`), {
                    autoPlace: ({ type, location, location_arg }) => {
                        return (location === "board" &&
                            type === court &&
                            location_arg === regionId);
                    },
                }, (container, cards, lastCard, stock) => {
                    const scaledContainer = document.getElementById("pac_gameArea");
                    const rect = container.getBoundingClientRect();
                    const style = window.getComputedStyle(scaledContainer);
                    const transform = style.transform;
                    let scale = 1;
                    if (transform && transform !== "none") {
                        const match = transform.match(/^matrix\((.+)\)$/);
                        if (match) {
                            const values = match[1]
                                .split(",")
                                .map((v) => parseFloat(v.trim()));
                            scale = values[0];
                        }
                    }
                    const unscaledWidth = rect.width / scale;
                    const unscaledHeight = rect.height / scale;
                    const cardW = manager.getCardWidth();
                    const cardH = manager.getCardHeight();
                    const n = cards.length;
                    if (n === 0) {
                        return;
                    }
                    let cols = Math.ceil(Math.sqrt((unscaledWidth / unscaledHeight) * n));
                    cols = Math.max(1, Math.min(n, cols));
                    const rows = Math.ceil(n / cols);
                    const minOffset = Math.max(4, Math.floor(cardW * 0.12));
                    let spacingX = cols > 1 ? (unscaledWidth - cardW) / (cols - 1) : 0;
                    let spacingY = rows > 1 ? (unscaledHeight - cardH) / (rows - 1) : 0;
                    spacingX = Math.min(spacingX, cardW + 10);
                    spacingY = Math.min(spacingY, cardH + 10);
                    spacingX = Math.max(spacingX, minOffset);
                    spacingY = Math.max(spacingY, minOffset);
                    const totalWidth = (cols - 1) * spacingX + cardW;
                    const totalHeight = (rows - 1) * spacingY + cardH;
                    const startX = Math.max(0, (unscaledWidth - totalWidth) / 2);
                    const startY = Math.max(0, (unscaledHeight - totalHeight) / 2);
                    let zIndex = 1;
                    cards.forEach((card, i) => {
                        const cardElement = stock.getCardElement(card);
                        const col = i % cols;
                        const row = Math.floor(i / cols);
                        let x = startX + col * spacingX;
                        let y = startY + row * spacingY;
                        x = Math.max(0, Math.min(unscaledWidth - cardW, x));
                        y = Math.max(0, Math.min(unscaledHeight - cardH, y));
                        cardElement.style.left = `${x}px`;
                        cardElement.style.top = `${y}px`;
                        cardElement.style.zIndex = `${zIndex++}`;
                    });
                });
                const counter = new ebg.counter();
                counter.create(`pac_cubeCount-${regionId}-${court}`);
                counters[playerId][regionId] = counter;
                board[court][regionId].onCardCountChange = (cardCount) => {
                    counter.toValue(cardCount);
                    if (this.bga.players.isCurrentPlayerSpectator()) {
                        return;
                    }
                    const slotElement = document.querySelector(`#pac_tiles [data-slot-id="${regionId}"]`);
                    const isCurrentPlayer = playerId === this.bga.players.getCurrentPlayerId();
                    const oppCourt = court === "seelie" ? "unseelie" : "seelie";
                    const oppCardCount = board[oppCourt][regionId].getCardCount();
                    const winningClass = "pac_tileSlot-winning";
                    const losingClass = "pac_tileSlot-losing";
                    slotElement.classList.remove(losingClass);
                    slotElement.classList.remove(winningClass);
                    if (cardCount > oppCardCount) {
                        slotElement.classList.add(isCurrentPlayer ? winningClass : losingClass);
                        return;
                    }
                    if (cardCount < oppCardCount) {
                        slotElement.classList.add(isCurrentPlayer ? losingClass : winningClass);
                        return;
                    }
                    if (factionId === 10) {
                        slotElement.classList.add(isCurrentPlayer ? winningClass : losingClass);
                        return;
                    }
                    if (oppFactionId === 10) {
                        slotElement.classList.add(isCurrentPlayer ? losingClass : winningClass);
                        return;
                    }
                };
            });
        });
        const stocks = {
            board,
            scoreTrack: new BgaCards.SlotStock(manager, document.getElementById("pac_scoreTrack"), {
                slotsIds: Array.from({ length: 52 }, (_, i) => i),
                mapCardToSlot: ({ location_arg: points }) => {
                    if (points > 50) {
                        return 51;
                    }
                    return points;
                },
            }),
        };
        this.game.cubes = {
            manager,
            stocks,
            counters,
        };
    }
    setup() {
        this.build();
        const { gamedatas, cubes } = this.game;
        const { cubeBoard, players } = gamedatas;
        const { manager, stocks } = cubes;
        manager.placeCards(cubeBoard);
        const { scoreTrack } = stocks;
        const scoreCubes = this.game.keysToNumbers(players).map((playerId) => {
            const score = this.bga.playerPanels.getScoreCounter(playerId).getValue();
            const court = players[playerId].court;
            const card = {
                id: playerId,
                type: court,
                location: "scoreTrack",
                location_arg: score,
            };
            return card;
        });
        scoreTrack.addCards(scoreCubes);
    }
    async removeAllStocks() {
        const { stocks } = this.game.cubes;
        const { board } = stocks;
        ["seelie", "unseelie"].forEach((court) => {
            this.game.keysToNumbers(board[court]).forEach((regionId) => {
                const stock = board[court][regionId];
                stock.removeAll();
                stock.remove();
            });
        });
    }
}

class NotifCommon {
    constructor(game) {
        this.game = game;
        this.bga = game.bga;
    }
    async notif_endRound(args) {
        const { round } = args;
        const { board } = this.game.timeMarker.stocks;
        board.addCard({ id: 1, location_arg: round <= 6 ? round : 6 });
        document.querySelectorAll("[data-pile]").forEach((element) => {
            element.removeAttribute("data-court");
        });
    }
    async notif_auctionChoose(args) {
        let oldPlayers = this.game.gamedatas.players;
        const { players, courtCards, factionCards } = args;
        this.game.keysToNumbers(oldPlayers).forEach((playerId) => {
            const player = players[playerId];
            oldPlayers[playerId] = {
                ...oldPlayers[playerId],
                ...player,
            };
            const { court, color, name } = player;
            document
                .querySelectorAll(".playername, .name_span")
                .forEach((element) => {
                if (element.textContent !== name) {
                    return;
                }
                element.style.color = `#${color}`;
                if (court === "seelie") {
                    element.style.background = "#bbbbbb";
                }
                else {
                    element.style.removeProperty("background");
                }
            });
            document.getElementById(`player_name_${playerId}`)
                .firstElementChild.style.color = `#${color}`;
            document.querySelector(`#pac_cubeHandCounter-${playerId} i[data-court]`).dataset.court = court;
            document.querySelector(`#pac_handIcon-${playerId}`).dataset.court = court;
        });
        const { board } = this.game.factions.stocks;
        await board.addCards(factionCards);
        const promises = [];
        const { hand } = this.game.pacts.stocks;
        courtCards.forEach((card) => {
            const playerId = this.bga.players.getCurrentPlayerId();
            if (card.location_arg === playerId) {
                promises.push(hand.addCard(card, {
                    fromElement: this.bga.playerPanels.getElement(playerId),
                }));
            }
        });
        await Promise.all(promises);
    }
    async notif_choosePile(args) {
        const { pilesToCourts } = args;
        document.querySelectorAll("[data-pile]").forEach((element) => {
            const pileId = Number(element.dataset.pile);
            element.dataset.court = pilesToCourts[pileId];
        });
    }
    async notif_winRegion(args) {
        const { playerId, points, regionId } = args;
        const { color } = this.bga.players.getPlayer(playerId);
        this.bga.gameui.displayScoring(`pac_region-${regionId}`, color === "ffffff" ? "183c26" : color, points, undefined, 16, 16);
        await this.bga.gameui.wait(1000);
    }
    async notif_setPlayerCounter(args) {
        const { playerId, name, value } = args;
        const { cubes, gamedatas } = this.game;
        if (name === "player_score") {
            const { scoreTrack } = cubes.stocks;
            scoreTrack.addCard({
                id: playerId,
                type: gamedatas.players[playerId].court,
                location: "scoreTrack",
                location_arg: value > 50 ? 51 : value,
            });
        }
    }
    async notif_updateRegionsWinners(args) {
        if (this.bga.players.isCurrentPlayerSpectator()) {
            return;
        }
        const currentPlayerId = this.bga.players.getCurrentPlayerId();
        const { regionsWinnersIds } = args;
        this.game.keysToNumbers(regionsWinnersIds).forEach((regionId) => {
            const playerId = regionsWinnersIds[regionId];
            const slotElement = document.querySelector(`#pac_tiles [data-slot-id="${regionId}"]`);
            if (playerId === currentPlayerId) {
                slotElement.classList.remove("pac_tileSlot-losing");
                slotElement.classList.add("pac_tileSlot-winning");
                return;
            }
            slotElement.classList.remove("pac_tileSlot-winning");
            slotElement.classList.add("pac_tileSlot-losing");
        });
    }
}

class NotifCubes extends NotifCommon {
    constructor(game) {
        super(game);
        this.cubes = this.game.cubes;
    }
    async notif_placeCubes(args) {
        const { playerId, regionId, cards } = args;
        const { stocks, counters } = this.cubes;
        const { board } = stocks;
        const { court } = this.game.gamedatas.players[playerId];
        counters[playerId].hand.incValue(-cards.length);
        await board[court][regionId].addCards(cards, {
            fromElement: this.bga.playerPanels.getElement(playerId),
        });
    }
    async notif_removeCubes(args) {
        const { regionId, cards } = args;
        const { stocks, counters } = this.cubes;
        const { board } = stocks;
        const promises = [];
        cards.forEach((card) => {
            const playerId = card.location_arg;
            const { court } = this.game.gamedatas.players[playerId];
            counters[playerId].hand.incValue(1);
            const promise = board[court][regionId].removeCards(cards, {
                slideTo: this.bga.playerPanels.getElement(playerId),
            });
            promises.push(promise);
        });
        await Promise.all(promises);
    }
    async notif_moveCubes(args) {
        const { targetId, cards, court } = args;
        const { board } = this.cubes.stocks;
        await board[court][targetId].addCards(cards);
    }
}

class Factions extends Cards {
    constructor(game) {
        super(game);
        this.FACTIONS = this.gamedatas.FACTIONS;
    }
    build() {
        const manager = new BgaCards.Manager({
            animationManager: this.game.animations,
            type: "pac_faction",
            selectableCardStyle: {
                outlineSize: 0,
            },
            cardHeight: 278,
            cardWidth: 407.7,
            isCardVisible: (card) => {
                return !!card.type_arg;
            },
            setupDiv: (card, element) => {
                element.classList.add("pac_card");
            },
            setupFrontDiv: ({ type_arg: factionId, location_arg: playerId }, element) => {
                const { court } = this.bga.players.getPlayer(playerId);
                element.style.backgroundImage = `url(${g_gamethemeurl}img/factions/${court}Faction_${factionId}.jpg)`;
                const { label, passiveAbility, activeAbility, subtitle } = this.FACTIONS[factionId];
                this.bga.gameui.addTooltipHtml(element.id, 
                /* html */
                `<div class="pac_factionTooltip">
            <h4>${_(label)}</h4>
            <h5>~ ${_(subtitle)} ~</h5>
            <p><span>${_("Passive:")}</span> ${this.bga.gameui.format_string_recursive(_(passiveAbility), {
                    playerId,
                })}</p>
            <p><span>${_("Active:")}</span> ${this.bga.gameui.format_string_recursive(_(activeAbility), {
                    playerId,
                })}</p>
          </div>`);
            },
        });
        const stocks = {
            hand: new BgaCards.LineStock(manager, document.getElementById("pac_factionHand"), {
                gap: "16px",
                autoPlace: ({ location }) => {
                    const stateName = this.bga.states.getCurrentMainStateName();
                    return (location === "hand" ||
                        (location === "board" &&
                            ["AuctionBid", "AuctionChoose"].includes(stateName)));
                },
            }),
            board: new BgaCards.LineStock(manager, document.getElementById("pac_factionBoard"), {
                gap: "16px",
                autoPlace: ({ location }) => {
                    return location === "board";
                },
                sort: (a, b) => {
                    const currentPlayerId = this.bga.players.getCurrentPlayerId();
                    const aMatches = a.location_arg === currentPlayerId ? 0 : 1;
                    const bMatches = b.location_arg === currentPlayerId ? 0 : 1;
                    return aMatches - bMatches;
                },
            }),
        };
        this.game.factions = {
            manager,
            stocks,
        };
    }
    setup() {
        this.build();
        const { factionHand, factionBoard } = this.gamedatas;
        const { manager } = this.game.factions;
        manager.placeCards([...factionHand, ...factionBoard]);
    }
}

class NotifFactions extends NotifCommon {
    constructor(game) {
        super(game);
    }
    async notif_chooseFaction(args) {
        const { playerId, card } = args;
        const { hand } = this.game.factions.stocks;
        const cardToRemove = hand.getCards().find((filteredCard) => {
            return card.id !== filteredCard.id;
        });
        await hand.removeCard(cardToRemove, {
            slideTo: this.bga.playerPanels.getElement(playerId),
        });
    }
    async notif_chooseFactionUndo(args) {
        const { playerId, card } = args;
        const { hand } = this.game.factions.stocks;
        await hand.addCard(card, {
            fromElement: this.bga.playerPanels.getElement(playerId),
        });
    }
    async notif_revealFaction(args) {
        const { playerId, card, hasAuction } = args;
        const { board, hand } = this.game.factions.stocks;
        const stock = hasAuction ? hand : board;
        await stock.addCard(card, {
            fromElement: this.bga.playerPanels.getElement(playerId),
        });
    }
}

class Moves extends Cards {
    constructor(game) {
        super(game);
        this.REGIONS = this.gamedatas.REGIONS;
    }
    build() {
        const manager = new BgaCards.Manager({
            animationManager: this.game.animations,
            type: "pac_move",
            cardHeight: 57.14,
            cardWidth: 100,
            selectableCardStyle: {
                outlineSize: 0,
            },
            selectedCardStyle: {
                outlineSize: 0,
            },
            getId: ({ originId, targetId }) => {
                return `${originId}-${targetId}`;
            },
            isCardVisible: () => {
                return false;
            },
            setupDiv: ({ originId, targetId }, element) => {
                element.classList.add("pac_card");
                element.dataset.origin = `${originId}`;
                element.dataset.target = `${targetId}`;
            },
        });
        const stocks = {
            board: new BgaCards.CardStock(manager, document.getElementById("pac_moves"), {
                autoPlace: () => {
                    return true;
                },
            }),
        };
        this.game.moves = {
            manager,
            stocks,
        };
    }
    setup() {
        this.build();
        const { manager } = this.game.moves;
        const cards = [];
        this.game.keysToNumbers(this.REGIONS).map((originId) => {
            const { borders } = this.REGIONS[originId];
            borders.forEach((targetId) => {
                cards.push({ originId, targetId });
            });
        });
        manager.placeCards(cards);
    }
}

class Pacts extends Cards {
    constructor(game) {
        super(game);
        this.PACTS = this.gamedatas.PACTS;
    }
    build() {
        const manager = new BgaCards.Manager({
            animationManager: this.game.animations,
            type: "pac_pact",
            cardHeight: 236.3,
            cardWidth: 173.4,
            cardClickEventFilter: "all",
            selectableCardStyle: {
                outlineColor: "black",
            },
            selectedCardStyle: {
                outlineColor: "black",
            },
            isCardVisible: ({ type_arg }) => {
                return !!type_arg;
            },
            setupDiv: ({ type_arg: pactId }, element) => {
                element.classList.add("pac_card");
                if (!pactId) {
                    return;
                }
                const { label } = this.PACTS[pactId];
                this.bga.gameui.addTooltip(element.id, _(label), "");
            },
            setupFrontDiv: ({ type, type_arg: pactId }, element) => {
                if (!pactId) {
                    return;
                }
                element.style.backgroundImage = `url(${g_gamethemeurl}img/pacts/${type}Pact_${pactId}.jpg)`;
            },
            setupBackDiv: ({ type, location_arg: playerId }, element) => {
                if (type === "court") {
                    const { court } = this.gamedatas.players[playerId];
                    element.style.backgroundImage = `url(${g_gamethemeurl}img/pacts/courtPact_0-${court}.jpg)`;
                    return;
                }
                element.style.backgroundImage = `url(${g_gamethemeurl}img/pacts/${type}Pact_0.jpg)`;
            },
        });
        const { regularDeckCount, specialDeckCount, handCounts, players } = this.gamedatas;
        const counters = {};
        this.game.keysToNumbers(handCounts).forEach((playerId) => {
            const { court } = this.bga.players.getPlayer(playerId);
            this.bga.playerPanels.getElement(playerId).insertAdjacentHTML("beforeend", 
            /* html */
            `
        <div id="pac_handCounter-${playerId}" class="pac_handCounter">
          <div class="pac_handIcon" data-court="${court}"></div>
          <span id="pac_handCount-${playerId}">0</span>
        </div>
        `);
            this.bga.gameui.addTooltip(`pac_handCounter-${playerId}`, _("Court cards in hand"), "");
            const counter = new ebg.counter();
            counter.create(`pac_handCount-${playerId}`);
            counter.setValue(handCounts[playerId]);
            counters[playerId] = {
                hand: counter,
            };
        });
        const stocks = {
            regularDeck: new BgaCards.Deck(manager, document.getElementById("pac_regularDeck"), {
                autoPlace: (card) => {
                    return card.location === "regularDeck";
                },
                cardNumber: regularDeckCount,
                fakeCardGenerator: (deckId) => {
                    return {
                        id: -1,
                        type: "regular",
                        location: "regularDeck",
                    };
                },
            }),
            specialDeck: new BgaCards.Deck(manager, document.getElementById("pac_specialDeck"), {
                autoPlace: (card) => {
                    return card.location === "specialDeck";
                },
                fakeCardGenerator: (deckId) => {
                    return {
                        id: -2,
                        type: "special",
                        location: "specialDeck",
                    };
                },
                cardNumber: specialDeckCount,
            }),
            hand: new BgaCards.LineStock(manager, document.getElementById("pac_hand"), {
                autoPlace: ({ location, location_arg }) => {
                    return ((location === "hand" || location === "chosenCourt") &&
                        location_arg === this.bga.players.getCurrentPlayerId());
                },
                sort: BgaCards.sort("type_arg"),
            }),
            pile1: new BgaCards.LineStock(manager, document.getElementById("pac_pile-1"), {
                wrap: "nowrap",
                autoPlace: ({ location }) => {
                    return location === "pile1";
                },
                sort: BgaCards.sort("type", "type_arg"),
            }),
            pile2: new BgaCards.LineStock(manager, document.getElementById("pac_pile-2"), {
                wrap: "nowrap",
                autoPlace: ({ location }) => {
                    return location === "pile2";
                },
                sort: BgaCards.sort("type", "type_arg"),
            }),
            discard: new BgaCards.DiscardDeck(manager, document.getElementById("pac_discard"), {
                autoPlace: ({ type, location }) => {
                    return type !== "court" && location === "discard";
                },
            }),
            courtDiscards: {},
        };
        this.game.keysToNumbers(players).forEach((playerId) => {
            stocks.courtDiscards[playerId] = new BgaCards.DiscardDeck(manager, document.getElementById(`pac_courtDiscard-${playerId}`), {
                autoPlace: ({ type, location, location_arg }) => {
                    return (type === "court" &&
                        location === "discard" &&
                        location_arg === playerId);
                },
            });
        });
        this.game.pacts = {
            manager,
            stocks,
            counters,
        };
        this.bga.gameui.addTooltip("pac_regularDeck", _("regular Pact cards"), "");
        this.bga.gameui.addTooltip("pac_specialDeck", _("special Pact cards"), "");
        this.bga.gameui.addTooltip("pac_discard", _("Pact cards played"), "");
    }
    setup() {
        this.build();
        const { hand, publicPacts, chosenCourt } = this.gamedatas;
        const { manager } = this.game.pacts;
        manager.placeCards([...hand, ...publicPacts]);
        this.setupChosenCourt(chosenCourt);
    }
    setupChosenCourt(chosenCourt) {
        if (!chosenCourt) {
            return;
        }
        const { manager, stocks } = this.game.pacts;
        const { hand } = stocks;
        hand.onCardAdded = (stockCard) => {
            if (stockCard.location === "chosenCourt") {
                manager.getCardElement(stockCard).classList.add("pac_pact-chosenCourt");
            }
        };
        hand.onCardRemoved = (stockCard) => {
            manager
                .getCardElement(stockCard)
                .classList.remove("pac_pact-chosenCourt");
        };
        hand.getCards().forEach((stockCard) => {
            hand.setCardVisible(stockCard, false);
        });
        hand.addCard(chosenCourt);
        hand.onCardClick = ({ id }) => {
            if (id !== chosenCourt.id) {
                return;
            }
            hand.flipCard(chosenCourt);
            hand.getCards().forEach((stockCard) => {
                if (chosenCourt.id !== stockCard.id) {
                    hand.flipCard(stockCard);
                }
            });
        };
        const cardElement = hand.getCardElement(chosenCourt);
        if (cardElement) {
            cardElement.classList.add("pac_pact-chosenCourt");
        }
    }
    async removeAllStocks() {
        const { pacts } = this.game;
        for (const stockName in pacts.stocks) {
            const stock = pacts.stocks[stockName];
            stock.removeAll();
            stock.remove();
        }
    }
}

class NotifPacts extends NotifCommon {
    constructor(game) {
        super(game);
        this.pacts = this.game.pacts;
    }
    async notif_chooseCourt(args) {
        const { card: chosenCourt } = args;
        const _Pacts = new Pacts(this.game);
        _Pacts.setupChosenCourt(chosenCourt);
        await this.bga.gameui.wait(500);
    }
    async notif_chooseCourtUndo(args) {
        const { card } = args;
        if (!card) {
            return;
        }
        const { hand } = this.pacts.stocks;
        hand.onCardClick = null;
        hand.getCards().forEach((stockCard) => {
            hand.setCardVisible(stockCard, true);
        });
        await this.bga.gameui.wait(500);
    }
    async notif_revealCourt(args) {
        const { playerId, card, pileId } = args;
        const { stocks, counters } = this.game.pacts;
        counters[playerId].hand.incValue(-1);
        const isCurrentPlayer = playerId === this.bga.players.getCurrentPlayerId();
        const pile = stocks[`pile${pileId}`];
        pile.addCard(card, {
            fromElement: isCurrentPlayer
                ? undefined
                : this.bga.playerPanels.getElement(playerId),
        });
        if (isCurrentPlayer) {
            const { hand } = stocks;
            hand.getCards().forEach((stockCard) => {
                hand.setCardVisible(stockCard, true);
            });
        }
    }
    async notif_revealPacts(args) {
        const { cards } = args;
        const { pile1, specialDeck, regularDeck } = this.pacts.stocks;
        for (const card of cards) {
            await pile1.addCard(card, {
                fromStock: card.type === "regular" ? regularDeck : specialDeck,
            });
        }
    }
    async notif_splitPacts(args) {
        const { pile1: pileStock1, pile2: pileStock2 } = this.pacts.stocks;
        const { pile1, pile2 } = args;
        pileStock1.addCards(pile1);
        pileStock2.addCards(pile2);
        await this.bga.gameui.wait(1000);
    }
    async notif_discardPact(args) {
        const { playerId, card, isBanshees } = args;
        const { stocks, counters } = this.pacts;
        const { discard, courtDiscards } = stocks;
        if (card.type === "court") {
            if (isBanshees) {
                counters[playerId].hand.incValue(-1);
            }
            await courtDiscards[playerId].addCard(card, {
                fromElement: isBanshees
                    ? this.bga.playerPanels.getElement(playerId)
                    : undefined,
            });
            return;
        }
        await discard.addCard(card);
    }
}

class Regions extends Cards {
    constructor(game) {
        super(game);
    }
    build() {
        const manager = new BgaCards.Manager({
            animationManager: this.game.animations,
            type: "pac_region",
            cardHeight: 70,
            cardWidth: 70,
            cardBorderRadius: "10%",
            isCardVisible: (card) => {
                return true;
            },
            selectableCardStyle: {
                class: "pac_region-selectable",
            },
            selectedCardStyle: {
                class: "pac_region-selected",
            },
            setupDiv: ({ id: regionId }, element) => {
                element.classList.add("pac_card");
                element.dataset.region = `${regionId}`;
            },
        });
        const stocks = {
            board: new BgaCards.CardStock(manager, document.getElementById("pac_regions"), {
                autoPlace: () => {
                    return true;
                },
            }),
        };
        this.game.regions = {
            manager,
            stocks,
        };
    }
    setup() {
        this.build();
        const { manager } = this.game.regions;
        manager.placeCards([
            { id: 1 },
            { id: 2 },
            { id: 3 },
            { id: 4 },
            { id: 5 },
            { id: 6 },
        ]);
    }
}

class NotifTiles extends NotifCommon {
    constructor(game) {
        super(game);
        this.tiles = this.game.tiles;
    }
    async notif_flipTiles(args) {
        const { cards } = args;
        const { board } = this.game.tiles.stocks;
        cards.forEach((card) => {
            board.flipCard(card);
        });
        await this.bga.gameui.wait(1000);
    }
    async notif_removeTile(args) {
        const { playerId, card } = args;
        const { board } = this.game.tiles.stocks;
        await board.removeCard(card, {
            slideTo: this.bga.playerPanels.getElement(playerId),
        });
    }
    async notif_swapTiles(args) {
        const { cards } = args;
        const { board } = this.game.tiles.stocks;
        await board.swapCards(cards);
    }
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
            isCardVisible: ({ type }) => {
                return type === "front";
            },
            setupDiv: (card, element) => {
                element.classList.add("pac_card");
            },
            setupFrontDiv: ({ value }, element) => {
                element.style.backgroundImage = `url(${this.bga.images.getImgUrl(`tiles/tileFront_${value}.jpg`)}`;
            },
            setupBackDiv: ({ value }, element) => {
                element.style.backgroundImage = `url(${this.bga.images.getImgUrl(`tiles/tileBack_${value}.jpg`)}`;
            },
        });
        const stocks = {
            board: new BgaCards.SlotStock(manager, document.getElementById("pac_tiles"), {
                slotsIds: [1, 2, 3, 4, 5, 6],
                mapCardToSlot: ({ location_arg }) => {
                    return location_arg;
                },
                autoPlace: ({ location }) => {
                    return location === "board";
                },
            }),
        };
        this.game.tiles = {
            manager,
            stocks,
        };
    }
    async setup() {
        this.build();
        const { tiles, gamedatas } = this.game;
        const { manager } = tiles;
        const { tileCards, regionsWinnersIds } = gamedatas;
        await manager.placeCards(tileCards);
        const _NotifCommon = new NotifCommon(this.game);
        _NotifCommon.notif_updateRegionsWinners({ regionsWinnersIds });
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
        const { round } = this.gamedatas;
        manager.placeCard({ id: 1, location_arg: round });
    }
}

class State {
    constructor(game) {
        this.game = game;
        this.bga = game.bga;
    }
    onEnteringState(args, isCurrentPlayerActive) { }
    onPlayerActivationChange(args, isCurrentPlayerActive) { }
    onLeavingState(args, isCurrentPlayerActive) { }
}

class AuctionBid extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            return;
        }
        this.game.addButton(_("bid"), () => {
            this.game.performAction("actBid");
        });
        this.game.addButton(_("decline"), () => {
            this.game.performAction("actDeclineBid");
        }, { type: "alert" });
    }
    onLeavingState(args, isCurrentPlayerActive) { }
}

class AuctionChoose extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            return;
        }
        const { gamedatas, factions } = this.game;
        const { FACTIONS, players } = gamedatas;
        const { hand } = factions.stocks;
        hand.setSelectionMode("single");
        hand.onSelectionChange = (selection, { id: cardId, type_arg: factionId, location_arg: playerId }) => {
            this.game.removeConfirmation();
            if (selection.length === 0) {
                return;
            }
            const { court } = players[playerId];
            this.game.addConfirmation(this.bga.gameui.format_string_recursive(_("play as ${court} ${factionLabel}"), {
                court: court === "seelie" ? _("Seelie") : _("Unseelie"),
                factionLabel: _(FACTIONS[factionId].label),
            }), () => {
                this.game.performAction("actAuctionChoose", {
                    cardId,
                });
            });
        };
    }
    onLeavingState(args, isCurrentPlayerActive) {
        const { hand } = this.game.factions.stocks;
        hand.setSelectionMode("none");
    }
}

class AuctionPlace extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            return;
        }
        const { board } = this.game.regions.stocks;
        board.setSelectionMode("single");
        board.onSelectionChange = (selection, { id: regionId }) => {
            this.game.removeConfirmation();
            if (selection.length === 0) {
                return;
            }
            this.game.addConfirmation(_("confirm"), () => {
                this.game.performAction("actAuctionPlace", {
                    regionId,
                });
            });
        };
    }
    onLeavingState(args, isCurrentPlayerActive) {
        const { board } = this.game.regions.stocks;
        board.setSelectionMode("none");
    }
}

class ChooseCourt extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            return;
        }
        this.restoreButtons(args);
        const { hand } = this.game.pacts.stocks;
        hand.setSelectionMode("single");
        hand.onSelectionChange = (selection, card) => {
            this.bga.statusBar.removeActionButtons();
            if (selection.length === 0) {
                this.restoreButtons(args);
                return;
            }
            this.game.addConfirmation(_("confirm"), () => {
                this.game.performAction("actChooseCourt", {
                    cardId: card.id,
                });
            });
        };
    }
    onPlayerActivationChange(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            this.onPlayerInactivation(args);
            return;
        }
        this.onEnteringState(args, isCurrentPlayerActive);
    }
    onLeavingState(args, isCurrentPlayerActive) {
        this.game.removeUndo();
        const { hand } = this.game.pacts.stocks;
        hand.setSelectionMode("none");
    }
    onPlayerInactivation(args) {
        this.game.addUndo("actChooseCourtUndo");
        const { hand } = this.game.pacts.stocks;
        hand.setSelectionMode("none");
    }
    restoreButtons(args) {
        this.game.addButton(_("skip"), () => {
            this.game.performAction("actSkipCourt");
        }, { id: "pac_skipButton", type: "alert" });
    }
}

class ChooseFaction extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            return;
        }
        this.game.removeUndo();
        const { factions, gamedatas } = this.game;
        const { hand } = factions.stocks;
        const { FACTIONS } = gamedatas;
        hand.setSelectionMode("single");
        hand.onSelectionChange = (selection, { id: cardId, type_arg: factionId }) => {
            this.game.removeConfirmation();
            if (selection.length === 0) {
                return;
            }
            this.game.addConfirmation(this.bga.gameui.format_string_recursive(_("keep ${factionLabel}"), {
                factionLabel: _(FACTIONS[factionId].label),
            }), () => {
                this.game.performAction("actChooseFaction", {
                    cardId: cardId,
                });
            });
        };
    }
    onPlayerActivationChange(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            this.onPlayerInactivation(args);
            return;
        }
        this.onEnteringState(args, isCurrentPlayerActive);
    }
    onLeavingState(args, isCurrentPlayerActive) {
        this.game.removeUndo();
        const { hand } = this.game.factions.stocks;
        hand.setSelectionMode("none");
    }
    onPlayerInactivation(args) {
        this.game.addUndo("actChooseFactionUndo");
        const { hand } = this.game.factions.stocks;
        hand.setSelectionMode("none");
    }
}

class ChooseMoveOrigin extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            return;
        }
        this.restoreButtons(args);
        console.log(args);
        const { selectableRegionsIds } = args;
        const { board } = this.game.regions.stocks;
        board.setSelectionMode("single");
        board.setSelectableCards(selectableRegionsIds.map((regionId) => {
            return { id: regionId };
        }));
        board.onSelectionChange = (selection, { id: regionId }) => {
            this.bga.statusBar.removeActionButtons();
            if (selection.length === 0) {
                this.restoreButtons(args);
                return;
            }
            this.bga.states.setClientState("ChooseMoveTarget", {
                descriptionmyturn: _("${you} may move a cube"),
                args: {
                    originId: regionId,
                },
            });
        };
    }
    onLeavingState(args, isCurrentPlayerActive) {
        this.game.removeUndo();
        const { board } = this.game.regions.stocks;
        board.setSelectionMode("none");
    }
    restoreButtons(args) {
        this.game.addUndo("actRestartTurn");
        const { movesDone } = args;
        this.game.addButton(movesDone === 0 ? _("cancel") : _("finish"), () => {
            this.game.performAction("actFinishMove");
        }, { id: "pac_finishButton", type: "alert" });
    }
}

class ChooseMoveTarget extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            return;
        }
        this.restoreButtons();
        const { originId } = args;
        const { moves, gamedatas } = this.game;
        const { board } = moves.stocks;
        const { borders } = gamedatas.REGIONS[originId];
        board.setSelectionMode("single");
        const selectableCards = borders.map((targetId) => {
            const card = { originId, targetId };
            board.setCardVisible(card, true);
            return card;
        });
        board.setSelectableCards(selectableCards);
        board.onCardClick = ({ originId, targetId }) => {
            this.game.performAction("actMove", {
                originId,
                targetId,
            });
        };
    }
    onLeavingState(args, isCurrentPlayerActive) {
        this.game.removeUndo();
        const { board } = this.game.moves.stocks;
        board.setSelectionMode("none");
        board.getCards().forEach((card) => {
            board.setCardVisible(card, false);
        });
    }
    restoreButtons() {
        this.game.addUndo("actRestartTurn");
        this.game.addButton("cancel", () => {
            this.bga.states.restoreServerGameState();
        }, { id: "pac_cancelButton", type: "alert" });
    }
}

class ChoosePile extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            return;
        }
        const pileElements = document.querySelectorAll(".pac_pile");
        pileElements.forEach((pileElement) => {
            pileElement.classList.add("pac_pile-selectable");
            const className = "pac_pile-selected";
            pileElement.onclick = () => {
                this.game.removeConfirmation();
                const selectedPile = document.querySelector(`.${className}`);
                if (selectedPile?.id === pileElement.id) {
                    selectedPile.classList.remove(className);
                    return;
                }
                const pile = Number(pileElement.dataset.pile);
                this.game.addConfirmation(this.bga.gameui.format_string_recursive(_("confirm (play ${firstOrSecond})"), {
                    firstOrSecond: pile === 1 ? _("first") : _("second"),
                }), () => {
                    this.game.performAction("actChoosePile", {
                        pileId: pile,
                    });
                });
                document.querySelectorAll(`.${className}`).forEach((element) => {
                    element.classList.remove(className);
                });
                pileElement.classList.toggle(className);
            };
        });
    }
    onLeavingState(args, isCurrentPlayerActive) {
        document
            .querySelectorAll(".pac_pile")
            .forEach((pileElement) => {
            pileElement.classList.remove("pac_pile-selectable", "pac_pile-selected");
            pileElement.onclick = null;
        });
    }
}

class ChooseRegionToPlace extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            return;
        }
        this.game.addUndo("actRestartTurn");
        const { pacts, regions, gamedatas } = this.game;
        const { pactCard, pileId, selectableCards } = args;
        const pile = pacts.stocks[`pile${pileId}`];
        pile.setSelectionMode("single");
        pile.setSelectableCards(selectableCards);
        pile.selectCard(pactCard, true);
        pile.onSelectionChange = (selection, card) => {
            this.bga.states.restoreServerGameState();
        };
        const { board } = regions.stocks;
        board.setSelectionMode("single");
        board.setSelectableCards(board.getCards().filter(({ id: regionId }) => {
            const { type_arg: pactId } = pactCard;
            const PACT = gamedatas.PACTS[pactId];
            if (PACT.colorId === 0) {
                return true;
            }
            const REGION = gamedatas.REGIONS[regionId];
            return REGION.colorId === PACT.colorId;
        }));
        board.onSelectionChange = (selection, { id: regionId }) => {
            this.game.removeConfirmation();
            if (selection.length === 0) {
                return;
            }
            this.game.addConfirmation(_("confirm"), () => {
                this.game.performAction("actPlace", {
                    cardId: pactCard.id,
                    regionId,
                });
            });
        };
    }
    onLeavingState(args, isCurrentPlayerActive) {
        this.game.removeUndo();
        const { pileId } = args;
        const pile = this.game.pacts.stocks[`pile${pileId}`];
        pile.setSelectionMode("none");
        const { board } = this.game.regions.stocks;
        board.setSelectionMode("none");
    }
}

class BansheesActive extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            return;
        }
        this.restoreButtons(args);
        const { board } = this.game.regions.stocks;
        const { selectableRegionsIds } = args;
        board.setSelectionMode("single");
        board.setSelectableCards(selectableRegionsIds.map((id) => {
            return { id };
        }));
        board.onSelectionChange = (selection, { id: regionId }) => {
            this.bga.statusBar.removeActionButtons();
            if (selection.length === 0) {
                this.restoreButtons(args);
                return;
            }
            this.game.addConfirmation(_("confirm"), () => {
                this.game.performAction("actBansheesActive", {
                    regionId,
                });
            });
        };
    }
    onLeavingState(args, isCurrentPlayerActive) {
        this.game.removeUndo();
        const { board } = this.game.regions.stocks;
        board.setSelectionMode("none");
    }
    restoreButtons(args) {
        this.game.addUndo("actRestartTurn");
        const { stepsLeft } = args;
        this.game.addButton(stepsLeft === 3 ? _("cancel") : _("finish"), () => {
            this.game.performAction("actCancelAbility");
        }, {
            type: "alert",
        });
    }
}

class ChangelingsActive extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            return;
        }
        this.restoreButtons();
        const { board } = this.game.regions.stocks;
        const { selectableRegionsIds } = args;
        board.setSelectionMode("multiple");
        board.setSelectableCards(selectableRegionsIds.map((id) => {
            return { id };
        }));
        board.onSelectionChange = (selection, card) => {
            this.bga.statusBar.removeActionButtons();
            if (selection.length === 0) {
                this.restoreButtons();
                return;
            }
            if (selection.length > 2) {
                this.bga.dialogs.showMessage(_("You must select up to 2 regions"), "error");
                board.unselectCard(card, true);
                return;
            }
            const title = selection.length === 1
                ? _("confirm (2 from the same region)")
                : _("confirm (1 from each region)");
            this.game.addConfirmation(title, () => {
                this.game.performAction("actChangelingsActive", {
                    regionsIds: selection.map(({ id: regionId }) => {
                        return regionId;
                    }),
                });
            });
        };
    }
    onLeavingState(args, isCurrentPlayerActive) {
        this.game.removeUndo();
        const { board } = this.game.regions.stocks;
        board.setSelectionMode("none");
    }
    restoreButtons() {
        this.game.addUndo("actRestartTurn");
        this.game.addButton(_("cancel"), () => {
            this.game.performAction("actCancelAbility");
        }, {
            type: "alert",
        });
    }
}

class ChangelingsPassive extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            return;
        }
        this.restoreButtons();
        const { board } = this.game.regions.stocks;
        board.setSelectionMode("single");
        board.onSelectionChange = (selection, { id: regionId }) => {
            this.bga.statusBar.removeActionButtons();
            if (selection.length === 0) {
                this.restoreButtons();
                return;
            }
            this.game.addConfirmation(_("confirm"), () => {
                this.game.performAction("actChangelingsPassive", {
                    regionId,
                });
            });
        };
    }
    onLeavingState(args, isCurrentPlayerActive) {
        this.game.removeUndo();
        const { board } = this.game.regions.stocks;
        board.setSelectionMode("none");
    }
    restoreButtons() {
        this.game.addUndo("actRestartTurn");
        this.game.addButton("cancel", () => {
            this.bga.states.restoreServerGameState();
        }, { id: "pac_cancelButton", type: "alert" });
    }
}

class CuSidheActive extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            return;
        }
        this.restoreButtons();
        const { board } = this.game.regions.stocks;
        const { selectableRegionsIds } = args;
        board.setSelectionMode("multiple");
        board.setSelectableCards(selectableRegionsIds.map((id) => {
            return { id };
        }));
        board.onSelectionChange = (selection, card) => {
            this.bga.statusBar.removeActionButtons();
            if (selection.length === 0) {
                this.restoreButtons();
                return;
            }
            if (selection.length < 2) {
                return;
            }
            if (selection.length > 2) {
                this.bga.dialogs.showMessage(_("You must select exactly 2 regions"), "error");
                board.unselectCard(card, true);
                return;
            }
            this.game.addConfirmation(_("confirm"), () => {
                this.game.performAction("actCuSidheActive", {
                    regionId1: selection[0].id,
                    regionId2: selection[1].id,
                });
            });
        };
    }
    onLeavingState(args, isCurrentPlayerActive) {
        this.game.removeUndo();
        const { board } = this.game.regions.stocks;
        board.setSelectionMode("none");
    }
    restoreButtons() {
        this.game.addUndo("actRestartTurn");
        this.game.addButton(_("cancel"), () => {
            this.game.performAction("actCancelAbility");
        }, {
            type: "alert",
        });
    }
}

class DragonsActive extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            return;
        }
        this.restoreButtons();
        const { board } = this.game.regions.stocks;
        const { selectableRegionsIds } = args;
        board.setSelectionMode("single");
        board.setSelectableCards(selectableRegionsIds.map((id) => {
            return { id };
        }));
        board.onSelectionChange = (selection, { id: regionId }) => {
            this.bga.statusBar.removeActionButtons();
            if (selection.length === 0) {
                this.restoreButtons();
                return;
            }
            this.game.addConfirmation(_("confirm"), () => {
                this.game.performAction("actDragonsActive", {
                    regionId,
                });
            });
        };
    }
    onLeavingState(args, isCurrentPlayerActive) {
        this.game.removeUndo();
        const { board } = this.game.regions.stocks;
        board.setSelectionMode("none");
    }
    restoreButtons() {
        this.game.addUndo("actRestartTurn");
        this.game.addButton(_("cancel"), () => {
            this.game.performAction("actCancelAbility");
        }, {
            type: "alert",
        });
    }
}

class FirBolgActive extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            return;
        }
        this.restoreButtons(args);
        const { regions, gamedatas } = this.game;
        const { board } = regions.stocks;
        const { selectableRegionsIds, selectableCourts } = args;
        board.setSelectionMode("single");
        board.setSelectableCards(selectableRegionsIds.map((id) => {
            return { id };
        }));
        board.onSelectionChange = (selection, { id: regionId }) => {
            this.bga.statusBar.removeActionButtons();
            if (selection.length === 0) {
                this.bga.states.restoreServerGameState();
                return;
            }
            const playerId = this.bga.players.getActivePlayerId();
            const { court: playerCourt } = gamedatas.players[playerId];
            const button1 = this.game.addButton(this.bga.gameui.format_string_recursive(_("${court} ${cubeIcon}"), {
                playerId,
                court: playerCourt === "seelie" ? _("Seelie") : _("Unseelie"),
            }), () => {
                this.bga.states.setClientState("FirBolgTarget", {
                    descriptionmyturn: _("${you} may move a ${cubeIcon}"),
                    args: {
                        playerId,
                        originId: regionId,
                        court: playerCourt === "seelie" ? "seelie" : "unseelie",
                    },
                });
            });
            const button2 = this.game.addButton(this.bga.gameui.format_string_recursive(_("${court} ${oppCubeIcon}"), {
                playerId,
                court: playerCourt === "seelie" ? _("Unseelie") : _("Seelie"),
            }), () => {
                this.bga.states.setClientState("FirBolgTarget", {
                    descriptionmyturn: _("${you} may move a ${oppCubeIcon}"),
                    args: {
                        playerId,
                        originId: regionId,
                        court: playerCourt === "seelie" ? "unseelie" : "seelie",
                    },
                });
            });
            const courts = selectableCourts[regionId];
            if (courts.length === 1) {
                if (courts.includes(playerCourt)) {
                    button1.click();
                }
                else {
                    button2.click();
                }
            }
        };
    }
    onLeavingState(args, isCurrentPlayerActive) {
        this.game.removeUndo();
        const { board } = this.game.regions.stocks;
        board.setSelectionMode("none");
    }
    restoreButtons(args) {
        this.game.addUndo("actRestartTurn");
        const title = args.movesDone > 0 ? _("finish") : _("cancel");
        this.game.addButton(title, () => {
            this.game.performAction("actCancelAbility");
        }, {
            type: "alert",
        });
    }
}

class FirBolgTarget extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            return;
        }
        this.game.addUndo("actRestartTurn");
        const { originId, court } = args;
        const { moves, gamedatas } = this.game;
        const { board } = moves.stocks;
        const { borders } = gamedatas.REGIONS[originId];
        board.setSelectionMode("single");
        const selectableCards = borders.map((targetId) => {
            const card = { originId, targetId };
            board.setCardVisible(card, true);
            return card;
        });
        board.setSelectableCards(selectableCards);
        board.onCardClick = ({ originId, targetId }) => {
            this.game.performAction("actFirBolgActive", {
                originId,
                targetId,
                court,
            });
        };
    }
    onLeavingState(args, isCurrentPlayerActive) {
        this.game.removeUndo();
        const { board } = this.game.moves.stocks;
        board.setSelectionMode("none");
        board.getCards().forEach((card) => {
            board.setCardVisible(card, false);
        });
    }
}

class FomoriansActive extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            return;
        }
        this.restoreButtons();
        const { board } = this.game.regions.stocks;
        const { selectableRegionsIds } = args;
        board.setSelectionMode("single");
        board.setSelectableCards(selectableRegionsIds.map((id) => {
            return { id };
        }));
        board.onSelectionChange = (selection, { id: regionId }) => {
            this.bga.statusBar.removeActionButtons();
            if (selection.length === 0) {
                this.restoreButtons();
                return;
            }
            this.game.addConfirmation(_("confirm"), () => {
                this.game.performAction("actFomoriansActive", {
                    regionId,
                });
            });
        };
    }
    onLeavingState(args, isCurrentPlayerActive) {
        this.game.removeUndo();
        const { board } = this.game.regions.stocks;
        board.setSelectionMode("none");
    }
    restoreButtons() {
        this.game.addUndo("actRestartTurn");
        this.game.addButton(_("cancel"), () => {
            this.game.performAction("actCancelAbility");
        }, {
            type: "alert",
        });
    }
}

class FomoriansPassive extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            return;
        }
        this.restoreButtons();
        const { board } = this.game.regions.stocks;
        const { selectableRegionsIds } = args;
        board.setSelectionMode("single");
        board.setSelectableCards(selectableRegionsIds.map((id) => {
            return { id };
        }));
        board.onSelectionChange = (selection, { id: regionId }) => {
            this.bga.statusBar.removeActionButtons();
            if (selection.length === 0) {
                this.restoreButtons();
                return;
            }
            this.game.addConfirmation(_("confirm"), () => {
                this.game.performAction("actFomoriansPassive", {
                    regionId,
                });
            });
        };
    }
    onLeavingState(args, isCurrentPlayerActive) {
        this.game.removeUndo();
        const { board } = this.game.regions.stocks;
        board.setSelectionMode("none");
    }
    restoreButtons() {
        this.game.addUndo("actRestartTurn");
        this.game.addButton(_("skip"), () => {
            this.game.performAction("actCancelAbility");
        }, {
            type: "alert",
        });
    }
}

class KelpiesActive extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            return;
        }
        this.restoreButtons();
        const { board } = this.game.regions.stocks;
        board.setSelectionMode("single");
        board.onSelectionChange = (selection, { id: regionId }) => {
            this.bga.statusBar.removeActionButtons();
            if (selection.length === 0) {
                this.restoreButtons();
                return;
            }
            this.game.addConfirmation(_("confirm"), () => {
                this.game.performAction("actKelpiesActive", {
                    regionId,
                });
            });
        };
    }
    onLeavingState(args, isCurrentPlayerActive) {
        this.game.removeUndo();
        const { board } = this.game.regions.stocks;
        board.setSelectionMode("none");
    }
    restoreButtons() {
        this.game.addUndo("actRestartTurn");
        this.game.addButton(_("cancel"), () => {
            this.game.performAction("actCancelAbility");
        }, {
            type: "alert",
        });
    }
}

class SelkiesActive extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            return;
        }
        this.restoreButtons(args);
        const { gamedatas, pacts } = this.game;
        const { PACTS } = gamedatas;
        const { pileId, selectableCards } = args;
        const pile = pacts.stocks[`pile${pileId}`];
        pile.setSelectionMode("single");
        pile.setSelectableCards(selectableCards);
        pile.onSelectionChange = (selection, pactCard) => {
            this.bga.statusBar.removeActionButtons();
            const { id: cardId, type_arg: pactId } = pactCard;
            if (selection.length === 0) {
                this.restoreButtons(args);
                return;
            }
            const { effectId, value: nbr } = PACTS[pactId];
            if (effectId === 1) {
                this.bga.states.setClientState("ChooseRegionToPlace", {
                    descriptionmyturn: _("${you} may place ${nbr} ${cubeIcon} in 1 region"),
                    args: { pactCard, pileId, nbr, selectableCards },
                });
                return;
            }
            if (effectId === 2) {
                this.game.performAction("actStartMove", { cardId });
                return;
            }
            if (effectId === 3) {
                this.game.addConfirmation(_("confirm"), () => {
                    this.game.performAction("actPoints", { cardId });
                });
                this.game.addButton(_("PLACE 4 WILD (Selkies)"), () => {
                    this.bga.states.setClientState("ChooseRegionToPlace", {
                        descriptionmyturn: _("Selkies: ${you} may place 4 ${cubeIcon} in 1 region"),
                        args: { pactCard, pileId },
                    });
                }, {
                    color: "secondary",
                });
                return;
            }
        };
    }
    onLeavingState(args, isCurrentPlayerActive) {
        this.game.removeUndo();
        const { pile1, pile2 } = this.game.pacts.stocks;
        pile1.setSelectionMode("none");
        pile2.setSelectionMode("none");
    }
    restoreButtons(args) {
        this.game.addUndo("actRestartTurn");
        const { stepsLeft } = args;
        this.game.addButton(stepsLeft === 2 ? _("cancel") : _("finish"), () => {
            this.game.performAction("actCancelAbility");
        }, {
            type: "alert",
        });
    }
}

class SluaghActive extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            return;
        }
        this.restoreButtons();
        const { board } = this.game.regions.stocks;
        const { selectableRegionsIds } = args;
        board.setSelectionMode("multiple");
        board.setSelectableCards(selectableRegionsIds.map((id) => {
            return { id };
        }));
        board.onSelectionChange = (selection, card) => {
            this.bga.statusBar.removeActionButtons();
            if (selection.length === 0) {
                this.restoreButtons();
                return;
            }
            if (selection.length > 3) {
                this.bga.dialogs.showMessage(_("You must select up to 3 regions"), "error");
                board.unselectCard(card, true);
                return;
            }
            this.game.addConfirmation(_("confirm"), () => {
                this.game.performAction("actSluaghActive", {
                    regionsIds: selection.map(({ id: regionId }) => {
                        return regionId;
                    }),
                });
            });
        };
    }
    onLeavingState(args, isCurrentPlayerActive) {
        this.game.removeUndo();
        const { board } = this.game.regions.stocks;
        board.setSelectionMode("none");
    }
    restoreButtons() {
        this.game.addUndo("actRestartTurn");
        this.game.addButton(_("cancel"), () => {
            this.game.performAction("actCancelAbility");
        }, {
            type: "alert",
        });
    }
}

class TuathDeActive extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            return;
        }
        this.restoreButtons();
        const { board } = this.game.regions.stocks;
        board.setSelectionMode("single");
        board.onSelectionChange = (selection, { id: regionId }) => {
            this.bga.statusBar.removeActionButtons();
            if (selection.length === 0) {
                this.restoreButtons();
                return;
            }
            this.game.addConfirmation(_("confirm"), () => {
                this.game.performAction("actTuathDeActive", {
                    regionId,
                });
            });
        };
    }
    onLeavingState(args, isCurrentPlayerActive) {
        this.game.removeUndo();
        const { board } = this.game.regions.stocks;
        board.setSelectionMode("none");
    }
    restoreButtons() {
        this.game.addUndo("actRestartTurn");
        this.game.addButton(_("cancel"), () => {
            this.game.performAction("actCancelAbility");
        }, {
            type: "alert",
        });
    }
}

class TuathDeActive2 extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            return;
        }
        this.restoreButtons(args);
        const { selectableRegionsIds, playerId } = args;
        const { regions, cubes, gamedatas } = this.game;
        const { board } = regions.stocks;
        const selectableCards = selectableRegionsIds.map((id) => {
            return { id };
        });
        board.setSelectionMode("single");
        board.setSelectableCards(selectableCards);
        board.onSelectionChange = (selection, { id: regionId }) => {
            this.bga.statusBar.removeActionButtons();
            if (selection.length === 0) {
                this.restoreButtons(args);
                return;
            }
            const { court } = gamedatas.players[playerId];
            const cubeCount = cubes.stocks.board[court][regionId].getCardCount();
            for (let nbr = 1; nbr <= cubeCount && nbr <= 3; nbr++) {
                const button = this.game.addButton(`${nbr}`, () => {
                    this.bga.states.setClientState("TuathDeTarget", {
                        descriptionmyturn: _("You may move ${nbr} ${cubeIcon}"),
                        args: { originId: regionId, nbr },
                    });
                });
                if (cubeCount === 1) {
                    button.click();
                    break;
                }
            }
        };
    }
    onLeavingState(args, isCurrentPlayerActive) {
        this.game.removeUndo();
        const { board } = this.game.regions.stocks;
        board.setSelectionMode("none");
    }
    restoreButtons(args) {
        this.game.addUndo("actRestartTurn");
        this.game.addButton(_("skip"), () => {
            this.game.performAction("actCancelAbility");
        }, {
            type: "alert",
        });
    }
}

class TuathDeTarget extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            return;
        }
        this.restoreButtons(args);
        const { originId, nbr } = args;
        const { moves, gamedatas } = this.game;
        const { board } = moves.stocks;
        const { borders } = gamedatas.REGIONS[originId];
        board.setSelectionMode("single");
        const selectableCards = borders.map((targetId) => {
            const card = { originId, targetId };
            board.setCardVisible(card, true);
            return card;
        });
        board.setSelectableCards(selectableCards);
        board.onCardClick = ({ originId, targetId }) => {
            this.game.performAction("actTuathDeActive2", {
                originId,
                targetId,
                nbr,
            });
        };
    }
    onLeavingState(args, isCurrentPlayerActive) {
        this.game.removeUndo();
        const { board } = this.game.moves.stocks;
        board.setSelectionMode("none");
        board.getCards().forEach((card) => {
            board.setCardVisible(card, false);
        });
    }
    restoreButtons(args) {
        this.game.addUndo("actRestartTurn");
        this.game.addButton(_("cancel"), () => {
            this.bga.states.restoreServerGameState();
        }, {
            type: "alert",
        });
    }
}

class PlayerTurn extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        this.restoreButtons(args, isCurrentPlayerActive);
        if (!isCurrentPlayerActive) {
            return;
        }
        const { pileId, factionId } = args;
        const { gamedatas, pacts } = this.game;
        const { PACTS } = gamedatas;
        const pile = pacts.stocks[`pile${pileId}`];
        pile.setSelectionMode("single");
        pile.onSelectionChange = (selection, pactCard) => {
            this.bga.statusBar.removeActionButtons();
            const { id: cardId, type_arg: pactId } = pactCard;
            if (selection.length === 0) {
                this.restoreButtons(args, isCurrentPlayerActive);
                return;
            }
            const { effectId, value: nbr } = PACTS[pactId];
            if (effectId === 1) {
                this.bga.states.setClientState("ChooseRegionToPlace", {
                    descriptionmyturn: _("${you} may place ${nbr} ${cubeIcon} in 1 region"),
                    args: { pactCard, pileId, nbr },
                });
                return;
            }
            if (effectId === 2) {
                this.game.performAction("actStartMove", { cardId });
                return;
            }
            if (effectId === 3) {
                this.game.addConfirmation(_("confirm"), () => {
                    this.game.performAction("actPoints", { cardId });
                });
                if (factionId === 8) {
                    this.game.addButton(_("PLACE 4 WILD (Selkies)"), () => {
                        this.bga.states.setClientState("ChooseRegionToPlace", {
                            descriptionmyturn: _("Selkies: ${you} may place 4 ${cubeIcon} in 1 region"),
                            args: { pactCard, pileId },
                        });
                    }, {
                        color: "secondary",
                    });
                }
                return;
            }
            if (effectId === 4) {
                this.game.performAction("actAbility", { cardId });
            }
        };
    }
    onLeavingState(args, isCurrentPlayerActive) {
        this.game.removeUndo();
        const { pileId } = args;
        const pile = this.game.pacts.stocks[`pile${pileId}`];
        pile.setSelectionMode("none");
        pile.onSelectionChange = null;
    }
    restoreButtons(args, isCurrentPlayerActive) {
        const { pileId, gChangelingsPassive, mustFinish } = args;
        if (mustFinish) {
            this.bga.statusBar.setTitle(isCurrentPlayerActive
                ? _("${you} may finish or restart your turn")
                : _("${actplayer} may finish or restart his turn"));
        }
        if (!isCurrentPlayerActive) {
            return;
        }
        if (gChangelingsPassive) {
            this.game.addButton(_("PLACE 1 WILD (Changelings)"), () => {
                this.bga.states.setClientState("ChangelingsPassive", {
                    descriptionmyturn: _("Changelings: ${you} may place 1 ${cubeIcon} in 1 region"),
                    args: { pileId },
                });
            }, {
                color: "secondary",
            });
        }
        this.game.addButton(_("finish"), () => {
            this.game.performAction("actFinishTurn");
        }, {
            color: mustFinish ? "secondary" : "alert",
            confirm: () => {
                if (!mustFinish) {
                    return _("Your remaining cards will be discarded");
                }
            },
        });
        this.game.addUndo("actRestartTurn");
    }
}

class RemoveCubes extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            return;
        }
        this.restoreButtons(args);
        this.game.addUndo("actRestartTurn");
        const { selectableRegionsIds } = args;
        const { board } = this.game.regions.stocks;
        board.setSelectionMode("single");
        board.setSelectableCards(selectableRegionsIds.map((id) => {
            return { id };
        }));
        board.onSelectionChange = (selection, { id }) => {
            this.bga.statusBar.removeActionButtons();
            if (selection.length === 0) {
                this.restoreButtons(args);
                return;
            }
            this.game.addConfirmation(_("confirm"), () => {
                this.game.performAction("actRemove", {
                    originId: id,
                });
            });
        };
    }
    onLeavingState(args, isCurrentPlayerActive) {
        this.game.removeUndo();
        const { board } = this.game.regions.stocks;
        board.setSelectionMode("none");
    }
    restoreButtons(args) {
        this.game.addButton(_("finish"), () => {
            this.game.performAction("actSkipRemoval");
        }, { id: "pac_skipButton", type: "alert" });
    }
}

class SplitPacts extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        if (!isCurrentPlayerActive) {
            return;
        }
        const { pile1, pile2 } = this.game.pacts.stocks;
        pile1.setSelectionMode("single");
        pile1.onCardClick = async (card) => {
            await pile2.addCard(card);
        };
        pile2.setSelectionMode("single");
        pile2.onCardClick = async (card) => {
            await pile1.addCard(card);
        };
        this.game.addButton(_("confirm"), () => {
            const pile1Ids = pile1.getCards().map((card) => {
                return card.id;
            });
            const pile2Ids = pile2.getCards().map((card) => {
                return card.id;
            });
            this.game.performAction("actSplitPacts", {
                pile1Ids,
                pile2Ids,
            });
        }, {
            confirm: () => {
                return pile1.getCards().length === 0 || pile2.getCards().length === 0
                    ? _("One of the piles is empty")
                    : null;
            },
        });
    }
    onLeavingState(args, isCurrentPlayerActive) {
        const { pile1, pile2 } = this.game.pacts.stocks;
        pile1.setSelectionMode("none");
        pile1.onCardClick = null;
        pile2.setSelectionMode("none");
        pile2.onCardClick = null;
    }
}

class Game {
    constructor(bga) {
        this.bga = bga;
        this.registerStates();
    }
    setup(gamedatas) {
        this.gamedatas = gamedatas;
        this.animations = new BgaAnimations.Manager({
            animationsActive: () => this.bga.gameui.bgaAnimationsActive(),
        });
        this.preloadImages();
        this.setupTemplate();
        this.setupStocks();
        this.setupNotifications();
    }
    setupNotifications() {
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
    preloadImages() {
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
    setupTemplate() {
        const { pilesToCourts } = this.gamedatas;
        document.getElementById("gotonexttable_wrap").insertAdjacentHTML("afterend", 
        /* html */
        `<div id="pac_undoActions" class="pac_undoActions"></div>`);
        const gameAreaContainer = this.bga.gameArea.getElement();
        gameAreaContainer.insertAdjacentHTML("beforeend", 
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
      </div>`);
        if (this.bga.players.isCurrentPlayerSpectator()) {
            document.getElementById("pac_handWrapper").style.display = "none";
        }
        this.bga.gameui.addTooltip("pac_pileMarker", _("2nd Player marker"), "");
        const { players } = this.gamedatas;
        this.keysToNumbers(players).forEach((playerId) => {
            const { court } = players[playerId];
            document.getElementById("pac_decks").insertAdjacentHTML("beforeend", 
            /* html */
            `<div id="pac_courtDiscard-${playerId}" class="pac_discard"></div>`);
            this.bga.gameui.addTooltip(`pac_courtDiscard-${playerId}`, this.bga.gameui.format_string_recursive("${court} Court cards", {
                court: court === "seelie" ? _("Seelie") : _("Unseelie"),
            }), "");
            [1, 2, 3, 4, 5, 6].forEach((regionId) => {
                document.getElementById("pac_cubes").insertAdjacentHTML("beforeend", `<div id="pac_cubeWrapper-${regionId}-${court}" class="pac_cubeWrapper"
          data-region="${regionId}" data-court="${court}">
            <div id="pac_cubeSlot-${regionId}-${court}" class="pac_cubeSlot"
            data-region="${regionId}" data-court="${court}"></div>
            <div id="pac_cubeCount-${regionId}-${court}" class="pac_cubeCounter" 
            data-region="${regionId}" data-court="${court}"></div>
          </div>`);
                this.bga.gameui.addTooltip(`pac_cubeCount-${regionId}-${court}`, this.bga.gameui.format_string(_("${court} cubes"), {
                    court: court === "seelie" ? _("Seelie") : _("Unseelie"),
                }), "");
            });
        });
        const gameArea = document.getElementById("pac_gameArea");
        new BgaZoom.ZoomManager({
            element: gameArea,
            localStorageZoomKey: "bga-zoom_pacts",
            zoomLevels: [
                0.3, 0.35, 0.375, 0.5, 0.625, 0.75, 0.875, 1, 1.125, 1.25, 1.5,
            ],
            defaultZoom: window.innerWidth <= 400 ? 0.3 : 1,
        });
    }
    setupStocks() {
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
    registerStates() {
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
    keysToNumbers(object) {
        return Object.keys(object).map((key) => {
            return Number(key);
        });
    }
    async performAction(actionName, args, params) {
        await this.bga.actions.performAction(actionName, args, params).catch(() => {
            this.bga.states.restoreServerGameState();
        });
    }
    addButton(label, callback, params = {}) {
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
    addConfirmation(label, callback) {
        const button = this.addButton(label, callback, {
            id: "pac_confirmationBtn",
        });
        document
            .getElementById("generalactions")
            .insertAdjacentElement("afterbegin", button);
    }
    removeConfirmation() {
        document.getElementById("pac_confirmationBtn")?.remove();
    }
    addUndo(actionName) {
        return this.addButton(`<i class="fa6 fa6-backward-fast"></i>`, () => {
            this.bga.states.restoreServerGameState();
            this.performAction(actionName, {}, { checkAction: false, checkPossibleActions: true });
        }, {
            id: "pac_undoButton",
            type: "undo",
            confirm: () => {
                return _("Your turn will be restarted");
            },
            tooltip: _("restart turn"),
        });
    }
    removeUndo() {
        document.getElementById("pac_undoActions").innerHTML = "";
    }
    bgaFormatText(log, args) {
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
                    const playerId = args.playerId || this.bga.players.getCurrentPlayerId();
                    let { court } = this.bga.players.getPlayer(playerId);
                    if (key === "oppCubeIcon") {
                        court = court === "seelie" ? "unseelie" : "seelie";
                    }
                    const backgroundImage = `url(${g_gamethemeurl}img/cubes/${court}Cube.png)`;
                    args[key] =
                        /* html */ `<span class="pac_cubeIcon pac_card" style="background-image: ${backgroundImage};"></span>`;
                }
            });
        }
        catch (error) {
            console.error(error);
        }
        return { log, args };
    }
}

export { Game };
