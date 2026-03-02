<?php

namespace App\Services;

class KidneyService
{
    public function analyzeFunction(float|int $urine_ml, float|int $weight_kg): string
    {
        $urine = (float) $urine_ml;
        $weight = (float) $weight_kg;

        if ($urine < (0.5 * $weight)) {
            return 'OLIGURIE (DANGER)';
        }

        if ($urine > (1.0 * $weight)) {
            return 'POLYURIE';
        }

        return 'NORMAL';
    }
}
