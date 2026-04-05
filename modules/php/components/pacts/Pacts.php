<?php

namespace Bga\Games\Pacts\components\pacts;

use Bga\Games\Pacts\components\Cards;
use Bga\Games\Pacts\components\factions\Factions;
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

    public function getHandsCounts(): array
    {
        $handsCounts = [];

        $players = $this->game->loadPlayersBasicInfos();
        foreach ($players as $playerId => $player) {
            $handsCounts[$playerId] = $this->countCardsInLocation("hand", $playerId)
                + $this->countCardsInLocation("chosenCourt", $playerId);
        }

        return $handsCounts;
    }

    public function getPlayerPileId(int $playerId): int
    {
        $pilesIds = (array) $this->game->globals->get(gPlayerPilesIds, []);

        if (!array_key_exists($playerId, $pilesIds)) {
            $Factions = new Factions($this->game);
            $factionId = $Factions->getPlayerFactionId($playerId);

            if (
                $this->countCardsInLocation("pile1", $playerId) ||
                ($factionId === fChangelings && $this->bga->globals->get(gChangelingsPassive))
            ) {
                return 1;
            }

            if ($this->countCardsInLocation("pile2", $playerId)) {
                return 2;
            }

            return 0;
        }

        return $pilesIds[$playerId];
    }

    public function setPlayerPileId(int $playerId, int $pileId): void
    {
        $oppId = $this->game->getPlayerAfter($playerId);
        $pilesIds = (array) $this->game->globals->get(
            gPlayerPilesIds,
            [$playerId => 0, $oppId => 0]
        );

        $pilesIds[$playerId] = $pileId;
        $this->game->globals->set(gPlayerPilesIds, $pilesIds);
    }

    public function getPlayerPile(int $playerId, ?bool $excludeAbilities = false): array
    {
        $pileId = $this->getPlayerPileId($playerId);
        $pile = $this->getCardsInLocation("pile{$pileId}", $playerId);

        if ($excludeAbilities) {
            $pile = array_filter($pile, function ($card) {
                $pactId = (int) $card["type_arg"];
                return $this->PACTS[$pactId]["effectId"] !== 4;
            });
        }

        return array_values($pile);
    }

    public function countCardsInPile(int $playerId, ?bool $excludeAbilities = false): int
    {
        $pile = $this->getPlayerPile($playerId, $excludeAbilities);
        return count($pile);
    }

    public function getPilesToCourts(): array
    {
        $pileToCourts = [];
        $players = $this->game->loadPlayersBasicInfos();

        foreach ($players as $playerId => $player) {
            foreach ([1, 2] as $pileId) {
                if ($this->getPlayerPileId($playerId) === $pileId) {
                    $pileToCourts[$pileId] = $this->game->getPlayerCourt($playerId);
                }
            }
        }

        return $pileToCourts;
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
