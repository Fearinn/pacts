<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\NotificationMessage;
use Bga\GameFramework\StateType;
use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\components\factions\Factions;
use Bga\Games\Pacts\components\factions\TuathDe;
use Bga\Games\Pacts\components\tiles\Tiles;
use Bga\Games\Pacts\Game;

class ScoringPhase extends \Bga\GameFramework\States\GameState
{
    protected readonly array $REGIONS;
    protected readonly array $TILES;
    protected readonly Cubes $Cubes;
    protected readonly Tiles $Tiles;
    protected readonly Factions $Factions;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 13,
            type: StateType::GAME,
            description: clienttranslate('Scoring points...'),
        );

        $this->REGIONS = $this->game->REGIONS;
        $this->TILES = $this->game->TILES;
        $this->Cubes = new Cubes($this->game);
        $this->Tiles = new Tiles($this->game);
        $this->Factions = new Factions($this->game);
    }

    public function onEnteringState(): string
    {
        $round = $this->bga->globals->get(gRound);
        $side = $round <= 4 ? "back" : "front";

        foreach ($this->REGIONS as $regionId => $REGION) {
            $playerId1 = $this->game->getPlayerIdByCourt("seelie");
            $playerId2 = $this->game->getPlayerIdByCourt("unseelie");

            $cubeCount1 = $this->Cubes->countCardsInRegion($playerId1, $regionId);
            $cubeCount2 = $this->Cubes->countCardsInRegion($playerId2, $regionId);

            $tileCard = $this->Tiles->getAnyCard("board", $regionId);
            if (!$tileCard) {
                continue;
            }

            $tileId = (int) $tileCard["type_arg"];
            $points = $this->TILES[$tileId][$side];

            if ($cubeCount1 === $cubeCount2) {
                $this->tableStats->inc(sRegionsTied, 1);

                foreach ([$playerId1, $playerId2] as $playerId) {
                    $factionId = $this->Factions->getPlayerFactionId($playerId);
                    if ($factionId === fTuathDe) {
                        $TuathDe = new TuathDe($this->game, $playerId);
                        $TuathDe->passive($points, $regionId);
                    }
                }
                continue;
            }

            $winnerId = $cubeCount1 > $cubeCount2 ? $playerId1 : $playerId2;
            $this->playerScore->inc(
                $winnerId,
                $points,
            );

            $this->notify->all(
                "winRegion",
                clienttranslate('${player_name} wins a region and scores ${points} point(s)'),
                [
                    "playerId" => $winnerId,
                    "points" => $points,
                    "regionId" => $regionId,
                ]
            );
        }

        if ($round > 6) {
            $this->globals->set(gRound, 6);
            return EndScore::class;
        }

        $this->notify->all(
            "flipTiles",
            clienttranslate('The Scoring Phase ends'),
            [
                "cards" => $this->Tiles->getPublic(),
            ]
        );

        return ChooseCourt::class;
    }
}
