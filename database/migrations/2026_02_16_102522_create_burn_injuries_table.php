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
        Schema::create('burn_injuries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('admission_id')
                ->constrained('admissions')
                ->cascadeOnUpdate()
                ->cascadeOnDelete()
                ->comment('Sejour auquel appartient la cartographie');
            $table->string('body_part')->comment('Zone anatomique normalisee');
            $table->enum('degree', ['1st', '2nd_superficial', '2nd_deep', '3rd'])
                ->comment('Degre de profondeur de la brulure');
            $table->decimal('surface_area', 5, 2)->comment('Surface atteinte en pourcentage');
            $table->timestamps();

            $table->unique(['admission_id', 'body_part'], 'burn_injuries_admission_body_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('burn_injuries');
    }
};
