<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\PlayerTurn;

class Dragons extends Faction
{
    protected readonly Cubes $Cubes;
    public readonly int $moves;

    public function __construct(Game $game, int $playerId)
    {
        parent::__construct($game, fDragons, $playerId);
        $this->Cubes = new Cubes($this->game);
        $this->moves = 5;
    }

    public function passive(): int
    {
        $this->notifyPassive();
        return $this->moves;
    }

    public function active(int $regionId): string
    {
        $this->notifyActive();
        $this->Cubes->removeAll($this->playerId, $regionId);

        return PlayerTurn::class;
    }
}
