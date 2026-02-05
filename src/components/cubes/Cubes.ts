import { ManualPositionStock } from "../../../bga-cards";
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
      setupDiv: ({ type: court }, element): void => {
        element.classList.add("pac_card");
        element.style.backgroundImage = `url(${g_gamethemeurl}img/cubes/seelieCube.svg)`;
      },
    });

    const board = {};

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
          (container, cards, lastCard, stock): void => {},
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
