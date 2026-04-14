<?php

$this->REGIONS = [
    1 => [
        "colorId" => 1,
        "points" => [1, 6],
        "borders" => [2, 3, 5, 6],
        "sibling" => 2,
        "label" => clienttranslate('left blue'),
    ],
    2 => [
        "colorId" => 1,
        "points" => [5, 5],
        "borders" => [1, 3, 4, 6],
        "sibling" => 1,
        "label" => clienttranslate('right blue'),
    ],
    3 => [
        "colorId" => 2,
        "points" => [2, 7],
        "borders" => [1, 2, 4],
        "sibling" => 4,
        "label" => clienttranslate('upper purple'),

    ],
    4 => [
        "colorId" => 2,
        "points" => [4, 3],
        "borders" => [2, 3, 6],
        "sibling" => 3,
        "label" => clienttranslate('lower purple'),
    ],
    5 => [
        "colorId" => 3,
        "points" => [3, 4],
        "borders" => [1, 6],
        "sibling" => 6,
        "label" => clienttranslate("left red"),
    ],
    6 => [
        "colorId" => 3,
        "points" => [3, 6],
        "borders" => [1, 2, 4, 5],
        "sibling" => 5,
        "label" => clienttranslate("right red"),
    ],
];
