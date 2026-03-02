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
        Schema::create('patients', function (Blueprint $table) {
            $table->id();
            $table->string('ipp')->unique()->comment('Identifiant Permanent du Patient (IPP)');
            $table->string('first_name')->comment('Prenom du patient');
            $table->string('last_name')->comment('Nom de famille du patient');
            $table->date('birth_date')->comment('Date de naissance');
            $table->string('gender', 20)->comment('Genre administratif du patient');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('patients');
    }
};
