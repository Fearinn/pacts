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
use Bga\Games\Pacts\components\factions\FirBolg;
use Bga\Games\Pacts\components\pacts\Pacts;
use Bga\Games\Pacts\Game;

class ChooseCourt extends GameState
{
    protected readonly Pacts $pacts;
    protected readonly array $PACTS;
    protected readonly Factions $factions;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 4,
            type: StateType::MULTIPLE_ACTIVE_PLAYER,
            description: clienttranslate("Another player may choose a COURT card"),
            descriptionMyTurn: clienttranslate('${you} may choose a COURT card'),
            updateGameProgression: true,
        );

        $this->pacts = new Pacts($this->game);
        $this->PACTS = $this->game->PACTS;
        $this->factions = new Factions($this->game);
    }

    public function onEnteringState(array $args): void
    {
        $this->gamestate->setAllPlayersMultiactive();

        $players = $this->game->loadPlayersBasicInfos();
        foreach ($players as $playerId => $player) {
            $factionId = $this->factions->getPlayerFactionId($playerId);

            if ($factionId === fFirBolg) {
                $FirBolg = new FirBolg($this->game, $playerId);
                $FirBolg->passive();
            }

            if ($args["_private"][$playerId]["_no_notify"]) {
                $this->gamestate->setPlayerNonMultiactive($playerId, RevealPacts::class);
            }
        }
    }

    public function getArgs(): array
    {
        $args = [
            "_private" => [],
        ];

        $players = $this->game->loadPlayersBasicInfos();
        foreach ($players as $playerId => $player) {
            $courtHand = $this->pacts->getCardsInLocation("courtHand", $playerId);
            $args["_private"][$playerId] = [
                "courtHand" => $courtHand,
                "_no_notify" => count($courtHand) === 0,
            ];
        }

        return $args;
    }

    #[PossibleAction]
    public function actChooseCourt(int $currentPlayerId, #[IntParam(min: 1, max: 16)] int $cardId): void
    {
        $courtHand = $this->pacts->getCardsInLocation("courtHand", $currentPlayerId, true);

        if (!array_key_exists($cardId, $courtHand)) {
            throw new VisibleSystemException("Unexpected error. Please open a bug report (code 2)");
        }

        $card = $this->pacts->moveCard($cardId, "chosenCourt", $currentPlayerId);
        $pactId = $card["type_arg"];

        $this->notify->player(
            $currentPlayerId,
            "chooseCourt",
            clienttranslate('You secretely choose a COURT card: ${pactLabel}'),
            [
                "playerId" => $currentPlayerId,
                "card" => $card,
                "pactLabel" => $this->PACTS[$pactId]["label"],
                "i18n" => ["pactLabel"],
            ]
        );

        $this->gamestate->setPlayerNonMultiactive($currentPlayerId, RevealPacts::class);
    }

    #[PossibleAction]
    public function actSkipCourt(int $currentPlayerId): void
    {
        $this->notify->player(
            $currentPlayerId,
            "message",
            clienttranslate('You skip choosing a COURT card'),
        );

        $this->gamestate->setPlayerNonMultiactive($currentPlayerId, RevealPacts::class);
    }

    #[PossibleAction]
    #[CheckAction(false)]
    public function actChooseCourtUndo(int $currentPlayerId): void
    {
        $this->gamestate->checkPossibleAction("actChooseCourtUndo");

        $card = null;
        if ($this->pacts->countCardsInLocation("chosenCourt", $currentPlayerId) > 0) {
            $card = $this->pacts->moveAnyCard("chosenCourt", "courtHand", $currentPlayerId, $currentPlayerId);
        }

        $this->notify->player(
            $currentPlayerId,
            "chooseCourtUndo",
            clienttranslate('You restart your turn'),
            [
                "playerId" => $currentPlayerId,
                "card" => $card,
            ]
        );

        $this->gamestate->setPlayersMultiactive([$currentPlayerId], RevealPacts::class);
    }

    public function zombie(int $playerId): void
    {
        $courtHand = $this->pacts->getCardsInLocation("courtHand", $playerId, true);
        $cardsIds = array_keys($courtHand);
        $cardId = $this->getRandomZombieChoice($cardsIds);
        $this->actChooseCourt($playerId, $cardId);
    }
}
