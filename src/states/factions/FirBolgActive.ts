import { REGION } from "../../components/regions/types";
import { Game } from "../../pacts";
import { State } from "../State";

export class FirBolgActive extends State<Args> {
  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    if (!isCurrentPlayerActive) {
      return;
    }

    this.restoreButtons(args);

    const { regions, gamedatas } = this.game;
    const { board } = regions.stocks;
    const { selectableRegionsIds, selectableCourts } = args;

    board.setSelectionMode("single");
    board.setSelectableCards(
      selectableRegionsIds.map((id) => {
        return { id };
      }),
    );

    board.onSelectionChange = (selection, { id: regionId }) => {
      this.bga.statusBar.removeActionButtons();

      if (selection.length === 0) {
        this.bga.states.restoreServerGameState();
        return;
      }

      const playerId = this.bga.players.getActivePlayerId();
      const { court: playerCourt } = gamedatas.players[playerId];

      const button1 = this.game.addButton(
        this.bga.gameui.format_string_recursive(_("${court} ${cubeIcon}"), {
          playerId,
          court: playerCourt === "seelie" ? _("Seelie") : _("Unseelie"),
        }),
        () => {
          this.bga.states.setClientState("FirBolgTarget", {
            descriptionmyturn: _("${you} may move a ${cubeIcon}"),
            args: {
              playerId,
              originId: regionId,
              court: playerCourt === "seelie" ? "seelie" : "unseelie",
            },
          });
        },
      );

      const button2 = this.game.addButton(
        this.bga.gameui.format_string_recursive(_("${court} ${oppCubeIcon}"), {
          playerId,
          court: playerCourt === "seelie" ? _("Unseelie") : _("Seelie"),
        }),
        () => {
          this.bga.states.setClientState("FirBolgTarget", {
            descriptionmyturn: _("${you} may move a ${oppCubeIcon}"),
            args: {
              playerId,
              originId: regionId,
              court: playerCourt === "seelie" ? "unseelie" : "seelie",
            },
          });
        },
      );

      const courts = selectableCourts[regionId];
      if (courts.length === 1) {
        if (courts.includes(playerCourt)) {
          button1.click();
        } else {
          button2.click();
        }
      }
    };
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    this.game.removeUndo();

    const { board } = this.game.regions.stocks;
    board.setSelectionMode("none");
  }

  private restoreButtons(args: Args): void {
    this.game.addUndo("actRestartTurn");

    const title = args.movesDone > 0 ? _("finish") : _("cancel");
    this.game.addButton(
      title,
      () => {
        this.game.performAction("actCancelAbility");
      },
      {
        type: "alert",
      },
    );
  }
}

interface Args {
  movesDone: number;
  selectableRegionsIds: REGION["id"][];
  selectableCourts: Record<number, ("seelie" | "unseelie")[]>;
}
