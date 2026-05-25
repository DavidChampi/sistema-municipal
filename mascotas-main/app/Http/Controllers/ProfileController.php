<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProfileUpdateRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Illuminate\View\View;

class ProfileController extends Controller
{
    /**
     * Display the user's profile form.
     */
    public function edit(Request $request): View
    {
        return view('profile.edit', [
            'user' => $request->user(),
        ]);
    }

    /**
     * Update the user's profile information.
     */
    public function update(Request $request): RedirectResponse
{
    $propietario = $request->user();

    $request->validate([
        'profesion' => ['required', 'string', 'max:255'],
        'direccion' => ['required', 'string', 'max:255'],
        'celular' => ['required', 'string', 'max:15'],
        'email' => ['required', 'string', 'lowercase', 'email', 'max:255'],
    ]);

    $propietario->fill([
        'profesion' => $request->profesion,
        'direccion' => $request->direccion,
        'celular' => $request->celular,
        'email' => $request->email,
    ]);

    if ($propietario->isDirty('email')) {
        $propietario->email_verified_at = null;
    }

    $propietario->save();

    return Redirect::route('profile.edit')->with('status', 'profile-updated');
}

    /**
     * Delete the user's account.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $request->validateWithBag('userDeletion', [
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return Redirect::to('/');
    }
    public function showAdditionalForm()
    {
        $user = Auth::user();

        // Verificar si el usuario ya completó la información adicional
        if ($user->telefono && $user->direccion) {
            return redirect()->route('dashboard');
        }

        return view('profile.additional-form');
    }

    public function storeAdditionalInfo(Request $request)
    {
        $request->validate([
            'profesion' => 'required|string|max:255',
            'direccion' => 'required|string|max:255',
            'celular' => 'required|string|max:255',
        ]);

        $user = Auth::user();
        $user->celular = $request->celular;
        $user->direccion = $request->direccion;
        $user->profesion = $request->profesion;
        $user->save();

        return redirect()->route('dashboard');
    }
}
