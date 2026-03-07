<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\Game;

class Selkies extends Faction
{
    protected readonly array $PACTS;

    public function __construct(Game $game, int $playerId)
    {
        parent::__construct($game, fSelkies, $playerId);
        $this->PACTS = $this->game->PACTS;
    }

    public function passive(): void
    {
        $this->notifyPassive();
        return;
    }

    public function setActive(): void
    {
        $this->bga->globals->set(gSteps, 2);
        $this->bga->globals->set(gTargetId, null);
        $this->notifyActive(false);
    }
}
