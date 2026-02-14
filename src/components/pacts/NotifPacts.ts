import { NotifCommon } from "../../NotifCommon";
import { Game } from "../../pacts";
import type { IPacts, PactCard } from "./types";

export class NotifPacts extends NotifCommon {
  pacts: IPacts;
  constructor(game: Game) {
    super(game);
    this.pacts = this.game.pacts;
  }

  public async notif_chooseCourt(args: { card: PactCard }): Promise<void> {
    const { card } = args;
    const { pactHand } = this.pacts.stocks;

    await pactHand.addCard(card);
  }

  public async notif_revealPacts(args: { cards: PactCard[] }): Promise<void> {
    const { cards } = args;
    const { pile1, specialDeck, regularDeck } = this.pacts.stocks;

    for (const card of cards) {
      await pile1.addCard(card, {
        fromStock: card.type === "regular" ? regularDeck : specialDeck,
      });
    }
  }

  public async notif_choosePile(args: {
    playerId: number;
    pile: number;
    cards: PactCard[];
  }): Promise<void> {
    const { playerId, cards, pile } = args;
    const currentPlayerId = this.bga.players.getCurrentPlayerId();
    console.log(cards);

    if (playerId === currentPlayerId) {
      const { pactHand } = this.pacts.stocks;
      await pactHand.addCards(cards);
      return;
    }

    const pileStock: IPacts["stocks"]["pile1"] =
      this.pacts.stocks[`pile${pile}`];

    await pileStock.removeCards(cards, {
      slideTo: this.bga.playerPanels.getElement(playerId),
    });
  }
}
