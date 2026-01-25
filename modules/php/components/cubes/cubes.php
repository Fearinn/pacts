<?php

namespace Bga\Games\Pacts\components\cubes;

use Bga\Games\Pacts\components\Cards;
use Bga\Games\Pacts\Game;

class Cubes extends Cards
{
    protected readonly Game $game;
    protected readonly array $COLORS;
    protected readonly array $REGIONS;

    public function __construct(Game $game)
    {
        parent::__construct($game, $game->cube_cards, "cube");
        $this->COLORS = $game->COLORS;
        $this->REGIONS = $game->REGIONS;
    }

    public function setup(): void
    {
        $players = $this->game->loadPlayersBasicInfos();
        foreach ($players as $playerId => $player) {
            $cubeCards = [[
                "type" => $player["player_color"],
                "type_arg" => $playerId,
                "nbr" => 34
            ]];
            $this->deck->createCards($cubeCards, "hand", $playerId);
        }
    }
}
