<?php

namespace App\Http\Controllers\Administrador;

use App\Http\Controllers\Controller;
use App\Models\Animal;
use App\Models\Especie;
use App\Models\Propietario;
use App\Models\Raza;
use App\Models\Sexo;
use App\Models\FormaObtencion;
use App\Models\RazonTenencia;
use App\Models\TipoIdentificacion;
use App\Models\EstadoRegistro;
use App\Models\RegistroAnimal;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;


class AnimalAdminController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        // Obtenemos las mascotas con estado_id = 2, es decir, estado "INACTIVO"
        $animales = DB::table('animales')
        ->join('registros_animales', 'animales.id', '=', 'registros_animales.animal_id')
        ->join('propietarios', 'animales.propietario_id', '=', 'propietarios.id')
        ->join('razas', 'animales.raza_id', '=', 'razas.id')
        ->join('formas_obtencion', 'animales.forma_obtencion_id', '=', 'formas_obtencion.id')
        ->join('razones_tenencia', 'animales.razon_tenencia_id', '=', 'razones_tenencia.id')
        ->join('tipos_identificacion', 'animales.tipo_identificacion_id', '=', 'tipos_identificacion.id')
        ->where('registros_animales.estado_id', 1)
            ->select(
                'animales.*',
                'registros_animales.estado_id',
                'registros_animales.fecha_registro',
                'propietarios.nombres as nombre_propietario',
                'propietarios.apellidos as apellidos_propietario',
                'propietarios.dni as dni_propietario',
                'razas.nombre as nombre_raza',
                'formas_obtencion.nombre as forma_obtencion',
                'razones_tenencia.nombre as razon_tenencia',
                'tipos_identificacion.nombre as tipo_identificacion'
            )            ->get();
        // $animalesInactivos = Animal::with(['propietario', 'especie', 'raza']);
        
        return view('admin.lista-mascotas-a', compact('animales'));
    }


    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $propietarios = Propietario::all();
        $especies = Especie::all();
        $razas = Raza::all();
        $sexos = Sexo::all();
        $formas_obtencion = FormaObtencion::all();
        $razones_tenencia = RazonTenencia::all();
        $tipos_identificacion = TipoIdentificacion::all();
        // Si deseas tener opciones predefinidas para tamaño
        $tamanios = ['Pequeño', 'Mediano', 'Grande', 'Extra Grande'];
        return view('admin.create-mascota', compact('propietarios',
            'especies', 'razas', 'sexos',
            'formas_obtencion', 'razones_tenencia', 'tipos_identificacion', 'tamanios'
        ));
    }

   

    public function store(Request $request)
    {
        try {
            // Validar los datos del formulario
            $validatedData = $request->validate([
                'propietario_id' => 'required|exists:propietarios,id',
                'nombre' => 'required|string|max:100',
                'foto' => 'required|image|mimes:jpeg,png,jpg,gif,svg|max:2048',
                'especie_id' => 'required|exists:especies,id',
                'raza_id' => 'required|exists:razas,id',
                'fecha_nacimiento' => 'nullable|date',
                'sexo_id' => 'required|exists:sexos,id',
                'color' => 'nullable|string|max:50',
                'tamanio' => 'nullable|string|max:50',
                'misma_residencia' => 'boolean',
                'direccion' => [
                    'nullable',
                    'required_if:misma_residencia,0',
                    'string',
                    'max:255'
                ],
                'esterilizado' => 'boolean',
                'forma_obtencion_id' => 'required|exists:formas_obtencion,id',
                'razon_tenencia_id' => 'required|exists:razones_tenencia,id',
                'tipo_identificacion_id' => 'required|exists:tipos_identificacion,id',
            ]);

            // Establecer el ID del propietario

            // Procesar y guardar la foto
            if ($request->hasFile('foto')) {
                $imageName = time() . '.' . $request->foto->extension();
                $request->foto->move(public_path('images/mascotas'), $imageName);
                $validatedData['foto'] = 'images/mascotas/' . $imageName;
            }

            // Establecer la dirección si "misma_residencia" es true
            if ($request->misma_residencia) {
                $validatedData['direccion'] = Auth::user()->direccion;
            }

            // Crear una nueva mascota
            $animal = Animal::create($validatedData);

            $diaco_no = sprintf('DIACO-N.%06d-GGA-MDSJ/C', $animal->id);
            $animal->update(['diaco_no' => $diaco_no]);

            // Crear el registro inicial
            $estadoInactivo = EstadoRegistro::where('nombre', 'ACTIVO')->first();
            RegistroAnimal::create([
                'animal_id' => $animal->id,
                'fecha_registro' => now(),
                'estado_id' => $estadoInactivo->id,
                'notas' => 'Registro inicial'
            ]);

            // Redireccionar con un mensaje de éxito
            return redirect()->route('admin.index')->with('success', 'Mascota registrada exitosamente.');
        } catch (\Illuminate\Validation\ValidationException $e) {
            // Si la validación falla, muestra los errores y los datos de la solicitud
            return redirect()->back()->withErrors($e->errors())->withInput();
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Animal $mascota)
    {
        // Cargar relaciones necesarias
        $mascota->load('especie', 'raza', 'sexo', 'formaObtencion', 'razonTenencia', 'tipoIdentificacion');
        return view('admin.show-animales-a', compact('mascota'));
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Animal $animal)
    {
        // Obtener listas para los campos select
        $propietarios = Propietario::all();
        $especies = Especie::all();
        $razas = Raza::all();
        $sexos = Sexo::all();
        $formas_obtencion = FormaObtencion::all();
        $razones_tenencia = RazonTenencia::all();
        $tipos_identificacion = TipoIdentificacion::all();
        $tamanios = ['Pequeño', 'Mediano', 'Grande', 'Extra Grande'];

        return view('admin.edit-mascota-a', compact(
            'animal', 'propietarios', 'especies', 'razas', 'sexos',
            'formas_obtencion', 'razones_tenencia', 'tipos_identificacion', 'tamanios'
        ));
    }


    public function update(Request $request, Animal $animal)
    {
        // Validar los datos del formulario
        $validatedData = $request->validate([
            'propietario_id' => 'required|exists:propietarios,id',
            'nombre' => 'required|string|max:100',
            'foto' => 'nullable|image|mimes:jpeg,png,jpg,gif,svg|max:2048',
            'especie_id' => 'required|exists:especies,id',
            'raza_id' => 'required|exists:razas,id',
            'fecha_nacimiento' => 'nullable|date',
            'sexo_id' => 'required|exists:sexos,id',
            'color' => 'nullable|string|max:50',
            'tamanio' => 'nullable|string|max:50',
            'forma_obtencion_id' => 'required|exists:formas_obtencion,id',
            'razon_tenencia_id' => 'required|exists:razones_tenencia,id',
            'tipo_identificacion_id' => 'required|exists:tipos_identificacion,id',
            'diaco_no' => 'nullable|string|max:50|unique:animales,diaco_no,' . $animal->id,
        ]);

        // Procesar valores booleanos
        $validatedData['misma_residencia'] = $request->has('misma_residencia');
        $validatedData['esterilizado'] = $request->has('esterilizado');

        if ($request->hasFile('foto')) {
            $imageName = time().'.'.$request->foto->extension();
            $image = \Image::make($request->foto->getRealPath());
            $image->resize(800, 600, function ($constraint) {
                $constraint->aspectRatio();
                $constraint->upsize();
            });
            $image->save(public_path('images/mascotas/' . $imageName), 75, 'jpg');
            $request->foto->move(public_path('images/mascotas'), $imageName);
            $validatedData['foto'] = 'images/mascotas/' . $imageName;
        }
        // Actualizar la mascota
        $animal->update($validatedData);

        // Redireccionar con mensaje de éxito
        return redirect()->route('admin.index', $animal->id)->with('success', 'Mascota actualizada exitosamente.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Animal $animal)
    {
        // Eliminar la mascota
        $animal->delete();

        // Redireccionar con mensaje de éxito
        return redirect()->route('animales.index')->with('success', 'Mascota eliminada exitosamente.');
    }
    //cambiar estado de la mascota
    public function cambiarEstado(Animal $mascota)
    {
        $estados = EstadoRegistro::whereIn('nombre',['FALLECIDO','TRANSFERIDO'])->get();
        return view('propietario.cambiar-estado-mascota', compact('mascota', 'estados'));
    }

    public function inactivas()
{
    // Obtenemos las mascotas con estado_id = 2, es decir, estado "INACTIVO"
    $animalesInactivos = DB::table('animales')
        ->join('registros_animales', 'animales.id', '=', 'registros_animales.animal_id')
        ->join('propietarios', 'animales.propietario_id', '=', 'propietarios.id')
        ->join('razas', 'animales.raza_id', '=', 'razas.id')
        ->join('formas_obtencion', 'animales.forma_obtencion_id', '=', 'formas_obtencion.id')
        ->join('razones_tenencia', 'animales.razon_tenencia_id', '=', 'razones_tenencia.id')
        ->join('tipos_identificacion', 'animales.tipo_identificacion_id', '=', 'tipos_identificacion.id')
        ->where('registros_animales.estado_id', 2)
        ->select(
            'animales.*',
            'registros_animales.estado_id',
            'registros_animales.fecha_registro',
            'propietarios.nombres as nombre_propietario',
            'propietarios.apellidos as apellidos_propietario',
            'propietarios.dni as dni_propietario',
            'razas.nombre as nombre_raza',
            'formas_obtencion.nombre as forma_obtencion',
            'razones_tenencia.nombre as razon_tenencia',
            'tipos_identificacion.nombre as tipo_identificacion'
        )
        ->get();

    return view('admin.lista-mascotas-inactivas', compact('animalesInactivos'));
}



    public function verificar($id)
    {
        // Actualizamos el estado de la mascota a ACTIVO (estado_id = 1)
        DB::table('registros_animales')
            ->where('animal_id', $id)
            ->update(['estado_id' => 1]);

        return redirect()->route('admin.inactivas')->with('success', 'Mascota activada correctamente.');
    }



    // public function actualizarEstado(Request $request, Animal $mascota)
    // {
    //     try {
    //         // Log de los datos recibidos
    //         Log::info('Datos recibidos:', $request->all());

    //         $validatedData = $request->validate([
    //             'estado_id' => 'required|exists:estados_registro,id',
    //             'notas' => 'nullable|string|max:255',
    //             'nuevo_propietario_id' => [
    //                 'nullable',
    //                 'exists:propietarios,id',
    //                 function($attribute, $value, $fail) use ($request) {
    //                     $estado = EstadoRegistro::find($request->estado_id);
    //                     if ($estado && $estado->nombre === 'TRANSFERIDO' && !$value) {
    //                         $fail('Debe seleccionar un nuevo propietario al transferir la mascota.');
    //                     }
    //                 }
    //             ],
    //         ]);

    //         // Log de los datos validados
    //         Log::info('Datos validados:', $validatedData);

    //         DB::beginTransaction();

    //         // Crear un nuevo registro
    //         $nuevoRegistro = RegistroAnimal::create([
    //             'animal_id' => $mascota->id,
    //             'estado_id' => $validatedData['estado_id'],
    //             'notas' => $validatedData['notas'],
    //             'fecha_registro' => now(),
    //         ]);

    //         // Log del nuevo registro creado
    //         Log::info('Nuevo registro creado:', $nuevoRegistro->toArray());

    //         // Si el estado es 'TRANSFERIDO', actualizar el propietario
    //         $estado = EstadoRegistro::find($validatedData['estado_id']);
    //         if ($estado->nombre === 'TRANSFERIDO') {
    //             if ($request->nuevo_propietario_id) {
    //                 $mascota->propietario_id = $request->nuevo_propietario_id;
    //                 $mascota->save();
    //                 // Log de la transferencia
    //                 Log::info('Mascota transferida al nuevo propietario:', ['mascota_id' => $mascota->id, 'nuevo_propietario_id' => $request->nuevo_propietario_id]);
    //             } else {
    //                 // Si no se proporcionó un nuevo propietario, lanzar una excepción
    //                 throw new \Exception('Debe seleccionar un nuevo propietario al transferir la mascota.');
    //             }
    //         }

    //         DB::commit();

    //         // Redirigir al usuario a su lista de mascotas
    //         return redirect()->route('animales.index')
    //             ->with('success', 'El estado de tu mascota se actualizó exitosamente.');

    //     } catch (ValidationException $e) {
    //         // Log de los errores de validación
    //         Log::error('Errores de validación:', $e->errors());
    //         return back()->withErrors($e->errors())->withInput();
    //     } catch (\Exception $e) {
    //         DB::rollBack();
    //         // Log del error general
    //         Log::error('Error al actualizar el estado:', ['message' => $e->getMessage(), 'trace' => $e->getTraceAsString()]);
    //         return back()->with('error', 'Ocurrió un error al actualizar el estado de la mascota. Por favor, inténtalo de nuevo.')
    //             ->withInput();
    //     }
    // }

    public function buscarPorDni(Request $request)
    {
        $dni = $request->query('dni');
        $propietario = Propietario::where('dni', $dni)->first();

        if ($propietario) {
            return response()->json([
                'exists' => true,
                'id' => $propietario->id,
                'nombre' => $propietario->nombres,
                'apellidos' => $propietario->apellidos
            ]);
        } else {
            return response()->json([
                'exists' => false
            ]);
        }
    }


}
