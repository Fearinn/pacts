<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\StateType;
use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\components\tiles\Tiles;
use Bga\Games\Pacts\Game;

class ScoringPhase extends \Bga\GameFramework\States\GameState
{
    protected readonly array $REGIONS;
    protected readonly array $TILES;
    protected readonly Cubes $cubes;
    protected readonly Tiles $tiles;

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
    }

    public function onEnteringState(): string
    {
        $players = $this->game->loadPlayersBasicInfos();

        foreach ($this->REGIONS as $regionId => $REGION) {
            $cubeCounts = [];
            $tileCard = $this->tiles->getAnyCard("board", $regionId);
            $tileId = (int) $tileCard["type_arg"];
            $tilePoints = $this->TILES[$tileId]["points"];

            foreach ($players as $playerId => $player) {
                $cubeCounts[$playerId] = $this->cubes->countOnRegion($playerId, $regionId);
            }
        }

        return ChooseCourt::class;
    }
}
