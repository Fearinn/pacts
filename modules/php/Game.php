<?php

/**
 *------
 * BGA framework: Gregory Isabelli & Emmanuel Colin & BoardGameArena
 * Pacts implementation : © Matheus Gomes matheusgomesforwork@gmail.com
 *
 * This code has been produced on the BGA studio platform for use on http://boardgamearena.com.
 * See http://en.boardgamearena.com/#!doc/Studio for more information.
 * -----
 *
 * Game.php
 *
 * This is the main file for your game logic.
 *
 * In this PHP file, you are going to defines the rules of the game.
 */

declare(strict_types=1);

namespace Bga\Games\Pacts;

use Bga\GameFramework\Components\Deck;
use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\components\factions\Factions;
use Bga\Games\Pacts\components\pacts\Pacts;
use Bga\Games\Pacts\components\tiles\Tiles;
use Bga\Games\Pacts\States\ChooseFaction;
use Bga\Games\Pacts\States\ScoringPhase;

define("gPactCard", "gPactCard");
define("gAbilityCard", "gAbilityCard");
define("gSteps", "gSteps");
define("gMoves", "gMoves");
define("gPile", "gPile");
define("gRound", "gRound");
define("gSavePoint", "gSavePoint");
define("gTargetId", "gTargetId");
define("gChangelingsPassive", "gChangelingsPassive");
define("gFomoriansPassive", "gFomoriansPassive");
define("gSelkiesActive", "gSelkiesActive");
define("gTuathDeActive", "gTuathDeActive");
define("gMissingCubes", "gMissingCubes");
define("gPlayerPilesIds", "gPlayerPilesIds");
define("gRegionId", "gRegionId");
define("gBid", "gBid");

define("fKelpies", 1);
define("fChangelings", 2);
define("fFirBolg", 3);
define("fSluagh", 4);
define("fDragons", 5);
define("fBanshees", 6);
define("fCuSidhe", 7);
define("fSelkies", 8);
define("fFomorians", 9);
define("fTuathDe", 10);

define("sCubesPlaced", "sCubesPlaced");
define("sCubesPlaced1", "sCubesPlaced1");
define("sCubesPlaced2", "sCubesPlaced2");
define("sCubesPlaced3", "sCubesPlaced3");
define("sCubesMoved", "sCubesMoved");
define("sCubesRemoved", "sCubesRemoved");
define("sCardsReceived", "sCardsReceived");
define("sSecondTokenReceived", "sSecondTokenReceived");
define("sAbilityCardsPlayed", "sAbilityCardsPlayed");
define("sRegionsTied", "sRegionsTied");
define("sAuctionBid", "sAuctionBid");

define("oAuctionStart", 101);
define("cErrorMessage", "Unexpected error. Please open a bug report ");

class Game extends \Bga\GameFramework\Table
{
    public readonly array $PACTS;
    public readonly array $COLORS;
    public readonly array $REGIONS;
    public readonly array $TILES;
    public readonly array $FACTIONS;
    public readonly Deck $pact_cards;
    public readonly Deck $cube_cards;
    public readonly Deck $tile_cards;
    public readonly Deck $faction_cards;

    public function __construct()
    {
        require "_material/material.inc.php";

        parent::__construct();

        $this->pact_cards = $this->bga->deckFactory->createDeck("pact");
        $this->cube_cards = $this->bga->deckFactory->createDeck("cubes");
        $this->tile_cards = $this->bga->deckFactory->createDeck("tile");
        $this->faction_cards = $this->bga->deckFactory->createDeck("faction");

        $this->notify->addDecorator(function (string $message, array $args): array {
            if (isset($args["playerId"])) {
                $playerId = (int) $args["playerId"];
                $args["player_name"] = $this->getPlayerNameById($playerId);
                $args["player_id"] = $playerId;

                if (!isset($args["preserve"])) {
                    $args["preserve"] = [];
                }

                $args["preserve"][] = "playerId";
            }

            if (isset($args["playerId2"])) {
                $playerId = (int) $args["playerId2"];
                $args["player_name2"] = $this->getPlayerNameById($playerId);
                $args["player_id2"] = $playerId;
            }

            $args["cubeIcon"] = clienttranslate("cube(s)");
            $args["oppCubeIcon"] = clienttranslate("opposing cube(s)");
            return $args;
        });
    }

    public function getGameProgression(): int
    {
        $round = $this->globals->get(gRound);
        $progression = ($round - 1) / 6 * 100;
        return (int) round($progression);
    }

