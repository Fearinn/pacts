<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States\auction;

use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\Games\Pacts\components\factions\Factions;
use Bga\Games\Pacts\Game;

class AuctionChoose extends GameState
{
    protected readonly Factions $Factions;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 29,
            type: StateType::ACTIVE_PLAYER,
            descriptionMyTurn: clienttranslate('${you} must choose a side (court and faction)'),
            description: clienttranslate('${actplayer} must choose a side (court and faction)'),
        );

        $this->Factions = new Factions($this->game);
    }


    #[PossibleAction]
    public function actAuctionChoose(
        int $activePlayerId,
        #[IntParam(min: 1, max: 10)] int $cardId
    ): string {
        return AuctionPlace::class;
    }

    public function zombie(int $playerId): string
    {
        $hand = $this->Factions->getHand($playerId, true);
        $cardsIds = array_keys($hand);
        $cardId = $this->getRandomZombieChoice($cardsIds);
        return $this->actAuctionChoose($playerId, $cardId);
    }
}
