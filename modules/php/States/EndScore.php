<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\StateType;
use Bga\Games\Pacts\components\factions\Factions;
use Bga\Games\Pacts\Game;

const ST_END_GAME = 99;

class EndScore extends \Bga\GameFramework\States\GameState
{
    protected readonly Factions $Factions;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 98,
            type: StateType::GAME,
        );

        $this->Factions = new Factions($this->game);
    }

    public function onEnteringState()
    {
        $seelieId = $this->game->getPlayerIdByCourt("seelie");
        $this->playerScoreAux->set($seelieId, 1);

        $scores = $this->playerScoreAux->getAll();
        $maxScore = max($scores);
        $winnersIds = array_keys($scores, $maxScore);

        if (count($winnersIds) === 2) {
            $winnerId = $seelieId;
        } else {
            $winnerId = reset($winnersIds);
        }

        $players = $this->game->loadPlayersBasicInfos();

        foreach ($players as $playerId => $player) {
            $factionId = $this->Factions->getPlayerFactionId($playerId);
            $court = $this->game->getPlayerCourt($playerId);
            $winRate = $playerId === $winnerId ? 100 : 0;

            $this->tableStats->set(
                "sFactionWinRate{$factionId}_{$court}",
                $winRate
            );
        }

        return ST_END_GAME;
    }
}
