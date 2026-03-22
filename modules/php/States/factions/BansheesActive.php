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
use Bga\Games\Pacts\components\factions\Banshees;
use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\PlayerTurn;

class BansheesActive extends GameState
{
    protected readonly Factions $Factions;
    protected readonly Cubes $Cubes;
    protected readonly array $REGIONS;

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

        $this->Factions = new Factions($this->game);
        $this->Cubes = new Cubes($this->game);
        $this->REGIONS = $this->game->REGIONS;
    }

    public function onEnteringState(int $activePlayerId, array $args)
    {
        if ($args["_no_notify"]) {
            $Banshees = new Banshees($this->game, $activePlayerId);
            $Banshees->discardAbilityPact();
            return PlayerTurn::class;
        }
    }

    public function getArgs(int $activePlayerId): array
    {
        $oppId = $this->game->getPlayerAfter($activePlayerId);
        $stepsLeft = (int) $this->globals->get(gSteps);
        $occupiedRegionsIds = $this->Cubes->getOccupiedRegionsIds($oppId);

        $selectableRegionsIds = array_filter($occupiedRegionsIds, function ($regionId) {
            $targetId = (int) $this->globals->get(gTargetId);
            $colorId = (int) $this->REGIONS[$regionId]["colorId"];

            return !$targetId || $colorId === $targetId;
        });

        return [
            "playerId" => $activePlayerId,
            "selectableRegionsIds" => array_values($selectableRegionsIds),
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
        $selectableRegionsIds = (array) $args["selectableRegionsIds"];
        $stepsLeft = (int) $args["stepsLeft"];

        if (!in_array($regionId, $selectableRegionsIds)) {
            throw new VisibleSystemException(cErrorMessage . "(code 16)");
        }

        $Banshees = new Banshees($this->game, $activePlayerId);
        return $Banshees->active($regionId, $stepsLeft, $selectableRegionsIds);
    }

    #[PossibleAction]
    public function actCancelAbility(int $activePlayerId): string
    {
        $stepsLeft = $this->globals->get(gSteps);

        $this->bga->notify->all(
            "message",
            clienttranslate('${player_name} ${cancels} the star ability'),
            [
                "playerId" => $activePlayerId,
                "cancels" => $stepsLeft === 3 ? clienttranslate('cancels') : clienttranslate('finishes'),
                "i18n" => ["cancels"],
            ]
        );

        $this->globals->set(gSteps, 0);
        $this->globals->set(gTargetId, null);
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
        $regionId = (int) $this->getRandomZombieChoice($selectableRegionsIds);

        return $this->actBansheesActive($playerId, $args, $regionId);
    }
}
