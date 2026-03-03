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
    const { card: chosenCourt } = args;
    const { courtHand } = this.pacts.stocks;

    courtHand.getCards().forEach((stockCard) => {
      if (chosenCourt.id !== stockCard.id) {
        courtHand.flipCard(stockCard);
      }
    });

    courtHand.getCardElement(chosenCourt).onclick = (event: Event) => {
      courtHand.flipCard(chosenCourt);

      const elementId = (event.currentTarget as HTMLElement).id;
      const cardId = Number(elementId.split("pact-")[1]);

      if (cardId !== chosenCourt.id) {
        return;
      }

      courtHand.getCards().forEach((stockCard) => {
        if (chosenCourt.id !== stockCard.id) {
          courtHand.flipCard(stockCard);
        }
      });
    };

    await this.bga.gameui.wait(500);
  }

  public async notif_chooseCourtUndo(args: {
    card: PactCard | null;
  }): Promise<void> {
    const { card } = args;

    if (!card) {
      return;
    }

    const { courtHand } = this.pacts.stocks;
    courtHand.getCardElement(card).onclick = null;
    courtHand.getCards().forEach((stockCard) => {
      courtHand.setCardVisible(stockCard, true);
    });

    await this.bga.gameui.wait(500);
  }

  public async notif_revealCourt(args: {
    playerId: number;
    card: PactCard;
    pile: 1 | 2;
  }): Promise<void> {
    const { playerId, card, pile } = args;
    const { stocks } = this.game.pacts;

    const pileStock = stocks[`pile${pile}`];
    pileStock.addCard(card, {
      fromElement:
        playerId === this.bga.players.getCurrentPlayerId()
          ? undefined
          : this.bga.playerPanels.getElement(playerId),
    });
    pileStock.getCardElement(card).onclick = null;

    const { courtHand } = stocks;
    courtHand.getCards().forEach((stockCard) => {
      courtHand.setCardVisible(stockCard, true);
    });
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

  public async notif_splitPacts(args: {
    pile1: PactCard[];
    pile2: PactCard[];
  }): Promise<void> {
    const { pile1: pileStock1, pile2: pileStock2 } = this.pacts.stocks;
    const { pile1, pile2 } = args;

    pileStock1.addCards(pile1);
    pileStock2.addCards(pile2);
    await this.bga.gameui.wait(1000);
  }

  public async notif_discardPact(args: {
    playerId: number;
    card: PactCard;
    banshees: boolean;
  }): Promise<void> {
    const { playerId, card, banshees } = args;
    const { discard } = this.pacts.stocks;

    await discard.addCard(card, {
      fromElement: banshees
        ? undefined
        : this.bga.playerPanels.getElement(playerId),
    });
  }
}
