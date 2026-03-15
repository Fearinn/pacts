<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\PlayerTurn;

class Changelings extends Faction
{
    private readonly Cubes $Cubes;

    public function __construct(Game $game, int $playerId)
    {
        parent::__construct($game, fChangelings, $playerId);
        $this->Cubes = new Cubes($this->game);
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
        $this->Cubes->place($this->playerId, $regionId, 1);
        $this->bga->globals->set(gChangelingsPassive, false);
    }

    public function active(array $regionsIds): string
    {
        $this->notifyActive();

        foreach ($regionsIds as $regionId) {
            $nbr  = count($regionsIds) === 1 ? 2 : 1;
            $this->Cubes->removeOpp($this->playerId, $regionId, $nbr);
            $this->Cubes->place($this->playerId, $regionId, $nbr);
        }

        return PlayerTurn::class;
    }
}
