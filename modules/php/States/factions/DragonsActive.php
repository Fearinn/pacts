<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States\factions;

use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\GameFramework\VisibleSystemException;
use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\components\factions\Factions;
use Bga\Games\Pacts\components\factions\Dragons;
use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\PlayerTurn;

class DragonsActive extends GameState
{
    protected readonly Factions $Factions;
    protected readonly Cubes $Cubes;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 17,
            type: StateType::ACTIVE_PLAYER,
            descriptionMyTurn: clienttranslate('Dragons: ${you} may remove all ${cubeIcon} and ${oppCubeIcon} from 1 region'),
            description: clienttranslate('Dragons: ${actplayer} may remove all ${cubeIcon} and ${oppCubeIcon} from 1 region'),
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
    public function actDragonsActive(
        int $activePlayerId,
        array $args,
        #[IntParam(min: 1, max: 6)] int $regionId,
    ): string {
        $selectableRegionsIds = $args["selectableRegionsIds"];
        if (!in_array($regionId, $selectableRegionsIds)) {
            throw new VisibleSystemException(cErrorMessage . "(code 11)");
        }

        $Dragons = new Dragons($this->game, $activePlayerId);
        return $Dragons->active($regionId);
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
        $selectableRegionsIds = (array) $args["selectableRegionsIds"];
        $regionId = $this->getRandomZombieChoice($selectableRegionsIds);

        return $this->actDragonsActive($playerId, $args, $regionId);
    }
}
