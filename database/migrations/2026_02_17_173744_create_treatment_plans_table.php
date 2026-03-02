<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('treatment_plans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('admission_id')->constrained('admissions')->cascadeOnDelete();
            $table->timestamp('planned_at')->nullable()->comment('Date/heure de planification');

            // Parkland / Réanimation liquidienne
            $table->decimal('parkland_total_24h_ml', 10, 2)->nullable();
            $table->decimal('parkland_first_8h_ml', 10, 2)->nullable();
            $table->decimal('parkland_next_16h_ml', 10, 2)->nullable();
            $table->decimal('initial_infusion_rate_mlh', 10, 2)->nullable();
            $table->decimal('urine_output_target_mlh', 10, 2)->nullable();

            $table->text('fluid_notes')->nullable();

            $table->timestamps();

            // 1 plan par admission (option “plan actuel”)
            $table->unique('admission_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('treatment_plans');
    }
};
