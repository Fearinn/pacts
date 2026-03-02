<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\Game;

class CuSidhe extends Faction
{
    private readonly Cubes $cubes;

    public function __construct(Game $game, int $playerId)
    {
        parent::__construct($game, fCuSidhe, $playerId);
        $this->cubes = new Cubes($this->game);
    }

    public function passive(int $regionId, int $nbr): int
    {
        if ($this->cubes->countOnRegion($this->playerId, $regionId) > 0) {
            return $nbr;
        }

        $this->notifyPassive();
        return $nbr + 2;
    }
}
