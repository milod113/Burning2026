<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('evolution_notes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('admission_id')->constrained('admissions')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();

            $table->dateTime('noted_at'); // Date : JJ/MM/AAAA (+ heure si tu veux)

            $table->text('clinical_evaluation')->nullable();     // cicatrisation, infection, douleur...
            $table->string('vitals')->nullable();               // simple texte OU champs séparés
            $table->text('treatment_changes')->nullable();      // modifications traitement
            $table->text('doctor_comment')->nullable();         // commentaire médecin

            $table->timestamps();

            $table->index(['admission_id', 'noted_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('evolution_notes');
    }
};

