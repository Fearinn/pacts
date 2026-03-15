<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\StateType;
use Bga\Games\Pacts\components\factions\Banshees;
use Bga\Games\Pacts\components\factions\Changelings;
use Bga\Games\Pacts\components\factions\Factions;
use Bga\Games\Pacts\components\pacts\Pacts;
use Bga\Games\Pacts\Game;

class RevealCourt extends \Bga\GameFramework\States\GameState
{
    protected readonly Pacts $Pacts;
    protected readonly array $PACTS;
    protected readonly Factions $Factions;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 9,
            type: StateType::GAME,
        );

        $this->Pacts = new Pacts($this->game);
        $this->PACTS = $this->game->PACTS;
        $this->Factions = new Factions($this->game);
    }

    public function onEnteringState(): string
    {
        $this->globals->set(gChangelingsPassive, false);
        $players = $this->game->loadPlayersBasicInfos();
        $currentPile = (int) $this->globals->get(gPile);

        if ($currentPile > 2) {
            return NextRound::class;
        }

        foreach ($players as $playerId => $player) {
            $pileId = $this->Pacts->getPlayerPileId($playerId);
            $hasChosenCourt = $this->Pacts->countCardsInLocation("chosenCourt", $playerId) > 0;

            if ($pileId === $currentPile) {
                $this->gamestate->changeActivePlayer($playerId);
                $factionId = $this->Factions->getPlayerFactionId($playerId);

                if ($pileId === 1 && $factionId === fChangelings) {
                    $Changelings = new Changelings($this->game, $playerId);
                    $Changelings->setPassive();
                }

                if ($hasChosenCourt) {
                    $card = $this->Pacts->moveAnyCard("chosenCourt", "pile{$pileId}", $playerId, $playerId);
                    $pactId = (int) $card["type_arg"];

                    $this->notify->all(
                        "revealCourt",
                        clienttranslate('${player_name} reveals his COURT card: ${pactLabel}'),
                        [
                            "playerId" => $playerId,
                            "card" => $card,
                            "pileId" => $pileId,
                            "pactLabel" => $this->PACTS[$pactId]["label"],
                            "i18n" => ["pactLabel"],
                        ]
                    );

                    if ($factionId === fBanshees) {
                        $Banshees = new Banshees($this->game, $playerId);
                        $Banshees->passive($pactId);
                    }
                }
            }
        }

        return PlayerTurn::class;
    }
}
