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
use Bga\Games\Pacts\components\pacts\Pacts;
use Bga\Games\Pacts\Game;

class RemoveCubes extends GameState
{
    protected readonly Cubes $cubes;
    protected readonly Pacts $pacts;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 14,
            type: StateType::ACTIVE_PLAYER,
            descriptionMyTurn: clienttranslate('${movesLeft} ${cubeIcon} missing: ${you} may move a ${cubeIcon} from any region'),
            description: clienttranslate('${movesLeft} ${cubeIcon} missing: ${actplayer} may move a ${cubeIcon} from any region'),
        );

        $this->cubes = new Cubes($this->game);
        $this->pacts = new Pacts($this->game);
    }

    public function onEnteringState(int $activePlayerId, array $args)
    {
        if ($args["_no_notify"]) {
            $this->globals->set(gTargetId, 0);
            $this->globals->set(gSteps, 0);
            return PlayerTurn::class;
        }
    }

    public function getArgs(int $activePlayerId): array
    {
        $selectableRegionsIds = $this->cubes->getOccupiedRegionsIds($activePlayerId);
        $movesLeft = $this->globals->get(gSteps);
        $pactCard = $this->globals->get(gPactCard);
        $targetId = $this->globals->get(gTargetId);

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
            "movesLeft" => $movesLeft,
            "_no_notify" => $movesLeft === 0,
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
            throw new VisibleSystemException("Unexpected error. Please open a bug report (code 9)");
        }

        $targetId = $args["targetId"];
        $this->cubes->move($activePlayerId, $originId, $targetId);
        $this->globals->inc(gSteps, -1);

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

        $this->globals->set(gTargetId, 0);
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
        return RemoveCubes::class;
    }
}
