<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\Game;

class Dragons extends Faction
{
    public function __construct(Game $game, int $playerId)
    {
        parent::__construct($game, fDragons, $playerId);
    }

    public function passive(): int
    {
        $this->notifyPassive();
        return 5;
    }
}
