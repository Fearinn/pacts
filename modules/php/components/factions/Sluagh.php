<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\PlayerTurn;

class Sluagh extends Faction
{
    protected readonly Cubes $Cubes;
    public function __construct(Game $game, int $playerId)
    {
        parent::__construct($game, fSluagh, $playerId);
        $this->Cubes = new Cubes($this->game);
    }

    public function passive(int $nbr): int
    {
        if ($nbr !== 2) {
            return $nbr;
        }

        $this->notifyPassive();
        return 4;
    }

    public function active(array $regionsIds): string
    {
        $this->notifyActive();

        foreach ($regionsIds as $regionId) {
            $this->Cubes->removeOpp($this->playerId, $regionId, 1);
        }

        return PlayerTurn::class;
    }
}
