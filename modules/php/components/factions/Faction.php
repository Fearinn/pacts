<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\components\pacts\Pacts;
use Bga\Games\Pacts\Game;

class Faction extends Factions
{
    protected readonly int $playerId;
    protected readonly int $id;
    protected readonly string $label;
    protected readonly Pacts $Pacts;

    public function __construct(Game $game, int $id, int $playerId)
    {
        parent::__construct($game);
        $this->id = $id;
        $this->playerId = $playerId;

        $FACTION = $this->FACTIONS[$this->id];
        $this->label = $FACTION["label"];

        $this->Pacts = new Pacts($this->game);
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

    public function notifyActive(bool $discardPact = true): void
    {
        if ($discardPact) {
            $this->discardAbilityPact();
        }

        $this->bga->notify->all(
            "message",
            clienttranslate('${player_name} activates the star ability of ${factionLabel}'),
            [
                "playerId" => $this->playerId,
                "factionLabel" => $this->label,
                "i18n" => ["factionLabel"],
            ]
        );
    }

    public function discardAbilityPact(): void
    {
        $pactCard = $this->bga->globals->get(gAbilityCard);
        $cardId = (int) $pactCard["id"];
        $this->Pacts->discard($this->playerId, $cardId);
    }
}
