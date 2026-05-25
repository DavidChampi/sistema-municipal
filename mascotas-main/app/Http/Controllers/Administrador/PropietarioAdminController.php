<?php

namespace App\Http\Controllers\Administrador;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Propietario;
use Illuminate\Support\Facades\Hash;

class PropietarioAdminController extends Controller
{
    public function index()
    {
        $propietarios = Propietario::all();
        return view('admin.lista-propietarios-a', compact('propietarios'));
    }
    public function create()
    {
        return view('admin.create-propietario');
    }
    public function store(Request $request)
    {
        // Validación de los datos del formulario
        $validated = $request->validate([
            'nombres' => 'required|string|max:255',
            'apellidos' => 'required|string|max:255',
            'dni' => 'required|string|max:8|unique:propietarios,dni',
            'celular' => 'required|string|max:9',
            'profesion' => 'nullable|string|max:255',
            'direccion' => 'nullable|string|max:255',
            'email' => 'required|email|max:255|unique:propietarios,email',
            'password' => 'required|string|min:8|confirmed',
        ]);

        // Crear el propietario
        $propietario = new Propietario();
        $propietario->nombres = $validated['nombres'];
        $propietario->apellidos = $validated['apellidos'];
        $propietario->dni = $validated['dni'];
        $propietario->celular = $validated['celular'];
        $propietario->profesion = $validated['profesion'] ?? null;
        $propietario->direccion = $validated['direccion'] ?? null;
        $propietario->email = $validated['email'];
        $propietario->password = Hash::make($validated['password']); // Encriptar la contraseña
        $propietario->fecha_registro = now();
        $propietario->ultima_actualizacion = now();
        
        // Guardar en la base de datos
        $propietario->save();

        // Redireccionar con mensaje de éxito
        return redirect()->route('admin.index2')->with('success', 'Propietario registrado exitosamente.');
    }

/**
 * Display the specified resource.
 */
public function show(Propietario $propietario)
{
    return view('propietarios.show', compact('propietario'));
}

/**
 * Show the form for editing the specified resource.
 */
public function edit(Propietario $propietario)
{
    // Enviar el propietario a la vista para ser editado
    return view('admin.edit-propietario-a', compact('propietario'));
}

// Actualizar los datos del propietario
public function update(Request $request, Propietario $propietario)
{
    // Validar los datos
    $request->validate([
        'celular' => 'required',
        'profesion' => 'required',
        'direccion' => 'required',
        'email' => 'required|email',
        'password' => 'nullable|min:6',
    ]);

    // Actualizar los datos del propietario
    $propietario->update([
        'celular' => $request->input('celular'),
        'profesion' => $request->input('profesion'),
        'direccion' => $request->input('direccion'),
        'email' => $request->input('email'),
        'password' => $request->filled('password') ? bcrypt($request->input('password')) : $propietario->password, // Si no se ha llenado la contraseña, no se actualiza
    ]);

    return redirect()->route('admin.index2')->with('success', 'Propietario actualizado con éxito');
}
/**
 * Remove the specified resource from storage.
 */
public function destroy(Propietario $propietario)
{
    // Eliminar el propietario
    $propietario->delete();

    // Redireccionar con mensaje de éxito
    return redirect()->route('propietarios.index')->with('success', 'Propietario eliminado exitosamente.');
}

/**
 * Buscar propietario por DNI.
 */
public function buscarPorDni(Request $request)
{
    $dni = $request->query('dni');
    $propietario = Propietario::where('dni', $dni)->first();

    if ($propietario) {
        return response()->json([
            'exists' => true,
            'id' => $propietario->id,
            'nombres' => $propietario->nombres,
            'apellidos' => $propietario->apellidos,
            'correo_electronico' => $propietario->correo_electronico,
            'celular' => $propietario->celular
        ]);
    } else {
        return response()->json([
            'exists' => false
        ]);
    }
}

}
