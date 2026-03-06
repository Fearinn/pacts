<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\GameFramework\UserException;
use Bga\GameFramework\VisibleSystemException;
use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\components\factions\Factions;
use Bga\Games\Pacts\components\factions\Banshees;
use Bga\Games\Pacts\Game;

class BansheesActive extends GameState
{
    protected readonly Factions $factions;
    protected readonly Cubes $cubes;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 21,
            type: StateType::ACTIVE_PLAYER,
            descriptionMyTurn: clienttranslate('Banshees: ${you} may remove 3 ${oppCubeIcon} from regions of the same symbol (${stepsDone}/3)'),
            description: clienttranslate('Banshees: ${actplayer} may remove 3 ${oppCubeIcon} from regions of the same symbol (${stepsDone}/3)'),
        );

        $this->factions = new Factions($this->game);
        $this->cubes = new Cubes($this->game);
    }

    public function onEnteringState(array $args)
    {
        if ($args["_no_notify"]) {
            return PlayerTurn::class;
        }
    }

    public function getArgs(int $activePlayerId): array
    {
        $oppId = $this->game->getPlayerAfter($activePlayerId);
        $occupiedRegionsIds = $this->cubes->getOccupiedRegionsIds($oppId);
        $stepsLeft = (int) $this->globals->get(gSteps);

        return [
            "playerId" => $activePlayerId,
            "occupiedRegionsIds" => $occupiedRegionsIds,
            "stepsLeft" => $stepsLeft,
            "stepsDone" => 3 - $stepsLeft,
            "_no_notify" => $stepsLeft === 0,
        ];
    }

    #[PossibleAction]
    public function actBansheesActive(
        int $activePlayerId,
        array $args,
        #[IntParam(min: 1, max: 6)] int $regionId,
    ): string {
        $occupiedRegionsIds = $args["occupiedRegionsIds"];

        if (!in_array($regionId, $occupiedRegionsIds)) {
            throw new VisibleSystemException("Unexpected error. Please open a bug report (code 16)");
        }

        $Banshees = new Banshees($this->game, $activePlayerId);
        return $Banshees->active($regionId);
    }

    #[PossibleAction]
    public function actCancelAbility(): string
    {
        $this->globals->set(gSteps, 0);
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
        $occupiedRegionsIds = (array) $args["occupiedRegionsIds"];
        $regionId = (int) $this->getRandomZombieChoice($occupiedRegionsIds);

        return $this->actBansheesActive($playerId, $args, $regionId);
    }
}
