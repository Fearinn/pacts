<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\StateType;
use Bga\GameFramework\UserException;
use Bga\Games\Pacts\components\factions\Banshees;
use Bga\Games\Pacts\components\factions\Changelings;
use Bga\Games\Pacts\components\factions\Factions;
use Bga\Games\Pacts\components\pacts\Pacts;
use Bga\Games\Pacts\Game;

class RevealCourt extends \Bga\GameFramework\States\GameState
{
    protected readonly Pacts $pacts;
    protected readonly array $PACTS;
    protected readonly Factions $factions;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 9,
            type: StateType::GAME,
        );

        $this->pacts = new Pacts($this->game);
        $this->PACTS = $this->game->PACTS;
        $this->factions = new Factions($this->game);
    }

    public function onEnteringState(): string
    {
        $players = $this->game->loadPlayersBasicInfos();
        $currentPile = (int) $this->globals->get(gPile);

        if ($currentPile > 2) {
            return NextRound::class;
        }

        foreach ($players as $playerId => $player) {
            $pile = $this->pacts->getPlayerPile($playerId);
            $hasChosenCourt = $this->pacts->countCardsInLocation("chosenCourt", $playerId) > 0;

            if ($pile === $currentPile) {
                $this->gamestate->changeActivePlayer($playerId);
                $factionId = $this->factions->getPlayerFactionId($playerId);

                if ($factionId === fChangelings) {
                    $Changelings = new Changelings($this->game, $playerId);
                    $Changelings->setPassive();
                }

                if ($hasChosenCourt) {
                    $card = $this->pacts->moveAnyCard("chosenCourt", "pile{$pile}", $playerId, $playerId);
                    $pactId = (int) $card["type_arg"];

                    $this->notify->all(
                        "revealCourt",
                        clienttranslate('${player_name} reveals his COURT card: ${pactLabel}'),
                        [
                            "playerId" => $playerId,
                            "card" => $card,
                            "pile" => $pile,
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
