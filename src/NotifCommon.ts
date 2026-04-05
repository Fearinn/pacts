import type { PactsGamedatas, PactsPlayer } from "./pacts.d";
import { Game } from "./pacts";
import { PactCard } from "./components/pacts/types";
import { REGION } from "./components/regions/types";
import { FactionCard } from "./components/factions/types";

export class NotifCommon {
  protected readonly game: Game;
  protected readonly bga: Bga;

  constructor(game: Game) {
    this.game = game;
    this.bga = game.bga;
  }

  public async notif_endRound(args: { round: number }): Promise<void> {
    const { round } = args;
    const { board } = this.game.timeMarker.stocks;
    board.addCard({ id: 1, location_arg: round <= 6 ? round : 6 });

    document.querySelectorAll("[data-pile]").forEach((element) => {
      element.removeAttribute("data-court");
    });
  }

  public async notif_restartTurn(): Promise<void> {
    this.bga.dialogs.showMessage(
      _("Undo triggered. Reload in progress..."),
      "info",
    );

    window.location.reload();
  }

  public async notif_auctionChoose(args: {
    players: Record<number, PactsPlayer>;
    courtCards: PactCard[];
    factionCards: FactionCard[];
  }): Promise<void> {
    let oldPlayers = this.game.gamedatas.players;
    const { players, courtCards, factionCards } = args;

    this.game.keysToNumbers(oldPlayers).forEach((playerId) => {
      const player = players[playerId];

      oldPlayers[playerId] = {
        ...oldPlayers[playerId],
        ...player,
      };

      const { court, color, name } = player;

      document
        .querySelectorAll(".playername, .name_span")
        .forEach((element: HTMLElement) => {
          if (element.textContent !== name) {
            return;
          }

          element.style.color = `#${color}`;

          if (court === "seelie") {
            element.style.background = "#bbbbbb";
          } else {
            element.style.removeProperty("background");
          }
        });

      (
        document.getElementById(`player_name_${playerId}`)
          .firstElementChild as HTMLElement
      ).style.color = `#${color}`;

      (
        document.querySelector(
          `#pac_cubeHandCounter-${playerId} i[data-court]`,
        ) as HTMLElement
      ).dataset.court = court;

      (
        document.querySelector(`#pac_handIcon-${playerId}`) as HTMLElement
      ).dataset.court = court;
    });

    const { board } = this.game.factions.stocks;
    await board.addCards(factionCards);

    const promises = [];
    const { hand } = this.game.pacts.stocks;

    courtCards.forEach((card) => {
      const playerId = this.bga.players.getCurrentPlayerId();
      if (card.location_arg === playerId) {
        promises.push(
          hand.addCard(card, {
            fromElement: this.bga.playerPanels.getElement(playerId),
          }),
        );
      }
    });

    await Promise.all(promises);
  }

  public async notif_choosePile(args: {
    pilesToCourts: PactsGamedatas["pilesToCourts"];
  }): Promise<void> {
    const { pilesToCourts } = args;

    document.querySelectorAll("[data-pile]").forEach((element: HTMLElement) => {
      const pileId = Number(element.dataset.pile);
      element.dataset.court = pilesToCourts[pileId];
    });
  }

  public async notif_winRegion(args: {
    playerId: number;
    points: number;
    regionId: REGION["id"];
  }): Promise<void> {
    const { playerId, points, regionId } = args;
    const { color } = this.bga.players.getPlayer(playerId);

    this.bga.gameui.displayScoring(
      `pac_region-${regionId}`,
      color === "ffffff" ? "183c26" : color,
      points,
      undefined,
      16,
      16,
    );

    await this.bga.gameui.wait(1000);
  }

  public async notif_setPlayerCounter(args: {
    playerId: number;
    name: "player_score";
    value: number;
  }): Promise<void> {
    const { playerId, name, value } = args;
    const { cubes, gamedatas } = this.game;

    if (name === "player_score") {
      const { scoreTrack } = cubes.stocks;
      scoreTrack.addCard({
        id: playerId,
        type: gamedatas.players[playerId].court,
        location: "scoreTrack",
        location_arg: value > 50 ? 51 : value,
      });
    }
  }

  public async notif_updateRegionsWinners(args: {
    regionsWinnersIds: PactsGamedatas["regionsWinnersIds"];
  }): Promise<void> {
    if (this.bga.players.isCurrentPlayerSpectator()) {
      return;
    }

    const currentPlayerId = this.bga.players.getCurrentPlayerId();
    const { regionsWinnersIds } = args;

    this.game.keysToNumbers(regionsWinnersIds).forEach((regionId) => {
      const playerId = regionsWinnersIds[regionId];

      const slotElement = document.querySelector(
        `#pac_tiles [data-slot-id="${regionId}"]`,
      );

      if (playerId === currentPlayerId) {
        slotElement.classList.remove("pac_tileSlot-losing");
        slotElement.classList.add("pac_tileSlot-winning");
        return;
      }

      slotElement.classList.remove("pac_tileSlot-winning");
      slotElement.classList.add("pac_tileSlot-losing");
    });
  }
}
