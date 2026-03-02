<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AdminUserController extends Controller
{
    public function index(): Response
    {
        $users = User::query()
            ->orderByDesc('is_admin')
            ->orderBy('name')
            ->get([
                'id',
                'name',
                'email',
                'role',
                'is_admin',
                'specialty',
                'created_at',
            ])
            ->map(static fn (User $user): array => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role->value,
                'is_admin' => (bool) $user->is_admin,
                'specialty' => $user->specialty,
                'created_at' => $user->created_at?->toIso8601String(),
            ])
            ->values();

        return Inertia::render('Admin/Users', [
            'users' => $users,
            'roles' => array_map(
                static fn (UserRole $role) => $role->value,
                UserRole::cases()
            ),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'confirmed', Password::defaults()],
            'role' => ['required', Rule::in(array_map(
                static fn (UserRole $role) => $role->value,
                UserRole::cases()
            ))],
            'specialty' => ['nullable', 'string', 'max:255'],
            'is_admin' => ['sometimes', 'boolean'],
        ]);

        User::query()->create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
            'role' => $validated['role'],
            'specialty' => $validated['specialty'] ?? null,
            'is_admin' => (bool) ($validated['is_admin'] ?? false),
            'email_verified_at' => now(),
        ]);

        return back()->with('success', 'Utilisateur cree avec succes.');
    }
}
