<?php

$this->COURTS = [
    1 => [
        "colorId" => 1,
        "effectId" => 1,
        "value" => 1,
        "nbr" => 2,
        "type" => "court",
    ],
    2 => [
        "colorId" => 2,
        "effectId" => 1,
        "value" => 1,
        "nbr" => 2,
        "type" => "court",

    ],
    3 => [
        "colorId" => 3,
        "effectId" => 1,
        "value" => 1,
        "nbr" => 2,
        "type" => "court",

    ],
    4 => [
        "colorId" => 0,
        "effectId" => 1,
        "value" => 1,
        "nbr" => 2,
        "type" => "court",
    ],
    5 => [
        "colorId" => 0,
        "effectId" => 2,
        "value" => 1,
        "nbr" => 2,
        "type" => "court",
    ],
    6 => [
        "colorId" => 0,
        "effectId" => 3,
        "value" => 3,
        "nbr" => 2,
        "type" => "court",
    ],
    7 => [
        "colorId" => 0,
        "effectId" => 4,
        "value" => 0,
        "nbr" => 2,
        "type" => "court",
    ],
];

$this->REGULAR_PACTS = [
    8 => [
        "colorId" => 1,
        "effectId" => 1,
        "value" => 1,
        "nbr" => 5,
        "type" => "regular",
    ],
    9 => [
        "colorId" => 1,
        "effectId" => 1,
        "value" => 2,
        "nbr" => 2,
        "type" => "regular",
    ],
    10 => [
        "colorId" => 2,
        "effectId" => 1,
        "value" => 1,
        "nbr" => 5,
        "type" => "regular",
    ],
    11 => [
        "colorId" => 2,
        "effectId" => 1,
        "value" => 2,
        "nbr" => 2,
        "type" => "regular",
    ],
    12 => [
        "colorId" => 3,
        "effectId" => 1,
        "value" => 1,
        "nbr" => 5,
        "type" => "regular",
    ],
    13 => [
        "colorId" => 3,
        "effectId" => 1,
        "value" => 2,
        "nbr" => 2,
        "type" => "regular",
    ],
    14 => [
        "colorId" => 0,
        "effectId" => 1,
        "value" => 1,
        "nbr" => 2,
        "type" => "regular",
    ],
    15 => [
        "colorId" => 0,
        "effectId" => 1,
        "value" => 2,
        "nbr" => 1,
        "type" => "regular",
    ],
    16 => [
        "colorId" => 0,
        "effectId" => 2,
        "value" => 1,
        "nbr" => 2,
        "type" => "regular",
    ],
    17 => [
        "colorId" => 0,
        "effectId" => 2,
        "value" => 1,
        "nbr" => 1,
        "type" => "regular",
    ],
];

$this->SPECIAL_PACTS = [
    18 => [
        "colorId" => 0,
        "effectId" => 2,
        "value" => 2,
        "nbr" => 1,
        "type" => "special",
    ],
    19 => [
        "colorId" => 0,
        "effectId" => 2,
        "value" => 3,
        "nbr" => 2,
        "type" => "special",
    ],
    20 => [
        "colorId" => 0,
        "effectId" => 3,
        "value" => 3,
        "nbr" => 5,
        "type" => "special",
    ]
];

$this->PACTS = $this->COURTS + $this->REGULAR_PACTS + $this->SPECIAL_PACTS;
