<?php

namespace App\Enums;

enum WoundStage: string
{
    case Initial = 'J0_initial';
    case PreOperatoire = 'pre_op';
    case PostGreffe = 'post_graft';
    case Cicatrisation = 'healing';
    case Cicatrice = 'scar';
}
