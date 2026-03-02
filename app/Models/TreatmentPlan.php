<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TreatmentPlan extends Model
{
    protected $fillable = [
        'admission_id',
        'planned_at',
        'parkland_total_24h_ml',
        'parkland_first_8h_ml',
        'parkland_next_16h_ml',
        'initial_infusion_rate_mlh',
        'urine_output_target_mlh',
        'fluid_notes',
    ];

    protected $casts = [
        'planned_at' => 'datetime',
        'parkland_total_24h_ml' => 'decimal:2',
        'parkland_first_8h_ml' => 'decimal:2',
        'parkland_next_16h_ml' => 'decimal:2',
        'initial_infusion_rate_mlh' => 'decimal:2',
        'urine_output_target_mlh' => 'decimal:2',
    ];

    public function admission(): BelongsTo
    {
        return $this->belongsTo(Admission::class);
    }

    public function painMedications(): HasMany
    {
        return $this->hasMany(PainMedication::class)->orderBy('sort_order')->orderBy('id');
    }

    public function burnCareOrders(): HasMany
    {
        return $this->hasMany(BurnCareOrder::class)->orderBy('sort_order')->orderBy('id');
    }
}
