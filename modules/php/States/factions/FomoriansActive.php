<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States\factions;

use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\GameFramework\VisibleSystemException;
use Bga\Games\Pacts\components\factions\Factions;
use Bga\Games\Pacts\components\factions\Fomorians;
use Bga\Games\Pacts\components\tiles\Tiles;
use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\PlayerTurn;

class FomoriansActive extends GameState
{
    protected readonly Factions $Factions;
    protected readonly Tiles $Tiles;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 16,
            type: StateType::ACTIVE_PLAYER,
            descriptionMyTurn: clienttranslate('Fomorians: ${you} may remove 1 region point tile from play'),
            description: clienttranslate('Fomorians: ${actplayer} may remove 1 region point tile from play'),
        );

        $this->Factions = new Factions($this->game);
        $this->Tiles = new Tiles($this->game);
    }

    public function getArgs(int $activePlayerId): array
    {
        return [
            "playerId" => $activePlayerId,
            "selectableRegionsIds" => $this->Tiles->getOccupiedRegionsIds(),
        ];
    }

    #[PossibleAction]
    public function actFomoriansActive(
        int $activePlayerId,
        array $args,
        #[IntParam(min: 1, max: 6)] int $regionId
    ): string {
        $selectableRegionsIds = (array) $args["selectableRegionsIds"];
        if (!in_array($regionId, $selectableRegionsIds)) {
            throw new VisibleSystemException(cErrorMessage . "(code 10)");
        }

        $Fomorians = new Fomorians($this->game, $activePlayerId);
        return $Fomorians->active($regionId);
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

    public function zombie(int $playerId, array $args): string
    {
        $selectableRegionsIds = $args["selectableRegionsIds"];
        $regionId = $this->getRandomZombieChoice($selectableRegionsIds);

        return $this->actFomoriansActive($playerId, $args, $regionId);
    }
}
