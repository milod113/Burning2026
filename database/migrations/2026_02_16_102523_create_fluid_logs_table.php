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
        Schema::create('fluid_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('admission_id')
                ->constrained('admissions')
                ->cascadeOnUpdate()
                ->cascadeOnDelete()
                ->comment('Sejour de reference en reanimation');
            $table->unsignedInteger('hour_number')->comment('Heure depuis la brulure (H1, H2, etc.)');
            $table->unsignedInteger('fluids_in_ml')->comment('Volume perfuse en millilitres');
            $table->unsignedInteger('urine_out_ml')->comment('Diurese horaire en millilitres');
            $table->unsignedInteger('map_pressure')->comment('Pression arterielle moyenne');
            $table->dateTime('recorded_at')->comment('Horodatage de la mesure');
            $table->timestamps();

            $table->unique(['admission_id', 'hour_number'], 'fluid_logs_admission_hour_unique');
            $table->index(['admission_id', 'recorded_at'], 'fluid_logs_admission_recorded_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('fluid_logs');
    }
};
