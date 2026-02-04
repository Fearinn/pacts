<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\Games\Pacts\components\factions\Factions;
use Bga\Games\Pacts\Game;

class RevealFaction extends GameState
{
    protected readonly Factions $factions;
    protected readonly array $FACTIONS;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 3,
            type: StateType::GAME,
            description: clienttranslate("Revealing the choosen Factions..."),
        );

        $this->factions = new Factions($this->game);
        $this->FACTIONS = $this->game->FACTIONS;
    }

    public function onEnteringState(): string
    {
        $players = $this->game->loadPlayersBasicInfos();
        foreach ($players as $playerId => $player) {
            $card = $this->factions->moveAnyCard("hand", "board", $playerId, $playerId);

            $factionId = (int) $card["type_arg"];
            $FACTION = (array) $this->FACTIONS[$factionId];

            $this->bga->notify->all(
                "revealFaction",
                clienttranslate('${player_name} reveals ${factionLabel} as his Faction'),
                [
                    "playerId" => $playerId,
                    "card" => $card,
                    "factionId" => $factionId,
                    "factionLabel" => $FACTION["label"],
                    "i18n" => ["factionLabel"],
                    "preserve" => ["factionId"],
                ],
            );
        }

        return ChooseFaction::class;
    }
}
