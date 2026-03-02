<?php

namespace App\Enums;

enum UserRole: string
{
    case ChefService = 'chef_service';
    case Reanimateur = 'reanimateur';
    case Chirurgien = 'chirurgien';
    case Infirmier = 'infirmier';
    case Secretaire = 'secretaire';
    case Interne = 'interne';
}
