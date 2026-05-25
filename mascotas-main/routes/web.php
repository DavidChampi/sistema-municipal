<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\propietario\DashboardController;
use App\Http\Controllers\propietario\AnimalPropietarioController;
use App\Http\Controllers\Administrador\AnimalAdminController;
use App\Http\Controllers\Administrador\PropietarioAdminController;
use App\Http\Controllers\Administrador\RazaController;


Route::get('/', function () {
    return view('welcome');
});

Route::get('/dashboard', [DashboardController::class,'index'])->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/completar-informacion', [ProfileController::class, 'showAdditionalForm'])->name('profile.additionalForm');
    Route::patch('/completar-informacion', [ProfileController::class, 'storeAdditionalInfo'])->name('profile.storeAdditionalInfo');
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    Route::get('/animales/crear', [AnimalPropietarioController::class, 'create'])->name('animales.create');
    Route::post('/animales', [AnimalPropietarioController::class, 'store'])->name('animales.store');
    Route::get('/animales', [AnimalPropietarioController::class, 'index'])->name('animales.index');
    Route::get('/animales/{mascota}', [AnimalPropietarioController::class, 'show'])->name('animales.show');
    Route::get('/animales/{mascota}/cambiar-estado', [AnimalPropietarioController::class, 'cambiarEstado'])->name('animales.cambiarEstado');
    Route::patch('/animales/{mascota}/cambiar-estado', [AnimalPropietarioController::class, 'actualizarEstado'])->name('animales.actualizarEstado');
    Route::get('buscar-propietario', [AnimalPropietarioController::class, 'buscarPorDni'])->name('propietarios.buscarPorDni');

});
Route::prefix('admin')->middleware('auth:admin')->group(function () {

    Route::get('/animal', [AnimalAdminController::class, 'index'])->name('admin.index');
    Route::get('/crear', [AnimalAdminController::class, 'create'])->name('admin.createmascotas');
    Route::post('/animal', [AnimalAdminController::class, 'store'])->name('animales_admin.store');
    Route::get('/animal/{mascota}', [AnimalAdminController::class, 'show'])->name('animales_admin.show');
    Route::get('/animales/{animal}/editar', [AnimalAdminController::class, 'edit'])->name('animales.editar');
    Route::put('/animales/{animal}', [AnimalAdminController::class, 'update'])->name('animales.update');

    Route::get('/propietario', [PropietarioAdminController::class, 'index'])->name('admin.index2');
    Route::get('/crearp', [PropietarioAdminController::class, 'create'])->name('admin.createpropietarios');
    Route::get('/propietario', [PropietarioAdminController::class, 'index'])->name('admin.index2');
    Route::get('/propietario/{propietario}/editar', [PropietarioAdminController::class, 'edit'])->name('propietarios.edit'); // Ruta para editar propietario
    Route::put('/propietario/{propietario}', [PropietarioAdminController::class, 'update'])->name('propietarios.update'); // Ruta para actualizar propietario
    Route::post('/propietario', [PropietarioAdminController::class, 'store'])->name('propietarios.store');

    Route::post('/razas', [RazaController::class, 'store'])->name('razas.store');

    Route::get('/admin/mascotas-inactivas', [AnimalAdminController::class, 'inactivas'])->name('admin.inactivas');
    Route::patch('/admin/animales/verificar/{id}', [AnimalAdminController::class, 'verificar'])->name('admin.verificar');


});


require __DIR__.'/auth.php';
require __DIR__.'/admin-auth.php';
