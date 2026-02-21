<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\Components\Deck;
use Bga\GameFramework\StateType;
use Bga\Games\Pacts\components\pacts\Pacts;
use Bga\Games\Pacts\Game;

class RevealCourt extends \Bga\GameFramework\States\GameState
{
    protected readonly Pacts $pacts;
    protected readonly array $PACTS;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 8,
            type: StateType::GAME,
        );

        $this->pacts = new Pacts($this->game);
        $this->PACTS = $this->game->PACTS;
    }

    public function onEnteringState(): string
    {
        $players = $this->game->loadPlayersBasicInfos();
        $currentPile = (int) $this->globals->get(gPile, 1);

        if ($currentPile > 2) {
            return ChooseCourt::class;
        }

        foreach ($players as $playerId => $player) {
            $pile = $this->pacts->getPlayerPile($playerId);
            $hasChosenCourt = $this->pacts->countCardsInLocation("chosenCourt", $playerId) > 0;

            if (
                $pile !== $currentPile || !$hasChosenCourt
            ) {
                continue;
            }

            $this->gamestate->changeActivePlayer($playerId);

            $card = $this->pacts->moveAnyCard("chosenCourt", "pile{$pile}", $playerId, $playerId);
            $pactId = $card["type_arg"];

            $this->notify->all(
                "revealCourt",
                clienttranslate('${player_name} reveals his Court card: ${pactLabel}'),
                [
                    "playerId" => $playerId,
                    "card" => $card,
                    "pile" => $pile,
                    "pactLabel" => $this->PACTS[$pactId]["label"],
                    "i18n" => ["pactLabel"],
                ]
            );
        }

        return PlayPacts::class;
    }
}
