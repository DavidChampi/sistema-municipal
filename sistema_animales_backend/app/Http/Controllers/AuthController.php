<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\AuditLog;
use App\Http\Resources\UserResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $data = $request->validate([
            'first_name'        => 'required|string|max:100',
            'last_name'         => 'required|string|max:100',
            'identity_document' => 'required|string|max:20|unique:users',
            'birth_date'        => 'nullable|date|before:today',
            'gender'            => ['nullable', Rule::in(['M', 'F', 'O'])],
            'phone'             => ['nullable', 'string', 'regex:/^9[0-9]{8}$/'],
            'email'             => 'nullable|email|max:150|unique:users',
            'address'           => 'nullable|string|max:255',
            'sector'            => 'nullable|string|max:100',
            'password'          => 'required|string|min:8|confirmed',
        ]);

        $data['password'] = Hash::make($data['password']);
        $data['status']   = 'ACTIVE';

        $user = User::create($data);
        $user->assignRole('CITIZEN');

        $token = $user->createToken('citizen-token', ['portal:citizen'])->plainTextToken;

        return response()->json([
            'user'  => new UserResource($user->load('roles')),
            'token' => $token,
        ], 201);
    }

    public function loginCitizen(Request $request)
    {
        $request->validate([
            'identifier' => 'required|string',
            'password'   => 'required|string',
        ]);

        $user = User::where('email', $request->identifier)
            ->orWhere('identity_document', $request->identifier)
            ->orWhere('username', $request->identifier)
            ->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            return response()->json(['message' => 'Credenciales incorrectas.'], 401);
        }

        if ($user->status !== 'ACTIVE') {
            return response()->json(['message' => 'Cuenta suspendida o inactiva.'], 403);
        }

        $user->update(['last_login_at' => now()]);

        AuditLog::create([
            'user_id'    => $user->id,
            'action'     => 'LOGIN_CITIZEN',
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        $token = $user->createToken('citizen-token', ['portal:citizen'])->plainTextToken;

        return response()->json([
            'user'  => new UserResource($user->load('roles')),
            'token' => $token,
        ]);
    }

    public function loginAdmin(Request $request)
    {
        $request->validate([
            'username' => 'required|string',
            'password' => 'required|string',
        ]);

        $user = User::where('username', $request->username)
                    ->orWhere('email', $request->username)
                    ->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            return response()->json(['message' => 'Credenciales incorrectas.'], 401);
        }

        if ($user->status !== 'ACTIVE') {
            return response()->json(['message' => 'Cuenta suspendida o inactiva.'], 403);
        }

        if (!$user->hasAnyRole(['ADMIN', 'COORDINATOR', 'VETERINARIAN', 'INSPECTOR'])) {
            return response()->json(['message' => 'Acceso denegado: Credenciales no autorizadas para el portal administrativo.'], 403);
        }

        // SEC-05: Revoke all previous admin tokens for this user (single session)
        $user->tokens()->where('name', 'admin-token')->delete();

        $user->update(['last_login_at' => now()]);

        AuditLog::create([
            'user_id'    => $user->id,
            'action'     => 'LOGIN_ADMIN',
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        $token = $user->createToken('admin-token', ['portal:admin'])->plainTextToken;

        return response()->json([
            'user'  => new UserResource($user->load('roles')),
            'token' => $token,
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        AuditLog::create([
            'user_id'    => $request->user()->id,
            'action'     => 'LOGOUT',
            'ip_address' => $request->ip(),
        ]);

        return response()->json(['message' => 'Sesión cerrada correctamente.']);
    }

    public function me(Request $request)
    {
        return new UserResource($request->user()->load('roles'));
    }

    public function forgotPassword(Request $request)
    {
        $request->validate(['email' => 'required|email']);

        // SEC-05: Never reveal whether the email exists
        $user = User::where('email', $request->email)->first();

        if ($user) {
            $token = Str::random(64);

            $user->update([
                'recovery_token'            => Hash::make($token),
                'recovery_token_expires_at' => now()->addHour(),
            ]);

            // TODO: dispatch(new SendPasswordResetMail($user, $token));
        }

        // Always return same response regardless of email existence
        return response()->json(['message' => 'Si el correo está registrado, recibirás un enlace de recuperación.']);
    }

    public function resetPassword(Request $request)
    {
        $request->validate([
            'email'    => 'required|email|exists:users,email',
            'token'    => 'required|string',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $user = User::where('email', $request->email)
            ->where('recovery_token_expires_at', '>', now())
            ->first();

        if (! $user || ! Hash::check($request->token, $user->recovery_token)) {
            return response()->json(['message' => 'Token inválido o expirado.'], 422);
        }

        $user->update([
            'password'                  => Hash::make($request->password),
            'recovery_token'            => null,
            'recovery_token_expires_at' => null,
        ]);

        return response()->json(['message' => 'Contraseña restablecida correctamente.']);
    }
}