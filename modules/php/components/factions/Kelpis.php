<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\Game;

class Kelpis extends Faction
{
    private readonly int $playerId;
    private readonly Cubes $cubes;

    public function __construct(Game $game, int $playerId)
    {
        parent::__construct($game, 1);
        $this->playerId = $playerId;
        $this->cubes = new Cubes($this->game);
    }

    public function passive(int $regionId): void {
        $this->cubes->removeOpp($this->playerId, $regionId, 2);
    }
}
