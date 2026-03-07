<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\Games\Pacts\components\pacts\Pacts;
use Bga\Games\Pacts\Game;

class SelkiesActive extends GameState
{
    protected readonly PlayerTurn $PlayerTurn;
    protected readonly Pacts $Pacts;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 22,
            type: StateType::ACTIVE_PLAYER,
            descriptionMyTurn: clienttranslate('Selkies: ${you} may copy the effects of other card (${stepsDone}/2)'),
            description: clienttranslate('Selkies: ${actplayer} may copy the effects of other card (${stepsDone}/2)'),
        );

        $this->PlayerTurn = new PlayerTurn($this->game);
        $this->Pacts = new Pacts($this->game);
    }

    public function onEnteringState(array $args)
    {
        if ($args["_no_notify"]) {
            $this->bga->globals->set(gTargetId, null);
            return PlayerTurn::class;
        }
    }

    public function getArgs(int $activePlayerId): array
    {
        $stepsLeft = $this->globals->get(gSteps);

        return [
            "playerId" => $activePlayerId,
            "stepsLeft" => $stepsLeft,
            "stepsDone" => 2 - $stepsLeft,
            "pileId" => $this->Pacts->getPlayerPileId($activePlayerId),
            "_no_notify" => $stepsLeft === 0,
        ];
    }

    #[PossibleAction]
    public function actPlace(
        int $activePlayerId,
        #[IntParam(min: 1, max: 49)] int $cardId,
        #[IntParam(min: 1, max: 6)] int $regionId,
    ): string {
        $this->PlayerTurn->actPlace($activePlayerId, $cardId, $regionId, true);
        $this->globals->inc(gSteps, -1);
        return SelkiesActive::class;
    }

    #[PossibleAction]
    public function actPoints(
        int $activePlayerId,
        #[IntParam(min: 1, max: 49)] int $cardId,
    ): string {
        $this->PlayerTurn->actPoints($activePlayerId, $cardId, true);
        $this->globals->inc(gSteps, -1);
        return SelkiesActive::class;
    }

    #[PossibleAction]
    public function actStartMove(
        int $activePlayerId,
        #[IntParam(min: 1, max: 49)] int $cardId,
    ): string {
        $this->PlayerTurn->actStartMove($activePlayerId, $cardId, true);
        $this->globals->inc(gSteps, -1);
        return SelkiesActive::class;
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
                "cancels" => $stepsLeft === 2 ? clienttranslate('cancels') : clienttranslate('stops'),
                "i18n" => ["cancels"],
            ]
        );

        $this->bga->globals->set(gTargetId, null);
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
