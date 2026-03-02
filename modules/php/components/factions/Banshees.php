<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\GameFramework\UserException;
use Bga\Games\Pacts\components\pacts\Pacts;
use Bga\Games\Pacts\Game;

class Banshees extends Faction
{
    private readonly Pacts $pacts;
    private readonly array $PACTS;

    public function __construct(Game $game, int $playerId)
    {
        parent::__construct($game, fBanshees, $playerId);
        $this->pacts = new Pacts($this->game);
        $this->PACTS = $this->game->PACTS;
    }

    public function passive(int $pactId): void
    {
        $oppId = $this->game->getPlayerAfter($this->playerId);

        $sql = "SELECT `card_id` FROM `{$this->pacts->dbTable}`
        WHERE `card_location`='courtHand' AND `card_location_arg`={$oppId} AND `card_type_arg`={$pactId}";
        $pactCardId = (int) $this->game->getUniqueValueFromDB($sql);

        if (!$pactCardId) {
            return;
        }

        $this->notifyPassive();

        $pactCard = $this->pacts->moveCard($pactCardId, "discard", $oppId);
        $this->bga->notify->all(
            "discardPact",
            clienttranslate('${player_name} discards a Court card: ${pactLabel}'),
            [
                "playerId" => $oppId,
                "card" => $pactCard,
                "banshee" => true,
                "pactLabel" => $this->PACTS[$pactId]["label"],
                "i18n" => ["pactLabel"],
            ]
        );
    }
}
