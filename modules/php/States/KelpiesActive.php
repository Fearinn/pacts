<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\Games\Pacts\components\factions\Factions;
use Bga\Games\Pacts\components\factions\Kelpies;
use Bga\Games\Pacts\components\pacts\Pacts;
use Bga\Games\Pacts\Game;

class KelpiesActive extends GameState
{
    protected readonly Pacts $pacts;
    protected readonly array $PACTS;
    protected readonly Factions $factions;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 15,
            type: StateType::ACTIVE_PLAYER,
            descriptionMyTurn: clienttranslate('Kelpies: ${you} may place 3 ${cubeIcon} in 1 region'),
            description: clienttranslate('Kelpies: ${actplayer} may place 3 ${cubeIcon} in 1 region'),
        );

        $this->pacts = new Pacts($this->game);
        $this->PACTS = $this->game->PACTS;
        $this->factions = new Factions($this->game);
    }

    public function getArgs(int $activePlayerId): array
    {
        return [
            "playerId" => $activePlayerId,
            "cubeIcon" => clienttranslate('cube(s)'),
            "i18n" => ["cubeIcon"],
        ];
    }

    #[PossibleAction]
    public function actKelpiesActive(
        int $activePlayerId,
        #[IntParam(min: 1, max: 6)] int $regionId
    ): string {
        $Kelpies = new Kelpies($this->game, $activePlayerId);
        return $Kelpies->active($regionId);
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

        $Kelpies = new Kelpies($this->game, $playerId);
        return $Kelpies->active($regionId);
    }
}
