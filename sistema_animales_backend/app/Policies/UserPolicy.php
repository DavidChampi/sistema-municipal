<?php

namespace App\Policies;

use App\Models\User;

/**
 * Reglas:
 * - ADMIN → acceso total
 * - COORDINATOR → puede ver y suspender usuarios; no cambiar roles
 * - Cualquier usuario → puede ver y editar su propio perfil
 */
class UserPolicy
{
    public function before(User $user): ?bool
    {
        return $user->hasRole('ADMIN') ? true : null;
    }

    /** Listar usuarios: solo ADMIN/COORDINATOR y INSPECTOR (para poder buscar y registrar) */
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(['COORDINATOR', 'INSPECTOR', 'VETERINARIAN']);
    }

    /** Ver perfil: propio o staff */
    public function view(User $user, User $model): bool
    {
        return $user->id === $model->id
            || $user->hasAnyRole(['COORDINATOR', 'INSPECTOR']);
    }

    /** Crear usuarios desde el panel: solo ADMIN (registro público usa AuthController) y otros roles operativos */
    public function create(User $user): bool
    {
        return $user->hasAnyRole(['COORDINATOR', 'VETERINARIAN', 'INSPECTOR']);
    }

    public function update(User $user, User $model): bool
    {
        return $user->id === $model->id;
    }

    /** Suspender / desactivar cuenta */
    public function updateStatus(User $user, User $model): bool
    {
        if ($user->hasRole('COORDINATOR')) {
            return $model->hasRole('CITIZEN');
        }
        return false;
    }

    /** Cambiar rol: solo ADMIN (ya cubierto por before()) */
    public function updateRole(User $user, User $model): bool
    {
        return false;
    }

    /** Eliminar: no se elimina, se desactiva → mismo permiso que updateStatus */
    public function delete(User $user, User $model): bool
    {
        if ($user->hasRole('COORDINATOR')) {
            return $model->hasRole('CITIZEN');
        }
        return false;
    }

    /** Restaurar usuarios eliminados: solo ADMIN (ya cubierto por before()) */
    public function restore(User $user, User $model): bool
    {
        return false;
    }
}