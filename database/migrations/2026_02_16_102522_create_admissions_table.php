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
        Schema::create('admissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')
                ->constrained('patients')
                ->cascadeOnUpdate()
                ->restrictOnDelete()
                ->comment('Reference du patient hospitalise');
            $table->string('visit_number')->unique()->comment('Numero de venue / IEP');
            $table->decimal('weight_kg', 5, 2)->comment('Poids en kilogrammes pour calcul de Parkland');
            $table->unsignedInteger('height_cm')->comment('Taille en centimetres');
            $table->dateTime('burn_occurred_at')->comment('Heure exacte de la brulure (T0)');
            $table->dateTime('admitted_at')->comment('Heure d admission hospitaliere');
            $table->decimal('tbsa_percentage', 5, 2)->comment('Pourcentage de surface corporelle brulee');
            $table->boolean('inhalation_injury')
                ->default(false)
                ->comment('Presence d une brulure des voies respiratoires');
            $table->enum('status', ['urgences', 'rea', 'bloc', 'sortie'])
                ->default('urgences')
                ->comment('Statut de parcours hospitalier');
            $table->timestamps();

            $table->index(['status', 'burn_occurred_at'], 'admissions_status_burn_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('admissions');
    }
};
