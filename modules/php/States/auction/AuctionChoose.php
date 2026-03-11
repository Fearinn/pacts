<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States\auction;

use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\GameFramework\UserException;
use Bga\Games\Pacts\components\factions\Factions;
use Bga\Games\Pacts\Game;

class AuctionChoose extends GameState
{
    protected readonly array $FACTIONS;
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

        $this->FACTIONS = $this->game->FACTIONS;
        $this->Factions = new Factions($this->game);
    }


    #[PossibleAction]
    public function actAuctionChoose(
        int $activePlayerId,
        #[IntParam(min: 1, max: 10)] int $cardId
    ): string {
        $card = $this->Factions->getCard($cardId);
        $playerId = (int) $card["location_arg"];

        $court = $this->game->getPlayerCourt($playerId);
        $color = $this->game->getPlayerColorById($playerId);
        $factionId = $this->Factions->getPlayerFactionId($playerId);

        $sql = "UPDATE `player` SET `court`='{$court}', player_color='{$color}' 
        WHERE `player_id`={$activePlayerId}";
        $this->game->DbQuery($sql);

        $this->notify->all(
            "auctionChoose",
            clienttranslate('${player_name} choose to play as ${court} ${factionLabel}'),
            [
                "playerId" => $activePlayerId,
                "players" => $this->game->getPlayersData(),
                "court" => $court === "seelie" ? clienttranslate('Seelie') : clienttranslate('Unseelie'),
                "factionLabel" => $this->FACTIONS[$factionId]["label"],
                "i18n" => ["court", "factionLabel"],
            ]
        );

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
