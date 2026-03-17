<?php

declare(strict_types=1);

namespace Bga\Games\Pacts\States;

use Bga\Games\Pacts\Game;
use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\NotificationMessage;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\GameFramework\UserException;
use Bga\GameFramework\VisibleSystemException;
use Bga\Games\Pacts\components\cubes\Cubes;
use Bga\Games\Pacts\components\factions\Banshees;
use Bga\Games\Pacts\components\factions\Changelings;
use Bga\Games\Pacts\components\factions\CuSidhe;
use Bga\Games\Pacts\components\factions\Dragons;
use Bga\Games\Pacts\components\factions\Factions;
use Bga\Games\Pacts\components\factions\FirBolg;
use Bga\Games\Pacts\components\factions\Fomorians;
use Bga\Games\Pacts\components\factions\Kelpies;
use Bga\Games\Pacts\components\factions\Selkies;
use Bga\Games\Pacts\components\factions\Sluagh;
use Bga\Games\Pacts\components\pacts\Pacts;
use Bga\Games\Pacts\States\factions\BansheesActive;
use Bga\Games\Pacts\States\factions\ChangelingsActive;
use Bga\Games\Pacts\States\factions\CuSidheActive;
use Bga\Games\Pacts\States\factions\DragonsActive;
use Bga\Games\Pacts\States\factions\FirBolgActive;
use Bga\Games\Pacts\States\factions\FomoriansActive;
use Bga\Games\Pacts\States\factions\KelpiesActive;
use Bga\Games\Pacts\States\factions\SelkiesActive;
use Bga\Games\Pacts\States\factions\SluaghActive;
use Bga\Games\Pacts\States\factions\TuathDeActive;

