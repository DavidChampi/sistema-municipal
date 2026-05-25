<?php

namespace App\Http\Controllers\propietario;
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


class AnimalPropietarioController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $propietario = Auth::user();
        $mascotas = $propietario->animales()->get();
        return view('propietario.lista-mascotas', compact('mascotas'));
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $especies = Especie::all();
        $razas = Raza::all();
        $sexos = Sexo::all();
        $formas_obtencion = FormaObtencion::all();
        $razones_tenencia = RazonTenencia::all();
        $tipos_identificacion = TipoIdentificacion::all();
        // Si deseas tener opciones predefinidas para tamaño
        $tamanios = ['Pequeño', 'Mediano', 'Grande', 'Extra Grande'];
        return view('propietario.create-mi-mascota', compact(
            'especies', 'razas', 'sexos',
            'formas_obtencion', 'razones_tenencia', 'tipos_identificacion', 'tamanios'
        ));
    }

    public function store(Request $request)
    {
        try {
            // Validar los datos del formulario
            $validatedData = $request->validate([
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
            $validatedData['propietario_id'] = Auth::user()->id;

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
            $estadoInactivo = EstadoRegistro::where('nombre', 'INACTIVO')->first();
            RegistroAnimal::create([
                'animal_id' => $animal->id,
                'fecha_registro' => now(),
                'estado_id' => $estadoInactivo->id,
                'notas' => 'Registro inicial'
            ]);

            // Redireccionar con un mensaje de éxito
            return redirect()->route('dashboard')->with('success', 'Mascota registrada exitosamente.');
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
        return view('propietario.show-mascota', compact('mascota'));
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

        return view('animales.edit', compact(
            'animal', 'propietarios', 'especies', 'razas', 'sexos',
            'formas_obtencion', 'razones_tenencia', 'tipos_identificacion', 'tamanios'
        ));
    }

    /**
     * Update the specified resource in storage.
     */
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
        return redirect()->route('animales.show', $animal->id)->with('success', 'Mascota actualizada exitosamente.');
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

    public function actualizarEstado(Request $request, Animal $mascota)
    {
        try {
            $validatedData = $request->validate([
                'estado_id' => 'required|exists:estados_registro,id',
                'notas' => 'nullable|string|max:255',
                'nuevo_propietario_id' => [
                    'nullable',
                    'exists:propietarios,id',
                    function($attribute, $value, $fail) use ($request) {
                        $estado = EstadoRegistro::find($request->estado_id);
                        if ($estado && $estado->nombre === 'TRANSFERIDO' && !$value) {
                            $fail('Debe seleccionar un nuevo propietario al transferir la mascota.');
                        }
                    }
                ],
            ]);
    
            DB::beginTransaction();
    
            // Crear un nuevo registro
            RegistroAnimal::create([
                'animal_id' => $mascota->id,
                'estado_id' => $validatedData['estado_id'],
                'notas' => $validatedData['notas'],
                'fecha_registro' => now(),
            ]);
    
            // Si el estado es 'TRANSFERIDO', actualizar el propietario
            $estado = EstadoRegistro::find($validatedData['estado_id']);
            if ($estado->nombre === 'TRANSFERIDO' && $request->nuevo_propietario_id) {
                $mascota->propietario_id = $request->nuevo_propietario_id;
                $mascota->save();
            }
    
            DB::commit();
    
            // Redirigir al usuario a su lista de mascotas
            return redirect()->route('animales.index')
                ->with('success', 'El estado de tu mascota se actualizó exitosamente.');
    
        } catch (ValidationException $e) {
            return back()->withErrors($e->errors())->withInput();
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Ocurrió un error al actualizar el estado de la mascota. Por favor, inténtalo de nuevo.')
                ->withInput();
        }
    }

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
