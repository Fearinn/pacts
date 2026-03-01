<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\Game;

class Sluagh extends Faction
{
    private readonly int $playerId;
    private readonly Cubes $cubes;

    public function __construct(Game $game, int $playerId)
    {
        parent::__construct($game, 4);
        $this->playerId = $playerId;
    }

    public function passive(int $nbr): int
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

        return $nbr === 2 ? 4 : $nbr;
    }
}
