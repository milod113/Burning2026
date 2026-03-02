<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('burn_care_orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('treatment_plan_id')->constrained('treatment_plans')->cascadeOnDelete();

            $table->boolean('debridement_needed')->default(false);
            $table->string('debridement_method', 50)->nullable(); // mecanique/enzymatique/chirurgicale

            $table->string('dressing_type', 120)->nullable(); // occlusif, gras, hydrocolloide...
            $table->string('dressing_change_frequency', 120)->nullable(); // tous les jours / etc

            $table->string('antibiotic_cream', 120)->nullable(); // Flammazine...
            $table->boolean('skin_graft_considered')->default(false);

            $table->text('notes')->nullable();

            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('burn_care_orders');
    }
};
