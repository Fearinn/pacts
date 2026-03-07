<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\GameFramework\VisibleSystemException;
use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\components\factions\Factions;
use Bga\Games\Pacts\components\factions\CuSidhe;
use Bga\Games\Pacts\Game;

class CuSidheActive extends GameState
{
    protected readonly Factions $Factions;
    protected readonly Cubes $Cubes;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 18,
            type: StateType::ACTIVE_PLAYER,
            descriptionMyTurn: clienttranslate('CuSidhe: ${you} may swap point tiles between 2 regions'),
            description: clienttranslate('CuSidhe: ${actplayer} may swap point tiles between 2 regions'),
        );

        $this->Factions = new Factions($this->game);
        $this->Cubes = new Cubes($this->game);
    }

    public function getArgs(int $activePlayerId): array
    {
        return [
            "playerId" => $activePlayerId,
            "selectableRegionsIds" => $this->Cubes->getOccupiedRegionsIds(null),
        ];
    }

    #[PossibleAction]
    public function actCuSidheActive(
        int $activePlayerId,
        array $args,
        #[IntParam(min: 1, max: 6)] int $regionId1,
        #[IntParam(min: 1, max: 6)] int $regionId2,
    ): string {
        if ($regionId1 === $regionId2) {
            throw new VisibleSystemException("Unexpected error. Please open a bug report (code 12)");
        }

        $selectableRegionsIds = (array) $args["selectableRegionsIds"];
        if (!in_array($regionId1, $selectableRegionsIds) || !in_array($regionId2, $selectableRegionsIds)) {
            throw new VisibleSystemException("Unexpected error. Please open a bug report (code 13)");
        }

        $CuSidhe = new CuSidhe($this->game, $activePlayerId);
        return $CuSidhe->active($regionId1, $regionId2);
    }

    #[PossibleAction]
    public function actCancelAbility(): string
    {
        return PlayerTurn::class;
    }

    #[PossibleAction]
    public function actRestartTurn(): string
    {
        $this->notify->all("restartTurn");
        $this->game->undoRestorePoint();
        return PlayerTurn::class;
    }

    public function zombie(int $playerId, array $args): string
    {
        $selectableRegionsIds = $args["selectableRegionsIds"];
        $regionId1 = $this->getRandomZombieChoice($selectableRegionsIds);

        $selectableRegionsIds = array_filter(
            $selectableRegionsIds,
            function ($regionId) use ($regionId1) {
                return $regionId !== $regionId1;
            }
        );
        $regionId2 = $this->getRandomZombieChoice($selectableRegionsIds);

        return $this->actCuSidheActive($playerId, $args, $regionId1, $regionId2);
    }
}
