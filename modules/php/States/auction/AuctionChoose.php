<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States\auction;

use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\components\factions\Factions;
use Bga\Games\Pacts\components\pacts\Pacts;
use Bga\Games\Pacts\components\tiles\Tiles;
use Bga\Games\Pacts\Game;

class AuctionChoose extends GameState
{
    protected readonly array $FACTIONS;
    protected readonly Factions $Factions;
    protected readonly Cubes $Cubes;
    protected readonly Pacts $Pacts;
    protected readonly Tiles $Tiles;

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
        $this->Cubes = new Cubes($this->game);
        $this->Pacts = new Pacts($this->game);
        $this->Tiles = new Tiles($this->game);
    }


    #[PossibleAction]
    public function actAuctionChoose(
        int $activePlayerId,
        #[IntParam(min: 1, max: 10)] int $cardId
    ): string {
        $oppId = $this->game->getPlayerAfter($activePlayerId);
        $card = $this->Factions->getCard($cardId);

        $this->Pacts->moveAllCardsInLocation("box", "hand", $activePlayerId, $activePlayerId);
        $this->Pacts->moveAllCardsInLocation("box", "hand", $oppId, $oppId);

        $playerId = (int) $card["location_arg"];
        $court = $this->game->getPlayerCourt($playerId);
        $color = $this->game->getPlayerColorById($playerId);
        $factionId = $this->Factions->getPlayerFactionId($playerId);

        if ($activePlayerId !== $playerId) {
            $court2 = $this->game->getPlayerCourt($activePlayerId);
            $color2 = $this->game->getPlayerColorById($activePlayerId);

            $this->game->DbQuery("UPDATE `player` SET `court`='{$court}', player_color='{$color}'
            WHERE `player_id`={$activePlayerId}");

            $this->game->DbQuery("UPDATE `player` SET `court`='{$court2}', player_color='{$color2}' 
            WHERE `player_id`={$oppId}");

            $this->Cubes->moveAllCardsInLocation("hand", "temp", $activePlayerId, $oppId);
            $this->Cubes->moveAllCardsInLocation("hand", "hand", $oppId, $activePlayerId);
            $this->Cubes->moveAllCardsInLocation("temp", "hand", $oppId, $oppId);

            $this->Factions->moveAnyCard("board", "temp", $activePlayerId, $oppId);
            $this->Factions->moveAnyCard("board", "board", $oppId, $activePlayerId);
            $this->Factions->moveAnyCard("temp", "board", $oppId, $oppId);

            $this->game->reloadPlayersBasicInfos();
        }

        $this->notify->all(
            "auctionChoose",
            clienttranslate('${player_name} chooses to play as ${court} ${factionLabel}'),
            [
                "playerId" => $activePlayerId,
                "players" => $this->game->getPlayersData(),
                "courtCards" => $this->Pacts->getCourtCards(),
                "factionCards" => $this->Factions->getBoard(),
                "court" => $court === "seelie" ? clienttranslate('Seelie') : clienttranslate('Unseelie'),
                "factionLabel" => $this->FACTIONS[$factionId]["label"],
                "i18n" => ["court", "factionLabel"],
            ]
        );

        $this->notify->all(
            "updateRegionsWinners",
            "",
            [
                "regionsWinnersIds" => $this->Tiles->getRegionsWinnersIds()
            ]
        );

        return AfterAuctionChoose::class;
    }

    public function zombie(int $playerId): string
    {
        $hand = $this->Factions->getHand($playerId, true);
        $cardsIds = array_keys($hand);
        $cardId = $this->getRandomZombieChoice($cardsIds);
        return $this->actAuctionChoose($playerId, $cardId);
    }
}
