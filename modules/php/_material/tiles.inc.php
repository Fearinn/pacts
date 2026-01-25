<?php

$this->DEFAULT_TILES = [
    1 => ["front" => 1, "back" => 5],
    2 => ["front" => 5, "back" => 5],
    3 => ["front" => 2, "back" => 7],
    4 => ["front" => 4, "back" => 3],
    5 => ["front" => 3, "back" => 4],
    6 => ["front" => 3, "back" => 6],
];

$this->RANDOM_TILES = [
    7 => ["front" => 1, "back" => 3],
    8 => ["front" => 2, "back" => 5],
    9 => ["front" => 2, "back" => 4],
    10 => ["front" => 3, "back" => 7],
    11 => ["front" => 4, "back" => 6],
    12 => ["front" => 5, "back" => 4],
];

$this->TILES = $this->DEFAULT_TILES + $this->RANDOM_TILES;
