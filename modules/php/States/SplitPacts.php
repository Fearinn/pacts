<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\Actions\Types\IntArrayParam;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\GameFramework\VisibleSystemException;
use Bga\Games\Pacts\components\pacts\Pacts;
use Bga\Games\Pacts\Game;

class SplitPacts extends GameState
{
    protected readonly Pacts $pacts;
    protected readonly array $PACTS;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 6,
            type: StateType::ACTIVE_PLAYER,
            descriptionMyTurn: clienttranslate('${you} must split the Pacts'),
            description: clienttranslate('Another player must split the Pacts'),
        );

        $this->pacts = new Pacts($this->game);
        $this->PACTS = $this->game->PACTS;
    }

    #[PossibleAction]
    public function actSplitPacts(
        int $activePlayerId,
        #[IntArrayParam] array $pile1,
        #[IntArrayParam] array $pile2
    ): string {
        $board = $this->pacts->getBoard(true);

        foreach ($pile1 as $cardId) {
            if (!array_key_exists($cardId, $board)) {
                throw new VisibleSystemException("Unexpected error. Please open a bug report (code 3)");
            }
        }

        foreach ($pile2 as $cardId) {
            if (!array_key_exists($cardId, $board)) {
                throw new VisibleSystemException("Unexpected error. Please open a bug report (code 4)");
            }
        }

        $pile1 = $this->pacts->moveCards($pile1, "pile1");
        $pile2 = $this->pacts->moveCards($pile2, "pile2");

        $this->notify->all(
            "splitPacts",
            clienttranslate('${player_name} splits the Pacts'),
            [
                "playerId" => $activePlayerId,
                "pile1" => $pile1,
                "pile2" => $pile2,
            ]
        );

        return SplitPacts::class;
    }

    public function zombie(int $playerId): void
    {
        $board = $this->pacts->getBoard(true);
        $cardsIds = array_keys($board);
        $cardCount = count($cardsIds);

        $break = bga_rand(0, $cardCount);
        $pile1 = array_slice($cardsIds, 0, $break);
        $pile2 = array_slice($cardsIds, $break);

        $this->actSplitPacts($playerId, $pile1, $pile2);
    }
}
