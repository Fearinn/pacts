<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\GameFramework\VisibleSystemException;
use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\components\pacts\Pacts;
use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\factions\SelkiesActive;
use Bga\Games\Pacts\States\factions\TuathDeActive2;

class RemoveCubes extends GameState
{
    protected readonly Cubes $Cubes;
    protected readonly Pacts $Pacts;
    protected string $nextState;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 14,
            type: StateType::ACTIVE_PLAYER,
            descriptionMyTurn: clienttranslate('${missingCubes} ${cubeIcon} missing: ${you} may place a ${cubeIcon} from other region'),
            description: clienttranslate('${missingCubes} ${cubeIcon} missing: ${actplayer} may place a ${cubeIcon} from other region'),
        );

        $this->Cubes = new Cubes($this->game);
        $this->Pacts = new Pacts($this->game);
        $this->nextState = PlayerTurn::class;

        if ($this->globals->get(gSelkiesActive)) {
            $this->nextState = SelkiesActive::class;
        }

        if ($this->globals->get(gTuathDeActive)) {
            $this->nextState = TuathDeActive2::class;
        }
    }

    public function onEnteringState(int $activePlayerId, array $args)
    {
        if ($args["_no_notify"]) {
            $this->globals->set(gRegionId, 0);
            $this->globals->set(gMissingCubes, 0);
            return $this->nextState;
        }
    }

    public function getArgs(int $activePlayerId): array
    {
        $selectableRegionsIds = $this->Cubes->getOccupiedRegionsIds($activePlayerId);
        $missingCubes = $this->globals->get(gMissingCubes);
        $pactCard = $this->globals->get(gPactCard);
        $targetId = $this->globals->get(gRegionId);

        $selectableRegionsIds = array_filter(
            $selectableRegionsIds,
            function ($regionId) use ($targetId) {
                return $regionId !== $targetId;
            }
        );

        $args = [
            "playerId" => $activePlayerId,
            "targetId" => $targetId,
            "pactCard" => $pactCard,
            "selectableRegionsIds" => array_values($selectableRegionsIds),
            "missingCubes" => $missingCubes,
            "_no_notify" => $missingCubes === 0,
        ];

        return $args;
    }

    #[PossibleAction]
    public function actRemove(
        int $activePlayerId,
        array $args,
        #[IntParam(min: 1, max: 6)] int $originId,
    ): string {
        $selectableRegionsIds = $args["selectableRegionsIds"];

        if (!in_array($originId, $selectableRegionsIds)) {
            throw new VisibleSystemException(cErrorMessage . "(code 9)");
        }

        $targetId = $args["targetId"];
        $this->Cubes->removeAndPlace($activePlayerId, $originId, $targetId);
        $this->globals->inc(gMissingCubes, -1);

        return RemoveCubes::class;
    }

    #[PossibleAction]
    public function actSkipRemoval(int $activePlayerId): string
    {
        $this->notify->all(
            "message",
            clienttranslate('${player_name} skips removing ${cubeIcon}'),
            [
                "playerId" => $activePlayerId,
            ]
        );

        $this->globals->set(gRegionId, 0);
        $this->globals->set(gMissingCubes, 0);
        return $this->nextState;
    }

    #[PossibleAction]
    public function actRestartTurn(): string
    {
        $this->notify->all("restartTurn");
        $this->game->undoRestorePoint();
        return $this->nextState;
    }

    public function zombie(int $playerId, array $args): string
    {
        $selectableRegionsIds = (array) $args["selectableRegionsIds"];
        $originId = $this->getRandomZombieChoice($selectableRegionsIds);
        $this->actRemove($playerId, $args, $originId);

        return RemoveCubes::class;
    }
}
