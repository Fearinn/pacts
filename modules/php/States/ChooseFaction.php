<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\Actions\CheckAction;
use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\GameFramework\VisibleSystemException;
use Bga\Games\Pacts\components\factions\Factions;
use Bga\Games\Pacts\Game;

class ChooseFaction extends GameState
{
    protected readonly Factions $factions;
    protected readonly array $FACTIONS;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 2,
            type: StateType::MULTIPLE_ACTIVE_PLAYER,
            description: clienttranslate("Another player must choose a Faction to keep"),
            descriptionMyTurn: clienttranslate('${you} must choose a Faction to keep'),
        );

        $this->factions = new Factions($this->game);
        $this->FACTIONS = $this->game->FACTIONS;
    }

    public function onEnteringState(): void
    {
        $this->gamestate->setAllPlayersMultiactive();
    }

    #[PossibleAction]
    public function actChooseFaction(int $currentPlayerId, #[IntParam(min: 1, max: 10)] int $cardId): void
    {
        $hand = $this->factions->getHand($currentPlayerId, true);
        $cardsIds = array_keys($hand);

        if (!in_array($cardId, $cardsIds)) {
            throw new VisibleSystemException('Unexpected error. Please open a bug report (code 1)');
        }

        $cardId2 = array_find($cardsIds, function ($id) use ($cardId) {
            return $id !== $cardId;
        });
        $this->factions->moveCard($cardId2, "box", $currentPlayerId);

        $card = $this->factions->getCard($cardId);
        $factionId = $card["type_arg"];
        $FACTION = $this->FACTIONS[$factionId];

        $this->notify->player(
            $currentPlayerId,
            "chooseFaction",
            clienttranslate('You secretely choose ${factionLabel} as your Faction'),
            [
                "playerId" => $currentPlayerId,
                "factionLabel" => $FACTION["label"],
                "card" => $card,
                "i18n" => ["factionLabel"],
            ]
        );

        $this->gamestate->setPlayerNonMultiactive($currentPlayerId, RevealFactions::class);
    }

    #[PossibleAction]
    #[CheckAction(false)]
    public function actChooseFactionUndo(int $currentPlayerId): void
    {
        $this->gamestate->checkPossibleAction("actChooseFactionUndo");
        
        if ($this->factions->countCardsInLocation("box", $currentPlayerId) === 0) {
            throw new VisibleSystemException("Unexpected error. Please open a bug report (code 8)");
        }

        $card = $this->factions->moveAnyCard("box", "hand", $currentPlayerId, $currentPlayerId);

        $this->notify->player(
            $currentPlayerId,
            "chooseFactionUndo",
            clienttranslate('You restart your turn'),
            [
                "playerId" => $currentPlayerId,
                "card" => $card,
            ]
        );

        $this->gamestate->setPlayersMultiactive([$currentPlayerId], RevealFactions::class);
    }

    public function zombie(int $playerId): void
    {
        $hand = $this->factions->getHand($playerId, true);
        $cardsIds = array_keys($hand);
        $cardId = $this->getRandomZombieChoice($cardsIds);
        $this->actChooseFaction($playerId, $cardId);
    }
}
