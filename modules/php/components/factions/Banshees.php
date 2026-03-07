<?php

namespace Bga\Games\Pacts\components\factions;

use Bga\GameFramework\VisibleSystemException;
use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\components\pacts\Pacts;
use Bga\Games\Pacts\Game;
use Bga\Games\Pacts\States\BansheesActive;
use Bga\Games\Pacts\States\PlayerTurn;

class Banshees extends Faction
{
    protected readonly array $PACTS;
    protected readonly array $REGIONS;
    protected readonly Cubes $cubes;

    public function __construct(Game $game, int $playerId)
    {
        parent::__construct($game, fBanshees, $playerId);
        $this->PACTS = $this->game->PACTS;
        $this->REGIONS = $this->game->REGIONS;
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
        $this->notifyActive(false);
        $this->bga->globals->set(gSteps, 3);
        $this->bga->globals->set(gTargetId, null);
    }

    public function active(int $regionId, int $stepsLeft, array $selectableRegionsIds): string
    {
        $REGION = $this->REGIONS[$regionId];
        $colorId = $REGION["colorId"];
        $siblingId = (int) $REGION["sibling"];

        if (!in_array($siblingId, $selectableRegionsIds)) {
            $this->bga->globals->set(gSteps, 0);
            $this->cubes->removeOpp($this->playerId, $regionId, $stepsLeft);
            return BansheesActive::class;
        }

        $targetId = $this->bga->globals->get(gTargetId);
        
        if (!$targetId) {
            $this->bga->globals->set(gTargetId, $colorId);
        } else if ($colorId !== $targetId) {
            throw new VisibleSystemException("Unexpected error. Please open a bug report (code 17)");
        }

        $this->bga->globals->inc(gSteps, -1);
        $this->cubes->removeOpp($this->playerId, $regionId, 1);

        return BansheesActive::class;
    }
}
