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
      isCardVisible: ({ type }): boolean => {
        return type === "front";
      },
      setupDiv: (card, element): void => {
        element.classList.add("pac_card");
      },
      setupFrontDiv: ({ value }, element): void => {
        element.style.backgroundImage = `url(${this.bga.images.getImgUrl(`tiles/tileFront_${value}.jpg`)}`;
      },
      setupBackDiv: ({ value }, element): void => {
        element.style.backgroundImage = `url(${this.bga.images.getImgUrl(`tiles/tileBack_${value}.jpg`)}`;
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

  public async setup(): Promise<void> {
    this.build();

    const { tiles, gamedatas } = this.game;
    const { manager } = tiles;

    const { tileCards, regionsWinnersIds } = gamedatas;
    await manager.placeCards(tileCards);

    if (this.bga.players.isCurrentPlayerSpectator()) {
      return;
    }

    const currentPlayerId = this.bga.players.getCurrentPlayerId();

    this.game.keysToNumbers(regionsWinnersIds).forEach((regionId) => {
      const playerId = regionsWinnersIds[regionId];

      const slotElement = document.querySelector(
        `#pac_tiles [data-slot-id="${regionId}"]`,
      );

      if (playerId === currentPlayerId) {
        slotElement.classList.add("pac_tileSlot-winning");
        return;
      }

      slotElement.classList.add("pac_tileSlot-losing");
    });
  }
}
