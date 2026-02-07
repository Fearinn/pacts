import { ManualPositionStock } from "../../../bga-cards";
import { BgaCards } from "../../libs";
import type { Game } from "../../pacts";
import { Cards } from "../Cards";
import type { CubeCard, ICubes } from "./types";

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
      setupDiv: ({ type: court }, element): void => {
        element.classList.add("pac_card");
        element.style.backgroundImage = `url(${g_gamethemeurl}img/cubes/seelieCube.svg)`;
      },
    });

    const board: ICubes["stocks"]["board"] = {};
    const counters: ICubes["counters"] = {};

    const players = this.gamedatas.players;
    this.game.keysToNumber(players).forEach((playerId) => {
      const { court } = players[playerId];
      board[playerId] = {};

      [1, 2, 3, 4, 5, 6].forEach((regionId) => {
        board[playerId][regionId] = new BgaCards.ManualPositionStock(
          manager,
          document.getElementById(`pac_cubeSlot-${regionId}-${court}`),
          {
            autoPlace: ({ type_arg, location, location_arg }) => {
              return (
                location === "board" &&
                type_arg === playerId &&
                location_arg === regionId
              );
            },
          },
          (container, cards, lastCard, stock) => {
            container.style.position = "relative";

            const rect = container.getBoundingClientRect();
            const safeW = rect.width - 30;
            const safeH = rect.height - 30;

            const centerX = rect.width / 2 - 15;
            const centerY = rect.height / 2 - 15;

            let x = centerX;
            let y = centerY;
            let zIndex = 1;

            cards.forEach((card) => {
              const cardElement = stock.getCardElement(card);

              x = (x + 3) % safeW;
              y = (y + 3) % safeH;

              cardElement.style.left = `${Math.max(0, x)}px`;
              cardElement.style.top = `${Math.max(0, y)}px`;
              cardElement.style.position = "absolute";
              cardElement.style.zIndex = `${zIndex++}`;
            });
          },
        );

        const counter = new ebg.counter();
        counter.create(`pac_cubeCounter-${regionId}-${court}`);
        counters[regionId] = counter;

        board[playerId][regionId].onCardCountChange = (cardCount) => {
          counter.toValue(cardCount);
        };
      });
    });

    const stocks = {
      board,
    };

    this.game.cubes = {
      manager,
      stocks,
      counters,
    };
  }

  public setup(): void {
    this.build();
    const { cubeBoard } = this.gamedatas;
    const { manager } = this.game.cubes;
    manager.placeCards(cubeBoard);
  }
}
