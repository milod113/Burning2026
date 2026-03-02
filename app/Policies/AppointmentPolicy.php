<?php

namespace App\Policies;

use App\Models\Appointment;
use App\Models\User;

class AppointmentPolicy
{
    private function isAdmin(User $user): bool
    {
        return (bool) ($user->is_admin ?? false);
    }

    private function isChirurgien(User $user): bool
    {
        // Spatie: User::hasRole()
        return method_exists($user, 'hasRole') && $user->hasRole('chirurgien');
    }

    /**
     * LISTE
     * - Admin OU roles autorisés peuvent voir la liste
     *   (tu peux ajuster la liste des roles ici)
     */
    public function viewAny(User $user): bool
    {
        if ($this->isAdmin($user)) return true;

        // Option 1: tout le monde connecté
        // return true;

        // Option 2: uniquement certains rôles (recommandé)
        return method_exists($user, 'hasAnyRole')
            ? $user->hasAnyRole(['chirurgien', 'reanimateur', 'infirmier', 'interne'])
            : false;
    }

    /**
     * AFFICHER UN RDV
     * - Admin OU roles autorisés (ou seulement ceux du service)
     */
    public function view(User $user, Appointment $appointment): bool
    {
        if ($this->isAdmin($user)) return true;

        // Option stricte: seulement rôles autorisés (peu importe doctor_id)
        return method_exists($user, 'hasAnyRole')
            ? $user->hasAnyRole(['chirurgien', 'reanimateur', 'infirmier', 'interne'])
            : false;

        // Variante (ancienne logique): admin OU doctor propriétaire
        // return $appointment->doctor_id === $user->id;
    }

    /**
     * CRÉER
     * - Admin OU chirurgien uniquement
     */
    public function create(User $user): bool
    {
        return $this->isAdmin($user) || $this->isChirurgien($user);
    }

    /**
     * MODIFIER
     * - Admin OU chirurgien uniquement
     * (si tu veux seulement chirurgien ET propriétaire, je te donne la variante juste après)
     */
    public function update(User $user, Appointment $appointment): bool
    {
        return $this->isAdmin($user) || $this->isChirurgien($user);
    }

    /**
     * SUPPRIMER
     * - Admin OU chirurgien uniquement
     */
    public function delete(User $user, Appointment $appointment): bool
    {
        return $this->isAdmin($user) || $this->isChirurgien($user);
    }
}
