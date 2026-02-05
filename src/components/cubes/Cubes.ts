import { BgaCards } from "../../libs";
import { Game } from "../../pacts";
import { Cards } from "../Cards";
import { CubeCard } from "./types";

export class Cubes extends Cards {
  constructor(game: Game) {
    super(game);
  }

  private build(): void {
    const manager = new BgaCards.Manager<CubeCard>({
      animationManager: this.game.animations,
      type: "pac_cube",
      cardHeight: 30,
      cardWidth: 30,
      isCardVisible: (card): boolean => {
        return true;
      },
      setupDiv: ({ type: color }, element): void => {
        element.classList.add("pac_card");
        const court = color === "ffffff" ? "seelie" : "unseelie";
        element.style.backgroundImage = `url(${g_gamethemeurl}img/cubes/${court}Cube.svg)`;
      },
    });

    const board = {};

    const players = this.gamedatas.players;
    this.game.keysToNumber(players).forEach((playerId) => {
      board[playerId] = {};
      [1, 2, 3, 4, 5, 6].forEach((regionId) => {
        board[playerId][regionId] = new BgaCards.ManualPositionStock(
          manager,
          document.getElementById(`pac_cubeSlot-${regionId}-${playerId}`),
          {
            autoPlace: ({ type_arg, location, location_arg }) => {
              return (
                location === "board" &&
                type_arg === playerId &&
                location_arg === regionId
              );
            },
          },
          (container, cards, lastCard, stock): void => {
            const cardElement = stock.getCardElement(lastCard);

            if (!cardElement) {
              return;
            }

            const containerRect = container.getBoundingClientRect();

            const cardRect = cardElement.getBoundingClientRect();

            const maxTop = 100 * (1 - cardRect.height / containerRect.height);
            const maxLeft = 100 * (1 - cardRect.width / containerRect.width);

            cardElement.style.left = `${Math.random() * maxLeft}%`;
            cardElement.style.top = `${Math.random() * maxTop}%`;
          },
        );
      });
    });

    const stocks = {
      board,
    };

    this.game.cubes = {
      manager,
      stocks,
    };
  }

  public setup(): void {
    this.build();
    const { cubeBoard } = this.gamedatas;
    const { manager } = this.game.cubes;
    manager.placeCards(cubeBoard);
  }
}
