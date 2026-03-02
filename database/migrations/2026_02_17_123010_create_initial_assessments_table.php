<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('initial_assessments', function (Blueprint $table) {
            $table->id();

            // 1-1 avec admission (une admission => une évaluation initiale)
            $table->foreignId('admission_id')
                ->constrained()
                ->cascadeOnDelete();

            // Date/heure admission (si tu veux la stocker ici, sinon prends admitted_at de admissions)
            $table->dateTime('admitted_at')->nullable()->comment("Date et heure de l'admission (optionnel si déjà dans admissions)");

            // Glasgow
            $table->unsignedTinyInteger('glasgow_score')->nullable()->comment('Score de Glasgow (0-15)');

            // Etat général
            $table->string('general_state')->nullable()->comment("Etat general a l'admission");

            // Signes vitaux
            $table->unsignedSmallInteger('systolic_bp')->nullable()->comment('TA systolique (mmHg)');
            $table->unsignedSmallInteger('diastolic_bp')->nullable()->comment('TA diastolique (mmHg)');

            $table->unsignedSmallInteger('heart_rate')->nullable()->comment('Frequence cardiaque (bpm)');
            $table->unsignedSmallInteger('resp_rate')->nullable()->comment('Frequence respiratoire (resp/min)');

            $table->decimal('temperature', 4, 1)->nullable()->comment('Temperature (°C)'); // ex 36.8
            $table->unsignedTinyInteger('spo2')->nullable()->comment('Saturation O2 (%)');

            // Douleur EVA
            $table->unsignedTinyInteger('pain_eva')->nullable()->comment('Douleur EVA (0-10)');

            // Etat psychologique
            $table->string('psychological_state')->nullable()->comment('Etat psychologique: calme, anxieux, agite...');

            $table->timestamps();

            $table->unique('admission_id'); // garantit 1 seule évaluation initiale par admission
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('initial_assessments');
    }
};
