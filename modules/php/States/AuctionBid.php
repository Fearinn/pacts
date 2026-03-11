<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\Games\Pacts\components\factions\Factions;
use Bga\Games\Pacts\Game;

class AuctionBid extends GameState
{
    protected readonly Factions $Factions;
    protected readonly array $FACTIONS;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 26,
            type: StateType::ACTIVE_PLAYER,
            descriptionMyTurn: clienttranslate('Auction Start: ${you} may bid ${bid} ${cubeIcon} to choose which side to play'),
            description: clienttranslate('Auction Start: ${actplayer} may bid ${bid} ${cubeIcon} to choose which side to play'),
        );
    }

    public function onEnteringState(int $activePlayerId, array $args)
    {
        if ($args["_no_notify"]) {
            return $this->actDeclineBid($activePlayerId);
        }
    }

    public function getArgs(int $activePlayerId): array
    {
        $bid = $this->globals->get(gBid);

        return [
            "playerId" => $activePlayerId,
            "bid" => $bid + 1,
            "_no_notify" => $bid === 5,
        ];
    }

    #[PossibleAction]
    public function actBid(
        int $activePlayerId,
    ): string {
        $bid = $this->globals->inc(gBid, 1);

        $this->notify->all(
            "message",
            clienttranslate('${player_name} bids ${bid} ${cubeIcon}'),
            [
                "playerId" => $activePlayerId,
                "bid" => $bid,
            ],
        );

        return AfterBid::class;
    }

    #[PossibleAction]
    public function actDeclineBid(
        int $activePlayerId,
    ): string {
        $oppId = $this->game->getPlayerAfter($activePlayerId);
        $bid = $this->globals->get(gBid);

        $this->notify->all(
            "message",
            clienttranslate('${player_name} declines to bid'),
            [
                "playerId" => $oppId,
                "bid" => $bid,
            ]
        );

        if ($bid > 0) {
            $this->notify->all(
                "winAuction",
                clienttranslate('${player_name} is the highest bidder (${bid} ${cubeIcon})'),
                [
                    "playerId" => $oppId,
                    "bid" => $bid,
                ]
            );
        }

        $this->globals->set(gSteps, $bid);
        return AfterBid::class;
    }

    public function zombie(int $playerId): string
    {
        if (bga_rand(0, 1)) {
            return $this->actBid($playerId);
        }

        return $this->actDeclineBid($playerId);
    }
}
