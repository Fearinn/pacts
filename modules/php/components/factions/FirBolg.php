<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\Game;

class FirBolg extends Faction
{
    private readonly Cubes $Cubes;
    private readonly array $REGIONS;

    public function __construct(Game $game, int $playerId)
    {
        parent::__construct($game, fFirBolg, $playerId);
        $this->Cubes = new Cubes($this->game);
        $this->REGIONS = $this->game->REGIONS;
    }

    public function passive(): void
    {
        $notified = false;
        foreach ($this->REGIONS as $regionId => $REGION) {
            if ($this->Cubes->countInRegion($this->playerId, $regionId) > 0) {
                continue;
            }

            if (!$notified) {
                $this->notifyPassive();
                $notified = true;
            }

            $this->Cubes->place($this->playerId, $regionId, 1);
        }
    }

    public function setActive(): void
    {
        $this->bga->globals->set(gSteps, 3);
    }

    public function active(): string
    {
        return FirBolg::class;
    }
}
