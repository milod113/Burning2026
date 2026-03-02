<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\Admission;
use App\Models\Lit;
use App\Models\Patient;
use App\Models\Salle;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PatientHospitalisationFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_secretaire_can_create_patient_and_hospitalisation(): void
    {
        $secretaire = User::factory()->create([
            'role' => UserRole::Secretaire,
            'is_admin' => false,
        ]);

        $patientPayload = [
            'ipp' => 'IPP-2026-900',
            'first_name' => 'Lina',
            'last_name' => 'Benali',
            'birth_date' => '1997-04-11',
            'gender' => 'femme',
        ];

        $response = $this->actingAs($secretaire)
            ->post(route('patients.store'), $patientPayload);

        $response->assertRedirect(route('patients.index', absolute: false));
        $this->assertDatabaseHas('patients', [
            'ipp' => 'IPP-2026-900',
            'first_name' => 'Lina',
            'last_name' => 'Benali',
        ]);

        $patientId = Patient::query()->where('ipp', 'IPP-2026-900')->value('id');
        $this->assertNotNull($patientId);

        $salle = Salle::query()->create([
            'code' => 'S-URG-01',
            'name' => 'Salle Urgences 01',
            'sector' => 'Urgences',
            'floor' => 0,
            'is_active' => true,
        ]);

        $lit = Lit::query()->create([
            'salle_id' => $salle->id,
            'code' => 'U-001',
            'bed_type' => 'standard',
            'status' => 'disponible',
            'is_active' => true,
        ]);

        $hospitalisationPayload = [
            'patient_id' => $patientId,
            'lit_id' => $lit->id,
            'visit_number' => 'IEP-2026-900',
            'weight_kg' => 63.50,
            'height_cm' => 167,
            'burn_occurred_at' => '2026-02-16 08:00:00',
            'admitted_at' => '2026-02-16 09:00:00',
            'tbsa_percentage' => 15.50,
            'inhalation_injury' => true,
            'status' => 'urgences',
        ];

        $response = $this->actingAs($secretaire)
            ->post(route('hospitalisations.store'), $hospitalisationPayload);

        $hospitalisation = Admission::query()->where('visit_number', 'IEP-2026-900')->first();
        $this->assertNotNull($hospitalisation);

        $response->assertRedirect(route('hospitalisations.show', $hospitalisation, false));
        $this->assertDatabaseHas('admissions', [
            'visit_number' => 'IEP-2026-900',
            'patient_id' => $patientId,
            'lit_id' => $lit->id,
            'status' => 'urgences',
        ]);
        $this->assertDatabaseHas('lits', [
            'id' => $lit->id,
            'status' => 'occupe',
        ]);
    }

    public function test_infirmier_can_read_hospitalisations_but_cannot_manage_or_access_patients(): void
    {
        $infirmier = User::factory()->create([
            'role' => UserRole::Infirmier,
            'is_admin' => false,
        ]);

        $patient = Patient::query()->create([
            'ipp' => 'IPP-INF-001',
            'first_name' => 'Amine',
            'last_name' => 'Saidi',
            'birth_date' => '1990-01-01',
            'gender' => 'homme',
        ]);

        $admission = Admission::query()->create([
            'patient_id' => $patient->id,
            'visit_number' => 'IEP-INF-001',
            'weight_kg' => 70.00,
            'height_cm' => 175,
            'burn_occurred_at' => '2026-02-16 08:00:00',
            'admitted_at' => '2026-02-16 09:00:00',
            'tbsa_percentage' => 11.00,
            'inhalation_injury' => false,
            'status' => 'rea',
        ]);

        $this->actingAs($infirmier)->get(route('hospitalisations.index'))->assertOk();
        $this->actingAs($infirmier)->get(route('hospitalisations.show', $admission))->assertOk();
        $this->actingAs($infirmier)->get(route('hospitalisations.create'))->assertForbidden();
        $this->actingAs($infirmier)->patch(route('hospitalisations.update', $admission), [
            'patient_id' => $patient->id,
            'visit_number' => 'IEP-INF-001',
            'weight_kg' => 70.00,
            'height_cm' => 175,
            'burn_occurred_at' => '2026-02-16 08:00:00',
            'admitted_at' => '2026-02-16 09:00:00',
            'tbsa_percentage' => 11.00,
            'inhalation_injury' => false,
            'status' => 'rea',
        ])->assertForbidden();

        $this->actingAs($infirmier)->get(route('patients.index'))->assertForbidden();
    }

    public function test_interne_can_read_hospitalisations_but_not_patients_or_manage_flows(): void
    {
        $interne = User::factory()->create([
            'role' => UserRole::Interne,
            'is_admin' => false,
        ]);

        $patient = Patient::query()->create([
            'ipp' => 'IPP-INT-001',
            'first_name' => 'Yasmine',
            'last_name' => 'Karim',
            'birth_date' => '1999-05-09',
            'gender' => 'femme',
        ]);

        $admission = Admission::query()->create([
            'patient_id' => $patient->id,
            'visit_number' => 'IEP-INT-001',
            'weight_kg' => 54.00,
            'height_cm' => 160,
            'burn_occurred_at' => '2026-02-16 10:00:00',
            'admitted_at' => '2026-02-16 11:00:00',
            'tbsa_percentage' => 9.00,
            'inhalation_injury' => false,
            'status' => 'urgences',
        ]);

        $this->actingAs($interne)->get(route('hospitalisations.index'))->assertOk();
        $this->actingAs($interne)->get(route('hospitalisations.show', $admission))->assertOk();
        $this->actingAs($interne)->get(route('hospitalisations.create'))->assertForbidden();
        $this->actingAs($interne)->get(route('patients.index'))->assertForbidden();
    }
}
