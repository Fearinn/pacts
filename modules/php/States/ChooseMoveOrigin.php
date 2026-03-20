<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\components\factions\Dragons;
use Bga\Games\Pacts\components\factions\Factions;
use Bga\Games\Pacts\components\pacts\Pacts;
use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\factions\SelkiesActive;

class ChooseMoveOrigin extends GameState
{
    protected readonly array $REGIONS;
    protected readonly Cubes $Cubes;
    protected readonly Pacts $Pacts;
    protected readonly array $PACTS;
    protected readonly Factions $Factions;


    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 11,
            type: StateType::ACTIVE_PLAYER,
            descriptionMyTurn: clienttranslate('${you} may move a ${cubeIcon} from a region (${movesDone}/${totalMoves})'),
            description: clienttranslate('${actplayer} may move a ${cubeIcon} a region (${movesDone}/${totalMoves})'),
        );

        $this->REGIONS = $this->game->REGIONS;
        $this->Cubes = new Cubes($this->game);
        $this->Pacts = new Pacts($this->game);
        $this->PACTS = $this->game->PACTS;
        $this->Factions = new Factions($this->game);
    }

    public function onEnteringState(int $activePlayerId, array $args)
    {
        if ($args["_no_notify"]) {
            return $this->actFinishMove(
                $activePlayerId,
                $args,
            );
        }
    }

    public function getArgs(int $activePlayerId): array
    {
        $selectableRegionsIds = $this->Cubes->getOccupiedRegionsIds($activePlayerId);
        $movesLeft = $this->globals->get(gMoves);
        $pactCard = $this->globals->get(gPactCard);

        $pactId = (int) $pactCard["type_arg"];
        $totalMoves = $this->PACTS[$pactId]["value"];

        $factionId = $this->Factions->getPlayerFactionId($activePlayerId);
        if ($factionId === fDragons) {
            $Dragons = new Dragons($this->game, $activePlayerId);
            $totalMoves = $Dragons->moves;
        }

        $args = [
            "playerId" => $activePlayerId,
            "pactCard" => $pactCard,
            "selectableRegionsIds" => $selectableRegionsIds,
            "totalMoves" => $totalMoves,
            "movesLeft" => $movesLeft,
            "movesDone" => $totalMoves - $movesLeft,
            "_no_notify" => $movesLeft === 0 || !$selectableRegionsIds,
        ];

        return $args;
    }

    #[PossibleAction]
    public function actMove(
        int $activePlayerId,
        #[IntParam(min: 1, max: 6)] int $originId,
        #[IntParam(min: 1, max: 6)] int $targetId,
    ): string {
        $this->Cubes->move($activePlayerId, $originId, $targetId);
        $this->globals->inc(gMoves, -1);
        return ChooseMoveOrigin::class;
    }

    #[PossibleAction]
    public function actFinishMove(int $activePlayerId, array $args): string
    {
        $gSelkiesActive = $this->globals->get(gSelkiesActive);
        $this->globals->set(gMoves, 0);
        $this->globals->set(gPactCard, null);

        if ($args["movesDone"] === 0) {
            if ($gSelkiesActive) {
                return SelkiesActive::class;
            }

            return PlayerTurn::class;
        }

        $this->notify->all(
            "message",
            clienttranslate('${player_name} finishes moving cubes'),
            [
                "playerId" => $activePlayerId,
            ],
        );


        if ($gSelkiesActive) {
            return SelkiesActive::class;
        }

        $pactCardId = (int) $args["pactCard"]["id"];
        $this->Pacts->discard($activePlayerId, $pactCardId);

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
        $originId = (int) $this->getRandomZombieChoice($selectableRegionsIds);

        $borders = (array) $this->REGIONS[$originId]["borders"];
        $targetId = (int) $this->getRandomZombieChoice($borders);

        return $this->actMove($playerId, $originId, $targetId);
    }
}
