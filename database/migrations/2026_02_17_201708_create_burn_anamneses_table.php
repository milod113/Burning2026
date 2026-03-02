<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('burn_anamneses', function (Blueprint $table) {
            $table->id();

            $table->foreignId('admission_id')
                ->unique()
                ->constrained('admissions')
                ->cascadeOnDelete();

            $table->dateTime('accident_at')->nullable();
            $table->string('accident_place', 80)->nullable();     // domicile, travail, exterieur...
            $table->string('burn_cause', 60)->nullable();         // thermique, chimique, electrique...
            $table->string('responsible_agent', 120)->nullable(); // feu, liquide chaud, produit...
            $table->string('exposure_duration', 60)->nullable();  // "5 min", "inconnu"...
            $table->boolean('loss_of_consciousness')->default(false);

            $table->boolean('first_aid_cooling')->default(false);
            $table->boolean('first_aid_antiseptics')->default(false);
            $table->boolean('first_aid_emergency_dressing')->default(false);
            $table->text('first_aid_other')->nullable();
            $table->text('first_aid_notes')->nullable();

            $table->timestamps();
            $table->index('admission_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('burn_anamneses');
    }
};
