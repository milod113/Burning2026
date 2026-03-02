<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BurnCareOrder extends Model
{
    protected $fillable = [
        'treatment_plan_id',
        'debridement_needed','debridement_method',
        'dressing_type','dressing_change_frequency',
        'antibiotic_cream','skin_graft_considered',
        'notes','sort_order'
    ];

    protected $casts = [
        'debridement_needed' => 'boolean',
        'skin_graft_considered' => 'boolean',
    ];

    public function treatmentPlan(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(TreatmentPlan::class);
    }
}

