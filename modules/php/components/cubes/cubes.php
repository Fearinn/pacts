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
                "type" => $this->game->getCourt($playerId),
                "type_arg" => $playerId,
                "nbr" => 34
            ]];
            $this->deck->createCards($cubeCards, "hand", $playerId);

            foreach ([2, 6] as $regionId) {
                $sql = "UPDATE {$this->dbTable} SET card_location='board', card_location_arg={$regionId}
                WHERE card_location='hand' AND card_type_arg={$playerId} LIMIT 3";
                $this->game->DbQuery($sql);
            }
        }
    }
}
