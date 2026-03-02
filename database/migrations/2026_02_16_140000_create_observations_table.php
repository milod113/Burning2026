<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('observations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('admission_id')
                ->constrained('admissions')
                ->cascadeOnUpdate()
                ->cascadeOnDelete()
                ->comment('Sejour hospitalier concerne par l observation');
            $table->foreignId('user_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete()
                ->cascadeOnUpdate()
                ->comment('Utilisateur auteur de l observation');
            $table->enum('category', ['medicale', 'infirmiere', 'chirurgicale', 'transmission'])
                ->comment('Categorie clinique de l observation');
            $table->dateTime('observed_at')
                ->comment('Horodatage clinique de l observation');
            $table->boolean('is_critical')
                ->default(false)
                ->comment('Indique une observation critique immediate');
            $table->text('note')
                ->comment('Texte detaille de l observation');
            $table->timestamps();

            $table->index(['admission_id', 'observed_at'], 'observations_admission_observed_idx');
            $table->index(['is_critical', 'observed_at'], 'observations_critical_observed_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('observations');
    }
};
