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

  public async notif_removeCubes(args: {
    regionId: number;
    cards: CubeCard[];
  }): Promise<void> {
    const { regionId, cards } = args;
    const { stocks, counters } = this.cubes;
    const { board } = stocks;

    const promises = [];

    cards.forEach((card) => {
      const playerId = card.location_arg;
      counters[playerId].hand.incValue(1);

      const promise = board[playerId][regionId].removeCards(cards, {
        slideTo: this.bga.playerPanels.getElement(playerId),
      });

      promises.push(promise);
    });

    await Promise.all(promises);
  }

  public async notif_moveCubes(args: {
    playerId: number;
    targetId: number;
    cards: CubeCard[];
  }): Promise<void> {
    const { playerId, targetId, cards } = args;
    const { board } = this.cubes.stocks;
    await board[playerId][targetId].addCards(cards);
  }
}
