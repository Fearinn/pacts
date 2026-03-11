<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States\auction;

use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\ChooseCourt;

class AuctionPlace extends GameState
{
    protected readonly Cubes $Cubes;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 27,
            type: StateType::ACTIVE_PLAYER,
            descriptionMyTurn: clienttranslate('${you} may place a ${cubeIcon} in any region (${stepsDone}/${totalSteps})'),
            description: clienttranslate('${actplayer} may place a ${cubeIcon} in any region (${stepsDone}/${totalSteps})'),
        );

        $this->Cubes = new Cubes($this->game);
    }

    public function onEnteringState(int $activePlayerId, array $args)
    {
        if ($args["_no_notify"]) {
            $this->globals->set(gBid, 0);
            return ChooseCourt::class;
        }
    }

    public function getArgs(int $activePlayerId): array
    {
        $bid = $this->globals->get(gBid);
        $stepsLeft = $this->globals->get(gSteps);

        return [
            "playerId" => $activePlayerId,
            "stepsDone" => $bid - $stepsLeft,
            "totalSteps" => $bid,
            "_no_notify" => $stepsLeft === 0,
        ];
    }

    #[PossibleAction]
    public function actAuctionPlace(
        int $activePlayerId,
        #[IntParam(min: 1, max: 6)] int $regionId
    ): string {
        $this->Cubes->place($activePlayerId, $regionId, 1);
        $this->globals->inc(gSteps, -1);
        return AuctionPlace::class;
    }

    public function zombie(int $playerId): string
    {
        $regionId = bga_rand(1, 6);
        return $this->actAuctionPlace($playerId, $regionId);
    }
}
