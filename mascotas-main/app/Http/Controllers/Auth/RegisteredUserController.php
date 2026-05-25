<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\View\View;
use App\Models\Propietario;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\RateLimiter;


class RegisteredUserController extends Controller
{
    /**
     * Display the registration view.
     */
    public function create(): View
    {
        return view('auth.register');
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws \Illuminate\Validation\ValidationException
     */

     public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'dni' => ['required', 'string', 'size:8', 'unique:'.Propietario::class],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:'.Propietario::class],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'codigo_verificacion' => ['required', 'string', 'size:1'],
        ]);

        // Verificar el límite de intentos
        $key = 'consulta_reniec_' . $request->ip();
        if (RateLimiter::tooManyAttempts($key, 3)) {
            $seconds = RateLimiter::availableIn($key);
            return back()->withErrors(['dni' => "Demasiados intentos. Por favor, inténtelo de nuevo en {$seconds} segundos."]);
        }

        $persona = $this->consultarReniec($request->dni);

        if (!$persona) {
            RateLimiter::hit($key);
            return back()->withErrors(['dni' => 'No se pudo obtener información de la RENIEC para este DNI.']);
        }

        // Verificar el código de verificación
        if ($persona['codigo_verificacion'] !== $request->codigo_verificacion) {
            RateLimiter::hit($key);
            return back()->withErrors(['codigo_verificacion' => 'El código de verificación no coincide.']);
        }

        $user = Propietario::create([
            'nombres' => $persona['nombres'],
            'apellidos' => $persona['apellido_paterno'] . ' ' . $persona['apellido_materno'],
            'dni' => $request->dni,
            'email' => $request->email,
            'password' => Hash::make($request->password),
        ]);

        event(new Registered($user));

        Auth::login($user);

        return redirect()->route('profile.additionalForm');
    }

    public function consultarReniec($dni)
    {
        try {
            $response = Http::withoutVerifying()->get('https://api.perudevs.com/api/v1/dni/simple', [
                'document' => $dni,
                'key' => config('services.perudevs.api_key'),
            ]);

            

            if ($response->successful()) {
                $data = $response->json();
                if (isset($data['estado']) && $data['estado'] === true && isset($data['resultado'])) {
                    return $data['resultado'];
                }
            }

            
            return null;

        } catch (\Exception $e) {
            
            return null;
        }
    }
}

