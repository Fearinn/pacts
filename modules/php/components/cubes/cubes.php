<?php

namespace Bga\Games\Pacts\components\cubes;

use Bga\GameFramework\UserException;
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
            $court = $this->game->getPlayerCourt($playerId);

            $cards = [[
                "type" => $court,
                "type_arg" => 0,
                "nbr" => 34
            ]];
            $this->deck->createCards($cards, "hand", $playerId);

            foreach ([2, 6] as $regionId) {
                $sql = "UPDATE `{$this->dbTable}` SET `card_location`='board', `card_location_arg`={$regionId}
                WHERE `card_location`='hand' AND `card_type`='{$court}' LIMIT 3";
                $this->game->DbQuery($sql);
            }
        }
    }

    public function getInRegion(int $playerId, int $regionId, $includeKeys = false): array
    {
        $court = $this->game->getPlayerCourt($playerId);

        $sql = "SELECT {$this->cardFields} FROM `{$this->dbTable}` 
        WHERE `card_type`='{$court}' AND `card_location`='board' AND `card_location_arg`={$regionId}";

        $cards = $includeKeys ? $this->game->getCollectionFromDB($sql) : $this->game->getObjectListFromDB($sql);
        $this->castCards($cards);

        return $cards;
    }

    public function countCardsInRegion(int $playerId, int $regionId): int
    {
        $court = $this->game->getPlayerCourt($playerId);

        $sql = "SELECT COUNT(`card_id`) FROM `{$this->dbTable}` 
        WHERE `card_type`='{$court}' AND `card_location`='board' AND `card_location_arg`={$regionId}";

        return (int) $this->game->getUniqueValueFromDB($sql);
    }

    public function getOccupiedRegionsIds(?int $playerId): array
    {
        $regionsIds = [];

        foreach ($this->REGIONS as $regionId => $region) {
            $cubeCount = $playerId ?
                $this->countCardsInRegion($playerId, $regionId) : $this->countCardsInLocation("board", $regionId);

            if ($cubeCount > 0) {
                $regionsIds[] = $regionId;
            }
        }

        return $regionsIds;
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
        $cardCount = count($cards);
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
                "i18n" => ["colorLabel"],
            ]
        );

        $this->bga->playerStats->inc(sCubesPlaced, $cardCount, $playerId);
        $this->bga->playerStats->inc("sCubesPlaced{$colorId}", $cardCount, $playerId);
        return $cards;
    }

    public function move(int $playerId, int $originId, int $targetId, int $nbr = 1): array
    {
        $court = $this->game->getPlayerCourt($playerId);

        $sql = "SELECT `card_id` FROM `{$this->dbTable}` WHERE 
        `card_type`='{$court}' AND `card_location`='board' AND `card_location_arg`={$originId} LIMIT {$nbr}";

        $cardsIds = $this->game->getObjectListFromDB($sql, true);
        $cards = $this->moveCards($cardsIds, "board", $targetId);
        $cardCount = count($cards);
        $colorId = $this->REGIONS[$targetId]["colorId"];

        $this->bga->notify->all(
            "moveCubes",
            clienttranslate('${player_name} moves ${nbr} ${cubeIcon} to a ${colorLabel} region'),
            [
                "playerId" => $playerId,
                "targetId" => $targetId,
                "cards" => $cards,
                "court" => $court,
                "nbr" => count($cards),
                "colorLabel" => $this->COLORS[$colorId]["label"],
                "i18n" => ["colorLabel"],
            ]
        );

        $this->bga->playerStats->inc(sCubesMoved, $cardCount, $playerId);
        return $cards;
    }

    public function moveOpp(int $playerId, int $originId, int $targetId): array
    {
        $oppId = $this->game->getPlayerAfter($playerId);
        $court = $this->game->getPlayerCourt($oppId);

        $sql = "SELECT `card_id` FROM `{$this->dbTable}` WHERE 
        `card_type`='{$court}' AND `card_location`='board' AND `card_location_arg`={$originId} LIMIT 1";

        $cardId = $this->game->getUniqueValueFromDB($sql);
        $card = $this->moveCard($cardId, "board", $targetId);
        $colorId = $this->REGIONS[$targetId]["colorId"];

        $this->bga->notify->all(
            "moveCubes",
            clienttranslate('${player_name} moves 1 ${oppCubeIcon} to a ${colorLabel} region'),
            [
                "playerId" => $playerId,
                "targetId" => $targetId,
                "cards" => [$card],
                "court" => $court,
                "colorLabel" => $this->COLORS[$colorId]["label"],
                "i18n" => ["colorLabel"],
            ]
        );

        $this->bga->playerStats->inc(sCubesMoved, 1, $playerId);
        return $card;
    }

    public function removeAndPlace(int $playerId, int $originId, int $targetId): array
    {
        $court = $this->game->getPlayerCourt($playerId);

        $sql = "SELECT `card_id` FROM `{$this->dbTable}` WHERE 
        `card_type`='{$court}' AND `card_location`='board' AND `card_location_arg`={$originId} LIMIT 1";

        $cardId = $this->game->getUniqueValueFromDB($sql);
        $card = $this->moveCard($cardId, "board", $targetId);
        $colorId = $this->REGIONS[$targetId]["colorId"];

        $this->bga->notify->all(
            "moveCubes",
            clienttranslate('${player_name} places 1 ${cubeIcon} in a ${colorLabel} region'),
            [
                "playerId" => $playerId,
                "targetId" => $targetId,
                "cards" => [$card],
                "colorLabel" => $this->COLORS[$colorId]["label"],
                "i18n" => ["colorLabel"],
            ]
        );

        $this->bga->playerStats->inc(sCubesPlaced, 1, $playerId);
        return $card;
    }

    public function remove(int $playerId, int $regionId, int $nbr): array
    {
        $court = $this->game->getPlayerCourt($playerId);
        $colorId = $this->REGIONS[$regionId]["colorId"];

        $sql = "UPDATE `{$this->dbTable}` SET `card_location`='temp', `card_location_arg`={$playerId} 
        WHERE `card_type`='{$court}' AND `card_location`='board' AND `card_location_arg`={$regionId} LIMIT {$nbr}";
        $this->game->DbQuery($sql);

        $cards = $this->getCardsInLocation("temp");

        if (!$cards) {
            return [];
        }

        $this->moveAllCardsInLocation("temp", "hand", $playerId, $playerId);

        $cards = array_map(function ($card) {
            $card["location"] = "hand";
            return $card;
        }, $cards);
        $cardCount = count($cards);

        $this->bga->notify->all(
            "removeCubes",
            clienttranslate('${player_name} removes ${nbr} ${cubeIcon} from a ${colorLabel} region'),
            [
                "playerId" => $playerId,
                "playerId2" => $playerId,
                "cards" => $cards,
                "nbr" => $cardCount,
                "regionId" => $regionId,
                "colorLabel" => $this->COLORS[$colorId]["label"],
                "i18n" => ["colorLabel"],
            ]
        );

        $this->bga->playerStats->inc(sCubesRemoved, $cardCount, $playerId);
        return $cards;
    }

    public function removeOpp(int $playerId, int $regionId, int $nbr): array
    {
        $oppId = $this->game->getPlayerAfter($playerId);
        $court = $this->game->getPlayerCourt($oppId);
        $colorId = $this->REGIONS[$regionId]["colorId"];

        $sql = "UPDATE `{$this->dbTable}` SET `card_location`='temp', `card_location_arg`={$oppId} 
        WHERE `card_type`='{$court}' AND `card_location`='board' AND `card_location_arg`={$regionId} LIMIT {$nbr}";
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
        $cardCount = count($cards);

        $this->bga->notify->all(
            "removeCubes",
            clienttranslate('${player_name} removes ${nbr} ${oppCubeIcon} from a ${colorLabel} region'),
            [
                "playerId" => $playerId,
                "playerId2" => $oppId,
                "nbr" => $cardCount,
                "cards" => $cards,
                "regionId" => $regionId,
                "colorLabel" => $this->COLORS[$colorId]["label"],
                "i18n" => ["colorLabel"],
            ]
        );

        $this->bga->playerStats->inc(sCubesRemoved, $cardCount, $playerId);
        return $cards;
    }

    public function removeAll(int $playerId, int $regionId): array
    {
        $cubeCount = $this->countCardsInRegion($playerId, $regionId);
        $cards = $this->remove($playerId, $regionId, $cubeCount);

        $oppId = $this->game->getPlayerAfter($playerId);
        $cubeCount2 = $this->countCardsInRegion($oppId, $regionId);
        $cards += $this->removeOpp($playerId, $regionId, $cubeCount2);

        return $cards;
    }
}
