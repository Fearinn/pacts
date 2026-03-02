<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\Game;

class FirBolg extends Faction
{
    private readonly Cubes $cubes;
    private readonly array $REGIONS;

    public function __construct(Game $game, int $playerId)
    {
        parent::__construct($game, 3, $playerId);
        $this->cubes = new Cubes($this->game);
        $this->REGIONS = $this->game->REGIONS;
    }

    public function passive(): void
    {
        $notified = false;
        foreach ($this->REGIONS as $regionId => $REGION) {
            if ($this->cubes->countOnRegion($this->playerId, $regionId) > 0) {
                continue;
            }

            if (!$notified) {
                $this->notifyPassive();
                $notified = true;
            }
            
            $this->cubes->place($this->playerId, $regionId, 1);
        }
    }
}
