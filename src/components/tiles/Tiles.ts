import { Game } from "../../pacts";
import { Cards } from "../Cards";
import { BgaCards } from "../../libs";
import type { TileCard } from "./types";

export class Tiles extends Cards {
  constructor(game: Game) {
    super(game);
  }

  private build(): void {
    const manager = new BgaCards.Manager<TileCard>({
      cardHeight: 80,
      cardWidth: 50,
      animationManager: this.game.animations,
    });

    const stocks = {
      regions: new BgaCards.SlotStock(
        manager,
        document.getElementById("pac_tiles"),
        {
          slotsIds: [1, 2, 3, 4, 5, 6, 7],
          mapCardToSlot: (card) => {
            return card.location_arg;
          },
          autoPlace: (card) => {
            return card.location === "regions";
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
