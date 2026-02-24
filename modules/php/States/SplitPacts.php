<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\Actions\Types\IntArrayParam;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\GameFramework\UserException;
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
            descriptionMyTurn: clienttranslate('${you} must split the revealed Pacts'),
            description: clienttranslate('${actplayer} must split the revealed Pacts'),
        );

        $this->pacts = new Pacts($this->game);
        $this->PACTS = $this->game->PACTS;
    }

    #[PossibleAction]
    public function actSplitPacts(
        int $activePlayerId,
        #[IntArrayParam] ?array $pile1Ids,
        #[IntArrayParam] ?array $pile2Ids
    ): string {
        $pile1Ids = $pile1Ids ? $pile1Ids : [];
        $pile2Ids = $pile2Ids ? $pile2Ids : [];

        foreach ($pile1Ids as $cardId) {
            $pile1 = $this->pacts->getCardsInLocation("pile1", null, true);

            if (!array_key_exists($cardId, $pile1)) {
                throw new VisibleSystemException("Unexpected error. Please open a bug report (code 3)");
            }
        }

        foreach ($pile2Ids as $cardId) {
            $pile2 = $this->pacts->getCardsInLocation("pile1", null, true);

            if (!array_key_exists($cardId, $pile2)) {
                throw new VisibleSystemException("Unexpected error. Please open a bug report (code 4)");
            }
        }

        $pile1 = $this->pacts->moveCards($pile1Ids, "pile1");
        $pile2 = $this->pacts->moveCards($pile2Ids, "pile2");

        $this->notify->all(
            "splitPacts",
            clienttranslate('${player_name} splits the Pacts'),
            [
                "playerId" => $activePlayerId,
                "pile1" => $pile1,
                "pile2" => $pile2,
            ]
        );

        return AfterSplit::class;
    }

    public function zombie(int $playerId): string
    {
        $cards = $this->pacts->getCardsInLocation("pile1", 0, true);
        $cardCount = count($cards);
        $cardsIds = array_keys($cards);
        shuffle($cardsIds);

        $break = bga_rand(1, $cardCount - 1);
        $pile1Ids = array_slice($cardsIds, 0, $break);
        $pile2Ids = array_slice($cardsIds, $break);

        return $this->actSplitPacts($playerId, $pile1Ids, $pile2Ids);
    }
}
