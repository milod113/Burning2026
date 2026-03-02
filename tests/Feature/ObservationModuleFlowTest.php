<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\Admission;
use App\Models\Patient;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ObservationModuleFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_infirmier_can_access_observations_and_create_one(): void
    {
        $infirmier = User::factory()->create([
            'role' => UserRole::Infirmier,
            'is_admin' => false,
        ]);

        $patient = Patient::query()->create([
            'ipp' => 'IPP-OBS-001',
            'first_name' => 'Rania',
            'last_name' => 'Hadid',
            'birth_date' => '1996-08-20',
            'gender' => 'femme',
        ]);

        $admission = Admission::query()->create([
            'patient_id' => $patient->id,
            'visit_number' => 'IEP-OBS-001',
            'weight_kg' => 57.00,
            'height_cm' => 164,
            'burn_occurred_at' => '2026-02-16 08:00:00',
            'admitted_at' => '2026-02-16 09:00:00',
            'tbsa_percentage' => 11.00,
            'inhalation_injury' => false,
            'status' => 'urgences',
        ]);

        $this->actingAs($infirmier)
            ->get(route('modules.observations'))
            ->assertOk();

        $response = $this->actingAs($infirmier)
            ->post(route('modules.observations.store', $admission), [
                'category' => 'infirmiere',
                'observed_at' => '2026-02-16 10:15:00',
                'is_critical' => true,
                'note' => 'Diurese faible et douleur importante.',
            ]);

        $response->assertRedirect(route('modules.observations', [
            'admission_id' => $admission->id,
        ], false));

        $this->assertDatabaseHas('observations', [
            'admission_id' => $admission->id,
            'user_id' => $infirmier->id,
            'category' => 'infirmiere',
            'is_critical' => 1,
        ]);
    }

    public function test_secretaire_cannot_access_observations_module(): void
    {
        $secretaire = User::factory()->create([
            'role' => UserRole::Secretaire,
            'is_admin' => false,
        ]);

        $this->actingAs($secretaire)
            ->get(route('modules.observations'))
            ->assertForbidden();
    }
}
