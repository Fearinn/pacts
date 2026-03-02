<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\Game;

class Selkies extends Faction
{
    public function __construct(Game $game, int $playerId)
    {
        parent::__construct($game, fSelkies, $playerId);
    }

    public function passive(): void
    {
        $this->notifyPassive();
        return;
    }
}
