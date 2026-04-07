<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\components\Cards;
use Bga\Games\Pacts\Game;

class Factions extends Cards
{
    protected readonly Game $game;
    protected readonly array $FACTIONS;

    public function __construct(Game $game)
    {
        parent::__construct($game, $game->faction_cards, "faction");
        $this->FACTIONS = $game->FACTIONS;
    }

    public function setup(): void
    {
        $factionCards = [];
        $promoEnabled = $this->bga->tableOptions->get(102) === 1;

        foreach ($this->FACTIONS as $factionId => $faction) {
            if (!$promoEnabled && $factionId > 8) {
                continue;
            }

            $factionCards[] = [
                "type" => $faction["difficult"],
                "type_arg" => $factionId,
                "nbr" => 1
            ];
        }

        $this->deck->createCards($factionCards);
        $this->deck->shuffle("deck");

        $players = $this->game->loadPlayersBasicInfos();
        foreach ($players as $playerId => $player) {
            $this->deck->pickCards(2, "deck", $playerId);
        }
    }

    public function getPlayerFactionId(int $playerId): int
    {
        $card = $this->getAnyCard("board", $playerId);
        if (!$card) {
            return 0;
        }

        return (int) $card["type_arg"];
    }
}
