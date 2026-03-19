<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States\auction;

use Bga\GameFramework\StateType;
use Bga\Games\Pacts\components\pacts\Pacts;
use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\ChooseCourt;

class AfterAuctionBid extends \Bga\GameFramework\States\GameState
{
    protected readonly Pacts $Pacts;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 28,
            type: StateType::GAME,
            description: "...",
        );

        $this->Pacts = new Pacts($this->game);
    }

    public function onEnteringState(int $activePlayerId): string
    {
        $bid = (int) $this->globals->get(gBid);
        $oppId = $this->game->getPlayerAfter($activePlayerId);
        $this->gamestate->changeActivePlayer($oppId);

        if ($bid === 0 && (int) $this->game->getPlayerNoById($activePlayerId) === 2) {
            $this->Pacts->moveAllCardsInLocation("box", "hand", $activePlayerId, $activePlayerId);
            $this->Pacts->moveAllCardsInLocation("box", "hand", $oppId, $oppId);

            $this->notify->all(
                "auctionChoose",
                "",
                [
                    "playerId" => $activePlayerId,
                    "players" => $this->game->getPlayersData(),
                    "courtCards" => $this->Pacts->getCourtCards(),
                ]
            );

            return ChooseCourt::class;
        }

        if ($bid > 0 && $this->globals->get(gSteps)) {
            return AuctionChoose::class;
        }

        return AuctionBid::class;
    }
}
