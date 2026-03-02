<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\Game;

class Changelings extends Faction
{
    private readonly Cubes $cubes;

    public function __construct(Game $game, int $playerId)
    {
        parent::__construct($game, fChangelings, $playerId);
        $this->cubes = new Cubes($this->game);
    }

    public function setPassive(): void
    {
        $this->bga->globals->set(gChangelingsPassive, true);
    }

    public function passive(int $regionId): void
    {
        if (!$this->bga->globals->get(gChangelingsPassive)) {
            return;
        }

        $this->notifyPassive();
        $this->cubes->place($this->playerId, $regionId, 1);
        $this->bga->globals->set(gChangelingsPassive, false);
    }
}
