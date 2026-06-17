<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\AuditLog;
use App\Http\Resources\UserResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Http;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $data = $request->validate([
            'first_name'                   => 'required|string|max:100|regex:/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/',
            'last_name'                    => 'required|string|max:100|regex:/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/',
            'identity_document'            => 'required|digits:8|unique:users',
            'birth_date'                   => 'nullable|date|before:-18 years',
            'gender'                       => ['nullable', Rule::in(['M', 'F', 'O'])],
            'phone'                        => ['nullable', 'string', 'regex:/^9[0-9]{8}$/'],
            'email'                        => 'nullable|email|max:150|unique:users',
            'address'                      => 'nullable|string|max:255|regex:/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s\.,\-#°]+$/',
            'sector'                       => 'nullable|string|max:100|regex:/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s\.,\-]+$/',
            'password'                     => 'required|string|min:8|confirmed',
            'security_questions'           => 'required|array|size:3',
            'security_questions.*.question_id' => 'required|string|max:50|distinct',
            'security_questions.*.answer'  => 'required|string|max:255',
        ], [
            'first_name.regex'         => 'El nombre solo puede contener letras y espacios.',
            'last_name.regex'          => 'Los apellidos solo pueden contener letras y espacios.',
            'birth_date.before'        => 'Debes ser mayor de 18 años para registrarte.',
            'address.regex'            => 'La dirección contiene caracteres no permitidos.',
            'sector.regex'             => 'El distrito contiene caracteres no permitidos.',
            'identity_document.digits' => 'El documento de identidad debe tener exactamente 8 números.',
            'identity_document.unique' => 'Este documento de identidad ya está registrado en el sistema.',
            'email.unique'             => 'Este correo electrónico ya está en uso.',
        ]);

        DB::beginTransaction();
        try {
            $userData = collect($data)->except('security_questions')->toArray();
            
            // Enforce uppercase for consistency
            $userData['first_name'] = mb_strtoupper($userData['first_name'], 'UTF-8');
            $userData['last_name']  = mb_strtoupper($userData['last_name'], 'UTF-8');
            if (isset($userData['address'])) {
                $userData['address'] = mb_strtoupper($userData['address'], 'UTF-8');
            }
            if (isset($userData['sector'])) {
                $userData['sector']  = mb_strtoupper($userData['sector'], 'UTF-8');
            }

            $userData['password'] = Hash::make($userData['password']);
            $userData['status']   = 'ACTIVE';

            $user = User::create($userData);
            $user->assignRole('CITIZEN');

            foreach ($data['security_questions'] as $sq) {
                $normalizedAnswer = strtolower(trim($sq['answer']));
                $user->securityQuestions()->create([
                    'question_id' => $sq['question_id'],
                    'answer_hash' => Hash::make($normalizedAnswer),
                ]);
            }

            DB::commit();

            $token = $user->createToken('citizen-token', ['portal:citizen'])->plainTextToken;

            return response()->json([
                'user'  => new UserResource($user->load('roles')),
                'token' => $token,
            ], 201);
            
        } catch (\Exception $e) {
            DB::rollBack();
            \Illuminate\Support\Facades\Log::error('Error en registro: ' . $e->getMessage());
            return response()->json(['message' => 'Error al registrar el usuario.'], 500);
        }
    }

    public function verifyDni(Request $request, $dni)
    {
        $code = $request->query('code');

        if (!preg_match('/^[0-9]{8}$/', $dni)) {
            return response()->json(['message' => 'DNI inválido. Debe tener 8 dígitos.'], 400);
        }

        if (!$code) {
            return response()->json(['message' => 'Falta el código de verificación.'], 400);
        }

        $token = env('PERUDEVS_API_KEY');
        if (!$token) {
            return response()->json(['message' => 'API de verificación no configurada.'], 503);
        }

        try {
            $response = Http::timeout(5)->get("https://api.perudevs.com/api/v1/dni/complete", [
                'document' => $dni,
                'key' => $token
            ]);

            if ($response->successful()) {
                $data = $response->json();
                if (isset($data['estado']) && $data['estado'] === true) {
                    $res = $data['resultado'];

                    if ((string)$res['codigo_verificacion'] !== (string)$code) {
                        return response()->json(['message' => 'El código de verificación es incorrecto.'], 400);
                    }

                    $birthDate = '';
                    if (!empty($res['fecha_nacimiento'])) {
                        try {
                            $birthDate = \Carbon\Carbon::createFromFormat('d/m/Y', $res['fecha_nacimiento'])->format('Y-m-d');
                        } catch (\Exception $e) {
                            $birthDate = '';
                        }
                    }

                    return response()->json([
                        'first_name' => mb_strtoupper($res['nombres'], 'UTF-8'),
                        'last_name' => mb_strtoupper(trim($res['apellido_paterno'] . ' ' . $res['apellido_materno']), 'UTF-8'),
                        'gender' => $res['genero'] ?? '',
                        'birth_date' => $birthDate
                    ]);
                } else {
                    return response()->json(['message' => 'DNI no encontrado en la base de datos oficial.'], 404);
                }
            }

            return response()->json(['message' => 'Error al consultar el DNI. Inténtalo más tarde.'], 503);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Servicio no disponible temporalmente.'], 503);
        }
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

        // SEC: Revoke all previous citizen tokens for this user (single session)
        $user->tokens()->where('name', 'citizen-token')->delete();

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

    public function forgotPasswordVerifyDni(Request $request)
    {
        $request->validate(['identity_document' => 'required|string']);

        $user = User::where('identity_document', $request->identity_document)->first();

        if (!$user) {
            return response()->json(['message' => 'El Documento de Identidad no está registrado en el sistema.'], 404);
        }

        $questions = $user->securityQuestions()->pluck('question_id');

        if ($questions->isEmpty()) {
            return response()->json(['message' => 'El usuario no tiene preguntas de seguridad configuradas.'], 400);
        }

        return response()->json([
            'message' => 'Usuario encontrado.',
            'questions' => $questions
        ]);
    }

    public function forgotPasswordVerifyAnswers(Request $request)
    {
        $request->validate([
            'identity_document' => 'required|string',
            'answers'           => 'required|array|size:3',
            'answers.*.question_id' => 'required|string',
            'answers.*.answer'      => 'required|string',
        ]);

        $user = User::where('identity_document', $request->identity_document)->first();

        if (!$user) {
            return response()->json(['message' => 'El Documento de Identidad no está registrado en el sistema.'], 404);
        }

        $userQuestions = $user->securityQuestions()->get()->keyBy('question_id');

        if ($userQuestions->count() !== 3) {
            return response()->json(['message' => 'Configuración de seguridad incompleta para este usuario.'], 400);
        }

        foreach ($request->answers as $ansData) {
            $qId = $ansData['question_id'];
            $normalizedAns = strtolower(trim($ansData['answer']));

            if (!isset($userQuestions[$qId]) || !Hash::check($normalizedAns, $userQuestions[$qId]->answer_hash)) {
                return response()->json(['message' => 'No pudimos verificar tu identidad. Las respuestas no coinciden con nuestros registros.'], 401);
            }
        }

        // All answers match. Generate a recovery token.
        $token = Str::random(64);

        $user->update([
            'recovery_token'            => Hash::make($token),
            'recovery_token_expires_at' => now()->addMinutes(15),
        ]);

        return response()->json([
            'message' => 'Identidad verificada correctamente.',
            'reset_token' => $token
        ]);
    }

    public function resetPassword(Request $request)
    {
        $request->validate([
            'identity_document' => 'required|string',
            'token'    => 'required|string',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $user = User::where('identity_document', $request->identity_document)
            ->where('recovery_token_expires_at', '>', now())
            ->first();

        if (! $user || ! Hash::check($request->token, $user->recovery_token)) {
            return response()->json(['message' => 'Token inválido o expirado. Por favor, intenta el proceso de nuevo.'], 422);
        }

        $user->update([
            'password'                  => Hash::make($request->password),
            'recovery_token'            => null,
            'recovery_token_expires_at' => null,
        ]);

        return response()->json(['message' => 'Contraseña restablecida correctamente.']);
    }

    public function saveSecurityQuestions(Request $request)
    {
        $request->validate([
            'answers'               => 'required|array|size:3',
            'answers.*.question_id' => 'required|string',
            'answers.*.answer'      => 'required|string',
        ]);

        $user = $request->user();

        // Eliminar si ya tuviera alguna (por seguridad/reconfiguración)
        $user->securityQuestions()->delete();

        foreach ($request->answers as $ansData) {
            $user->securityQuestions()->create([
                'question_id' => $ansData['question_id'],
                'answer_hash' => Hash::make(strtolower(trim($ansData['answer']))),
            ]);
        }

        return response()->json([
            'message' => 'Preguntas de seguridad guardadas correctamente.',
            'has_security_questions' => true
        ]);
    }
}