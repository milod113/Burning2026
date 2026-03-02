<?php

namespace App\Models;

use App\Enums\WoundStage;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Model;

class WoundPhoto extends Model
{
    use HasFactory;

    protected $fillable = [
        'admission_id',
        'body_part',
        'stage',
        'image_path',
        'notes',
        'taken_at',
    ];

    protected function casts(): array
    {
        return [
            'stage' => WoundStage::class,
            'taken_at' => 'datetime',
        ];
    }

    public function admission(): BelongsTo
    {
        return $this->belongsTo(Admission::class);
    }
}
