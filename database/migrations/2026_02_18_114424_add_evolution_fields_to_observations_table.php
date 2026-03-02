<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('observations', function (Blueprint $table) {
            // If note already exists, we add the structured fields after it
            $table->text('clinical_evaluation')->nullable()->after('note');
            $table->string('vitals')->nullable()->after('clinical_evaluation'); // or text if you want long
            $table->text('treatment_changes')->nullable()->after('vitals');
            $table->text('doctor_comment')->nullable()->after('treatment_changes');

            // Optional but helpful: mark which observation is an evolution note
            // If you already use category, you can skip this.
            // $table->boolean('is_evolution_note')->default(false)->after('is_critical');

            $table->index(['admission_id', 'observed_at']);
            $table->index(['category']);
        });
    }

    public function down(): void
    {
        Schema::table('observations', function (Blueprint $table) {
            $table->dropIndex(['admission_id', 'observed_at']);
            $table->dropIndex(['category']);

            $table->dropColumn([
                'clinical_evaluation',
                'vitals',
                'treatment_changes',
                'doctor_comment',
            ]);
        });
    }
};
