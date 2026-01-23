<?php

namespace Bga\Games\Pacts\components\pacts;

use Bga\Games\Pacts\Game;

class Pacts
{
    protected readonly Game $game;
    protected readonly array $PACTS;

    public function __construct(Game $game)
    {
        $this->game = $game;
        $this->PACTS = $game->PACTS;
    }

    public function setup(): void
    {
        $pactCards = [];
        foreach ($this->PACTS as $pactId => $pact) {
            $pactCards[] = [
                "type" => $pact["type"],
                "type_arg" => $pactId,
                "nbr" => $pact["nbr"]
            ];
        }
    }
}
