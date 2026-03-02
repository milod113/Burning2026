<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RespiratoryAssessment extends Model
{
    use HasFactory;

    protected $fillable = [
        'admission_id',
        'recorded_at',
        'airway_edema',
        'soot_exposure',
        'hoarseness',
        'stridor',
        'respiratory_rate',
        'spo2_percentage',
        'carboxyhemoglobin_percentage',
        'pao2_fio2_ratio',
        'intubation_recommended',
        'severity',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'recorded_at' => 'datetime',
            'airway_edema' => 'boolean',
            'soot_exposure' => 'boolean',
            'hoarseness' => 'boolean',
            'stridor' => 'boolean',
            'respiratory_rate' => 'integer',
            'spo2_percentage' => 'decimal:2',
            'carboxyhemoglobin_percentage' => 'decimal:2',
            'pao2_fio2_ratio' => 'decimal:2',
            'intubation_recommended' => 'boolean',
        ];
    }

    public function admission(): BelongsTo
    {
        return $this->belongsTo(Admission::class);
    }
}
