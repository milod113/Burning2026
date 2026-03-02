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
        Schema::table('admissions', function (Blueprint $table) {
            $table->foreignId('lit_id')
                ->nullable()
                ->after('patient_id')
                ->constrained('lits')
                ->cascadeOnUpdate()
                ->nullOnDelete()
                ->comment('Lit d hospitalisation assigne au patient');

            $table->index(['lit_id', 'status'], 'admissions_lit_status_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('admissions', function (Blueprint $table) {
            $table->dropIndex('admissions_lit_status_idx');
            $table->dropConstrainedForeignId('lit_id');
        });
    }
};
