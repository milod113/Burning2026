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

class InfrastructureModuleFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_secretaire_can_create_salle_and_lit_and_update_status(): void
    {
        $secretaire = User::factory()->create([
            'role' => UserRole::Secretaire,
            'is_admin' => false,
        ]);

        $this->actingAs($secretaire)->get(route('modules.salles'))->assertOk();

        $response = $this->actingAs($secretaire)->post(route('modules.salles.store'), [
            'code' => 'S-REA-01',
            'name' => 'Salle Reanimation 01',
            'sector' => 'Reanimation',
            'floor' => 1,
            'is_active' => true,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('salles', [
            'code' => 'S-REA-01',
            'name' => 'Salle Reanimation 01',
            'is_active' => 1,
        ]);

        $salleId = Salle::query()->where('code', 'S-REA-01')->value('id');
        $this->assertNotNull($salleId);

        $this->actingAs($secretaire)->get(route('modules.lits'))->assertOk();

        $response = $this->actingAs($secretaire)->post(route('modules.lits.store'), [
            'salle_id' => $salleId,
            'code' => 'L-001',
            'bed_type' => 'rea',
            'status' => 'disponible',
            'is_active' => true,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('lits', [
            'salle_id' => $salleId,
            'code' => 'L-001',
            'status' => 'disponible',
        ]);

        $lit = Lit::query()
            ->where('salle_id', $salleId)
            ->where('code', 'L-001')
            ->first();
        $this->assertNotNull($lit);

        $response = $this->actingAs($secretaire)->patch(route('modules.lits.update', $lit), [
            'status' => 'occupe',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('lits', [
            'id' => $lit->id,
            'status' => 'occupe',
        ]);
    }

    public function test_infirmier_cannot_access_salles_or_lits_modules(): void
    {
        $infirmier = User::factory()->create([
            'role' => UserRole::Infirmier,
            'is_admin' => false,
        ]);

        $this->actingAs($infirmier)->get(route('modules.salles'))->assertForbidden();
        $this->actingAs($infirmier)->get(route('modules.lits'))->assertForbidden();
        $this->actingAs($infirmier)->post(route('modules.salles.store'), [
            'code' => 'S-000',
            'name' => 'Salle test',
        ])->assertForbidden();
    }

    public function test_cannot_delete_salle_with_existing_lits(): void
    {
        $secretaire = User::factory()->create([
            'role' => UserRole::Secretaire,
            'is_admin' => false,
        ]);

        $salle = Salle::query()->create([
            'code' => 'S-BLOC-01',
            'name' => 'Bloc 01',
            'sector' => 'Bloc',
            'floor' => 2,
            'is_active' => true,
        ]);

        Lit::query()->create([
            'salle_id' => $salle->id,
            'code' => 'B-01',
            'bed_type' => 'post_op',
            'status' => 'disponible',
            'is_active' => true,
        ]);

        $response = $this->actingAs($secretaire)
            ->delete(route('modules.salles.destroy', $salle));

        $response->assertRedirect();
        $response->assertSessionHas('error');
        $this->assertDatabaseHas('salles', [
            'id' => $salle->id,
        ]);
    }

    public function test_secretaire_can_fetch_available_lits_api_and_edit_context_includes_current_lit(): void
    {
        $secretaire = User::factory()->create([
            'role' => UserRole::Secretaire,
            'is_admin' => false,
        ]);

        $salle = Salle::query()->create([
            'code' => 'S-REA-API',
            'name' => 'Salle API',
            'sector' => 'Reanimation',
            'floor' => 1,
            'is_active' => true,
        ]);

        $occupiedLit = Lit::query()->create([
            'salle_id' => $salle->id,
            'code' => 'API-001',
            'bed_type' => 'rea',
            'status' => 'disponible',
            'is_active' => true,
        ]);

        $freeLit = Lit::query()->create([
            'salle_id' => $salle->id,
            'code' => 'API-002',
            'bed_type' => 'rea',
            'status' => 'disponible',
            'is_active' => true,
        ]);

        $patient = Patient::query()->create([
            'ipp' => 'IPP-API-001',
            'first_name' => 'Aya',
            'last_name' => 'Kaci',
            'birth_date' => '1993-01-15',
            'gender' => 'femme',
        ]);

        $admission = Admission::query()->create([
            'patient_id' => $patient->id,
            'lit_id' => $occupiedLit->id,
            'visit_number' => 'IEP-API-001',
            'weight_kg' => 59.50,
            'height_cm' => 166,
            'burn_occurred_at' => now()->subHours(5),
            'admitted_at' => now()->subHours(4),
            'tbsa_percentage' => 12.00,
            'inhalation_injury' => false,
            'status' => 'rea',
        ]);

        $response = $this->actingAs($secretaire)
            ->getJson(route('api.lits.disponibles'));

        $response->assertOk();
        $availableIds = collect($response->json('data'))->pluck('id')->all();
        $this->assertContains($freeLit->id, $availableIds);
        $this->assertNotContains($occupiedLit->id, $availableIds);

        $response = $this->actingAs($secretaire)
            ->getJson(route('api.lits.disponibles', [
                'admission_id' => $admission->id,
            ]));

        $response->assertOk();
        $contextIds = collect($response->json('data'))->pluck('id')->all();
        $this->assertContains($occupiedLit->id, $contextIds);
    }

    public function test_salles_schema_displays_occupied_lit_with_patient_context(): void
    {
        $secretaire = User::factory()->create([
            'role' => UserRole::Secretaire,
            'is_admin' => false,
        ]);

        $salle = Salle::query()->create([
            'code' => 'S-SCHEMA-01',
            'name' => 'Salle Schema',
            'sector' => 'Urgences',
            'floor' => 0,
            'is_active' => true,
        ]);

        $lit = Lit::query()->create([
            'salle_id' => $salle->id,
            'code' => 'SC-001',
            'bed_type' => 'standard',
            'status' => 'disponible',
            'is_active' => true,
        ]);

        $patient = Patient::query()->create([
            'ipp' => 'IPP-SCHEMA-001',
            'first_name' => 'Leila',
            'last_name' => 'Amrani',
            'birth_date' => '1991-08-11',
            'gender' => 'femme',
        ]);

        Admission::query()->create([
            'patient_id' => $patient->id,
            'lit_id' => $lit->id,
            'visit_number' => 'IEP-SCHEMA-001',
            'weight_kg' => 61.00,
            'height_cm' => 169,
            'burn_occurred_at' => now()->subHours(3),
            'admitted_at' => now()->subHours(2),
            'tbsa_percentage' => 13.00,
            'inhalation_injury' => false,
            'status' => 'urgences',
        ]);

        $response = $this->actingAs($secretaire)->get(route('modules.salles'));

        $response->assertOk();
        $response->assertSee('S-SCHEMA-01');
        $response->assertSee('SC-001');
        $response->assertSee('IPP-SCHEMA-001');
        $response->assertSee('IEP-SCHEMA-001');
    }
}
