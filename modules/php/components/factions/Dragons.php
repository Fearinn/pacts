<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\PlayerTurn;

class Dragons extends Faction
{
    protected readonly Cubes $cubes;

    public function __construct(Game $game, int $playerId)
    {
        parent::__construct($game, fDragons, $playerId);
        $this->cubes = new Cubes($this->game);
    }

    public function passive(): int
    {
        $this->notifyPassive();
        return 5;
    }

    public function active(int $regionId): string
    {
        $this->notifyActive();
        $this->cubes->removeAll($this->playerId, $regionId);

        return PlayerTurn::class;
    }
}
