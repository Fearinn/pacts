<?php

namespace Bga\Games\Pacts\components;

use Bga\GameFramework\Bga;
use Bga\GameFramework\Components\Deck;
use Bga\Games\Pacts\Game;

class Cards
{
    protected readonly Game $game;
    protected readonly Bga $bga;
    public readonly Deck $deck;
    protected readonly string $dbTable;
    protected readonly string $cardFields;

    public function __construct(Game $game, Deck $deck, string $dbTable)
    {
        $this->game = $game;
        $this->bga = $game->bga;
        $this->deck = $deck;
        $this->dbTable = $dbTable;
        $this->cardFields = "card_id id, card_type type, card_type_arg type_arg, 
        card_location location, card_location_arg location_arg";
    }

    protected function castCard(&$card): void
    {
        $card["id"] = $card["id"] ? (int) $card["id"] : null;
        $card["type_arg"] = $card["type_arg"] ? (int) $card["type_arg"] : null;
        $card["location_arg"] = $card["location_arg"] ? (int) $card["location_arg"] : null;
    }

    protected function castCards(array &$cards): array
    {
        $cards = array_map(
            function ($card) {
                $this->castCard($card);
                return $card;
            },
            $cards,
        );

        return $cards;
    }

    public function countCardsInLocation(string $location, ?int $location_arg = null): int
    {
        return (int) $this->deck->countCardsInLocation($location, $location_arg);
    }

    public function getHand(int $playerId, ?bool $includeKeys = false): array
    {
        $hand = $this->deck->getPlayerHand($playerId);

        if (!$includeKeys) {
            $hand = array_values($hand);
        }

        $this->castCards($hand);
        return $hand;
    }

    public function moveCard(int $cardId, string $location, ?int $location_arg = 0): array
    {
        $this->deck->moveCard($cardId, $location, $location_arg);
        $card = $this->deck->getCard($cardId);
        $this->castCard($card);

        return $card;
    }
}
