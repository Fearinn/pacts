import { BgaCards } from "../../libs";
import { Game } from "../../pacts";
import { Cards } from "../Cards";
import type { PactCard } from "./types";

export class Pacts extends Cards {
  constructor(game: Game) {
    super(game);
  }

  private build(): void {
    const manager = new BgaCards.Manager<PactCard>({
      animationManager: this.game.animations,
      type: "pac_pact",
      cardHeight: 278,
      cardWidth: 204,
      selectableCardStyle: {
        outlineSize: 0,
      },
      isCardVisible: (card): boolean => {
        return !!card.type_arg;
      },
      setupDiv: (card, element): void => {
        element.classList.add("pac_card");
      },
      setupFrontDiv: ({ type, type_arg }, element): void => {
        if (!type_arg) {
          return;
        }

        element.style.backgroundImage = `url(${g_gamethemeurl}img/pacts/${type}Pact_${type_arg}.jpg)`;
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
          autoPlace: ({ location }) => {
            return location === "courtHand";
          },
          sort: BgaCards.sort("type_arg"),
        },
      ),
      pactHand: new BgaCards.LineStock(
        manager,
        document.getElementById("pac_pactHand"),
        {
          autoPlace: ({ location, location_arg }) => {
            return (
              (location === "pactHand" &&
                location_arg === this.bga.players.getCurrentPlayerId()) ||
              location === "chosenCourt"
            );
          },
          sort: BgaCards.sort("type", "type_arg"),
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
    const { courtHand, chosenCourt, publicPacts, pactHand } = this.gamedatas;
    const { manager } = this.game.pacts;
    manager.placeCards([...courtHand, ...pactHand, ...publicPacts]);

    if (chosenCourt) {
      manager.placeCard(chosenCourt);
    }
  }
}
