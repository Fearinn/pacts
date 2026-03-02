<?php

$this->FACTIONS = [
    1 => [
        "label" => clienttranslate('Kelpies'),
        "subtitle" => clienttranslate('deadly river keepers'),
        "passiveAbility" => clienttranslate('Your WILD cards also remove 2 ${oppCubeIcon} in the same region.'),
        "activeAbility" => clienttranslate('Place 3 ${cubeIcon} in 1 region.'),
        "difficult" => 1,
    ],
    2 => [
        "label" => clienttranslate('Changelings'),
        "subtitle" => clienttranslate('the infiltrators'),
        "passiveAbility" => clienttranslate('When you go first, place 1 ${cubeIcon}.'),
        "activeAbility" => clienttranslate('Replace any 2 ${oppCubeIcon} with 2 ${cubeIcon}.'),
        "difficult" => 1,
    ],
    3 => [
        "label" => clienttranslate('Fir Bolg'),
        "subtitle" => clienttranslate('ancient folk of the isle'),
        "passiveAbility" => clienttranslate('Before choosing a COURT card, place 1 ${cubeIcon} in each region with no ${cubeIcon}.'),
        "activeAbility" => clienttranslate('Move any 3 total ${cubeIcon}/${oppCubeIcon}.'),
        "difficult" => 2,
    ],
    4 => [
        "label" => clienttranslate('Sluagh'),
        "subtitle" => clienttranslate('flocks of unburied souls'),
        "passiveAbility" => clienttranslate('Your PLACE 2 cards become PLACE 4 cards.'),
        "activeAbility" => clienttranslate('Remove 1 ${cubeIcon} each from 3 regions.'),
        "difficult" => 1,
    ],
    5 => [
        "label" => clienttranslate('Dragons'),
        "subtitle" => clienttranslate('great serpents of sky and sea'),
        "passiveAbility" => clienttranslate('Your MOVE cards are all MOVE 5 cards.'),
        "activeAbility" => clienttranslate('Remove all ${cubeIcon} and ${oppCubeIcon} from 1 region.'),
        "difficult" => 1,
    ],
    6 => [
        "label" => clienttranslate('Banshees'),
        "subtitle" => clienttranslate('wailing spirit heralds'),
        "passiveAbility" => clienttranslate('After playing a COURT card, your opponent discards the same card from their hand.'),
        "activeAbility" => clienttranslate('Remove 3 ${oppCubeIcon} from regions of the same symbol.'),
        "difficult" => 3,
    ],
    7 => [
        "label" => clienttranslate('Cu Sidhe'),
        "subtitle" => clienttranslate('bounds of the dark moor'),
        "passiveAbility" => clienttranslate('When you place a ${cubeIcon} in a region with no ${cubeIcon}, place 2 more ${cubeIcon} in that region.'),
        "activeAbility" => clienttranslate('Remove 3 ${oppCubeIcon} from regions of the same symbol.'),
        "difficult" => 2,
    ],
    8 => [
        "label" => clienttranslate('Selkies'),
        "subtitle" => clienttranslate('gentle shape-shifters'),
        "passiveAbility" => clienttranslate('Your POINTS card may instead PLACE 4 WILD.'),
        "activeAbility" => clienttranslate('Copy the effects of 2 other cards you have this turn.'),
        "difficult" => 2,
    ],
    9 => [
        "label" => clienttranslate('Formorians'),
        "subtitle" => clienttranslate('vengeful giants of old'),
        "passiveAbility" => clienttranslate('Your WILD cards may be played twice.'),
        "activeAbility" => clienttranslate('Remove 1 point tile from play.'),
        "difficult" => 3,
    ],
    10 => [
        "label" => clienttranslate('Tuath Dé'),
        "subtitle" => clienttranslate("divine descendents"),
        "passiveAbility" => clienttranslate('You win tied regions'),
        "activeAbility" => clienttranslate('Place 2 ${cubeIcon} in 1 region, then move 3 ${cubeIcon} out of 1 other region'),
        "difficult" => 3,
    ]
];
