<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\components\pacts\Pacts;
use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\BansheesActive;
use Bga\Games\Pacts\States\PlayerTurn;

class Banshees extends Faction
{
    protected readonly array $PACTS;
    protected readonly Cubes $cubes;

    public function __construct(Game $game, int $playerId)
    {
        parent::__construct($game, fBanshees, $playerId);
        $this->PACTS = $this->game->PACTS;
        $this->cubes = new Cubes($this->game);
    }

    public function passive(int $pactId): void
    {
        $oppId = $this->game->getPlayerAfter($this->playerId);
        $sql = "SELECT `card_id` FROM `{$this->pacts->dbTable}`
        WHERE `card_location`='hand' AND `card_location_arg`={$oppId} AND `card_type_arg`={$pactId}";

        $pactCardId = (int) $this->game->getUniqueValueFromDB($sql);
        if (!$pactCardId) {
            return;
        }
        
        $pactCard = $this->pacts->moveCard($pactCardId, "discard", $oppId);
        $this->notifyPassive();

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

    public function setActive(): void
    {
        $this->notifyActive();
        $this->bga->globals->set(gSteps, 3);
    }

    public function active(int $regionId): string
    {
        $this->bga->globals->inc(gSteps, -1);
        $this->cubes->removeOpp($this->playerId, $regionId, 1);
        return BansheesActive::class;
    }
}
