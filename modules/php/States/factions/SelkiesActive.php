<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States\factions;

use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\Games\Pacts\components\factions\Selkies;
use Bga\Games\Pacts\components\pacts\Pacts;
use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\PlayerTurn;
use Bga\Games\Pacts\States\RemoveCubes;

class SelkiesActive extends GameState
{
    protected readonly PlayerTurn $PlayerTurn;
    protected readonly Pacts $Pacts;
    protected readonly array $PACTS;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 22,
            type: StateType::ACTIVE_PLAYER,
            descriptionMyTurn: clienttranslate('Selkies: ${you} may copy the effects of other card (${stepsDone}/${totalSteps})'),
            description: clienttranslate('Selkies: ${actplayer} may copy the effects of other card (${stepsDone}/${totalSteps})'),
        );

        $this->PlayerTurn = new PlayerTurn($this->game);
        $this->Pacts = new Pacts($this->game);
        $this->PACTS = $this->game->PACTS;
    }

    public function onEnteringState(int $activePlayerId, array $args)
    {
        if ($args["_no_notify"]) {
            $Selkies = new Selkies($this->game, $activePlayerId);
            return $Selkies->finishActive();
        }
    }

    public function getArgs(int $activePlayerId): array
    {
        $selectableCards = $this->Pacts->getPlayerPile($activePlayerId);
        $selectableCards = array_filter($selectableCards, function ($card): bool {
            $cardId = (int) $card["id"];
            $pactId = (int) $card["type_arg"];

            if ($this->PACTS[$pactId]["effectId"] === 4) {
                return false;
            }

            $abilityCard = (array) $this->globals->get(gPactCard);

            return $cardId !== (int) $abilityCard["id"]
                && $cardId !== $this->globals->get(gTargetId);
        });

        $totalSteps = count($selectableCards) > 2 ? 2 : 1;
        $stepsLeft = $this->globals->get(gSteps);
        $pileId = $this->Pacts->getPlayerPileId($activePlayerId);

        return [
            "playerId" => $activePlayerId,
            "totalSteps" => $totalSteps,
            "stepsLeft" => $stepsLeft,
            "stepsDone" => $totalSteps - $stepsLeft,
            "pileId" => $pileId,
            "selectableCards" => array_values($selectableCards),
            "_no_notify" => $stepsLeft === 0,
        ];
    }

    #[PossibleAction]
    public function actPlace(
        int $activePlayerId,
        #[IntParam(min: 1, max: 49)] int $cardId,
        #[IntParam(min: 1, max: 6)] int $regionId,
    ): string {
        $Selkies = new Selkies($this->game, $activePlayerId);
        $Selkies->active($cardId);

        $transition = $this->PlayerTurn->actPlace($activePlayerId, $cardId, $regionId);
        if ($transition === RemoveCubes::class) {
            return RemoveCubes::class;
        }

        return SelkiesActive::class;
    }

    #[PossibleAction]
    public function actPoints(
        int $activePlayerId,
        #[IntParam(min: 1, max: 49)] int $cardId,
    ): string {
        $Selkies = new Selkies($this->game, $activePlayerId);
        $Selkies->active($cardId);
        $this->PlayerTurn->actPoints($activePlayerId, $cardId);
        return SelkiesActive::class;
    }

    #[PossibleAction]
    public function actStartMove(
        int $activePlayerId,
        #[IntParam(min: 1, max: 49)] int $cardId,
    ): string {
        $Selkies = new Selkies($this->game, $activePlayerId);
        $Selkies->active($cardId);
        $this->PlayerTurn->actStartMove($activePlayerId, $cardId);
        return SelkiesActive::class;
    }

    #[PossibleAction]
    public function actCancelAbility(int $activePlayerId, array $args): string
    {
        $Selkies = new Selkies($this->game, $activePlayerId);

        if ($args["stepsLeft"] < $args["totalSteps"]) {
            return $Selkies->finishActive();
        }

        $this->bga->notify->all(
            "message",
            clienttranslate('${player_name} cancels the star ability'),
            [
                "playerId" => $activePlayerId,
            ]
        );

        $Selkies->resetGlobals();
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
        return $this->PlayerTurn->zombie($playerId, $args);
    }
}
