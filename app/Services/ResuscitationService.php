<?php

namespace App\Services;

use App\Models\Admission;

class ResuscitationService
{
    /**
     * Calcule le protocole de Parkland sur 24h.
     *
     * @return array{total_24h: float, first_8h: float, next_16h: float}
     */
    public function calculateParkland(Admission $admission): array
    {
        $weightKg = (float) $admission->weight_kg;
        $tbsaPercentage = (float) $admission->tbsa_percentage;

        $total24h = 4 * $weightKg * $tbsaPercentage;

        if ($admission->inhalation_injury) {
            $total24h *= 1.3;
        }

        $first8h = $total24h / 2;
        $next16h = $total24h - $first8h;

        return [
            'total_24h' => round($total24h, 2),
            'first_8h' => round($first8h, 2),
            'next_16h' => round($next16h, 2),
        ];
    }
}