class PlayerTurn extends GameState
{
    protected readonly Pacts $Pacts;
    protected readonly Cubes $Cubes;
    protected readonly Factions $Factions;
    protected readonly array $PACTS;
    protected readonly array $REGIONS;
    protected readonly array $COLORS;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 10,
            type: StateType::ACTIVE_PLAYER,
            descriptionMyTurn: clienttranslate('${you} may play a Pact'),
            description: clienttranslate('${actplayer} may play a Pact'),
        );

        $this->Pacts = new Pacts($this->game);
        $this->Cubes = new Cubes($this->game);
        $this->Factions = new Factions($this->game);
        $this->PACTS = $this->game->PACTS;
        $this->REGIONS = $this->game->REGIONS;
        $this->COLORS = $this->game->COLORS;
    }

    public function onEnteringState(int $activePlayerId, array $args)
    {
        $this->globals->set(gPactCard, null);

        if ($args["_no_notify"]) {
            $this->endTurn();
            return RevealCourt::class;
        }

        if (!$this->globals->get(gSavePoint)) {
            $this->game->undoSavepoint();
            $this->globals->set(gSavePoint, $activePlayerId);
        }
    }

    public function getArgs(int $activePlayerId): array
    {
        $pileId = $this->Pacts->getPlayerPileId($activePlayerId);
        $cardCount = $this->Pacts->countCardsInPile($activePlayerId);

        $factionId = $this->Factions->getPlayerFactionId($activePlayerId);
        $gChangelingsPassive = $this->globals->get(gChangelingsPassive);

        $args = [
            "pileId" => $pileId,
            "factionId" => $factionId,
            "gChangelingsPassive" => $gChangelingsPassive,
            "_no_notify" => $cardCount === 0 && !$gChangelingsPassive,
        ];

        return $args;
    }

    #[PossibleAction]
    public function actPlace(
        int $activePlayerId,
        #[IntParam(min: 1, max: 49)] int $cardId,
        #[IntParam(min: 1, max: 6)] int $regionId,
    ): string {
        $this->validateCard($activePlayerId, $cardId, 1);

        if (!$this->globals->get(gSelkiesActive)) {
            $this->Pacts->discard($activePlayerId, $cardId);
        }

        $card = $this->Pacts->getCard($cardId);
        $pactId = $card["type_arg"];
        $PACT = $this->PACTS[$pactId];

        $REGION = $this->REGIONS[$regionId];
        $colorId = $PACT["colorId"];

        if ($colorId !== 0 && $colorId !== $REGION["colorId"]) {
            throw new VisibleSystemException(cErrorMessage . "(code 7)");
        }

        $factionId = $this->Factions->getPlayerFactionId($activePlayerId);
        $nbr = (int) $PACT["value"];

        if ($factionId === fSluagh) {
            $Sluagh = new Sluagh($this->game, $activePlayerId);
            $nbr = $Sluagh->passive($nbr);
        }

        if ($factionId === fCuSidhe) {
            $CuSidhe = new CuSidhe($this->game, $activePlayerId);
            $nbr = $CuSidhe->passive($regionId, $nbr);
        }

        $cards = $this->Cubes->place($activePlayerId, $regionId, $nbr);

        if ($factionId === fKelpies) {
            $Kelpies = new Kelpies($this->game, $activePlayerId);
            $Kelpies->passive($colorId, $regionId);
        }

        if ($factionId === fFomorians) {
            $Fomorians = new Fomorians($this->game, $activePlayerId);
            $fomorianCards = $Fomorians->passive($colorId, $regionId, $nbr);

            if ($fomorianCards) {
                $nbr *= 2;
                $cards = array_merge($cards, $fomorianCards);
            }
        }

        $cardCount = count($cards);
        if ($cardCount < $nbr) {
            $this->notify->all(
                "message",
                clienttranslate('${player_name} is out of ${cubeIcon}'),
                [
                    "playerId" => $activePlayerId,
                ]
            );

            $this->globals->set(gRegionId, $regionId);
            $this->globals->set(gMissingCubes, $nbr - $cardCount);
            return RemoveCubes::class;
        }

        return PlayerTurn::class;
    }

    #[PossibleAction]
    public function actPoints(
        int $activePlayerId,
        #[IntParam(min: 1, max: 49)] int $cardId,
    ): string {
        $this->validateCard($activePlayerId, $cardId, 3);

        if (!$this->globals->get(gSelkiesActive)) {
            $this->Pacts->discard($activePlayerId, $cardId);
        }

        $this->playerScore->inc(
            $activePlayerId,
            3,
            new NotificationMessage('${player_name} scores 3 points')
        );

        return PlayerTurn::class;
    }

    #[PossibleAction]
    public function actStartMove(
        int $activePlayerId,
        #[IntParam(min: 1, max: 49)] int $cardId,
    ): string {
        $card = $this->validateCard($activePlayerId, $cardId, 2);
        $this->globals->set(gPactCard, $card);

        $pactId = $card["type_arg"];
        $moves = $this->PACTS[$pactId]["value"];

        $factionId = $this->Factions->getPlayerFactionId($activePlayerId);
        if ($factionId === fDragons) {
            $Dragons = new Dragons($this->game, $activePlayerId);
            $moves = $Dragons->passive();
        }

        $this->globals->set(gMoves, $moves);
        return ChooseMoveOrigin::class;
    }

    #[PossibleAction]
    public function actAbility(
        int $activePlayerId,
        #[IntParam(min: 1, max: 49)] int $cardId,
    ): string {
        $card = $this->validateCard($activePlayerId, $cardId, 4);
        $this->globals->set(gAbilityCard, $card);
        $this->playerStats->inc(sAbilityCardsPlayed, 1, $activePlayerId);

        $factionId = $this->Factions->getPlayerFactionId($activePlayerId);

        if ($factionId === fFirBolg) {
            $FirBolg = new FirBolg($this->game, $activePlayerId);
            $FirBolg->setActive();
            return FirBolgActive::class;
        }

        if ($factionId === fBanshees) {
            $Banshees = new Banshees($this->game, $activePlayerId);
            $Banshees->setActive();
            return BansheesActive::class;
        }

        if ($factionId === fSelkies) {
            if ($this->Pacts->countCardsInPile($activePlayerId, true) === 0) {
                throw new UserException(
                    clienttranslate("There are no cards in the pile to copy. Restart or finish your turn")
                );
            }

            $Selkies = new Selkies($this->game, $activePlayerId);
            $Selkies->setActive($cardId);
            return SelkiesActive::class;
        }

        return match ($factionId) {
            fKelpies => KelpiesActive::class,
            fChangelings => ChangelingsActive::class,
            fTuathDe => TuathDeActive::class,
            fSluagh => SluaghActive::class,
            fDragons => DragonsActive::class,
            fCuSidhe => CuSidheActive::class,
            fFomorians => FomoriansActive::class,
            default => PlayerTurn::class,
        };
    }

    #[PossibleAction]
    public function actSkipTurn(
        int $activePlayerId,
    ): string {
        $pileId = $this->Pacts->getPlayerPileId($activePlayerId);
        $cards = $this->Pacts->moveAllCardsInLocation(
            "pile{$pileId}",
            "discard",
            $activePlayerId,
            $activePlayerId
        );

        foreach ($cards as $card) {
            $cardId = (int) $card["id"];
            $this->Pacts->discard($activePlayerId, $cardId);
        }

        $this->notify->all(
            "message",
            clienttranslate('${player_name} discards all his other Pacts'),
            [
                "playerId" => $activePlayerId,
            ],
        );

        $this->endTurn();
        return RevealCourt::class;
    }

    #[PossibleAction]
    public function actRestartTurn(): string
    {
        $this->notify->all("restartTurn");
        $this->game->undoRestorePoint();
        return PlayerTurn::class;
    }

    #[PossibleAction]
    public function actChangelingsPassive(
        int $activePlayerId,
        #[IntParam(min: 1, max: 6)] int $regionId
    ): string {
        $Changelings = new Changelings($this->game, $activePlayerId);
        $Changelings->passive($regionId);
        return PlayerTurn::class;
    }

    public function zombie(int $playerId, array $args): string
    {
        if ($this->globals->get(gChangelingsPassive)) {
            return $this->actChangelingsPassive($playerId, bga_rand(1, 6));
        }

        $pileId = $args["pileId"];

        $cards = $this->Pacts->getCardsInLocation("pile{$pileId}", $playerId);
        $card = $this->getRandomZombieChoice($cards);
        $cardId = (int) $card["id"];

        $pactId = (int) $card["type_arg"];
        $PACT = (array) $this->PACTS[$pactId];
        $effectId = (int) $PACT["effectId"];

        if ($effectId === 1) {
            $colorId = (int) $PACT["colorId"];
            $regionsIds = (array) $this->COLORS[$colorId]["regionsIds"];
            $regionId = (int) $this->getRandomZombieChoice($regionsIds);
            return $this->actPlace($playerId, $cardId, $regionId);
        }

        if ($effectId === 2) {
            return $this->actStartMove($playerId, $cardId);
        }

        if ($effectId === 3) {
            return $this->actPoints($playerId, $cardId);
        }

        return $this->actSkipTurn($playerId);
    }

    private function validateCard(int $playerId, int $cardId, int $effectId): array
    {
        $card = $this->Pacts->getCard($cardId);
        $this->validatePlayer($playerId, $card);
        $this->validateEffect($playerId, $card, $effectId);
        return $card;
    }

    private function validatePlayer(int $playerId, array $card): void
    {
        if (
            ($card["location"] !== "pile1" && $card["location"] !== "pile2")
            || $card["location_arg"] !== $playerId
        ) {
            throw new VisibleSystemException(cErrorMessage . "(code 5)");
        }
    }

    private function validateEffect(int $playerId, array $card, int $effectId): void
    {
        $pactId = (int) $card["type_arg"];
        $PACT = (array) $this->PACTS[$pactId];
        $factionId = $this->Factions->getPlayerFactionId($playerId);

        if ($factionId === fSelkies && $PACT["effectId"] === 3 && $effectId === 1) {
            $Selkies = new Selkies($this->game, $playerId);
            $Selkies->passive();
            return;
        }

        if ($PACT["effectId"] !== $effectId) {
            throw new VisibleSystemException(cErrorMessage . "(code 6)");
        }
    }

    private function endTurn(): void
    {
        $this->notify->all(
            "endTurn",
            "",
            [
                "pileId" => $this->globals->get(gPile)
            ]
        );
        $this->globals->set(gChangelingsPassive, false);
        $this->globals->inc(gPile, 1);
        $this->globals->set(gSavePoint, null);
    }
}
