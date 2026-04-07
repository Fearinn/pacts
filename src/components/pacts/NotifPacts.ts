import { NotifCommon } from "../../NotifCommon";
import { Game } from "../../pacts";
import { Pacts } from "./Pacts";
import type { IPacts, PactCard } from "./types";

export class NotifPacts extends NotifCommon {
  pacts: IPacts;

  constructor(game: Game) {
    super(game);
    this.pacts = this.game.pacts;
  }

  public async notif_chooseCourt(args: { card: PactCard }): Promise<void> {
    const { card: chosenCourt } = args;

    const _Pacts = new Pacts(this.game);
    _Pacts.setupChosenCourt(chosenCourt);

    await this.bga.gameui.wait(500);
  }

  public async notif_chooseCourtUndo(args: {
    card: PactCard | null;
  }): Promise<void> {
    const { card } = args;

    if (!card) {
      return;
    }

    const { hand } = this.pacts.stocks;
    hand.onCardClick = null;
    hand.getCards().forEach((stockCard) => {
      hand.setCardVisible(stockCard, true);
    });

    await this.bga.gameui.wait(500);
  }

  public async notif_revealCourt(args: {
    playerId: number;
    card: PactCard;
    pileId: 1 | 2;
  }): Promise<void> {
    const { playerId, card, pileId } = args;
    const { stocks, counters } = this.game.pacts;

    counters[playerId].hand.incValue(-1);
    const isCurrentPlayer = playerId === this.bga.players.getCurrentPlayerId();

    const pile = stocks[`pile${pileId}`];
    pile.addCard(card, {
      fromElement: isCurrentPlayer
        ? undefined
        : this.bga.playerPanels.getElement(playerId),
    });

    if (isCurrentPlayer) {
      const { hand } = stocks;
      hand.getCards().forEach((stockCard) => {
        hand.setCardVisible(stockCard, true);
      });
    }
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
    isBanshees: boolean;
  }): Promise<void> {
    const { playerId, card, isBanshees } = args;
    const { stocks, counters } = this.pacts;
    const { discard, courtDiscards } = stocks;

    if (card.type === "court") {
      if (isBanshees) {
        counters[playerId].hand.incValue(-1);
      }

      await courtDiscards[playerId].addCard(card, {
        fromElement: isBanshees
          ? this.bga.playerPanels.getElement(playerId)
          : undefined,
      });
      return;
    }

    await discard.addCard(card);
  }
}
