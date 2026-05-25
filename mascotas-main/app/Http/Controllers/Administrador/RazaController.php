<?php

namespace App\Http\Controllers\Administrador;

use App\Http\Controllers\Controller;

use App\Models\Raza;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class RazaController extends Controller
{
    public function store(Request $request)
    {
        // Validar los datos
        $request->validate([
            'especie_id' => 'required|exists:especies,id',
            'nombre_raza' => 'required|string|max:255|unique:razas,nombre',
        ]);

        // Crear la nueva raza
        Raza::create([
            'especie_id' => $request->especie_id,
            'nombre' => $request->nombre_raza,
        ]);

        // Redireccionar con un mensaje de éxito
        return redirect()->back()->with('success', 'Raza agregada correctamente.');
    }
}