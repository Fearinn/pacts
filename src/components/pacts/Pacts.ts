import { CardStock } from "../../../bga-cards";
import { BgaCards } from "../../libs";
import { Game } from "../../pacts";
import type { PactsGamedatas } from "../../pacts.d";
import { Cards } from "../Cards";
import type { PactCard } from "./types";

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
      cardHeight: 278,
      cardWidth: 204,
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
          element.style.backgroundImage = `url(${g_gamethemeurl}img/pacts/${type}Pact_0-${court}.jpg)`;
          return;
        }

        element.style.backgroundImage = `url(${g_gamethemeurl}img/pacts/${type}Pact_0.jpg)`;
      },
    });

    const { regularDeckCount, specialDeckCount } = this.gamedatas;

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
      courtHand: new BgaCards.LineStock(
        manager,
        document.getElementById("pac_courtHand"),
        {
          autoPlace: ({ location, location_arg }) => {
            return (
              (location === "courtHand" || location === "chosenCourt") &&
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
          autoPlace: ({ location }) => {
            return location === "discard";
          },
        },
      ),
    };

    this.game.pacts = {
      manager,
      stocks,
    };

    this.bga.gameui.addTooltip("pac_regularDeck", _("regular Pact cards"), "");
    this.bga.gameui.addTooltip("pac_specialDeck", _("special Pact cards"), "");
  }

  public setup(): void {
    this.build();
    const { courtHand: hand, chosenCourt, publicPacts } = this.gamedatas;
    const { manager, stocks } = this.game.pacts;
    manager.placeCards([...hand, ...publicPacts]);

    if (chosenCourt) {
      const { courtHand } = stocks;
      courtHand.getCards().forEach((stockCard) => {
        courtHand.setCardVisible(stockCard, false);
      });

      courtHand.addCard(chosenCourt);

      courtHand.getCardElement(chosenCourt).onclick = (event) => {
        courtHand.flipCard(chosenCourt);

        const elementId = (event.currentTarget as HTMLElement).id;
        const cardId = Number(elementId.split("pact-")[1]);

        if (cardId !== chosenCourt.id) {
          return;
        }

        courtHand.getCards().forEach((stockCard) => {
          if (chosenCourt.id !== stockCard.id) {
            courtHand.flipCard(stockCard);
          }
        });
      };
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
