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
        Schema::create('respiratory_assessments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('admission_id')
                ->constrained('admissions')
                ->cascadeOnUpdate()
                ->cascadeOnDelete()
                ->comment('Sejour concerne par l evaluation respiratoire');
            $table->dateTime('recorded_at')->comment('Horodatage de l evaluation');
            $table->boolean('airway_edema')
                ->default(false)
                ->comment('Presence d oedeme des voies aeriennes');
            $table->boolean('soot_exposure')
                ->default(false)
                ->comment('Suies visibles oropharyngees');
            $table->boolean('hoarseness')
                ->default(false)
                ->comment('Dysphonie ou voix rauque');
            $table->boolean('stridor')
                ->default(false)
                ->comment('Presence de stridor');
            $table->unsignedTinyInteger('respiratory_rate')
                ->nullable()
                ->comment('Frequence respiratoire par minute');
            $table->decimal('spo2_percentage', 5, 2)
                ->nullable()
                ->comment('Saturation pulsee en oxygene');
            $table->decimal('carboxyhemoglobin_percentage', 5, 2)
                ->nullable()
                ->comment('Taux de carboxyhemoglobine');
            $table->decimal('pao2_fio2_ratio', 6, 2)
                ->nullable()
                ->comment('Rapport PaO2/FiO2');
            $table->boolean('intubation_recommended')
                ->default(false)
                ->comment('Indication d intubation preconisee');
            $table->enum('severity', ['stable', 'surveillance', 'critique'])
                ->default('stable')
                ->comment('Niveau de gravite respiratoire');
            $table->text('notes')
                ->nullable()
                ->comment('Observations libres du clinicien');
            $table->timestamps();

            $table->index(['admission_id', 'recorded_at'], 'resp_assessment_admission_recorded_idx');
            $table->index(['severity', 'recorded_at'], 'resp_assessment_severity_recorded_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('respiratory_assessments');
    }
};
