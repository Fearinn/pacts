<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\StateType;
use Bga\Games\Pacts\components\pacts\Pacts;
use Bga\Games\Pacts\Game;

class NextRound extends \Bga\GameFramework\States\GameState
{
    protected readonly Pacts $Pacts;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 12,
            type: StateType::GAME,
            description: clienttranslate('Ending round...'),
        );

        $this->Pacts = new Pacts($this->game);
    }


    public function onEnteringState(): string
    {
        $this->globals->set(gPile, 1);
        $round = $this->globals->inc(gRound, 1);

        $this->notify->all(
            "endRound",
            clienttranslate('The round ends'),
            [
                "round" => $round
            ],
        );

        $players = $this->game->loadPlayersBasicInfos();
        foreach ($players as $playerId => $player) {
            $this->Pacts->setPlayerPileId($playerId, 0);
            $this->game->giveExtraTime($playerId);
        }

        if ($round % 3 === 1) {
            return ScoringPhase::class;
        }

        return ChooseCourt::class;
    }
}
