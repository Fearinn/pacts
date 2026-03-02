<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\GameFramework\NotificationMessage;
use Bga\Games\Pacts\components\pacts\Pacts;
use Bga\Games\Pacts\Game;

class TuathDe extends Faction
{


    public function __construct(Game $game, int $playerId)
    {
        parent::__construct($game, fTuathDe, $playerId);
    }

    public function passive(int $points): void
    {
        $this->bga->playerScore->inc(
            $this->playerId,
            $points,
            new NotificationMessage(
                '${player_name} wins a tied region (${factionLabel}) and scores ${points} point(s)',
                [
                    "points" => $points,
                    "factionLabel" => $this->label,
                    "i18n" => ["factionLabel"],
                ]
            )
        );
    }
}