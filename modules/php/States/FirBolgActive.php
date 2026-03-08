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
use Bga\Games\Pacts\components\factions\FirBolg;
use Bga\Games\Pacts\Game;

class FirBolgActive extends GameState
{
    protected readonly Factions $Factions;
    protected readonly Cubes $Cubes;
    protected readonly array $REGIONS;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 23,
            type: StateType::ACTIVE_PLAYER,
            descriptionMyTurn: clienttranslate('FirBolg: ${you} may move any ${cubeIcon} or ${oppCubeIcon} (${movesDone}/3)'),
            description: clienttranslate('FirBolg: ${actplayer} may move any ${cubeIcon} or ${oppCubeIcon} (${movesDone}/3)'),
        );

        $this->Factions = new Factions($this->game);
        $this->Cubes = new Cubes($this->game);
        $this->REGIONS = $this->game->REGIONS;
    }

    public function getArgs(int $activePlayerId): array
    {
        $movesLeft = $this->globals->get(gSteps);
        $selectableRegionsIds = $this->Cubes->getOccupiedRegionsIds(null);

        return [
            "playerId" => $activePlayerId,
            "movesLeft" => $movesLeft,
            "movesDone" => 3 - $movesLeft,
            "selectableRegionsIds" => $selectableRegionsIds,
        ];
    }

    #[PossibleAction]
    public function actFirBolgActive(
        int $activePlayerId,
        array $args,
        #[IntParam(min: 1, max: 6)] int $originId,
        #[IntParam(min: 1, max: 6)] int $targetId,
    ): string {
        $selectableRegionsIds = $args["selectableRegionsIds"];

        if ($originId === $targetId || !in_array($originId, $selectableRegionsIds)) {
            throw new VisibleSystemException(cErrorMessage . "(code 19)");
        }

        $FirBolg = new FirBolg($this->game, $activePlayerId);
        return $FirBolg->active($originId);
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
        $selectableRegionsIds = (array) $args["occcupiedRegionsIds"];
        $originId = (int) $this->getRandomZombieChoice($selectableRegionsIds);

        $borders = (array) $this->REGIONS[$originId]["borders"];
        $targetId = (int) $this->getRandomZombieChoice($borders);

        return $this->actFirBolgActive($playerId, $args, $originId, $targetId);
    }
}
