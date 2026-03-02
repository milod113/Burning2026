<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Observation extends Model
{
    use HasFactory;

    protected $fillable = [
        'admission_id',
        'user_id',
        'category',
        'observed_at',
        'is_critical',
        'note',
            // ✅ evolution note fields
    'clinical_evaluation',
    'vitals',
    'treatment_changes',
    'doctor_comment',
    ];

    protected function casts(): array
    {
        return [
            'observed_at' => 'datetime',
            'is_critical' => 'boolean',
        ];
    }

    public function admission(): BelongsTo
    {
        return $this->belongsTo(Admission::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
