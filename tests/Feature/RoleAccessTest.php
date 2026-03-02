<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RoleAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_chef_service_admin_has_access_to_all_sections(): void
    {
        $user = User::factory()->create([
            'role' => UserRole::ChefService,
            'is_admin' => true,
        ]);

        $this->actingAs($user)->get('/admin/users')->assertOk();
        $this->actingAs($user)->get('/dashboard/reanimation')->assertOk();
        $this->actingAs($user)->get('/dashboard/chirurgie')->assertOk();
        $this->actingAs($user)->get('/dashboard/infirmier')->assertOk();
        $this->actingAs($user)->get('/secretariat/admissions')->assertOk();
    }

    public function test_chirurgien_is_restricted_to_its_scope(): void
    {
        $user = User::factory()->create([
            'role' => UserRole::Chirurgien,
            'is_admin' => false,
        ]);

        $this->actingAs($user)->get('/dashboard/chirurgie')->assertOk();
        $this->actingAs($user)->get('/dashboard/reanimation')->assertForbidden();
        $this->actingAs($user)->get('/dashboard/infirmier')->assertForbidden();
        $this->actingAs($user)->get('/admin/users')->assertForbidden();
        $this->actingAs($user)->get('/secretariat/admissions')->assertForbidden();
    }

    public function test_secretaire_has_access_to_patient_admissions_module(): void
    {
        $user = User::factory()->create([
            'role' => UserRole::Secretaire,
            'is_admin' => false,
        ]);

        $this->actingAs($user)->get('/secretariat/admissions')->assertOk();
        $this->actingAs($user)->get('/dashboard/chirurgie')->assertForbidden();
        $this->actingAs($user)->get('/dashboard/reanimation')->assertForbidden();
    }
}
