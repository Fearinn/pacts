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
      cardHeight: 50,
      cardWidth: 50,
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

    const stocks = {
      regularDeck: new BgaCards.Deck(
        manager,
        document.getElementById("pac_regularDeck"),
        {
          autoPlace: (card) => {
            return card.location === "regularDeck";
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
        },
      ),
    };

    this.game.pacts = {
      manager,
      stocks,
    };
  }

  public setup(): void {
    this.build();
  }
}
