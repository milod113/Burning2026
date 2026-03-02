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

class SecretaryAdmissionsTest extends TestCase
{
    use RefreshDatabase;

    public function test_secretary_can_filter_admissions_by_search_and_status(): void
    {
        $secretary = User::factory()->create([
            'role' => UserRole::Secretaire,
            'is_admin' => false,
        ]);

        $patientA = Patient::query()->create([
            'ipp' => 'IPP-A-001',
            'first_name' => 'Karim',
            'last_name' => 'Benali',
            'birth_date' => '1990-04-10',
            'gender' => 'homme',
        ]);
        $patientB = Patient::query()->create([
            'ipp' => 'IPP-B-002',
            'first_name' => 'Lina',
            'last_name' => 'Mansouri',
            'birth_date' => '1994-06-12',
            'gender' => 'femme',
        ]);

        Admission::query()->create([
            'patient_id' => $patientA->id,
            'visit_number' => 'IEP-A-001',
            'weight_kg' => 70.00,
            'height_cm' => 175,
            'burn_occurred_at' => now()->subHours(4),
            'admitted_at' => now()->subHours(2),
            'tbsa_percentage' => 12.50,
            'inhalation_injury' => false,
            'status' => 'urgences',
        ]);
        Admission::query()->create([
            'patient_id' => $patientB->id,
            'visit_number' => 'IEP-B-002',
            'weight_kg' => 62.00,
            'height_cm' => 168,
            'burn_occurred_at' => now()->subHours(6),
            'admitted_at' => now()->subHours(5),
            'tbsa_percentage' => 8.00,
            'inhalation_injury' => false,
            'status' => 'bloc',
        ]);

        $response = $this->actingAs($secretary)->get(route('secretariat.admissions.index', [
            'search' => 'IPP-A-001',
            'status' => 'urgences',
        ]));

        $response->assertOk();
        $response->assertSee('IEP-A-001');
        $response->assertDontSee('IEP-B-002');
    }

    public function test_secretary_can_view_and_update_an_admission_record(): void
    {
        $secretary = User::factory()->create([
            'role' => UserRole::Secretaire,
            'is_admin' => false,
        ]);

        $patient = Patient::query()->create([
            'ipp' => 'IPP-OLD-100',
            'first_name' => 'Meriem',
            'last_name' => 'Ouali',
            'birth_date' => '1998-01-21',
            'gender' => 'femme',
        ]);

        $admission = Admission::query()->create([
            'patient_id' => $patient->id,
            'visit_number' => 'IEP-OLD-100',
            'weight_kg' => 60.00,
            'height_cm' => 165,
            'burn_occurred_at' => '2026-02-16 08:00:00',
            'admitted_at' => '2026-02-16 09:00:00',
            'tbsa_percentage' => 10.00,
            'inhalation_injury' => false,
            'status' => 'urgences',
        ]);

        $salle = Salle::query()->create([
            'code' => 'S-REA-10',
            'name' => 'Salle Reanimation 10',
            'sector' => 'Reanimation',
            'floor' => 1,
            'is_active' => true,
        ]);

        $lit = Lit::query()->create([
            'salle_id' => $salle->id,
            'code' => 'R-010',
            'bed_type' => 'rea',
            'status' => 'disponible',
            'is_active' => true,
        ]);

        $this->actingAs($secretary)
            ->get(route('secretariat.admissions.show', $admission))
            ->assertOk();

        $payload = [
            'ipp' => 'IPP-NEW-400',
            'first_name' => 'Nadia',
            'last_name' => 'Karim',
            'birth_date' => '1995-03-14',
            'gender' => 'femme',
            'lit_id' => $lit->id,
            'visit_number' => 'IEP-NEW-400',
            'weight_kg' => 72.50,
            'height_cm' => 170,
            'burn_occurred_at' => '2026-02-16 08:30:00',
            'admitted_at' => '2026-02-16 10:00:00',
            'tbsa_percentage' => 18.00,
            'inhalation_injury' => true,
            'status' => 'rea',
        ];

        $response = $this->actingAs($secretary)
            ->patch(route('secretariat.admissions.update', $admission), $payload);

        $response->assertRedirect(route('secretariat.admissions.show', $admission, false));

        $updatedPatientId = Patient::query()
            ->where('ipp', 'IPP-NEW-400')
            ->value('id');

        $this->assertNotNull($updatedPatientId);

        $this->assertDatabaseHas('patients', [
            'ipp' => 'IPP-NEW-400',
            'first_name' => 'Nadia',
            'last_name' => 'Karim',
        ]);

        $this->assertDatabaseHas('admissions', [
            'id' => $admission->id,
            'patient_id' => $updatedPatientId,
            'visit_number' => 'IEP-NEW-400',
            'lit_id' => $lit->id,
            'status' => 'rea',
            'inhalation_injury' => 1,
        ]);
        $this->assertDatabaseHas('lits', [
            'id' => $lit->id,
            'status' => 'occupe',
        ]);
    }

    public function test_non_secretary_user_cannot_view_or_update_secretary_admissions(): void
    {
        $chirurgien = User::factory()->create([
            'role' => UserRole::Chirurgien,
            'is_admin' => false,
        ]);

        $patient = Patient::query()->create([
            'ipp' => 'IPP-LOCK-001',
            'first_name' => 'Tarek',
            'last_name' => 'Saidi',
            'birth_date' => '1992-09-09',
            'gender' => 'homme',
        ]);

        $admission = Admission::query()->create([
            'patient_id' => $patient->id,
            'visit_number' => 'IEP-LOCK-001',
            'weight_kg' => 68.00,
            'height_cm' => 176,
            'burn_occurred_at' => '2026-02-16 07:30:00',
            'admitted_at' => '2026-02-16 08:30:00',
            'tbsa_percentage' => 9.00,
            'inhalation_injury' => false,
            'status' => 'urgences',
        ]);

        $this->actingAs($chirurgien)
            ->get(route('secretariat.admissions.show', $admission))
            ->assertForbidden();

        $payload = [
            'ipp' => 'IPP-LOCK-001',
            'first_name' => 'Tarek',
            'last_name' => 'Saidi',
            'birth_date' => '1992-09-09',
            'gender' => 'homme',
            'visit_number' => 'IEP-LOCK-001',
            'weight_kg' => 68.00,
            'height_cm' => 176,
            'burn_occurred_at' => '2026-02-16 07:30:00',
            'admitted_at' => '2026-02-16 08:30:00',
            'tbsa_percentage' => 9.00,
            'inhalation_injury' => false,
            'status' => 'urgences',
        ];

        $this->actingAs($chirurgien)
            ->patch(route('secretariat.admissions.update', $admission), $payload)
            ->assertForbidden();
    }
}
