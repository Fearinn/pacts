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
        $this->COLORS = $this->game->COLORS;
        $this->REGIONS = $this->game->REGIONS;
    }

    public function setup(): void
    {
        $players = $this->game->loadPlayersBasicInfos();
        foreach ($players as $playerId => $player) {
            $cards = [[
                "type" => $this->game->getCourt($playerId),
                "type_arg" => $playerId,
                "nbr" => 34
            ]];
            $this->deck->createCards($cards, "hand", $playerId);

            foreach ([2, 6] as $regionId) {
                $sql = "UPDATE `{$this->dbTable}` SET card_location='board', card_location_arg={$regionId}
                WHERE card_location='hand' AND card_type_arg={$playerId} LIMIT 3";
                $this->game->DbQuery($sql);
            }
        }
    }

    public function countOnRegion(int $playerId, int $regionId): int
    {
        $sql = "SELECT COUNT(card_id) FROM `{$this->dbTable}` 
        WHERE card_type_arg='{$playerId}' AND card_location='board' AND card_location_arg={$regionId}";
        $cubeCount = (int) $this->game->getUniqueValueFromDB($sql);

        return $cubeCount;
    }

    public function getOccupiedRegionsIds(int $playerId): array
    {
        $occupiedRegionsIds = [];
        foreach ($this->REGIONS as $regionId => $region) {
            $cubeCount = $this->countOnRegion($playerId, $regionId);

            if ($cubeCount > 0) {
                $occupiedRegionsIds[] = $regionId;
            }
        }

        return $occupiedRegionsIds;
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

    public function place(int $playerId, int $regionId, int $nbr): array
    {
        $cards = $this->moveAnyCards($nbr, "hand", "board", $playerId, $regionId);
        $colorId = $this->REGIONS[$regionId]["colorId"];

        $this->bga->notify->all(
            "placeCubes",
            clienttranslate('${player_name} places ${nbr} ${cubeIcon} in a ${colorLabel} region'),
            [
                "playerId" => $playerId,
                "nbr" => count($cards),
                "cards" => $cards,
                "regionId" => $regionId,
                "colorLabel" => $this->COLORS[$colorId]["label"],
                "cubeIcon" => clienttranslate('cube(s)'),
                "i18n" => ["colorLabel", "cubeIcon"],
                "preserve" => ["playerId"],
            ]
        );

        return $cards;
    }

    public function removeOpp(int $playerId, int $regionId, int $nbr): array
    {
        $oppId = $this->game->getPlayerAfter($playerId);
        $colorId = $this->REGIONS[$regionId]["colorId"];

        $sql = "UPDATE `{$this->dbTable}` SET card_location='temp', card_location_arg={$oppId} WHERE 
        card_type_arg={$oppId} AND card_location='board' AND card_location_arg={$regionId} LIMIT {$nbr}";
        $this->game->DbQuery($sql);

        $cards = $this->getCardsInLocation("temp");

        if (!$cards) {
            return [];
        }

        $this->moveAllCardsInLocation("temp", "hand", $oppId, $oppId);

        $cards = array_map(function ($card) {
            $card["location"] = "hand";
            return $card;
        }, $cards);

        $this->bga->notify->all(
            "removeOppCubes",
            clienttranslate('${player_name} removes ${nbr} ${oppCubeIcon} from a ${colorLabel} region'),
            [
                "playerId" => $playerId,
                "oppId" => $oppId,
                "nbr" => count($cards),
                "cards" => $cards,
                "regionId" => $regionId,
                "colorLabel" => $this->COLORS[$colorId]["label"],
                "oppCubeIcon" => clienttranslate("opposing cube(s)"),
                "i18n" => ["colorLabel", "oppCubeIcon"],
            ]
        );

        return $cards;
    }

    public function move(int $playerId, int $originId, int $targetId): array
    {
        $sql = "SELECT card_id FROM `{$this->dbTable}` WHERE 
        card_type_arg={$playerId} AND card_location='board' AND card_location_arg={$originId} LIMIT 1";

        $cardId = $this->game->getUniqueValueFromDB($sql);
        $card = $this->moveCard($cardId, "board", $targetId);

        $colorId = $this->REGIONS[$targetId]["colorId"];

        $this->bga->notify->all(
            "moveCube",
            clienttranslate('${player_name} moves a ${cubeIcon} to a ${colorLabel} region'),
            [
                "playerId" => $playerId,
                "targetId" => $targetId,
                "card" => $card,
                "colorLabel" => $this->COLORS[$colorId]["label"],
                "cubeIcon" => clienttranslate("cube(s)"),
                "i18n" => ["colorLabel", "cubeIcon"],
                "preserve" => ["playerId"],
            ]
        );

        return $card;
    }
}
