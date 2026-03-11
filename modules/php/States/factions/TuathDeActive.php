<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States\factions;

use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\Games\Pacts\components\factions\Factions;
use Bga\Games\Pacts\components\factions\TuathDe;
use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\PlayerTurn;

class TuathDeActive extends GameState
{
    protected readonly Factions $Factions;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 24,
            type: StateType::ACTIVE_PLAYER,
            descriptionMyTurn: clienttranslate('Tuath Dé: ${you} may place 2 ${cubeIcon} in 1 region'),
            description: clienttranslate('Tuath Dé: ${actplayer} may place 2 ${cubeIcon} in 1 region'),
        );

        $this->Factions = new Factions($this->game);
    }

    public function getArgs(int $activePlayerId): array
    {
        return [
            "playerId" => $activePlayerId,
        ];
    }

    #[PossibleAction]
    public function actTuathDeActive(
        int $activePlayerId,
        #[IntParam(min: 1, max: 6)] int $regionId
    ): string {
        $TuathDe = new TuathDe($this->game, $activePlayerId);
        return $TuathDe->active($regionId);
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

    public function zombie(int $playerId): string
    {
        $regionId = bga_rand(1, 6);
        return $this->actTuathDeActive($playerId, $regionId);
    }
}
