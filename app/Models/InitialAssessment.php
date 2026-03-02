<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InitialAssessment extends Model
{
    protected $fillable = [
        'admission_id',
        'admitted_at',
        'glasgow_score',
        'general_state',
        'systolic_bp',
        'diastolic_bp',
        'heart_rate',
        'resp_rate',
        'temperature',
        'spo2',
        'pain_eva',
        'psychological_state',
    ];

    protected $casts = [
        'admitted_at' => 'datetime',
        'temperature' => 'decimal:1',
    ];

    public function admission(): BelongsTo
    {
        return $this->belongsTo(\App\Models\Admission::class);
    }
}
