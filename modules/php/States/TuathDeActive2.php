<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\components\factions\Factions;
use Bga\Games\Pacts\components\factions\TuathDe;
use Bga\Games\Pacts\Game;

class TuathDeActive2 extends GameState
{
    protected readonly Factions $Factions;
    protected readonly Cubes $Cubes;
    protected readonly array $REGIONS;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 25,
            type: StateType::ACTIVE_PLAYER,
            descriptionMyTurn: clienttranslate('Tuath Dé: ${you} may move up to 3 ${cubeIcon} out of 1 region'),
            description: clienttranslate('Tuath Dé: ${actplayer} may move up to 3 ${cubeIcon} out of 1 region'),
        );

        $this->Factions = new Factions($this->game);
        $this->Cubes = new Cubes($this->game);
        $this->REGIONS = $this->game->REGIONS;
    }

    public function getArgs(int $activePlayerId): array
    {
        $selectableRegionsIds = $this->Cubes->getOccupiedRegionsIds($activePlayerId);
        $selectableRegionsIds = array_filter($selectableRegionsIds, function ($regionId) {
            return $regionId !== $this->globals->get(gRegionId);
        });

        return [
            "playerId" => $activePlayerId,
            "selectableRegionsIds" => $selectableRegionsIds,
            "originId" => $this->globals->get(gRegionId),
        ];
    }

    #[PossibleAction]
    public function actTuathDeActive2(
        int $activePlayerId,
        #[IntParam(min: 1, max: 6)] int $targetId
    ): string {
        $TuathDe = new TuathDe($this->game, $activePlayerId);
        return $TuathDe->active2($targetId);
    }

    #[PossibleAction]
    public function actRestartTurn(): string
    {
        $this->notify->all("restartTurn");
        $this->game->undoRestorePoint();
        return PlayerTurn::class;
    }

    public function zombie(int $playerId, int $originId): string
    {
        $borders = (array) $this->REGIONS[$originId]["borders"];
        $targetId = (int) $this->getRandomZombieChoice($borders);
        return $this->actTuathDeActive2($playerId, $targetId);
    }
}
