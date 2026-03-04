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
        element.dataset.court = court;
        element.style.backgroundImage = `url(${g_gamethemeurl}img/cubes/${court}Cube.png)`;
      },
    });

    const board: ICubes["stocks"]["board"] = {};
    const counters: ICubes["counters"] = {};

    const { players, cubeHandCounts } = this.gamedatas;
    this.game.keysToNumbers(players).forEach((playerId) => {
      const { court } = players[playerId];
      board[playerId] = {};

      this.bga.playerPanels.getElement(playerId).insertAdjacentHTML(
        "beforeend",
        /* html */
        `<div id="pac_cubeHandCounter-${playerId}" class="pac_cubeHandCounter">
          <i class="pac_cubeIcon pac_card" style="background-image: url(${g_gamethemeurl}/img/cubes/${court}Cube.png);"></i>
          <span id="pac_cubeHandCount-${playerId}"></span>
        </div>`,
      );

      const handCounter = new ebg.counter();
      handCounter.create(`pac_cubeHandCount-${playerId}`, {
        value: cubeHandCounts[playerId],
      });

      this.bga.gameui.addTooltip(
        `pac_cubeHandCounter-${playerId}`,
        _("cubes in hand"),
        "",
      );

      counters[playerId] = {
        hand: handCounter,
      };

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
            const scaledContainer = document.getElementById("pac_gameArea");
            const rect = container.getBoundingClientRect();

            const style = window.getComputedStyle(scaledContainer);
            const transform = style.transform;
            let scale = 1;
            if (transform && transform !== "none") {
              const match = transform.match(/^matrix\((.+)\)$/);
              if (match) {
                const values = match[1]
                  .split(",")
                  .map((v) => parseFloat(v.trim()));
                scale = values[0];
              }
            }

            const unscaledWidth = rect.width / scale;
            const unscaledHeight = rect.height / scale;

            const cardW = manager.getCardWidth();
            const cardH = manager.getCardHeight();

            const n = cards.length;
            if (n === 0) {
              return;
            }

            let cols = Math.ceil(
              Math.sqrt((unscaledWidth / unscaledHeight) * n),
            );
            cols = Math.max(1, Math.min(n, cols));
            const rows = Math.ceil(n / cols);

            const minOffset = Math.max(4, Math.floor(cardW * 0.12));

            let spacingX = cols > 1 ? (unscaledWidth - cardW) / (cols - 1) : 0;
            let spacingY = rows > 1 ? (unscaledHeight - cardH) / (rows - 1) : 0;

            spacingX = Math.min(spacingX, cardW + 10);
            spacingY = Math.min(spacingY, cardH + 10);
            spacingX = Math.max(spacingX, minOffset);
            spacingY = Math.max(spacingY, minOffset);

            const totalWidth = (cols - 1) * spacingX + cardW;
            const totalHeight = (rows - 1) * spacingY + cardH;

            const startX = Math.max(0, (unscaledWidth - totalWidth) / 2);
            const startY = Math.max(0, (unscaledHeight - totalHeight) / 2);

            let zIndex = 1;
            cards.forEach((card, i) => {
              const cardElement = stock.getCardElement(card);
              const col = i % cols;
              const row = Math.floor(i / cols);

              let x = startX + col * spacingX;
              let y = startY + row * spacingY;

              x = Math.max(0, Math.min(unscaledWidth - cardW, x));
              y = Math.max(0, Math.min(unscaledHeight - cardH, y));

              cardElement.style.left = `${x}px`;
              cardElement.style.top = `${y}px`;
              cardElement.style.zIndex = `${zIndex++}`;
            });
          },
        );

        const counter = new ebg.counter();
        counter.create(`pac_cubeCounter-${regionId}-${court}`);
        counters[playerId][regionId] = counter;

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

  public async removeAllStocks(): Promise<void> {
    const { stocks } = this.game.cubes;
    const { board } = stocks;

    this.game.keysToNumbers(board).forEach((playerId) => {
      this.game.keysToNumbers(board[playerId]).forEach((regionId) => {
        const stock = board[playerId][regionId];
        stock.removeAll();
        stock.remove();
      });
    });
  }
}
