<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Http\Requests\StoreUserRequest;
use App\Http\Resources\UserResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Gate;

class UserController extends Controller
{
    public function index(Request $request)
    {
        Gate::authorize('viewAny', User::class);
        $usersQuery = User::with('roles')
            ->when($request->include_deleted, fn($q) => $q->withTrashed())
            ->when($request->search, fn($q) => $q
                ->where(fn($subQ) => $subQ
                    ->where('first_name', 'like', "%{$request->search}%")
                    ->orWhere('last_name', 'like', "%{$request->search}%")
                    ->orWhere('identity_document', 'like', "%{$request->search}%")
                    ->orWhere('email', 'like', "%{$request->search}%")
                )
            )
            ->when($request->status, fn($q) => $q->where('status', $request->status));

        // Seguridad y Filtros por Tipo: Si no es ADMIN, solo puede ver a usuarios CITIZEN
        $user = auth('sanctum')->user();
        if ($user && !$user->hasRole('ADMIN')) {
            $usersQuery->role('CITIZEN');
        } else {
            // Filtro por tipo desde los tabs del frontend
            if ($request->type === 'citizen') {
                $usersQuery->role('CITIZEN');
            } elseif ($request->type === 'institutional') {
                $usersQuery->whereHas('roles', function($q) {
                    $q->where('name', '!=', 'CITIZEN');
                });
            }

            // Filtro por rol específico desde el dropdown
            $usersQuery->when($request->role, fn($q) => $q->role($request->role));
        }

        // Ordenamiento
        $sort = $request->get('sort', 'newest');
        if ($sort === 'newest') {
            $usersQuery->orderByDesc('created_at');
        } elseif ($sort === 'oldest') {
            $usersQuery->orderBy('created_at');
        }

        $users = $usersQuery->paginate($request->get('per_page', 20));

        return UserResource::collection($users);
    }

    public function store(StoreUserRequest $request)
    {
        Gate::authorize('create', User::class);
        $data = $request->validated();

        $role = $data['role'];
        unset($data['role']);
        $data['password'] = Hash::make($data['password']);

        $user = User::create($data);
        $user->assignRole($role);

        return (new UserResource($user->load('roles')))
            ->response()
            ->setStatusCode(201);
    }

    public function show(User $user)
    {
        Gate::authorize('view', $user);
        return new UserResource(
            $user->load(['roles', 'animals.species'])
        );
    }

    public function update(Request $request, User $user)
    {
        Gate::authorize('update', $user);
        
        $isSelfUpdate = auth()->id() === $user->id;

        $rules = [
            'first_name'  => 'sometimes|string|max:100',
            'last_name'   => 'sometimes|string|max:100',
            'birth_date'  => 'nullable|date|before:-18 years',
            'gender'      => ['nullable', Rule::in(['M','F','O'])],
            'phone'       => ['nullable', 'string', 'regex:/^9[0-9]{8}$/'],
            'address'     => 'nullable|string|max:255',
            'sector'      => 'nullable|string|max:100',
            'email'       => ['nullable','email', Rule::unique('users')->ignore($user->id)],
            'username'    => ['nullable','string','max:50', Rule::unique('users')->ignore($user->id), 'regex:/^[a-z]+\.[a-z]+$/'],
            'identity_document' => ['sometimes','string','max:20', Rule::unique('users')->ignore($user->id)],
            'password'          => 'sometimes|string|min:6|confirmed',
        ];

        if ($isSelfUpdate) {
            $rules['current_password'] = 'required|string';
        }

        $data = $request->validate($rules, [
            'username.regex' => 'El usuario debe tener el formato inicial.apellido (ejemplo: j.mamani) en minúsculas.',
            'birth_date.before' => 'Debes ser mayor de 18 años.',
        ]);

        if ($isSelfUpdate) {
            // Verificar la contraseña actual antes de permitir cualquier cambio
            if (!Hash::check($data['current_password'], $user->password)) {
                return response()->json(['message' => 'La contraseña actual es incorrecta.'], 403);
            }
            unset($data['current_password']);
        }

        if (isset($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        }

        $user->update($data);

        return new UserResource($user->fresh('roles'));
    }

    public function updateStatus(Request $request, User $user)
    {
        Gate::authorize('updateStatus', $user);
        $request->validate([
            'status' => ['required', Rule::in(['ACTIVE','SUSPENDED','INACTIVE'])],
        ]);

        $user->update(['status' => $request->status]);

        return new UserResource($user->fresh());
    }

    public function updateRole(Request $request, User $user)
    {
        Gate::authorize('updateRole', $user);
        $request->validate([
            'role' => 'required|string|exists:roles,name',
        ]);

        $user->syncRoles([$request->role]);

        return new UserResource($user->fresh('roles'));
    }

    public function adminResetPassword(Request $request, User $user)
    {
        // Solo administradores pueden usar este método
        if (!auth()->user()->hasRole('ADMIN')) {
            abort(403, 'No tienes permisos para realizar esta acción.');
        }

        $request->validate([
            'admin_password' => 'required|string',
            'new_password' => 'required|string|min:8',
        ]);

        // Verificar que la contraseña del administrador sea correcta
        if (!Hash::check($request->admin_password, auth()->user()->password)) {
            return response()->json(['message' => 'La contraseña de administrador es incorrecta.'], 403);
        }

        $user->update([
            'password' => Hash::make($request->new_password)
        ]);

        return response()->json(['message' => 'Contraseña actualizada correctamente.']);
    }

    public function destroy(User $user)
    {
        Gate::authorize('delete', $user);
        // Soft delete real usando deleted_at
        $user->delete();

        return response()->json(['message' => 'Usuario eliminado correctamente.']);
    }

    public function restore($id)
    {
        $user = User::withTrashed()->findOrFail($id);
        Gate::authorize('restore', $user);
        
        $user->restore();

        return response()->json(['message' => 'Usuario restaurado correctamente.']);
    }
}