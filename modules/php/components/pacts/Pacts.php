<?php

namespace Bga\Games\Pacts\components\pacts;

use Bga\Games\Pacts\components\Cards;
use Bga\Games\Pacts\Game;

class Pacts extends Cards
{
    protected readonly Game $game;
    protected readonly array $PACTS;

    public function __construct(Game $game)
    {
        parent::__construct($game, $game->pact_cards, "pact");
        $this->PACTS = $game->PACTS;
    }

    public function setup(): void
    {
        $courtCards = [];
        $regularCards = [];
        $specialCards = [];

        foreach ($this->PACTS as $pactId => $pact) {
            $type = (string) $pact["type"];

            $card = [
                "type" => $pact["type"],
                "type_arg" => $pactId,
                "nbr" => $type === "court" ? 1 : $pact["nbr"],
            ];

            switch ($type) {
                case "court":
                    $courtCards[] = $card;
                    break;

                case "regular":
                    $regularCards[] = $card;
                    break;

                case "special":
                    $specialCards[] = $card;
                    break;
            }
        }

        $players = $this->game->loadPlayersBasicInfos();
        foreach ($players as $playerId => $player) {
            $location = $this->game->tableOptions->get(oAuctionStart) === 1 ? "box" : "hand";
            $this->deck->createCards($courtCards, $location, $playerId);
        }

        $this->deck->createCards($regularCards, "regularDeck");
        $this->deck->shuffle("regularDeck");

        $this->deck->createCards($specialCards, "specialDeck");
        $this->deck->shuffle("specialDeck");
    }

    public function getPublic(): array
    {
        $sql = "SELECT {$this->cardFields} FROM `{$this->dbTable}` 
        WHERE card_location IN ('pile1', 'pile2', 'discard')";

        $cards = $this->game->getObjectListFromDB($sql);
        $this->castCards($cards);

        return $cards;
    }

    public function getCourtCards(): array
    {
        $sql = "SELECT {$this->cardFields} FROM `{$this->dbTable}` WHERE card_type='court'";

        $cards = $this->game->getObjectListFromDB($sql);
        $this->castCards($cards);

        return $cards;
    }

    public function getPlayerPileId(int $playerId): int
    {
        if ($this->countCardsInLocation("pile1", $playerId)) {
            return 1;
        }

        if ($this->countCardsInLocation("pile2", $playerId)) {
            return 2;
        }

        return 0;
    }

    public function getPlayerPile(int $playerId): array
    {
        $pileId = $this->getPlayerPileId($playerId);
        return $this->getCardsInLocation("pile{$pileId}", $playerId);
    }

    public function countCardsInPile(int $playerId): int
    {
        $pileId = $this->getPlayerPileId($playerId);

        $sql = "SELECT COUNT(`card_id`) FROM `{$this->dbTable}` 
        WHERE `card_location`='pile{$pileId}' AND `card_location_arg`={$playerId}";

        return (int) $this->game->getUniqueValueFromDB($sql);
    }

    public function discard(int $playerId, int $cardId): array
    {
        $card = $this->moveCard($cardId, "discard", $playerId);
        $this->bga->notify->all(
            "discardPact",
            "",
            [
                "playerId" => $playerId,
                "card" => $card
            ]
        );

        return $card;
    }
}
