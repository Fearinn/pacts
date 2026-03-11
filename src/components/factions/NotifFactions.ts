import { Game } from "../../pacts";
import { NotifCommon } from "../../NotifCommon";
import { FactionCard } from "./types";

export class NotifFactions extends NotifCommon {
  constructor(game: Game) {
    super(game);
  }

  public async notif_chooseFaction(args: {
    playerId: number;
    card: FactionCard;
  }): Promise<void> {
    const { playerId, card } = args;
    const { hand } = this.game.factions.stocks;
    const cardToRemove = hand.getCards().find((filteredCard) => {
      return card.id !== filteredCard.id;
    });

    await hand.removeCard(cardToRemove, {
      slideTo: this.bga.playerPanels.getElement(playerId),
    });
  }

  public async notif_chooseFactionUndo(args: {
    playerId: number;
    card: FactionCard;
  }): Promise<void> {
    const { playerId, card } = args;
    const { hand } = this.game.factions.stocks;
    await hand.addCard(card, {
      fromElement: this.bga.playerPanels.getElement(playerId),
    });
  }

  public async notif_revealFaction(args: {
    playerId: number;
    card: FactionCard;
    hasAuction: boolean;
  }): Promise<void> {
    const { playerId, card, hasAuction } = args;

    const { board, hand } = this.game.factions.stocks;
    const stock = hasAuction ? hand : board;

    await stock.addCard(card, {
      fromElement: this.bga.playerPanels.getElement(playerId),
    });
  }
}
