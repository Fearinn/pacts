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
    const { courtHand } = this.pacts.stocks;

    courtHand.flipCard(card);
    await this.bga.gameui.wait(500);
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
}
