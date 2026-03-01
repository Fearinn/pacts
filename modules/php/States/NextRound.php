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
        $time = $this->globals->inc(gTime, 1);

        $this->notify->all(
            "incTime",
            clienttranslate('The round ends'),
            [
                "time" => $time
            ],
        );

        $players = $this->game->loadPlayersBasicInfos();
        foreach ($players as $playerId => $player) {
            $this->game->giveExtraTime($playerId);
        }

        if ($time % 3 === 0) {
            return ScoringPhase::class;
        }

        return ChooseCourt::class;
    }
}
