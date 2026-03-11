<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States\auction;

use Bga\GameFramework\StateType;
use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\ChooseCourt;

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
            return AuctionChoose::class;
        }

        return AuctionBid::class;
    }
}
