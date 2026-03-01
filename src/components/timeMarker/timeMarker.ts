import { BgaCards } from "../../libs";
import { Game } from "../../pacts";
import { Card, Cards } from "../Cards";

export class TimeMarker extends Cards {
  constructor(game: Game) {
    super(game);
  }

  private build(): void {
    const manager = new BgaCards.Manager<Card>({
      animationManager: this.game.animations,
      type: "pac_timeMarker",
      cardHeight: 50,
      cardWidth: 50,
      cardBorderRadius: "50%",
      isCardVisible: () => true,
      setupDiv: (card, element): void => {
        element.classList.add("pac_card");
      },
    });

    const stocks = {
      board: new BgaCards.SlotStock(
        manager,
        document.getElementById("pac_timeTrack"),
        {
          gap: "4px",
          slotsIds: [1, 2, 3, 4, 5, 6],
          mapCardToSlot: (card) => {
            return card.location_arg;
          },
          autoPlace: () => true,
        },
      ),
    };

    this.game.timeMarker = {
      manager,
      stocks,
    };
  }

  public setup(): void {
    this.build();
    const { manager } = this.game.timeMarker;
    const { round } = this.gamedatas;
    manager.placeCard({ id: 1, location_arg: round });
  }
}
