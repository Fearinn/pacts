<?php

namespace Bga\Games\Pacts\components\tiles;

use Bga\GameFramework\UserException;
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
                "type" => "",
                "type_arg" => $regionId,
                "nbr" => 1,
            ];

            $this->deck->createCards([$card], "board", $regionId);
        }
    }

    public function getPublic(): array
    {
        $cards = $this->getCardsInLocation("board");
        $cards = array_map(function ($card) {
            $side = $this->bga->globals->get(gRound) >= 3 ? "back" : "front";
            $card["type"] = $side;

            $tileId = $card["type_arg"];
            unset($card["type_arg"]);

            $tile = $this->TILES[$tileId];
            $card["value"] = $tile[$side];

            return $card;
        }, $cards);

        return $cards;
    }
}
