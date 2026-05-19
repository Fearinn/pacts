import { CardStock } from "../../../bga-cards";
import { BgaCards } from "../../libs";
import { Game } from "../../pacts";
import type { PactsGamedatas } from "../../pacts.d";
import { Cards } from "../Cards";
import type { IPacts, PactCard } from "./types";

export class Pacts extends Cards {
  PACTS: PactsGamedatas["PACTS"];

  constructor(game: Game) {
    super(game);
    this.PACTS = this.gamedatas.PACTS;
  }

  private build(): void {
    const manager = new BgaCards.Manager<PactCard>({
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
      isCardVisible: ({ type_arg }): boolean => {
        return !!type_arg;
      },
      setupDiv: ({ type_arg: pactId }, element): void => {
        element.classList.add("pac_card");

        if (!pactId) {
          return;
        }

        const { label } = this.PACTS[pactId];
        this.bga.gameui.addTooltip(element.id, _(label), "");
      },
      setupFrontDiv: ({ type, type_arg: pactId }, element): void => {
        if (!pactId) {
          return;
        }

        element.style.backgroundImage = `url(${g_gamethemeurl}img/pacts/${type}Pact_${pactId}.jpg)`;
      },
      setupBackDiv: ({ type, location_arg: playerId }, element): void => {
        if (type === "court") {
          const { court } = this.gamedatas.players[playerId];
          element.style.backgroundImage = `url(${g_gamethemeurl}img/pacts/courtPact_0-${court}.jpg)`;
          return;
        }

        element.style.backgroundImage = `url(${g_gamethemeurl}img/pacts/${type}Pact_0.jpg)`;
      },
    });

    const { regularDeckCount, specialDeckCount, handCounts, players } =
      this.gamedatas;
    const counters: IPacts["counters"] = {};

    this.game.keysToNumbers(handCounts).forEach((playerId) => {
      const { court } = this.bga.players.getPlayer(playerId);

      this.bga.playerPanels.getElement(playerId).insertAdjacentHTML(
        "beforeend",
        /* html */
        `
        <div id="pac_handCounter-${playerId}" class="pac_handCounter">
          <div class="pac_handIcon" data-court="${court}"></div>
          <span id="pac_handCount-${playerId}">0</span>
        </div>
        `,
      );

      this.bga.gameui.addTooltip(
        `pac_handCounter-${playerId}`,
        _("Court cards in hand"),
        "",
      );

      const counter = new ebg.counter();
      counter.create(`pac_handCount-${playerId}`);
      counter.setValue(handCounts[playerId]);

      counters[playerId] = {
        hand: counter,
      };
    });

    const stocks = {
      regularDeck: new BgaCards.Deck(
        manager,
        document.getElementById("pac_regularDeck"),
        {
          autoPlace: (card) => {
            return card.location === "regularDeck";
          },
          cardNumber: regularDeckCount,
          fakeCardGenerator: (deckId) => {
            return {
              id: -1,
              type: "regular",
              location: "regularDeck",
            } as PactCard;
          },
        },
      ),
      specialDeck: new BgaCards.Deck(
        manager,
        document.getElementById("pac_specialDeck"),
        {
          autoPlace: (card) => {
            return card.location === "specialDeck";
          },
          fakeCardGenerator: (deckId) => {
            return {
              id: -2,
              type: "special",
              location: "specialDeck",
            } as PactCard;
          },
          cardNumber: specialDeckCount,
        },
      ),
      hand: new BgaCards.LineStock(
        manager,
        document.getElementById("pac_hand"),
        {
          autoPlace: ({ location, location_arg }) => {
            return (
              (location === "hand" || location === "chosenCourt") &&
              location_arg === this.bga.players.getCurrentPlayerId()
            );
          },
          sort: BgaCards.sort("type_arg"),
        },
      ),
      pile1: new BgaCards.LineStock(
        manager,
        document.getElementById("pac_pile-1"),
        {
          wrap: "nowrap",
          autoPlace: ({ location }) => {
            return location === "pile1";
          },
          sort: BgaCards.sort("type", "type_arg"),
        },
      ),
      pile2: new BgaCards.LineStock(
        manager,
        document.getElementById("pac_pile-2"),
        {
          wrap: "nowrap",
          autoPlace: ({ location }) => {
            return location === "pile2";
          },
          sort: BgaCards.sort("type", "type_arg"),
        },
      ),
      discard: new BgaCards.DiscardDeck(
        manager,
        document.getElementById("pac_discard"),
        {
          autoPlace: ({ type, location }) => {
            return type !== "court" && location === "discard";
          },
        },
      ),
      courtDiscards: {},
    };

    this.game.keysToNumbers(players).forEach((playerId) => {
      stocks.courtDiscards[playerId] = new BgaCards.DiscardDeck(
        manager,
        document.getElementById(`pac_courtDiscard-${playerId}`),
        {
          autoPlace: ({ type, location, location_arg }) => {
            return (
              type === "court" &&
              location === "discard" &&
              location_arg === playerId
            );
          },
        },
      );
    });

    this.game.pacts = {
      manager,
      stocks,
      counters,
    };

    this.bga.gameui.addTooltip("pac_regularDeck", _("regular Pact cards"), "");
    this.bga.gameui.addTooltip("pac_specialDeck", _("special Pact cards"), "");
    this.bga.gameui.addTooltip(
      "pac_discard",
      _("Pact cards played"),
      "",
    );
  }

  public setup(): void {
    this.build();
    const { hand, publicPacts, chosenCourt } = this.gamedatas;
    const { manager } = this.game.pacts;
    manager.placeCards([...hand, ...publicPacts]);
    this.setupChosenCourt(chosenCourt);
  }

  public setupChosenCourt(chosenCourt: PactCard): void {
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

  public async removeAllStocks(): Promise<void> {
    const { pacts } = this.game;

    for (const stockName in pacts.stocks) {
      const stock: CardStock<PactCard> = pacts.stocks[stockName];
      stock.removeAll();
      stock.remove();
    }
  }
}
