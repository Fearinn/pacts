<?php

$this->FACTIONS = [
    1 => [
        "label" => clienttranslate('Kelpis'),
        "subtitle" => clienttranslate('deadly river keepers'),
        "passive" => clienttranslate('Your WILD cards also remove 2 ${oppCubes} in the same region.'),
        "active" => clienttranslate('Place 3 ${cubes} in 1 region.'),
        "difficult" => 1,
    ],
    2 => [
        "label" => clienttranslate('Changelings'),
        "subtitle" => clienttranslate('the infiltrators'),
        "passive" => clienttranslate('When you go first, place 1 ${cubes}.'),
        "active" => clienttranslate('Replace any 2 ${oppCubes} with 2 ${cubes}.'),
        "difficult" => 1,
    ],
    3 => [
        "label" => clienttranslate('Fir Bolg'),
        "subtitle" => clienttranslate('ancient folk of the isle'),
        "passive" => clienttranslate('Before choosing a COURT card, place 1 ${cubes} in each region with no ${cubes}.'),
        "active" => clienttranslate('Move any 3 total ${cubes}/${oppCubes}.'),
        "difficult" => 2,
    ],
    4 => [
        "label" => clienttranslate('Sluagh'),
        "subtitle" => clienttranslate('flocks of unburied souls'),
        "passive" => clienttranslate('Your PLACE 2 cards become PLACE 4 cards.'),
        "active" => clienttranslate('Remove 1 ${cubes} each from 3 regions.'),
        "difficult" => 1,
    ],
    5 => [
        "label" => clienttranslate('Dragons'),
        "subtitle" => clienttranslate('great serpents of sky and sea'),
        "passive" => clienttranslate('Your MOVE cards are all MOVE 5 cards.'),
        "active" => clienttranslate('Remove all ${cubes} and {$oppCubes} from 1 region.'),
        "difficult" => 1,
    ],
    6 => [
        "label" => clienttranslate('Banshees'),
        "subtitle" => clienttranslate('wailing spirit heralds'),
        "passive" => clienttranslate('After playing a COURT card, your opponent discards the same card from their hand.'),
        "active" => clienttranslate('Remove 3 {$oppCubes} from regions of the same symbol.'),
        "difficult" => 3,
    ],
    7 => [
        "label" => clienttranslate('Cu Sidhe'),
        "subtitle" => clienttranslate('bounds of the dark moor'),
        "passive" => clienttranslate('When you place a ${cubes} in a region with no ${cubes}, place 2 more ${cubes} in that region.'),
        "active" => clienttranslate('Remove 3 {$oppCubes} from regions of the same symbol.'),
        "difficult" => 2,
    ],
    8 => [
        "label" => clienttranslate('Selkies'),
        "subtitle" => clienttranslate('gentle shape-shifters'),
        "passive" => clienttranslate('Your POINTS card may instead PLACE 4 WILD.'),
        "active" => clienttranslate('Copy the effects of 2 other cards you have this turn.'),
        "difficult" => 2,
    ],
    9 => [
        "label" => clienttranslate('Fomorians'),
        "subtitle" => clienttranslate('vengeful giants of old'),
        "passive" => clienttranslate('Your WILD cards may be played twice.'),
        "active" => clienttranslate('Remove 1 point tile from play.'),
        "difficult" => 3,
    ],
];
