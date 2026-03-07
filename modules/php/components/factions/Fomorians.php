<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\components\tiles\Tiles;
use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\PlayerTurn;

class Fomorians extends Faction
{
    private readonly Cubes $Cubes;
    private readonly Tiles $Tiles;

    public function __construct(Game $game, int $playerId)
    {
        parent::__construct($game, fFomorians, $playerId);
        $this->Cubes = new Cubes($this->game);
        $this->Tiles = new Tiles($this->game);
    }

    public function passive(int $colorId, int $regionId, int $nbr): array
    {
        if ($colorId !== 0) {
            return [];
        }

        $this->notifyPassive();
        return $this->Cubes->place($this->playerId, $regionId, $nbr);
    }

    public function active(int $regionId): string
    {
        $this->notifyActive();
        $card = $this->Tiles->moveAnyCard("board", "box", $regionId, $regionId);

        $this->bga->notify->all(
            "removeTile",
            clienttranslate('${player_name} removes a point tile from a region'),
            [
                "playerId" => $this->playerId,
                "card" => $card,
            ]
        );

        return PlayerTurn::class;
    }
}
