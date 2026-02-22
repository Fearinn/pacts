import { BgaCards } from "../../libs";
import { Game } from "../../pacts";
import { PactsGamedatas } from "../../pacts.d";
import { Cards } from "../Cards";
import type { TileCard } from "./types";

export class Tiles extends Cards {
  protected readonly TILES: PactsGamedatas["TILES"];

  constructor(game: Game) {
    super(game);
    this.TILES = this.gamedatas.TILES;
  }

  private build(): void {
    const manager = new BgaCards.Manager<TileCard>({
      animationManager: this.game.animations,
      type: "pac_tile",
      cardHeight: 50,
      cardWidth: 50,
      isCardVisible: (card): boolean => {
        return card.type === "front";
      },
      setupDiv: (card, element): void => {
        element.classList.add("pac_card");
      },
      setupFrontDiv: (card, element): void => {
        const { type, value } = card;

        if (type !== "front") {
          return;
        }

        element.style.backgroundImage = `url(${g_gamethemeurl}img/tiles/tileFront-${value}.jpg)`;
      },
      setupBackDiv: (card, element): void => {
        const { type, value } = card;

        if (type !== "back") {
          return;
        }

        element.style.backgroundImage = `url(${g_gamethemeurl}img/tiles/tileBack-${value}.jpg)`;
      },
    });

    const stocks = {
      board: new BgaCards.SlotStock(
        manager,
        document.getElementById("pac_tiles"),
        {
          slotsIds: [1, 2, 3, 4, 5, 6],
          mapCardToSlot: ({ location_arg }) => {
            return location_arg;
          },
          autoPlace: ({ location }) => {
            return location === "board";
          },
        },
      ),
    };

    this.game.tiles = {
      manager,
      stocks,
    };
  }

  public setup(): void {
    this.build();
    const { manager } = this.game.tiles;
    const { tileCards } = this.gamedatas;
    manager.placeCards(tileCards);
  }
}
