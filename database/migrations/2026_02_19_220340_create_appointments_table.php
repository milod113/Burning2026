<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('appointments', function (Blueprint $table) {
            $table->id();

            // RDV lié à une admission
            $table->foreignId('admission_id')
                ->constrained()
                ->cascadeOnDelete();

            // Médecin (users)
            $table->foreignId('doctor_id')
                ->constrained('users')
                ->restrictOnDelete(); // ou cascadeOnDelete selon ta logique

            // Date/heure du RDV
            $table->dateTime('scheduled_at');

            // Optionnel
            $table->unsignedSmallInteger('duration_minutes')->nullable();
            $table->string('status', 30)->default('scheduled'); // scheduled/completed/cancelled/no_show...
            $table->string('reason')->nullable();
            $table->text('notes')->nullable();
            $table->string('location')->nullable();

            $table->timestamps();

            // Index utiles
            $table->index(['admission_id', 'scheduled_at']);
            $table->index(['doctor_id', 'scheduled_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('appointments');
    }
};
