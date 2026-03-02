<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\Admission;
use App\Models\Patient;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class BurnCareModuleFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_reanimateur_can_update_burn_map_and_tbsa(): void
    {
        $reanimateur = User::factory()->create([
            'role' => UserRole::Reanimateur,
            'is_admin' => false,
        ]);

        $patient = Patient::query()->create([
            'ipp' => 'IPP-BRN-001',
            'first_name' => 'Nora',
            'last_name' => 'Ait',
            'birth_date' => '1994-03-01',
            'gender' => 'femme',
        ]);

        $admission = Admission::query()->create([
            'patient_id' => $patient->id,
            'visit_number' => 'IEP-BRN-001',
            'weight_kg' => 58.00,
            'height_cm' => 164,
            'burn_occurred_at' => '2026-02-16 08:00:00',
            'admitted_at' => '2026-02-16 09:00:00',
            'tbsa_percentage' => 0,
            'inhalation_injury' => false,
            'status' => 'urgences',
        ]);

        $this->actingAs($reanimateur)->get(route('modules.brulures'))->assertOk();
        $this->actingAs($reanimateur)->get(route('modules.brulures.show', $admission))->assertOk();

        $response = $this->actingAs($reanimateur)->put(route('modules.brulures.update', $admission), [
            'zones' => [
                [
                    'body_part' => 'left_arm',
                    'degree' => '2nd_deep',
                    'surface_area' => 9.00,
                ],
                [
                    'body_part' => 'torso_front',
                    'degree' => '3rd',
                    'surface_area' => 18.00,
                ],
                [
                    'body_part' => 'right_leg',
                    'degree' => 'donor',
                    'surface_area' => 18.00,
                ],
            ],
        ]);

        $response->assertRedirect(route('modules.brulures.show', $admission, false));

        $this->assertDatabaseHas('burn_injuries', [
            'admission_id' => $admission->id,
            'body_part' => 'left_arm',
            'degree' => '2nd_deep',
            'surface_area' => 9.00,
        ]);
        $this->assertDatabaseHas('burn_injuries', [
            'admission_id' => $admission->id,
            'body_part' => 'torso_front',
            'degree' => '3rd',
            'surface_area' => 18.00,
        ]);
        $this->assertDatabaseMissing('burn_injuries', [
            'admission_id' => $admission->id,
            'body_part' => 'right_leg',
        ]);
        $this->assertDatabaseHas('admissions', [
            'id' => $admission->id,
            'tbsa_percentage' => 27.00,
        ]);
    }

    public function test_infirmier_can_access_and_update_evaluation_initiale(): void
    {
        $infirmier = User::factory()->create([
            'role' => UserRole::Infirmier,
            'is_admin' => false,
        ]);

        $patient = Patient::query()->create([
            'ipp' => 'IPP-EVAL-001',
            'first_name' => 'Samir',
            'last_name' => 'Benaissa',
            'birth_date' => '1988-11-15',
            'gender' => 'homme',
        ]);

        $admission = Admission::query()->create([
            'patient_id' => $patient->id,
            'visit_number' => 'IEP-EVAL-001',
            'weight_kg' => 70.00,
            'height_cm' => 178,
            'burn_occurred_at' => '2026-02-16 08:00:00',
            'admitted_at' => '2026-02-16 09:00:00',
            'tbsa_percentage' => 10.00,
            'inhalation_injury' => false,
            'status' => 'urgences',
        ]);

        $this->actingAs($infirmier)->get(route('modules.evaluation-initiale'))->assertOk();

        $response = $this->actingAs($infirmier)->patch(route('modules.evaluation-initiale.update', $admission), [
            'weight_kg' => 72.50,
            'height_cm' => 178,
            'burn_occurred_at' => '2026-02-16 08:30:00',
            'admitted_at' => '2026-02-16 09:15:00',
            'tbsa_percentage' => 14.00,
            'inhalation_injury' => true,
            'status' => 'rea',
        ]);

        $response->assertRedirect(route('modules.evaluation-initiale', [
            'admission_id' => $admission->id,
        ], false));

        $this->assertDatabaseHas('admissions', [
            'id' => $admission->id,
            'weight_kg' => 72.50,
            'tbsa_percentage' => 14.00,
            'inhalation_injury' => 1,
            'status' => 'rea',
        ]);
    }

    public function test_secretaire_cannot_access_burn_care_modules(): void
    {
        $secretaire = User::factory()->create([
            'role' => UserRole::Secretaire,
            'is_admin' => false,
        ]);

        $this->actingAs($secretaire)->get(route('modules.brulures'))->assertForbidden();
        $this->actingAs($secretaire)->get(route('modules.classifications'))->assertForbidden();
        $this->actingAs($secretaire)->get(route('modules.evaluation-initiale'))->assertForbidden();
    }

    public function test_infirmier_can_access_photos_initiales_and_upload_j0_photo(): void
    {
        Storage::fake('local');

        $infirmier = User::factory()->create([
            'role' => UserRole::Infirmier,
            'is_admin' => false,
        ]);

        $patient = Patient::query()->create([
            'ipp' => 'IPP-PHO-001',
            'first_name' => 'Ilham',
            'last_name' => 'Rami',
            'birth_date' => '1992-09-09',
            'gender' => 'femme',
        ]);

        $admission = Admission::query()->create([
            'patient_id' => $patient->id,
            'visit_number' => 'IEP-PHO-001',
            'weight_kg' => 60.00,
            'height_cm' => 168,
            'burn_occurred_at' => '2026-02-16 07:30:00',
            'admitted_at' => '2026-02-16 08:30:00',
            'tbsa_percentage' => 12.00,
            'inhalation_injury' => false,
            'status' => 'urgences',
        ]);

        $admission->burnInjuries()->create([
            'body_part' => 'left_arm',
            'degree' => '2nd_deep',
            'surface_area' => 9.00,
        ]);

        $this->actingAs($infirmier)->get(route('modules.photos-initiales'))->assertOk();

        $response = $this->actingAs($infirmier)->post(route('wound-photos.store'), [
            'admission_id' => $admission->id,
            'body_part' => 'left_arm',
            'stage' => 'J0_initial',
            'image' => UploadedFile::fake()->image('j0-photo.jpg'),
            'notes' => 'Photo initiale',
            'taken_at' => '2026-02-16 09:00:00',
        ]);

        $response->assertSessionHasNoErrors();
        $response->assertRedirect();
        $this->assertDatabaseHas('wound_photos', [
            'admission_id' => $admission->id,
            'body_part' => 'left_arm',
            'stage' => 'J0_initial',
            'notes' => 'Photo initiale',
        ]);
    }

    public function test_reanimateur_can_record_respiratory_assessment(): void
    {
        $reanimateur = User::factory()->create([
            'role' => UserRole::Reanimateur,
            'is_admin' => false,
        ]);

        $patient = Patient::query()->create([
            'ipp' => 'IPP-RESP-001',
            'first_name' => 'Rachid',
            'last_name' => 'Mouad',
            'birth_date' => '1985-07-04',
            'gender' => 'homme',
        ]);

        $admission = Admission::query()->create([
            'patient_id' => $patient->id,
            'visit_number' => 'IEP-RESP-001',
            'weight_kg' => 82.00,
            'height_cm' => 181,
            'burn_occurred_at' => '2026-02-16 06:45:00',
            'admitted_at' => '2026-02-16 07:30:00',
            'tbsa_percentage' => 18.00,
            'inhalation_injury' => false,
            'status' => 'rea',
        ]);

        $this->actingAs($reanimateur)->get(route('modules.evaluation-respiratoire'))->assertOk();

        $response = $this->actingAs($reanimateur)->post(route('modules.evaluation-respiratoire.store', $admission), [
            'recorded_at' => '2026-02-16 08:15:00',
            'airway_edema' => true,
            'soot_exposure' => true,
            'hoarseness' => false,
            'stridor' => true,
            'respiratory_rate' => 28,
            'spo2_percentage' => 91.50,
            'carboxyhemoglobin_percentage' => 8.10,
            'pao2_fio2_ratio' => 220.00,
            'intubation_recommended' => true,
            'severity' => 'critique',
            'notes' => 'Detresse respiratoire',
            'set_inhalation_injury' => true,
        ]);

        $response->assertRedirect(route('modules.evaluation-respiratoire', [
            'admission_id' => $admission->id,
        ], false));

        $this->assertDatabaseHas('respiratory_assessments', [
            'admission_id' => $admission->id,
            'severity' => 'critique',
            'respiratory_rate' => 28,
            'intubation_recommended' => 1,
        ]);
        $this->assertDatabaseHas('admissions', [
            'id' => $admission->id,
            'inhalation_injury' => 1,
        ]);
    }
}
