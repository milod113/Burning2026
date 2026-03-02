<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserRoleSeeder extends Seeder
{
    /**
     * Seed initial administrator.
     */
    public function run(): void
    {
        User::query()
            ->where('email', '!=', 'admin@burning2026.test')
            ->delete();

        User::query()->updateOrCreate(
            ['email' => 'admin@burning2026.test'],
            [
                'name' => 'admin',
                'password' => Hash::make('admin123'),
                'role' => UserRole::ChefService,
                'is_admin' => true,
                'specialty' => 'Administration',
                'email_verified_at' => now(),
            ]
        );
    }
}
