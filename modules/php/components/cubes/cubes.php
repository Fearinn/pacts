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
        parent::__construct($game, $game->cube_cards, "cubes");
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
                $sql = "UPDATE `{$this->dbTable}` SET card_location='board', card_location_arg={$regionId}
                WHERE card_location='hand' AND card_type_arg={$playerId} LIMIT 3";
                $this->game->DbQuery($sql);
            }
        }
    }

    public function move(int $playerId, int $originId, int $targetId): array
    {
        $sql = "SELECT card_id FROM `{$this->dbTable}` WHERE 
        card_type_arg={$playerId} AND card_location='board' AND card_location_arg={$originId} LIMIT 1";

        $cardId = $this->game->getUniqueValueFromDB($sql);
        $card = $this->moveCard($cardId, "board", $targetId);

        $colorId = $this->REGIONS[$targetId]["colorId"];

        $this->game->notify->all(
            "moveCube",
            clienttranslate('${player_name} moves a cube to a ${colorLabel} region'),
            [
                "playerId" => $playerId,
                "targetId" => $targetId,
                "card" => $card,
                "colorLabel" => $this->COLORS[$colorId]["label"],
                "i18n" => ["colorLabel"],
            ]
        );

        return $card;
    }

    public function countOnRegion(int $playerId, int $regionId): int
    {
        $sql = "SELECT COUNT(card_id) FROM `{$this->dbTable}` 
        WHERE card_type_arg='{$playerId}' AND card_location='board' AND card_location_arg={$regionId}";
        $cubeCount = (int) $this->game->getUniqueValueFromDB($sql);

        return $cubeCount;
    }

    public function getOccupiedRegions(int $playerId): array
    {
        $occupiedRegions = [];
        foreach ($this->REGIONS as $regionId => $region) {
            $cubeCount = $this->countOnRegion($playerId, $regionId);

            if ($cubeCount > 0) {
                $occupiedRegions[] = $regionId;
            }
        }

        return $occupiedRegions;
    }

    public function getHandsCounts(): array
    {
        $handsCounts = [];

        $players = $this->game->loadPlayersBasicInfos();
        foreach ($players as $playerId => $player) {
            $handsCounts[$playerId] = $this->countCardsInLocation("hand", $playerId);
        }

        return $handsCounts;
    }
}
