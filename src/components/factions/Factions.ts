import { BgaCards } from "../../libs";
import type { PactsGamedatas, PactsPlayer } from "../../pacts.d";
import { Game } from "../../pacts";
import { Cards } from "../Cards";
import type { FactionCard } from "./types";

export class Factions extends Cards {
  protected readonly FACTIONS: PactsGamedatas["FACTIONS"];

  constructor(game: Game) {
    super(game);
    this.FACTIONS = this.gamedatas.FACTIONS;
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
      setupFrontDiv: (
        { type_arg: factionId, location_arg: playerId },
        element,
      ): void => {
        const { court } = this.bga.players.getPlayer(playerId) as PactsPlayer;
        element.style.backgroundImage = `url(${g_gamethemeurl}img/factions/${court}Faction_${factionId}.jpg)`;

        const { label, passiveAbility, activeAbility, subtitle } =
          this.FACTIONS[factionId];

        this.bga.gameui.addTooltipHtml(
          element.id,
          /* html */
          `<div class="pac_factionTooltip">
            <h4>${_(label)}</h4>
            <h5>~ ${_(subtitle)} ~</h5>
            <p><span>Passive:</span> ${this.bga.gameui.format_string_recursive(
              _(passiveAbility),
              {
                cubes: _("cubes"),
                oppCubes: _("opposing cubes"),
                playerId,
              },
            )}</p>
            <p><span>Active:</span> ${this.bga.gameui.format_string_recursive(
              _(activeAbility),
              {
                cubes: _("cubes"),
                oppCubes: _("opposing cubes"),
                playerId,
              },
            )}</p>
          </div>`,
        );
      },
    });

    const stocks = {
      hand: new BgaCards.LineStock(
        manager,
        document.getElementById("pac_factionHand"),
        {
          gap: "16px",
          autoPlace: ({ location, location_arg }) => {
            return (
              location === "hand" &&
              location_arg === this.bga.players.getCurrentPlayerId()
            );
          },
        },
      ),
      board: new BgaCards.LineStock(
        manager,
        document.getElementById("pac_factionBoard"),
        {
          gap: "16px",
          autoPlace: ({ location }) => {
            const autoPlace = location === "board";

            return autoPlace;
          },
          sort: (a, b) => {
            const currentPlayerId = this.bga.players.getCurrentPlayerId();

            const aMatches = a.location_arg === currentPlayerId ? 0 : 1;
            const bMatches = b.location_arg === currentPlayerId ? 0 : 1;
            return aMatches - bMatches;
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
