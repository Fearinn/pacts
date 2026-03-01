<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\Game;

class Faction extends Factions
{
    protected readonly int $id;
    protected readonly string $label;

    public function __construct(Game $game, int $id)
    {
        parent::__construct($game);
        $this->id = $id;
        
        $FACTION = $this->FACTIONS[$this->id];
        $this->label = $FACTION["label"];
    }
}
