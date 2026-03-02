<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('admissions', function (Blueprint $table) {
            // Glasgow (0-15)
            $table->unsignedTinyInteger('glasgow_score')
                ->nullable()
                ->after('admitted_at')
                ->comment('Score de Glasgow (0-15)');

            // Etat général
            $table->string('general_state')
                ->nullable()
                ->after('glasgow_score')
                ->comment("Etat general a l'admission");

            // Tension artérielle (mmHg)
            $table->unsignedSmallInteger('systolic_bp')
                ->nullable()
                ->after('general_state')
                ->comment('TA systolique (mmHg)');

            $table->unsignedSmallInteger('diastolic_bp')
                ->nullable()
                ->after('systolic_bp')
                ->comment('TA diastolique (mmHg)');

            // FC / FR
            $table->unsignedSmallInteger('heart_rate')
                ->nullable()
                ->after('diastolic_bp')
                ->comment('Frequence cardiaque (bpm)');

            $table->unsignedSmallInteger('resp_rate')
                ->nullable()
                ->after('heart_rate')
                ->comment('Frequence respiratoire (resp/min)');

            // Température (°C)
            $table->decimal('temperature', 4, 1)
                ->nullable()
                ->after('resp_rate')
                ->comment('Temperature corporelle (°C)');

            // Saturation O2 (%)
            $table->unsignedTinyInteger('spo2')
                ->nullable()
                ->after('temperature')
                ->comment('Saturation O2 (%)');

            // Douleur EVA (0-10)
            $table->unsignedTinyInteger('pain_eva')
                ->nullable()
                ->after('spo2')
                ->comment('Douleur EVA (0-10)');

            // Etat psychologique
            $table->string('psychological_state')
                ->nullable()
                ->after('pain_eva')
                ->comment('Etat psychologique: calme, anxieux, agite...');
        });
    }

    public function down(): void
    {
        Schema::table('admissions', function (Blueprint $table) {
            $table->dropColumn([
                'glasgow_score',
                'general_state',
                'systolic_bp',
                'diastolic_bp',
                'heart_rate',
                'resp_rate',
                'temperature',
                'spo2',
                'pain_eva',
                'psychological_state',
            ]);
        });
    }
};
