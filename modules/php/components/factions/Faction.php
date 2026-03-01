<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\Game;

class Faction extends Factions
{
    protected readonly int $factionId;

    public function __construct(Game $game, int $factionId)
    {
        parent::__construct($game);
        $this->factionId = $factionId;
    }
}
