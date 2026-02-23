<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\Games\Pacts\components\pacts\Pacts;
use Bga\Games\Pacts\Game;

class RevealPacts extends GameState
{
    protected readonly Pacts $pacts;
    protected readonly array $PACTS;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 5,
            type: StateType::GAME,
            description: clienttranslate("Revealing Pacts..."),
        );

        $this->pacts = new Pacts($this->game);
        $this->PACTS = $this->game->PACTS;
    }

    public function onEnteringState(): string
    {
        $regularCards = $this->pacts->pickCardsForLocation(4, "regularDeck", "pile1");
        $specialCard = $this->pacts->pickCardForLocation("specialDeck", "pile1");

        $this->notify->all(
            "revealPacts",
            clienttranslate('4 regular Pacts are revealed'),
            [
                "cards" => $regularCards,
            ],
        );

        $this->notify->all(
            "revealPacts",
            clienttranslate('A special Pact is revealed'),
            [
                "cards" => [$specialCard],
            ],
        );
        
        $activeCourt = $this->game->getActiveCourt();
        $playerId = $this->game->getPlayerIdByCourt($activeCourt);
        $this->gamestate->changeActivePlayer($playerId);
        
        return SplitPacts::class;
    }
}
