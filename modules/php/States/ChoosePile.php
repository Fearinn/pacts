<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\Games\Pacts\components\pacts\Pacts;
use Bga\Games\Pacts\Game;

class ChoosePile extends GameState
{
    protected readonly Pacts $Pacts;
    protected readonly array $PACTS;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 8,
            type: StateType::ACTIVE_PLAYER,
            descriptionMyTurn: clienttranslate('${you} must choose a pile'),
            description: clienttranslate('${actplayer} must choose a pile'),
        );

        $this->Pacts = new Pacts($this->game);
        $this->PACTS = $this->game->PACTS;
    }

    #[PossibleAction]
    public function actChoosePile(
        int $activePlayerId,
        #[IntParam(min: 1, max: 2)] int $pileId,
    ): string {
        $this->Pacts->setPlayerPileId($activePlayerId, $pileId);
        $cards = $this->Pacts->moveAllCardsInLocation("pile{$pileId}", "pile{$pileId}", null, $activePlayerId);

        $oppPileId = $pileId === 1 ? 2 : 1;
        $oppId = $this->game->getPlayerAfter($activePlayerId);

        $this->Pacts->setPlayerPileId($oppId, $oppPileId);
        $oppCards = $this->Pacts->moveAllCardsInLocation("pile{$oppPileId}", "pile{$oppPileId}", null, $oppId);

        $this->notify->all(
            "choosePile",
            clienttranslate('${player_name} chooses to play ${firstOrSecond}'),
            [
                "i18n" => ["firstOrSecond"],
                "playerId" => $activePlayerId,
                "firstOrSecond" => $pileId === 1 ? clienttranslate("first") : clienttranslate("second"),
                "cards" => $cards,
                "pileId" => $pileId,
                "pilesToCourts" => $this->Pacts->getPilesToCourts(),
            ]
        );

        $this->notify->all(
            "message",
            clienttranslate('${player_name} plays ${firstOrSecond}'),
            [
                "i18n" => ["firstOrSecond"],
                "playerId" => $oppId,
                "firstOrSecond" => $oppPileId === 1 ? clienttranslate("first") : clienttranslate("second"),
                "cards" => $oppCards,
                "pileId" => $oppPileId,
            ]
        );

        if ($pileId === 2) {
            $this->playerStats->inc(sSecondTokenReceived, 1, $activePlayerId);
            $this->playerStats->inc(sCardsReceived, count($cards), $activePlayerId);
        } else {
            $this->playerStats->inc(sSecondTokenReceived, 1, $oppId);
            $this->playerStats->inc(sCardsReceived, count($oppCards), $oppId);
        };

        return RevealCourt::class;
    }

    public function zombie(int $playerId): string
    {
        $pileId = bga_rand(1, 2);
        return $this->actChoosePile($playerId, $pileId);
    }
}
