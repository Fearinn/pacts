<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\Game;

class Sluagh extends Faction
{
    public function __construct(Game $game, int $playerId)
    {
        parent::__construct($game, fSluagh, $playerId);
        $this->playerId = $playerId;
    }

    public function passive(int $nbr): int
    {
        if ($nbr !== 2) {
            return $nbr;
        }

        $this->notifyPassive();
        return 4;
    }
}
