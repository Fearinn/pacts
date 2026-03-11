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
        $bid = (int) $this->globals->get(gBid);
        $oppId = $this->game->getPlayerAfter($activePlayerId);
        $this->gamestate->changeActivePlayer($oppId);

        if ($bid === 0 && (int) $this->game->getPlayerNoById($activePlayerId) === 2) {
            return ChooseCourt::class;
        }

        if ($bid > 0 && $this->globals->get(gSteps)) {
            return AuctionPlace::class;
        }

        return AuctionBid::class;
    }
}
