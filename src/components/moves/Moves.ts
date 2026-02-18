import { BgaCards } from "../../libs";
import type { Game } from "../../pacts";
import { PactsGamedatas } from "../../pacts.d";
import { Cards } from "../Cards";
import { REGION } from "../regions/types";
import { MoveCard } from "./types";

export class Moves extends Cards {
  protected readonly REGIONS: PactsGamedatas["REGIONS"];

  constructor(game: Game) {
    super(game);

    this.REGIONS = this.gamedatas.REGIONS;
  }

  private build(): void {
    const manager = new BgaCards.Manager<MoveCard>({
      animationManager: this.game.animations,
      type: "pac_move",
      cardHeight: 40,
      cardWidth: 100,
      getId: ({ originId, targetId }) => {
        return `${originId}-${targetId}`;
      },
      isCardVisible: ({ selectable }) => {
        return !!selectable;
      },
      setupDiv: ({ originId, targetId }, element): void => {
        element.classList.add("pac_card");
        element.dataset.origin = `${originId}`;
        element.dataset.target = `${targetId}`;
      },
    });

    const stocks = {
      board: new BgaCards.CardStock(
        manager,
        document.getElementById("pac_moves"),
        {
          autoPlace: () => {
            return true;
          },
        },
      ),
    };

    this.game.moves = {
      manager,
      stocks,
    };
  }

  public setup(): void {
    this.build();
    const cards: MoveCard[] = [];

    this.game.keysToNumbers(this.REGIONS).forEach((originId: REGION["id"]) => {
      const REGION = this.REGIONS[originId];

      REGION.borders.forEach((targetId) => {
        cards.push({ originId, targetId });
      });
    });

    const { manager } = this.game.moves;
    manager.placeCards(cards);
  }
}
