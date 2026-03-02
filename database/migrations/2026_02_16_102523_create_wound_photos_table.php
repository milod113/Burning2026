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
        Schema::create('wound_photos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('admission_id')
                ->constrained('admissions')
                ->cascadeOnUpdate()
                ->cascadeOnDelete()
                ->comment('Sejour concerne par la photo');
            $table->string('body_part')->comment('Zone anatomique associee');
            $table->enum('stage', ['J0_initial', 'pre_op', 'post_graft', 'healing', 'scar'])
                ->comment('Etape evolutive de la plaie');
            $table->string('image_path')->comment('Chemin de stockage prive (s3-private)');
            $table->text('notes')->nullable()->comment('Notes cliniques libres');
            $table->dateTime('taken_at')->comment('Date et heure de prise de vue');
            $table->timestamps();

            $table->foreign(['admission_id', 'body_part'], 'wound_photos_admission_body_fk')
                ->references(['admission_id', 'body_part'])
                ->on('burn_injuries')
                ->cascadeOnUpdate()
                ->cascadeOnDelete();

            $table->index(['admission_id', 'taken_at'], 'wound_photos_admission_taken_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('wound_photos');
    }
};
