import { NotifCommon } from "../../NotifCommon";
import { Game } from "../../pacts";
import { ITiles, TileCard } from "./types";

export class NotifTiles extends NotifCommon {
  protected readonly tiles: ITiles;

  constructor(game: Game) {
    super(game);
    this.tiles = this.game.tiles;
  }

  public async notif_flipTiles(args: { cards: TileCard[] }): Promise<void> {
    const { cards } = args;
    const { board } = this.game.tiles.stocks;

    cards.forEach((card) => {
      board.flipCard(card);
    });

    await this.bga.gameui.wait(1000);
  }

  public async notif_removeTile(args: {
    playerId: number;
    card: TileCard;
  }): Promise<void> {
    const { playerId, card } = args;
    const { board } = this.game.tiles.stocks;

    await board.removeCard(card, {
      slideTo: this.bga.playerPanels.getElement(playerId),
    });
  }

  public async notif_swapTiles(args: {
    playerId: number;
    cards: TileCard[];
  }): Promise<void> {
    const { cards } = args;
    const { board } = this.game.tiles.stocks;

    await board.swapCards(cards);
  }
}
