import { FactionCard } from "../components/factions/types";
import { Game } from "../pacts";
import { NotifCommon } from "./NotifCommon";

export class NotifFactions extends NotifCommon {
  constructor(game: Game) {
    super(game);
  }

  public async notif_chooseFaction(args: {
    playerId: number;
    card: FactionCard;
  }): Promise<void> {
    const { playerId, card } = args;
    const { board } = this.game.factions.stocks;
    const cardToRemove = board.getCards().find((filteredCard) => {
      return card.id !== filteredCard.id;
    });

    await board.removeCard(cardToRemove, {
      slideTo: this.bga.playerPanels.getElement(playerId),
    });
  }

  public async notif_revealFaction(args: {
    playerId: number;
    card: FactionCard;
  }): Promise<void> {
    const { playerId, card } = args;
    if (playerId === this.bga.players.getCurrentPlayerId()) {
      return;
    }

    const { board } = this.game.factions.stocks;
    await board.addCard(card, {
      fromElement: this.bga.playerPanels.getElement(playerId),
    });
  }
}
