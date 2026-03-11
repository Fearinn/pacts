<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States\factions;

use Bga\GameFramework\Actions\Types\IntArrayParam;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\GameFramework\VisibleSystemException;
use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\components\factions\Factions;
use Bga\Games\Pacts\components\factions\Sluagh;
use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\PlayerTurn;

class SluaghActive extends GameState
{
    protected readonly Factions $Factions;
    protected readonly Cubes $Cubes;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 19,
            type: StateType::ACTIVE_PLAYER,
            descriptionMyTurn: clienttranslate('Sluagh: ${you} may remove 1 ${oppCubeIcon} each from 3 regions'),
            description: clienttranslate('Sluagh: ${actplayer} may remove 1 ${oppCubeIcon} each from 3 regions'),
        );

        $this->Factions = new Factions($this->game);
        $this->Cubes = new Cubes($this->game);
    }

    public function getArgs(int $activePlayerId): array
    {
        $oppId = $this->game->getPlayerAfter($activePlayerId);
        $selectableRegionsIds = $this->Cubes->getOccupiedRegionsIds($oppId);

        return [
            "playerId" => $activePlayerId,
            "selectableRegionsIds" => $selectableRegionsIds,
        ];
    }

    #[PossibleAction]
    public function actSluaghActive(
        int $activePlayerId,
        array $args,
        #[IntArrayParam(min: 1, max: 3)] array $regionsIds,
    ): string {
        $selectableRegionsIds = $args["selectableRegionsIds"];

        foreach ($regionsIds as $regionId) {
            if (!in_array($regionId, $selectableRegionsIds)) {
                throw new VisibleSystemException(cErrorMessage . "(code 14)");
            }
        }

        $Sluagh = new Sluagh($this->game, $activePlayerId);
        return $Sluagh->active($regionsIds);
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
        shuffle($selectableRegionsIds);
        $regionsIds = array_slice($selectableRegionsIds, 0, 3);

        return $this->actSluaghActive($playerId, $args, $regionsIds);
    }
}
