<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\components\tiles\Tiles;
use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\factions\FomoriansPassive;
use Bga\Games\Pacts\States\PlayerTurn;
use Bga\Games\Pacts\States\RemoveCubes;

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

    public function setPassive(int $colorId, int $nbr): string
    {
        if ($colorId !== 0) {
            return PlayerTurn::class;
        }

        $this->bga->globals->set(gFomoriansPassive, $nbr);
        return FomoriansPassive::class;
    }

    public function passive(int $regionId): string
    {
        $this->notifyPassive();

        $nbr = $this->bga->globals->get(gFomoriansPassive);
        $this->bga->globals->set(gFomoriansPassive, null);

        $cards = $this->Cubes->place($this->playerId, $regionId, $nbr);

        $cardCount = count($cards);
        if ($cardCount < $nbr) {
            $this->bga->notify->all(
                "message",
                clienttranslate('${player_name} is out of ${cubeIcon}'),
                [
                    "playerId" => $this->playerId,
                ]
            );

            $this->bga->globals->set(gRegionId, $regionId);
            $this->bga->globals->set(gMissingCubes, $nbr - $cardCount);
            return RemoveCubes::class;
        }

        return PlayerTurn::class;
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
