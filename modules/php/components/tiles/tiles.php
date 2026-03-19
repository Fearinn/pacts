<?php

namespace Bga\Games\Pacts\components\tiles;

use Bga\Games\Pacts\components\Cards;
use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\components\factions\Factions;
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
        if ($this->bga->tableOptions->get(100) === 1) {
            $cards = [];

            foreach ($this->TILES as $tileId => $TILE) {
                $cards[] = [
                    "type" => "",
                    "type_arg" => $tileId,
                    "nbr" => 1,
                ];
            }

            $this->deck->createCards($cards, "box");
            $this->deck->shuffle("box");

            foreach ($this->REGIONS as $regionId => $REGION) {
                $this->deck->pickCardForLocation("box", "board", $regionId);
            }

            return;
        }

        foreach ($this->REGIONS as $regionId => $REGION) {
            $card = [
                "type" => "",
                "type_arg" => $regionId,
                "nbr" => 1,
            ];

            $this->deck->createCards([$card], "board", $regionId);
        }
    }

    public function hideCards($cards): array
    {
        $round = $this->bga->globals->get(gRound);
        $side = $round <= 3 ? "back" : "front";

        $cards = array_map(function ($card) use ($side) {
            $card["type"] = $side;

            $tileId = $card["type_arg"];
            unset($card["type_arg"]);

            $tile = $this->TILES[$tileId];
            $card["value"] = $tile[$side];

            return $card;
        }, $cards);

        return $cards;
    }

    public function getPublic(): array
    {
        $cards = $this->getCardsInLocation("board");
        return $this->hideCards($cards);
    }

    private function isRegionOccupied(int $regionId): bool
    {
        return $this->countCardsInLocation("board", $regionId) > 0;
    }

    public function getOccupiedRegionsIds(): array
    {
        $regionsIds = [];

        foreach ($this->REGIONS as $regionId => $REGION) {
            if ($this->isRegionOccupied($regionId)) {
                $regionsIds[] = $regionId;
            }
        }

        return $regionsIds;
    }

    public function swap(int $playerId, int $regionId1, int $regionId2): array
    {
        $cardId1 = $this->getAnyCardId("board", $regionId1);
        $cardId2 = $this->getAnyCardId("board", $regionId2);

        $cards = [
            $this->moveCard($cardId1, "board", $regionId2),
            $this->moveCard($cardId2, "board", $regionId1)
        ];

        $this->bga->notify->all(
            "swapTiles",
            clienttranslate('${player_name} swaps point tiles between 2 regions'),
            [
                "playerId" => $playerId,
                "cards" => $this->hideCards($cards),
            ]
        );

        return $cards;
    }

    public function getRegionsWinnersIds(): array
    {
        $winnersIds = [];

        $playerId1 = $this->game->getPlayerIdByCourt("seelie");
        $playerId2 = $this->game->getPlayerIdByCourt("unseelie");

        $Cubes = new Cubes($this->game);
        $occupiedRegionsIds = $this->getOccupiedRegionsIds();
        $Factions = new Factions($this->game);

        foreach ($this->REGIONS as $regionId => $REGION) {
            if (!$this->isRegionOccupied($regionId)) {
                continue;
            }

            $playerId1 = $this->game->getPlayerIdByCourt("seelie");
            $playerId2 = $this->game->getPlayerIdByCourt("unseelie");

            $cubeCount1 = $Cubes->countCardsInRegion($playerId1, $regionId);
            $cubeCount2 = $Cubes->countCardsInRegion($playerId2, $regionId);

            if ($cubeCount1 === $cubeCount2) {
                foreach ([$playerId1, $playerId2] as $playerId) {
                    $factionId = $Factions->getPlayerFactionId($playerId);

                    if ($factionId === fTuathDe) {
                        $winnersIds[$regionId] = $playerId;
                    }
                }

                continue;
            }

            $winnersIds[$regionId] = $cubeCount1 > $cubeCount2 ? $playerId1 : $playerId2;
        }

        return $winnersIds;
    }
}
