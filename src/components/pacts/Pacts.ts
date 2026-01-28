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
      setupBackDiv: ({ type }, element): void => {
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
      hand: new BgaCards.LineStock(
        manager,
        document.getElementById("pac_courtHand"),
        {
          autoPlace: (card) => {
            return card.location === "hand";
          },
          sort: BgaCards.sort("type_arg"),
        },
      ),
    };

    this.game.pacts = {
      manager,
      stocks,
    };

    this.bga.gameui.addTooltip("pac_regularDeck", _("regular Pacts"), "");
    this.bga.gameui.addTooltip("pac_specialDeck", _("special Pacts"), "");
  }

  public setup(): void {
    this.build();
    const { courtHand } = this.gamedatas;
    const { manager } = this.game.pacts;

    console.log(courtHand, "court");
    manager.placeCards(courtHand);
  }
}
