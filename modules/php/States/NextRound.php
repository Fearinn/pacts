<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\StateType;
use Bga\Games\Pacts\Game;

class NextRound extends \Bga\GameFramework\States\GameState
{

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 12,
            type: StateType::GAME,
            description: clienttranslate('Ending round...'),
        );
    }


    public function onEnteringState(): string
    {
        $this->globals->set(gPile, 1);
        $round = $this->globals->inc(gRound, 1);

        $this->notify->all(
            "incRound",
            clienttranslate('The round ends'),
            [
                "round" => $round
            ],
        );

        $players = $this->game->loadPlayersBasicInfos();
        foreach ($players as $playerId => $player) {
            $this->game->giveExtraTime($playerId);
            $this->globals->set(gChangelingsPassive, false);
        }

        if ($round % 3 === 0) {
            return ScoringPhase::class;
        }

        return ChooseCourt::class;
    }
}
