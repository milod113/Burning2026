<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ModuleAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_secretaire_can_access_secretary_modules_only(): void
    {
        $user = User::factory()->create([
            'role' => UserRole::Secretaire,
            'is_admin' => false,
        ]);

        $this->actingAs($user)->get(route('modules.rendezvous'))->assertOk();
        $this->actingAs($user)->get(route('modules.patients'))->assertOk();
        $this->actingAs($user)->get(route('modules.creatinine'))->assertForbidden();
    }

    public function test_reanimateur_can_access_reanimation_modules_and_not_secretary_modules(): void
    {
        $user = User::factory()->create([
            'role' => UserRole::Reanimateur,
            'is_admin' => false,
        ]);

        $this->actingAs($user)->get(route('modules.creatinine'))->assertOk();
        $this->actingAs($user)->get(route('modules.bilans'))->assertOk();
        $this->actingAs($user)->get(route('modules.rendezvous'))->assertForbidden();
    }

    public function test_chirurgien_can_access_burn_modules_and_not_secretary_only_modules(): void
    {
        $user = User::factory()->create([
            'role' => UserRole::Chirurgien,
            'is_admin' => false,
        ]);

        $this->actingAs($user)->get(route('modules.brulures'))->assertOk();
        $this->actingAs($user)->get(route('modules.classifications'))->assertOk();
        $this->actingAs($user)->get(route('modules.sortie-history'))->assertForbidden();
    }

    public function test_chef_service_with_admin_rights_can_access_all_module_routes(): void
    {
        $user = User::factory()->create([
            'role' => UserRole::ChefService,
            'is_admin' => true,
        ]);

        $this->actingAs($user)->get(route('modules.rendezvous'))->assertOk();
        $this->actingAs($user)->get(route('modules.creatinine'))->assertOk();
        $this->actingAs($user)->get(route('modules.personnes'))->assertOk();
    }
}
