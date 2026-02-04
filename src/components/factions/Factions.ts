import { BgaCards } from "../../libs";
import type { PactsPlayer } from "../../pacts.d";
import { Game } from "../../pacts";
import { Cards } from "../Cards";
import type { FactionCard } from "./types";

export class Factions extends Cards {
  constructor(game: Game) {
    super(game);
  }

  private build(): void {
    const manager = new BgaCards.Manager<FactionCard>({
      animationManager: this.game.animations,
      type: "pac_faction",
      selectableCardStyle: {
        outlineSize: 0,
      },
      cardHeight: 278,
      cardWidth: 407.7,
      isCardVisible: (card): boolean => {
        return !!card.type_arg;
      },
      setupDiv: (card, element): void => {
        element.classList.add("pac_card");
      },
      setupFrontDiv: ({ type_arg, location_arg: playerId }, element): void => {
        const { color } = this.bga.players.getPlayer(playerId) as PactsPlayer;
        const court = color === "ffffff" ? "seelie" : "unseelie";
        element.style.backgroundImage = `url(${g_gamethemeurl}img/factions/${court}Faction_${type_arg}.jpg)`;
      },
    });

    const stocks = {
      board: new BgaCards.LineStock(
        manager,
        document.getElementById("pac_factions"),
        {
          gap: "16px",
          autoPlace: ({ location, location_arg }) => {
            const autoPlace =
              location === "board" ||
              (location === "hand" &&
                location_arg === this.bga.players.getCurrentPlayerId());

            return autoPlace;
          },
        },
      ),
    };

    this.game.factions = {
      manager,
      stocks,
    };
  }

  public setup(): void {
    this.build();
    const { factionHand, factionBoard } = this.gamedatas;
    const { manager } = this.game.factions;
    manager.placeCards([...factionHand, ...factionBoard]);
  }
}
