<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\GameFramework\NotificationMessage;
use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\factions\TuathDeActive2;
use Bga\Games\Pacts\States\PlayerTurn;
use Bga\Games\Pacts\States\RemoveCubes;

class TuathDe extends Faction
{
    protected readonly Cubes $Cubes;

    public function __construct(Game $game, int $playerId)
    {
        parent::__construct($game, fTuathDe, $playerId);
        $this->Cubes = new Cubes($this->game);
    }

    public function passive(int $points, int $regionId): void
    {
        $this->bga->playerScore->inc(
            $this->playerId,
            $points,
        );

        $this->bga->notify->all(
            "winRegion",
            clienttranslate('${player_name} wins a region and scores ${points} point(s)'),
            [
                "playerId" => $this->playerId,
                "points" => $points,
                "regionId" => $regionId,
            ]
        );
    }

    public function active(int $regionId): string
    {
        $this->notifyActive(false);
        $this->bga->globals->set(gRegionId, $regionId);
        $cards = $this->Cubes->place($this->playerId, $regionId, 2);

        $cardCount = count($cards);
        if ($cardCount < 2) {
            $this->bga->notify->all(
                "message",
                clienttranslate('${player_name} is out of ${cubeIcon}'),
                [
                    "playerId" => $this->playerId,
                ]
            );

            $this->bga->globals->set(gRegionId, $regionId);
            $this->bga->globals->set(gMissingCubes, 2 - $cardCount);
            $this->bga->globals->set(gTuathDeActive, true);

            return RemoveCubes::class;
        }

        return TuathDeActive2::class;
    }

    public function active2(int $originId, int $targetId, int $nbr): string
    {
        $this->Cubes->move($this->playerId, $originId, $targetId, $nbr);
        return $this->finishActive2();
    }

    public function finishActive2(): string
    {
        $this->bga->globals->set(gTuathDeActive, false);
        $this->discardAbilityPact();
        return PlayerTurn::class;
    }
}
