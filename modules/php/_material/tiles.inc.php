<?php

$this->DEFAULT_TILES = [
    1 => ["front" => 5, "back" => 1],
    2 => ["front" => 5, "back" => 5],
    3 => ["front" => 7, "back" => 2],
    4 => ["front" => 3, "back" => 4],
    5 => ["front" => 4, "back" => 3],
    6 => ["front" => 6, "back" => 3],
];

$this->RANDOM_TILES = [
    7 => ["front" => 3, "back" => 1],
    8 => ["front" => 5, "back" => 2],
    9 => ["front" => 4, "back" => 2],
    10 => ["front" => 7, "back" => 3],
    11 => ["front" => 6, "back" => 4],
    12 => ["front" => 4, "back" => 5],
];

$this->TILES = $this->DEFAULT_TILES + $this->RANDOM_TILES;
