<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\StateType;
use Bga\Games\Pacts\Game;

class AfterSplit extends \Bga\GameFramework\States\GameState
{
    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 7,
            type: StateType::GAME,
            description: "...",
        );
    }

    public function onEnteringState(int $activePlayerId): string
    {
        $playerId = $this->game->getPlayerAfter($activePlayerId);
        $this->gamestate->changeActivePlayer($playerId);

        return ChoosePile::class;
    }
}
