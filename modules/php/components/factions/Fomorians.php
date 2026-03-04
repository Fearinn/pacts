<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\Game;

class Fomorians extends Faction
{
    private readonly Cubes $cubes;

    public function __construct(Game $game, int $playerId)
    {
        parent::__construct($game, fFomorians, $playerId);
        $this->cubes = new Cubes($this->game);
    }

    public function passive(int $colorId, int $regionId, int $nbr): array
    {
        if ($colorId !== 0) {
            return [];
        }

        $this->notifyPassive();
        return $this->cubes->place($this->playerId, $regionId, $nbr);
    }
}