    protected function getAllDatas(int $currentPlayerId): array | string
    {
        $gamedatas = [];

        $Tiles = new Tiles($this);
        $Pacts = new Pacts($this);
        $Factions = new Factions($this);
        $Cubes = new Cubes($this);

        $gamedatas = [
            "players" => $this->getPlayersData(),
            "TILES" => $this->TILES,
            "tileCards" => $Tiles->getPublic(),
            "round" => $this->globals->get(gRound),
            "PACTS" => $this->PACTS,
            "regularDeckCount" => $Pacts->countCardsInLocation("regularDeck"),
            "specialDeckCount" => $Pacts->countCardsInLocation("specialDeck"),
            "hand" => $Pacts->getHand($currentPlayerId),
            "handCounts" => $Pacts->getHandsCounts(),
            "publicPacts" => $Pacts->getPublic(),
            "chosenCourt" => $Pacts->getAnyCard("chosenCourt", $currentPlayerId),
            "FACTIONS" => $this->FACTIONS,
            "factionHand" => $Factions->getHand($currentPlayerId),
            "factionBoard" => $Factions->getBoard(),
            "factionId" => $Factions->getPlayerFactionId($currentPlayerId),
            "cubeBoard" => $Cubes->getBoard(),
            "cubeHandCounts" => $Cubes->getHandsCounts(),
            "REGIONS" => $this->REGIONS,
            "hasAuction" => $this->tableOptions->get(oAuctionStart) === 1,
            "pilesToCourts" => $Pacts->getPilesToCourts(),
            "regionsWinnersIds" => $Tiles->getRegionsWinnersIds(),
        ];

        if (!$this->isSpectator()) {
            $oppId = $this->getPlayerAfter($currentPlayerId);
            $gamedatas["oppFactionId"] = $Factions->getPlayerFactionId($oppId);
        }

        return $gamedatas;
    }

    protected function setupNewGame($players, $options = []): string
    {
        $courts = ["seelie", "unseelie"];
        shuffle($courts);

        foreach ($players as $player_id => $player) {
            $court = array_shift($courts);

            $query_values[] = vsprintf("('%s', '%s', '%s', '%s')", [
                $player_id,
                $court === "seelie" ? "ffffff" : "000000",
                addslashes($player["player_name"]),
                $court,
            ]);
        }

        static::DbQuery(
            sprintf(
                "INSERT INTO `player` (`player_id`, `player_color`, `player_name`, `court`) VALUES %s",
                implode(",", $query_values)
            )
        );

        $this->reloadPlayersBasicInfos();
        $this->activeNextPlayer();

        $Pacts = new Pacts($this);
        $Pacts->setup();

        $Cubes = new Cubes($this);
        $Cubes->setup();

        $Tiles = new Tiles($this);
        $Tiles->setup();

        $Factions = new Factions($this);
        $Factions->setup();

        $this->globals->set(gSteps, 0);
        $this->globals->set(gMoves, 0);
        $this->globals->set(gPile, 1);
        $this->globals->set(gRound, 1);
        $this->globals->set(gBid, 0);

        $playersIds = array_keys($players);
        $this->globals->set(
            gPlayerPilesIds,
            [$playersIds[0] => 0, $playersIds[1] => 0],
        );

        $this->tableStats->init(sRegionsTied, 0);
        $this->playerStats->init([
            sCubesPlaced,
            sCubesPlaced1,
            sCubesPlaced2,
            sCubesPlaced3,
            sCubesMoved,
            sCubesRemoved,
            sCardsReceived,
            sSecondTokenReceived,
            sAbilityCardsPlayed,
        ], 0);

        return ChooseFaction::class;
    }

    public function upgradeTableDb($from_version): void {}

    public function getPlayersData(): array
    {
        return $this->getCollectionFromDb("SELECT `player_id` `id`, `player_score` `score`, `player_color` `color`, 
        `player_name` `name`, `court`, IF(`player_color`='ffffff', 'bbbbbb', NULL) AS color_back FROM `player`");
    }

    public function getPlayerCourt(int $playerId): string
    {
        return $this->getUniqueValueFromDB("SELECT `court` FROM `player` WHERE `player_id`={$playerId}");
    }

    public function getActiveCourt(): string
    {
        $round = $this->globals->get(gRound);
        return $round % 2 ? "unseelie" : "seelie";
    }

    public function getPlayerIdByCourt(string $court): int
    {
        return (int) $this->getUniqueValueFromDB("SELECT `player_id` FROM `player` WHERE `court`='{$court}'");
    }

    public function checkPossibleAction(string $actionName): void
    {
        $this->gamestate->checkPossibleAction($actionName);

        if ($this->isSpectator() || $this->isCurrentPlayerZombie()) {
            throw new \Bga\GameFramework\VisibleSystemException(cErrorMessage . "(code 0)");
        }
    }

    public function debug_goToState(int $state = 3)
    {
        $this->gamestate->jumpToState($state);
    }

    public function debug_playOneMove()
    {
        $this->bga->debug->playUntil(fn(int $count) => $count == 1);
    }

    public function debug_scoringPhase(): void
    {
        $ScoringPhase = new ScoringPhase($this);
        $ScoringPhase->onEnteringState();
    }
}
