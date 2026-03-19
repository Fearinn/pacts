<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States\auction;

use Bga\GameFramework\StateType;
use Bga\Games\Pacts\components\pacts\Pacts;
use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\ChooseCourt;

class AfterAuctionChoose extends \Bga\GameFramework\States\GameState
{
    protected readonly Pacts $Pacts;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 31,
            type: StateType::GAME,
            description: "...",
        );

        $this->Pacts = new Pacts($this->game);
    }

    public function onEnteringState(int $activePlayerId): string
    {
        $playerId = $this->game->getPlayerAfter($activePlayerId);
        $this->gamestate->changeActivePlayer($playerId);
        return AuctionPlace::class;
    }
}
