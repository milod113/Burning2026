<?php

namespace App\Enums;

enum AdmissionStatus: string
{
    case Urgences = 'urgences';
    case Reanimation = 'rea';
    case Bloc = 'bloc';
    case Sortie = 'sortie';
}
