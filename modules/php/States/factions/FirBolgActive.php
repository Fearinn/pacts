<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States\factions;

use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\Actions\Types\StringParam;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\GameFramework\VisibleSystemException;
use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\components\factions\Factions;
use Bga\Games\Pacts\components\factions\FirBolg;
use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\PlayerTurn;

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

    public function onEnteringState(int $activePlayerId, array $args)
    {
        if ($args["_no_notify"]) {
            $FirBolg = new FirBolg($this->game, $activePlayerId);
            $FirBolg->finishActive();
            return PlayerTurn::class;
        };
    }

    public function getArgs(int $activePlayerId): array
    {
        $movesLeft = $this->globals->get(gMoves);
        $selectableRegionsIds = $this->Cubes->getOccupiedRegionsIds(null);

        $selectableCourts = [];
        foreach ($selectableRegionsIds as $regionId) {
            $selectableCourts[$regionId] = [];

            if ($this->Cubes->countCardsInRegion($activePlayerId, $regionId)) {
                $court = $this->game->getPlayerCourt($activePlayerId);
                $selectableCourts[$regionId][] = $court;
            }

            $oppId = $this->game->getPlayerAfter($activePlayerId);
            if ($this->Cubes->countCardsInRegion($oppId, $regionId)) {
                $court = $this->game->getPlayerCourt($oppId);
                $selectableCourts[$regionId][] = $court;
            }
        }

        return [
            "playerId" => $activePlayerId,
            "movesLeft" => $movesLeft,
            "movesDone" => 3 - $movesLeft,
            "selectableRegionsIds" => $selectableRegionsIds,
            "selectableCourts" => $selectableCourts,
            "_no_notify" => $movesLeft === 0,
        ];
    }

    #[PossibleAction]
    public function actFirBolgActive(
        int $activePlayerId,
        array $args,
        #[IntParam(min: 1, max: 6)] int $originId,
        #[IntParam(min: 1, max: 6)] int $targetId,
        #[StringParam(enum: ["seelie", "unseelie"])] string $court,
    ): string {
        $selectableRegionsIds = $args["selectableRegionsIds"];

        if ($originId === $targetId || !in_array($originId, $selectableRegionsIds)) {
            throw new VisibleSystemException(cErrorMessage . "(code 19)");
        }

        $FirBolg = new FirBolg($this->game, $activePlayerId);
        return $FirBolg->active($originId, $targetId, $court);
    }

    #[PossibleAction]
    public function actCancelAbility(int $activePlayerId, array $args): string
    {
        $FirBolg = new FirBolg($this->game, $activePlayerId);

        if ($args["movesLeft"] < 3) {
            return $FirBolg->finishActive();
        }

        $this->bga->notify->all(
            "message",
            clienttranslate('${player_name} cancels the star ability'),
            [
                "playerId" => $activePlayerId,
            ]
        );

        $FirBolg->resetGlobals();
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
        $selectableCourts = (array) $args["selectableCourts"];
        $originId = (int) $this->getRandomZombieChoice($selectableRegionsIds);

        $borders = (array) $this->REGIONS[$originId]["borders"];
        $targetId = (int) $this->getRandomZombieChoice($borders);

        $court = (string) $this->getRandomZombieChoice($selectableCourts[$originId]);

        return $this->actFirBolgActive(
            $playerId,
            $args,
            $originId,
            $targetId,
            $court
        );
    }
}
