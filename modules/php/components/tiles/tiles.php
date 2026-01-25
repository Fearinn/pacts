<?php

namespace Bga\Games\Pacts\components\tiles;

use Bga\Games\Pacts\components\Cards;
use Bga\Games\Pacts\Game;

class Tiles extends Cards
{
    protected readonly Game $game;
    protected readonly array $TILES;
    protected readonly array $REGIONS;

    public function __construct(Game $game)
    {
        parent::__construct($game, $game->tile_cards, "tile");
        $this->TILES = $game->TILES;
        $this->REGIONS = $game->REGIONS;
    }

    public function setup(): void
    {
        foreach ($this->REGIONS as $regionId => $region) {
            $card = [
                "type" => "front",
                "type_arg" => $regionId,
                "nbr" => 1,
            ];

            $this->deck->createCards([$card], "region", $regionId);
        }
    }

    public function getPublic(): array
    {
        $sql = "SELECT {$this->cardFields} FROM {$this->dbTable} WHERE card_location='region'";
        $cards = $this->game->getObjectListFromDB($sql);

        $cards = array_map(function ($card) {
            $tileId = (int) $card["type_arg"];
            $side = $card["type"] === "front" ? 0 : 1;
            $card["value"] = $this->TILES[$tileId][$side];
            return $card;
        }, $cards);

        return $cards;
    }
}
