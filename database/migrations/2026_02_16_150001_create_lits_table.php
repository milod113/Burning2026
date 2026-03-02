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
        Schema::create('lits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('salle_id')
                ->constrained('salles')
                ->cascadeOnUpdate()
                ->restrictOnDelete()
                ->comment('Salle de rattachement du lit');
            $table->string('code')
                ->comment('Code interne du lit');
            $table->enum('bed_type', ['standard', 'rea', 'isolement', 'post_op'])
                ->default('standard')
                ->comment('Type fonctionnel du lit');
            $table->enum('status', ['disponible', 'occupe', 'maintenance', 'hors_service'])
                ->default('disponible')
                ->comment('Statut operationnel du lit');
            $table->boolean('is_active')
                ->default(true)
                ->comment('Etat actif du lit');
            $table->timestamps();

            $table->unique(['salle_id', 'code'], 'lits_salle_code_unique');
            $table->index(['status', 'is_active'], 'lits_status_active_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('lits');
    }
};
