import { Game } from "../../pacts";
import { State } from "../State";

export class AuctionChoose extends State<Args> {
  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    if (!isCurrentPlayerActive) {
      return;
    }

    const { gamedatas, factions } = this.game;
    const { FACTIONS, players } = gamedatas;

    const { hand } = factions.stocks;
    hand.setSelectionMode("single");

    hand.onSelectionChange = (
      selection,
      { id: cardId, type_arg: factionId, location_arg: playerId },
    ) => {
      this.game.removeConfirmation();

      if (selection.length === 0) {
        return;
      }

      const { court } = players[playerId];

      this.game.addConfirmation(
        this.bga.gameui.format_string_recursive(
          _("play as ${court} ${factionLabel}"),
          {
            court: court === "seelie" ? _("Seelie") : _("Unseelie"),
            factionLabel: _(FACTIONS[factionId].label),
          },
        ),
        () => {
          this.game.performAction("actAuctionChoose", {
            cardId,
          });
        },
      );
    };
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    const { hand } = this.game.factions.stocks;
    hand.setSelectionMode("none");
  }
}

interface Args {}
