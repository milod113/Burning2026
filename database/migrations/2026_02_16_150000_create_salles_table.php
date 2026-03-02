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
        Schema::create('salles', function (Blueprint $table) {
            $table->id();
            $table->string('code')
                ->unique()
                ->comment('Code unique de la salle');
            $table->string('name')
                ->comment('Libelle de la salle');
            $table->string('sector')
                ->nullable()
                ->comment('Secteur ou unite rattachee');
            $table->unsignedTinyInteger('floor')
                ->nullable()
                ->comment('Etage de localisation');
            $table->boolean('is_active')
                ->default(true)
                ->comment('Etat actif de la salle');
            $table->timestamps();

            $table->index(['is_active', 'name'], 'salles_active_name_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('salles');
    }
};
