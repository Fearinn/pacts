<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\Game;

class Faction extends Factions
{
    protected readonly int $playerId;
    protected readonly int $id;
    protected readonly string $label;

    public function __construct(Game $game, int $id, int $playerId)
    {
        parent::__construct($game);
        $this->id = $id;
        $this->playerId = $playerId;

        $FACTION = $this->FACTIONS[$this->id];
        $this->label = $FACTION["label"];
    }

    public function notifyPassive(): void
    {
        $this->bga->notify->all(
            "message",
            clienttranslate('${player_name} triggers the passive ability of ${factionLabel}'),
            [
                "playerId" => $this->playerId,
                "factionLabel" => $this->label,
                "i18n" => ["factionLabel"],
            ]
        );
    }

    public function notifyActive(): void
    {
        $this->bga->notify->all(
            "message",
            clienttranslate('${player_name} uses the active ability of ${factionLabel}'),
            [
                "playerId" => $this->playerId,
                "factionLabel" => $this->label,
                "i18n" => ["factionLabel"],
            ]
        );
    }
}
