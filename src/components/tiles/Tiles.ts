import { BgaCards } from "../../libs";
import { NotifCommon } from "../../NotifCommon";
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

    const _NotifCommon = new NotifCommon(this.game);
    _NotifCommon.notif_updateRegionsWinners({ regionsWinnersIds });
  }
}
