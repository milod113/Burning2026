<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BurnAnamnese extends Model
{
    protected $fillable = [
        'admission_id',
        'accident_at',
        'accident_place',
        'burn_cause',
        'responsible_agent',
        'exposure_duration',
        'loss_of_consciousness',
        'first_aid_cooling',
        'first_aid_antiseptics',
        'first_aid_emergency_dressing',
        'first_aid_other',
        'first_aid_notes',
    ];

    protected $casts = [
        'accident_at' => 'datetime',
        'loss_of_consciousness' => 'boolean',
        'first_aid_cooling' => 'boolean',
        'first_aid_antiseptics' => 'boolean',
        'first_aid_emergency_dressing' => 'boolean',
    ];

    public function admission(): BelongsTo
    {
        return $this->belongsTo(Admission::class);
    }
}
