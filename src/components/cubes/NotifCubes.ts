import { NotifCommon } from "../../NotifCommon";
import { Game } from "../../pacts";
import { CubeCard, ICubes } from "./types";

export class NotifCubes extends NotifCommon {
  cubes: ICubes;

  constructor(game: Game) {
    super(game);
    this.cubes = this.game.cubes;
  }

  public async notif_placeCubes(args: {
    playerId: number;
    regionId: number;
    cards: CubeCard[];
  }): Promise<void> {
    const { playerId, regionId, cards } = args;
    const { stocks, counters } = this.cubes;

    counters[playerId].hand.incValue(-cards.length);

    const { board } = stocks;
    await board[playerId][regionId].addCards(cards, {
      fromElement: this.bga.playerPanels.getElement(playerId),
    });
  }

  public async notif_removeOppCubes(args: {
    oppId: number;
    regionId: number;
    cards: CubeCard[];
  }): Promise<void> {
    const { oppId: playerId, regionId, cards } = args;
    const { stocks, counters } = this.cubes;

    counters[playerId].hand.incValue(cards.length);

    const { board } = stocks;
    await board[playerId][regionId].removeCards(cards, {
      slideTo: this.bga.playerPanels.getElement(playerId),
    });
  }

  public async notif_moveCube(args: {
    playerId: number;
    targetId: number;
    card: CubeCard;
  }): Promise<void> {
    const { playerId, targetId, card } = args;
    const { board } = this.cubes.stocks;
    await board[playerId][targetId].addCard(card);
  }
}
