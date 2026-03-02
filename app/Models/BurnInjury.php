<?php

namespace App\Models;

use App\Enums\BurnDegree;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Model;

class BurnInjury extends Model
{
    use HasFactory;

    protected $fillable = [
        'admission_id',
        'body_part',
        'degree',
        'surface_area',
    ];

    protected function casts(): array
    {
        return [
            'surface_area' => 'decimal:2',
            'degree' => BurnDegree::class,
        ];
    }

    public function admission(): BelongsTo
    {
        return $this->belongsTo(Admission::class);
    }
}
