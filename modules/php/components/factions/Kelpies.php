<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\PlayerTurn;
use Bga\Games\Pacts\States\RemoveCubes;

class Kelpies extends Faction
{
    private readonly Cubes $Cubes;

    public function __construct(Game $game, int $playerId)
    {
        parent::__construct($game, fKelpies, $playerId);
        $this->Cubes = new Cubes($this->game);
    }

    public function passive(int $colorId, int $regionId): void
    {
        if ($colorId !== 0) {
            return;
        }

        $cards = $this->Cubes->removeOpp($this->playerId, $regionId, 2);
        if ($cards) {
            $this->notifyPassive();
        }
    }

    public function active(int $regionId): string
    {
        $this->notifyActive();
        $cards = $this->Cubes->place($this->playerId, $regionId, 3);

        $cardCount = count($cards);
        if ($cardCount < 3) {
            $this->bga->notify->all(
                "message",
                clienttranslate('${player_name} is out of ${cubeIcon}'),
                [
                    "playerId" => $this->playerId,
                ]
            );

            $this->bga->globals->set(gRegionId, $regionId);
            $this->bga->globals->set(gMissingCubes, 3 - $cardCount);
            return RemoveCubes::class;
        }

        return PlayerTurn::class;
    }
}
