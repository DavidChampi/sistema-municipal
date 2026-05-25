<?php

namespace App\Http\Controllers\propietario;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;


class DashboardController extends Controller
{
    public function index()
    {
        $propietario = Auth::user();
        $mascotas = $propietario->animales()->with('ultimoRegistro.estado')->get();
        return view('dashboard', compact('mascotas'));
    }
}
