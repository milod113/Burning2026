<?php

namespace App\Models;

use App\Enums\AdmissionStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasOne;


class Admission extends Model
{
    use HasFactory;

  protected $fillable = [
    'patient_id',
    'lit_id',
    'visit_number',
    'weight_kg',
    'height_cm',
    'burn_occurred_at',
    'admitted_at',
    'tbsa_percentage',
    'inhalation_injury',
    'status',

    // Nouveaux champs évaluation initiale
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
    // Respiratoire
'airway_burn_signs',
'soot_in_nostrils_or_mouth',
'hoarseness_or_dysphonia',
'dyspnea',
'oxygen_therapy_needed',
'oxygen_flow_lpm',
'sooty_sputum_or_hemoptysis',
'abg_ph',
'abg_pco2',
'abg_po2',
'abg_hco3',
'chest_xray_results',

];


    protected $appends = [
        'days_since_burn',
    ];

    protected function casts(): array
    {
     return [
    'weight_kg' => 'decimal:2',
    'burn_occurred_at' => 'datetime',
    'admitted_at' => 'datetime',
    'tbsa_percentage' => 'decimal:2',
    'inhalation_injury' => 'boolean',
    'status' => AdmissionStatus::class,
        'airway_burn_signs' => 'boolean',
        'soot_in_nostrils_or_mouth' => 'boolean',
        'hoarseness_or_dysphonia' => 'boolean',
        'dyspnea' => 'boolean',
        'oxygen_therapy_needed' => 'boolean',
        'sooty_sputum_or_hemoptysis' => 'boolean',
        'abg_ph' => 'decimal:2',
        'abg_hco3' => 'decimal:1',
    // nouveaux
    'temperature' => 'decimal:1',
];

    }
public function appointments(): \Illuminate\Database\Eloquent\Relations\HasMany
{
    return $this->hasMany(\App\Models\Appointment::class);
}


public function treatmentPlan(): HasOne
{
    return $this->hasOne(\App\Models\TreatmentPlan::class);
}
public function burnAnamnese(): HasOne
{
    return $this->hasOne(\App\Models\BurnAnamnese::class);
}
    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    public function lit(): BelongsTo
    {
        return $this->belongsTo(Lit::class);
    }

    public function burnInjuries(): HasMany
    {
        return $this->hasMany(BurnInjury::class);
    }

    public function fluidLogs(): HasMany
    {
        return $this->hasMany(FluidLog::class);
    }

    public function woundPhotos(): HasMany
    {
        return $this->hasMany(WoundPhoto::class);
    }

    public function respiratoryAssessments(): HasMany
    {
        return $this->hasMany(RespiratoryAssessment::class);
    }

    public function observations(): HasMany
    {
        return $this->hasMany(Observation::class);
    }

    public function getDaysSinceBurnAttribute(): ?int
    {
        if (! $this->burn_occurred_at) {
            return null;
        }

        return $this->burn_occurred_at->startOfDay()->diffInDays(now()->startOfDay());
    }
    public function initialAssessment(): HasOne
{
    return $this->hasOne(\App\Models\InitialAssessment::class);
}

}
