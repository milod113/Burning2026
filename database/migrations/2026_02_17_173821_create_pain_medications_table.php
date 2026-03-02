<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('pain_medications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('treatment_plan_id')->constrained('treatment_plans')->cascadeOnDelete();

            $table->string('name', 120)->comment('Nom/type antalgique');
            $table->string('dose', 80)->nullable()->comment('Dose/posologie');
            $table->string('frequency', 80)->nullable()->comment('Frequence');
            $table->string('route', 50)->nullable()->comment('Voie (IV/PO/IM/...)');
            $table->boolean('is_sedation')->default(false)->comment('Sedation/anxiolytique');
            $table->text('notes')->nullable();

            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pain_medications');
    }
};
