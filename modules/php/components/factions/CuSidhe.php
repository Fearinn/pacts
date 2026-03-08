<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\components\tiles\Tiles;
use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\PlayerTurn;

class CuSidhe extends Faction
{
    private readonly Cubes $Cubes;
    private readonly Tiles $Tiles;

    public function __construct(Game $game, int $playerId)
    {
        parent::__construct($game, fCuSidhe, $playerId);
        $this->Cubes = new Cubes($this->game);
        $this->Tiles = new Tiles($this->game);
    }

    public function passive(int $regionId, int $nbr): int
    {
        if ($this->Cubes->countCardsInRegion($this->playerId, $regionId) > 0) {
            return $nbr;
        }

        $this->notifyPassive();
        return $nbr + 2;
    }

    public function active(int $regionId1, int $regionId2): string
    {
        $this->notifyActive();
        $this->Tiles->swap($this->playerId, $regionId1, $regionId2);
        return PlayerTurn::class;
    }
}
