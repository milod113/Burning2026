<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Model;

class Patient extends Model
{
    use HasFactory;

 protected $fillable = [
    'ipp',
    'first_name',
    'last_name',
    'birth_date',
    'gender',
    'medical_record_number',
    'address',
    'phone',
    'emergency_contact_name',
    'emergency_contact_phone',
    'known_allergies',
    'medical_history',
    'surgical_history',
];


    protected function casts(): array
    {
        return [
            'birth_date' => 'date',
        ];
    }

    public function admissions(): HasMany
    {
        return $this->hasMany(Admission::class);
    }
}
