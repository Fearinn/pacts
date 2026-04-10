import { BgaCards } from "../../libs";
import type { Game } from "../../pacts";
import { Cards } from "../Cards";
import { RegionCard } from "./types";

export class Regions extends Cards {
  constructor(game: Game) {
    super(game);
  }

  private build(): void {
    const manager = new BgaCards.Manager<RegionCard>({
      animationManager: this.game.animations,
      type: "pac_region",
      cardHeight: 70,
      cardWidth: 70,
      cardBorderRadius: "10%",
      isCardVisible: (card): boolean => {
        return true;
      },
      selectableCardStyle: {
        class: "pac_region-selectable",
      },
      selectedCardStyle: {
        class: "pac_region-selected",
      },
      setupDiv: ({ id: regionId }, element): void => {
        element.classList.add("pac_card");
        element.dataset.region = `${regionId}`;
      },
    });

    const stocks = {
      board: new BgaCards.CardStock(
        manager,
        document.getElementById("pac_regions"),
        {
          autoPlace: () => {
            return true;
          },
        },
      ),
    };

    this.game.regions = {
      manager,
      stocks,
    };
  }

  public setup(): void {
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
