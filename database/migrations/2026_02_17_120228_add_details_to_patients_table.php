<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('patients', function (Blueprint $table) {
            // Numéro de dossier médical (si différent de l'IPP)
            $table->string('medical_record_number')->nullable()->comment('Numéro de dossier médical');

            // Coordonnées
            $table->string('address')->nullable()->comment('Adresse');
            $table->string('phone', 30)->nullable()->comment('Téléphone');

            // Contact d'urgence
            $table->string('emergency_contact_name')->nullable()->comment("Personne à contacter en cas d'urgence - Nom");
            $table->string('emergency_contact_phone', 30)->nullable()->comment("Personne à contacter en cas d'urgence - Téléphone");

            // Allergies & antécédents
            $table->text('known_allergies')->nullable()->comment('Allergies connues (liste/texte libre)');
            $table->text('medical_history')->nullable()->comment('Antécédents médicaux');
            $table->text('surgical_history')->nullable()->comment('Antécédents chirurgicaux');
        });
    }

    public function down(): void
    {
        Schema::table('patients', function (Blueprint $table) {
            $table->dropColumn([
                'medical_record_number',
                'address',
                'phone',
                'emergency_contact_name',
                'emergency_contact_phone',
                'known_allergies',
                'medical_history',
                'surgical_history',
            ]);
        });
    }
};
