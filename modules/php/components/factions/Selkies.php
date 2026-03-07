<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\PlayerTurn;

class Selkies extends Faction
{
    protected readonly array $PACTS;

    public function __construct(Game $game, int $playerId)
    {
        parent::__construct($game, fSelkies, $playerId);
        $this->PACTS = $this->game->PACTS;
    }

    public function passive(): void
    {
        $this->notifyPassive();
        return;
    }

    public function setActive(): void
    {
        $this->bga->globals->set(gSelkiesActive, true);
        $this->bga->globals->set(gSteps, 2);
        $this->bga->globals->set(gTargetId, null);
        $this->notifyActive(false);
    }

    public function active(int $cardId): void
    {
        $this->bga->globals->inc(gSteps, -1);
        $this->bga->globals->set(gTargetId, $cardId);
    }

    public function finishActive(): string
    {
        $this->bga->notify->all(
            "message",
            clienttranslate('${player_name} finishes copying cards'),
            [
                "playerId" => $this->playerId,
            ],
        );

        $pactCardId = (int) $this->bga->globals->get(gPactCard)["id"];
        $this->Pacts->discard($this->playerId, $pactCardId);

        $this->resetGlobals();
        return PlayerTurn::class;
    }

    public function resetGlobals(): void
    {
        $this->bga->globals->set(gSelkiesActive, false);
        $this->bga->globals->set(gTargetId, null);
        $this->bga->globals->set(gPactCard, null);
        $this->bga->globals->set(gSteps, 0);
    }
}
