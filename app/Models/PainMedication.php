<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PainMedication extends Model
{
    protected $fillable = [
        'treatment_plan_id','name','dose','frequency','route','is_sedation','notes','sort_order'
    ];

    protected $casts = ['is_sedation' => 'boolean'];

    public function treatmentPlan(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(TreatmentPlan::class);
    }
}

