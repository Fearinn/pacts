<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\Games\Pacts\components\factions\Factions;
use Bga\Games\Pacts\components\tiles\Tiles;
use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\auction\AuctionBid;

class RevealFactions extends GameState
{
    protected readonly Factions $Factions;
    protected readonly array $FACTIONS;
    protected readonly Tiles $Tiles;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 3,
            type: StateType::GAME,
            description: clienttranslate("Revealing chosen Factions..."),
        );

        $this->Factions = new Factions($this->game);
        $this->FACTIONS = $this->game->FACTIONS;
        $this->Tiles = new Tiles($this->game);
    }

    public function onEnteringState(): string
    {
        $players = $this->game->loadPlayersBasicInfos();
        foreach ($players as $playerId => $player) {
            $card = $this->Factions->moveAnyCard("hand", "board", $playerId, $playerId);

            $factionId = (int) $card["type_arg"];
            $FACTION = (array) $this->FACTIONS[$factionId];

            $this->bga->notify->all(
                "revealFaction",
                clienttranslate('${player_name} reveals ${factionLabel} as his Faction'),
                [
                    "playerId" => $playerId,
                    "hasAuction" => $this->tableOptions->get(oAuctionStart) === 1,
                    "card" => $card,
                    "factionId" => $factionId,
                    "factionLabel" => $FACTION["label"],
                    "i18n" => ["factionLabel"],
                    "preserve" => ["factionId"],
                ],
            );

            if ($factionId === fTuathDe) {
                $this->notify->all(
                    "updateRegionsWinners",
                    "",
                    [
                        "regionsWinnersIds" => $this->Tiles->getRegionsWinnersIds()
                    ]
                );
            }
        }

        if ($this->tableOptions->get(oAuctionStart) === 1) {
            return AuctionBid::class;
        }

        return ChooseCourt::class;
    }
}
