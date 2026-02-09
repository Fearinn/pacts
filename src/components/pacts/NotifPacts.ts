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
    const { pactHand, specialDeck, regularDeck } = this.pacts.stocks;

    for (const card of cards) {
      await pactHand.addCard(card, {
        fromStock: card.type === "regular" ? regularDeck : specialDeck,
      });
    }
  }
}
