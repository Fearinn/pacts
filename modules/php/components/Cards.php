<?php

namespace Bga\Games\Pacts\components;

use Bga\GameFramework\Bga;
use Bga\GameFramework\Components\Deck;
use Bga\Games\Pacts\Game;

class Cards
{
    protected readonly Game $game;
    protected readonly Bga $bga;
    protected readonly Deck $deck;
    protected readonly string $dbTable;
    protected readonly string $cardFields;

    public function __construct(Game $game, Deck $deck, string $dbTable)
    {
        $this->game = $game;
        $this->bga = $game->bga;
        $this->deck = $deck;
        $this->dbTable = $dbTable;
    }
}
