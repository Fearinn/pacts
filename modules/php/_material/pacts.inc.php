<?php

$this->COURTS = [
    1 => [
        "colorId" => 1,
        "effectId" => 1,
        "value" => 1,
        "nbr" => 1,
        "type" => 1,
    ],
    2 => [
        "colorId" => 2,
        "effectId" => 1,
        "value" => 1,
        "nbr" => 1,
        "type" => 1,

    ],
    3 => [
        "colorId" => 3,
        "effectId" => 1,
        "value" => 1,
        "nbr" => 1,
        "type" => 1,

    ],
    4 => [
        "colorId" => 0,
        "effectId" => 1,
        "value" => 1,
        "nbr" => 1,
        "type" => 1,
    ],
    5 => [
        "colorId" => 0,
        "effectId" => 2,
        "value" => 1,
        "nbr" => 1,
        "type" => 1,
    ],
    6 => [
        "colorId" => 0,
        "effectId" => 3,
        "value" => 3,
        "nbr" => 1,
        "type" => 1,
    ],
    7 => [
        "colorId" => 1,
        "effectId" => 4,
        "value" => 0,
        "nbr" => 1,
        "type" => 1,
    ],
];

$this->REGULAR_PACTS = [
    8 => [
        "colorId" => 1,
        "effectId" => 1,
        "value" => 1,
        "nbr" => 5,
        "type" => 2,
    ],
    9 => [
        "colorId" => 1,
        "effectId" => 1,
        "value" => 2,
        "nbr" => 2,
        "type" => 2,
    ],
    10 => [
        "colorId" => 2,
        "effectId" => 1,
        "value" => 1,
        "nbr" => 5,
        "type" => 2,
    ],
    11 => [
        "colorId" => 2,
        "effectId" => 1,
        "value" => 2,
        "nbr" => 2,
        "type" => 2,
    ],
    12 => [
        "colorId" => 3,
        "effectId" => 1,
        "value" => 1,
        "nbr" => 5,
        "type" => 2,
    ],
    13 => [
        "colorId" => 3,
        "effectId" => 1,
        "value" => 2,
        "nbr" => 2,
        "type" => 2,
    ],
    14 => [
        "colorId" => 0,
        "effectId" => 1,
        "value" => 1,
        "nbr" => 2,
        "type" => 2,
    ],
    15 => [
        "colorId" => 0,
        "effectId" => 1,
        "value" => 2,
        "nbr" => 1,
        "type" => 2,
    ],
    16 => [
        "colorId" => 0,
        "effectId" => 2,
        "value" => 1,
        "nbr" => 2,
        "type" => 2,
    ],
    17 => [
        "colorId" => 0,
        "effectId" => 2,
        "value" => 1,
        "nbr" => 1,
        "type" => 2,
    ],
];

$this->SPECIAL_PACTS = [
    18 => [
        "colorId" => 0,
        "effectId" => 2,
        "value" => 2,
        "nbr" => 1,
        "type" => 3,
    ],
    19 => [
        "colorId" => 0,
        "effectId" => 2,
        "value" => 3,
        "nbr" => 2,
        "type" => 3,
    ],
    20 => [
        "colorId" => 0,
        "effectId" => 3,
        "value" => 3,
        "nbr" => 5,
        "type" => 3,
    ]
];

$this->PACTS = $this->COURTS + $this->REGULAR_PACTS + $this->SPECIAL_PACTS;
