<x-app-layout>
    <x-slot name="header">
        <h2 class="font-semibold text-xl text-gray-800 leading-tight">
            {{ __('Editar Mascota') }} - {{ $animal->nombre }}
        </h2>
    </x-slot>

    <div class="container py-8 mx-auto px-4 sm:px-6 lg:px-8">
        <form action="{{ route('animales.update', $animal->id) }}" method="POST" enctype="multipart/form-data">
            @csrf
            @method('PUT')

            <!-- Propietario -->
            
            <div class="mb-4">
                <label for="propietario_id" class="block text-gray-700 font-bold">Propietario</label>
                <select id="propietario-id" name="propietario_id" class="block mt-1 w-full rounded-md shadow-sm border-gray-300 focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50">
                    <option value="">Seleccione al propietario</option>
                    @foreach($propietarios as $propietario)
                        <option value="{{ $propietario->id }}" {{ $propietario->id == old('propietario_id', $animal->propietario_id) ? 'selected' : '' }}>
                            {{ $propietario->nombres }}
                        </option>
                    @endforeach
                </select>
            </div>
            
            

            <!-- Nombre -->
            <div class="mb-4">
                <label for="nombre" class="block text-gray-700 font-bold">Nombre de la Mascota</label>
                <input type="text" name="nombre" id="nombre" value="{{ old('nombre', $animal->nombre) }}" class="form-input mt-1 block w-full">
            </div>

            <!-- Otros campos como especie, raza, sexo, etc. -->
 <!-- Especie -->
            <div class="mb-4">
                <label for="especie_id" class="block text-gray-700 font-bold">Especie</label>
                <select name="especie_id" id="especie_id" class="form-select mt-1 block w-full">
                    @foreach($especies as $especie)
                        <option value="{{ $especie->id }}" {{ $especie->id == old('especie_id', $animal->especie_id) ? 'selected' : '' }}>
                            {{ $especie->nombre }}
                        </option>
                    @endforeach
                </select>
                @error('especie_id')
                    <p class="text-red-500 text-xs mt-1">{{ $message }}</p>
                @enderror
            </div>

            <!-- Raza -->
            <div class="mb-4">
                <label for="raza_id" class="block text-gray-700 font-bold">Raza</label>
                <select name="raza_id" id="raza_id" class="form-select mt-1 block w-full">
                    @foreach($razas as $raza)
                        <option value="{{ $raza->id }}" {{ $raza->id == old('raza_id', $animal->raza_id) ? 'selected' : '' }}>
                            {{ $raza->nombre }}
                        </option>
                    @endforeach
                </select>
                @error('raza_id')
                    <p class="text-red-500 text-xs mt-1">{{ $message }}</p>
                @enderror
            </div>

            <!-- Fecha de Nacimiento -->
            <div class="mb-4">
                <label for="fecha_nacimiento" class="block text-gray-700 font-bold">Fecha de Nacimiento</label>
                <input type="date" name="fecha_nacimiento" id="fecha_nacimiento" value="{{ old('fecha_nacimiento', $animal->fecha_nacimiento) }}" class="form-input mt-1 block w-full">
                @error('fecha_nacimiento')
                    <p class="text-red-500 text-xs mt-1">{{ $message }}</p>
                @enderror
            </div>

            <!-- Sexo -->
            <div class="mb-4">
                <label for="sexo_id" class="block text-gray-700 font-bold">Sexo</label>
                <select name="sexo_id" id="sexo_id" class="form-select mt-1 block w-full">
                    @foreach($sexos as $sexo)
                        <option value="{{ $sexo->id }}" {{ $sexo->id == old('sexo_id', $animal->sexo_id) ? 'selected' : '' }}>
                            {{ $sexo->nombre }}
                        </option>
                    @endforeach
                </select>
                @error('sexo_id')
                    <p class="text-red-500 text-xs mt-1">{{ $message }}</p>
                @enderror
            </div>

            <!-- Color -->
            <div class="mb-4">
                <label for="color" class="block text-gray-700 font-bold">Color</label>
                <input type="text" name="color" id="color" value="{{ old('color', $animal->color) }}" class="form-input mt-1 block w-full">
                @error('color')
                    <p class="text-red-500 text-xs mt-1">{{ $message }}</p>
                @enderror
            </div>

            <!-- Tamaño -->
            <div class="mb-4">
                <label for="tamanio" class="block text-gray-700 font-bold">Tamaño</label>
                <select name="tamanio" id="tamanio" class="form-select mt-1 block w-full">
                    @foreach($tamanios as $tamanio)
                        <option value="{{ $tamanio }}" {{ $tamanio == old('tamanio', $animal->tamanio) ? 'selected' : '' }}>
                            {{ $tamanio }}
                        </option>
                    @endforeach
                </select>
                @error('tamanio')
                    <p class="text-red-500 text-xs mt-1">{{ $message }}</p>
                @enderror
            </div>

            <!-- Forma de Obtención -->
            <div class="mb-4">
                <label for="forma_obtencion_id" class="block text-gray-700 font-bold">Forma de Obtención</label>
                <select name="forma_obtencion_id" id="forma_obtencion_id" class="form-select mt-1 block w-full">
                    @foreach($formas_obtencion as $forma_obtencion)
                        <option value="{{ $forma_obtencion->id }}" {{ $forma_obtencion->id == old('forma_obtencion_id', $animal->forma_obtencion_id) ? 'selected' : '' }}>
                            {{ $forma_obtencion->nombre }}
                        </option>
                    @endforeach
                </select>
                @error('forma_obtencion_id')
                    <p class="text-red-500 text-xs mt-1">{{ $message }}</p>
                @enderror
            </div>

            <!-- Razón de Tenencia -->
            <div class="mb-4">
                <label for="razon_tenencia_id" class="block text-gray-700 font-bold">Razón de Tenencia</label>
                <select name="razon_tenencia_id" id="razon_tenencia_id" class="form-select mt-1 block w-full">
                    @foreach($razones_tenencia as $razon_tenencia)
                        <option value="{{ $razon_tenencia->id }}" {{ $razon_tenencia->id == old('razon_tenencia_id', $animal->razon_tenencia_id) ? 'selected' : '' }}>
                            {{ $razon_tenencia->nombre }}
                        </option>
                    @endforeach
                </select>
                @error('razon_tenencia_id')
                    <p class="text-red-500 text-xs mt-1">{{ $message }}</p>
                @enderror
            </div>

            <!-- Botón para enviar el formulario -->
            <div class="flex justify-end">
                <button type="submit" class="bg-[#3484A5] text-white py-2 px-4 rounded-lg font-bold hover:bg-[#2CA792] transition-colors duration-300">
                    Guardar Cambios
                </button>
            </div>
        </form>
    </div>
</x-app-layout>