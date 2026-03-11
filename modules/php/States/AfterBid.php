<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\StateType;
use Bga\Games\Pacts\Game;

class AfterBid extends \Bga\GameFramework\States\GameState
{
    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 28,
            type: StateType::GAME,
            description: "...",
        );
    }

    public function onEnteringState(int $activePlayerId): string
    {
        if ($this->globals->get(gSteps)) {
            return AuctionPlace::class;
        }

        $playerId = $this->game->getPlayerAfter($activePlayerId);
        $this->gamestate->changeActivePlayer($playerId);

        return AuctionBid::class;
    }
}
