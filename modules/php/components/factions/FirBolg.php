<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\GameFramework\UserException;
use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\factions\FirBolgActive;
use Bga\Games\Pacts\States\PlayerTurn;

class FirBolg extends Faction
{
    private readonly Cubes $Cubes;
    private readonly array $REGIONS;

    public function __construct(Game $game, int $playerId)
    {
        parent::__construct($game, fFirBolg, $playerId);
        $this->Cubes = new Cubes($this->game);
        $this->REGIONS = $this->game->REGIONS;
    }

    public function passive(): void
    {
        $notified = false;

        foreach ($this->REGIONS as $regionId => $REGION) {
            if ($this->Cubes->countCardsInRegion($this->playerId, $regionId) > 0) {
                continue;
            }

            if (!$notified) {
                $this->notifyPassive();
                $notified = true;
            }

            $this->Cubes->place($this->playerId, $regionId, 1);
        }
    }

    public function setActive(): void
    {
        $this->notifyActive(false);
        $this->bga->globals->set(gMoves, 3);
    }

    public function active(int $originId, int $targetId, string $court): string
    {
        if ($court === $this->game->getPlayerCourt($this->playerId)) {
            $this->Cubes->move($this->playerId, $originId, $targetId);
        } else {
            $this->Cubes->moveOpp($this->playerId, $originId, $targetId);
        }

        $this->bga->globals->inc(gMoves, -1);
        return FirBolgActive::class;
    }

    public function finishActive(): string
    {
        $this->bga->notify->all(
            "message",
            clienttranslate('${player_name} finishes moving ${cubeIcon}/${oppCubeIcon}'),
            [
                "playerId" => $this->playerId,
            ],
        );

        $this->discardAbilityPact();
        $this->resetGlobals();
        return PlayerTurn::class;
    }

    public function resetGlobals(): void
    {
        $this->bga->globals->set(gMoves, 0);
    }
}
