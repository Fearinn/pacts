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
    protected readonly Cubes $cubes;
    protected readonly Tiles $tiles;
    protected readonly Factions $factions;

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
        $this->cubes = new Cubes($this->game);
        $this->tiles = new Tiles($this->game);
        $this->factions = new Factions($this->game);
    }

    public function onEnteringState(): string
    {
        $round = $this->bga->globals->get(gRound);

        foreach ($this->REGIONS as $regionId => $REGION) {
            $playerId1 = $this->game->getPlayerIdByCourt("seelie");
            $playerId2 = $this->game->getPlayerIdByCourt("unseelie");

            $cubeCount1 = $this->cubes->countOnRegion($playerId1, $regionId);
            $cubeCount2 = $this->cubes->countOnRegion($playerId2, $regionId);

            $tileCard = $this->tiles->getAnyCard("board", $regionId);
            $tileId = (int) $tileCard["type_arg"];

            $side = $round >= 3 ? "back" : "front";
            $points = $this->TILES[$tileId][$side];

            if ($cubeCount1 === $cubeCount2) {
                foreach ([$playerId1, $playerId2] as $playerId) {
                    $factionId = $this->factions->getPlayerFactionId($playerId);
                    if ($factionId === fTuathDe || $playerId === 2392034) {
                        $TuathDe = new TuathDe($this->game, $playerId);
                        $TuathDe->passive($points);
                    }
                }
                continue;
            }

            $winnerId = $cubeCount1 > $cubeCount2 ? $playerId1 : $playerId2;
            $this->playerScore->inc(
                $winnerId,
                $points,
                new NotificationMessage(
                    '${player_name} wins a region scores ${points} point(s)',
                    [
                        "points" => $points,
                    ]
                )
            );
        }

        if ($round > 6) {
            return EndScore::class;
        }

        $this->notify->all(
            "flipTiles",
            clienttranslate('The Scoring Phase ends'),
            [
                "cards" => $this->tiles->getPublic(),
            ]
        );

        return ChooseCourt::class;
    }
}
