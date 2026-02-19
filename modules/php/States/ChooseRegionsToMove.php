<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\Game;

class ChooseRegionsToMove extends GameState
{
    protected readonly Cubes $cubes;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 10,
            type: StateType::ACTIVE_PLAYER,
            descriptionMyTurn: clienttranslate('${you} must move a cube between 2 regions'),
            description: clienttranslate('${actplayer} must move a cube between 2 regions'),
        );

        $this->cubes = new Cubes($this->game);
    }

    public function getArgs(int $activePlayerId): array
    {
        $occupiedRegions =  $this->cubes->getOccupiedRegions($activePlayerId);

        $args = [
            "occupiedRegions" => $occupiedRegions,
        ];

        return $args;
    }

    #[PossibleAction]
    public function actMove(
        int $activePlayerId,
        #[IntParam(min: 1, max: 6)] int $originId,
        #[IntParam(min: 1, max: 6)] int $targetId,
    ): string {
        $this->cubes->move($activePlayerId, $originId, $targetId);
        return ChooseRegionsToMove::class;
    }

    public function zombie(int $playerId): void {}
}
