<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('admissions', function (Blueprint $table) {
            // Signes
            $table->boolean('airway_burn_signs')->nullable()->after('psychological_state')
                ->comment('Signes de brulure des voies aeriennes');

            $table->boolean('soot_in_nostrils_or_mouth')->nullable()->after('airway_burn_signs')
                ->comment('Suie dans narines/bouche');

            $table->boolean('hoarseness_or_dysphonia')->nullable()->after('soot_in_nostrils_or_mouth')
                ->comment('Enrouement / dysphonie');

            $table->boolean('dyspnea')->nullable()->after('hoarseness_or_dysphonia')
                ->comment('Dyspnee');

            $table->boolean('oxygen_therapy_needed')->nullable()->after('dyspnea')
                ->comment('Oxygenotherapie necessaire');

            $table->unsignedSmallInteger('oxygen_flow_lpm')->nullable()->after('oxygen_therapy_needed')
                ->comment('Debit O2 (L/min)');

            $table->boolean('sooty_sputum_or_hemoptysis')->nullable()->after('oxygen_flow_lpm')
                ->comment('Toux productive de suie ou hemoptysie');

            // Gaz du sang (ABG)
            $table->decimal('abg_ph', 3, 2)->nullable()->after('sooty_sputum_or_hemoptysis')
                ->comment('Gaz du sang: pH');

            $table->unsignedSmallInteger('abg_pco2')->nullable()->after('abg_ph')
                ->comment('Gaz du sang: pCO2 (mmHg)');

            $table->unsignedSmallInteger('abg_po2')->nullable()->after('abg_pco2')
                ->comment('Gaz du sang: pO2 (mmHg)');

            $table->decimal('abg_hco3', 4, 1)->nullable()->after('abg_po2')
                ->comment('Gaz du sang: HCO3 (mmol/L)');

            // Radio thorax (texte)
            $table->text('chest_xray_results')->nullable()->after('abg_hco3')
                ->comment('Radiographie thoracique: resultats');
        });
    }

    public function down(): void
    {
        Schema::table('admissions', function (Blueprint $table) {
            $table->dropColumn([
                'airway_burn_signs',
                'soot_in_nostrils_or_mouth',
                'hoarseness_or_dysphonia',
                'dyspnea',
                'oxygen_therapy_needed',
                'oxygen_flow_lpm',
                'sooty_sputum_or_hemoptysis',
                'abg_ph',
                'abg_pco2',
                'abg_po2',
                'abg_hco3',
                'chest_xray_results',
            ]);
        });
    }
};
