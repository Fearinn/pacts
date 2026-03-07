<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\GameResult\Player;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\Games\Pacts\components\factions\Selkies;
use Bga\Games\Pacts\components\pacts\Pacts;
use Bga\Games\Pacts\Game;

class SelkiesActive extends GameState
{
    protected readonly Pacts $pacts;
    protected readonly PlayerTurn $PlayerTurn;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 22,
            type: StateType::ACTIVE_PLAYER,
            descriptionMyTurn: clienttranslate('Selkies: ${you} may copy the effects of other card'),
            description: clienttranslate('Selkies: ${actplayer} may copy the effects of other card'),
        );

        $this->pacts = new Pacts($this->game);
        $this->PlayerTurn = new PlayerTurn($this->game);
    }

    public function getArgs(int $activePlayerId): array
    {
        return [
            "playerId" => $activePlayerId,
        ];
    }

    #[PossibleAction]
    public function actPlace(
        int $activePlayerId,
        #[IntParam(min: 1, max: 49)] int $cardId,
        #[IntParam(min: 1, max: 6)] int $regionId,
    ): string {
        $this->PlayerTurn->actPlace($activePlayerId, $cardId, $regionId);
        return SelkiesActive::class;
    }

    #[PossibleAction]
    public function actPoints(
        int $activePlayerId,
        #[IntParam(min: 1, max: 49)] int $cardId,
    ): string {
        $this->PlayerTurn->actPoints($activePlayerId, $cardId);
        return SelkiesActive::class;
    }

    #[PossibleAction]
    public function actStartMove(
        int $activePlayerId,
        #[IntParam(min: 1, max: 49)] int $cardId,
    ): string {
        $this->PlayerTurn->actStartMove($activePlayerId, $cardId);
        return SelkiesActive::class;
    }

    #[PossibleAction]
    public function actCancelAbility(): string
    {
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
