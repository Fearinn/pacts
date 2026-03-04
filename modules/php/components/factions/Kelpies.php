<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\Game;

class Kelpies extends Faction
{
    private readonly Cubes $cubes;

    public function __construct(Game $game, int $playerId)
    {
        parent::__construct($game, fKelpies, $playerId);
        $this->cubes = new Cubes($this->game);
    }

    public function passive(int $colorId, int $regionId): void
    {
        if ($colorId !== 0) {
            return;
        }

        $cards = $this->cubes->removeOpp($this->playerId, $regionId, 2);
        if ($cards) {
            $this->notifyPassive();
        }
    }
}
