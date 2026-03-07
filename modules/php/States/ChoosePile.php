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
        #[IntParam(min: 1, max: 2)] int $pile,
    ): string {
        $cards = $this->Pacts->moveAllCardsInLocation("pile{$pile}", "pile{$pile}", null, $activePlayerId);

        $oppPile = $pile === 1 ? 2 : 1;
        $oppId = $this->game->getPlayerAfter($activePlayerId);
        $oppCards = $this->Pacts->moveAllCardsInLocation("pile{$oppPile}", "pile{$oppPile}", null, $oppId);

        $this->notify->all(
            "choosePile",
            clienttranslate('${player_name} chooses to play ${firstOrSecond}'),
            [
                "playerId" => $activePlayerId,
                "firstOrSecond" => $pile === 1 ? clienttranslate("first") : clienttranslate("second"),
                "cards" => $cards,
                "pile" => $pile,
            ]
        );

        $this->notify->all(
            "choosePile",
            clienttranslate('${player_name} plays ${firstOrSecond}'),
            [
                "playerId" => $oppId,
                "firstOrSecond" => $oppPile === 1 ? clienttranslate("first") : clienttranslate("second"),
                "cards" => $oppCards,
                "pile" => $oppPile,
            ]
        );

        return RevealCourt::class;
    }

    public function zombie(int $playerId): string
    {
        $pile = bga_rand(1, 2);
        return $this->actChoosePile($playerId, $pile);
    }
}
