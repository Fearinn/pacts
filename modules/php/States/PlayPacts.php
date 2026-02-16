<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\NotificationMessage;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\GameFramework\VisibleSystemException;
use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\components\pacts\Pacts;
use Bga\Games\Pacts\Game;

class PlayPacts extends GameState
{
    protected readonly Pacts $pacts;
    protected readonly Cubes $cubes;
    protected readonly array $PACTS;
    protected readonly array $REGIONS;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 9,
            type: StateType::ACTIVE_PLAYER,
            descriptionMyTurn: clienttranslate('${you} may play a Pact'),
            description: clienttranslate('${actplayer} may play a Pact'),
        );

        $this->pacts = new Pacts($this->game);
        $this->PACTS = $this->game->PACTS;
        $this->REGIONS = $this->game->REGIONS;
        $this->cubes = new Cubes($this->game);
    }

    public function getArgs(int $activePlayerId): array
    {
        $args = [
            "pile" => $this->pacts->getPlayerPile($activePlayerId),
        ];

        return $args;
    }

    #[PossibleAction]
    public function actPlace(
        int $activePlayerId,
        #[IntParam(min: 1, max: 47)] int $cardId,
        #[IntParam(min: 1, max: 6)] int $regionId,
    ): string {
        $this->validateCard($activePlayerId, $cardId, 1);

        $card = $this->pacts->moveCard($cardId, "discard", $activePlayerId);
        $cubes = $this->pacts->moveAnyCard("hand", "board", $activePlayerId, $regionId);

        $region = $this->REGIONS[$regionId];

        $this->notify->all(
            "placeCube",
            clienttranslate('${player_name} places ${nbr} cube(s) on a ${color} region'),
            [
                "card" => $card,
                "color" => $region["color"],
                "cubes" => $cubes,
            ]
        );

        return PlayPacts::class;
    }

    #[PossibleAction]
    public function actPoints(
        int $activePlayerId,
        #[IntParam(min: 1, max: 47)] int $cardId,
    ): string {
        $this->validateCard($activePlayerId, $cardId, 3);
        
        $this->playerScore->inc(
            $activePlayerId,
            3,
            new NotificationMessage('${player_name} scores 3 points')
        );

        return PlayPacts::class;
    }

    private function validateCard(int $playerId, int $cardId, int $effectId)
    {
        $card = $this->pacts->getCard($cardId);
        $this->validateHand($playerId, $card);
        $this->validateEffect($card, $effectId);
    }

    private function validateHand(int $playerId, array $card): void
    {
        if ($card["location"] !== "hand" || $card["location_arg"] !== $playerId) {
            throw new VisibleSystemException("Unexpected error. Please open a bug report (code 5)");
        }
    }

    private function validateEffect(array $card, int $effectId): void
    {
        $pactId = $card["type_arg"];
        if ($this->PACTS[$pactId]["effectId"] !== $effectId) {
            throw new VisibleSystemException("Unexpected error. Please open a bug report (code 6)");
        }
    }

    public function zombie(int $playerId): void {}
}
