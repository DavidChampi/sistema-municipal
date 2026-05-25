<x-app-layout>
    <x-slot name="header">
        <h2 class="font-semibold text-xl text-gray-800 leading-tight">
            {{ __('Editar Propietario') }} - {{ $propietario->nombres }} {{ $propietario->apellidos }}
        </h2>
    </x-slot>

    <div class="container py-8 mx-auto px-4 sm:px-6 lg:px-8">
        <form action="{{ route('propietarios.update', $propietario->id) }}" method="POST">
            @csrf
            @method('PUT')

            <!-- Celular -->
            <div class="mb-4">
                <label for="celular" class="block text-gray-700 font-bold">Celular</label>
                <input type="text" name="celular" id="celular" value="{{ old('celular', $propietario->celular) }}" class="form-input mt-1 block w-full">
                @error('celular')
                    <p class="text-red-500 text-xs mt-1">{{ $message }}</p>
                @enderror
            </div>

            <!-- Profesión -->
            <div class="mb-4">
                <label for="profesion" class="block text-gray-700 font-bold">Profesión</label>
                <input type="text" name="profesion" id="profesion" value="{{ old('profesion', $propietario->profesion) }}" class="form-input mt-1 block w-full">
                @error('profesion')
                    <p class="text-red-500 text-xs mt-1">{{ $message }}</p>
                @enderror
            </div>

            <!-- Dirección -->
            <div class="mb-4">
                <label for="direccion" class="block text-gray-700 font-bold">Dirección</label>
                <input type="text" name="direccion" id="direccion" value="{{ old('direccion', $propietario->direccion) }}" class="form-input mt-1 block w-full">
                @error('direccion')
                    <p class="text-red-500 text-xs mt-1">{{ $message }}</p>
                @enderror
            </div>

            <!-- Email -->
            <div class="mb-4">
                <label for="email" class="block text-gray-700 font-bold">Email</label>
                <input type="email" name="email" id="email" value="{{ old('email', $propietario->email) }}" class="form-input mt-1 block w-full">
                @error('email')
                    <p class="text-red-500 text-xs mt-1">{{ $message }}</p>
                @enderror
            </div>

            <!-- Password -->
            <div class="mb-4">
                <label for="password" class="block text-gray-700 font-bold">Contraseña (solo si desea cambiarla)</label>
                <input type="password" name="password" id="password" class="form-input mt-1 block w-full">
                @error('password')
                    <p class="text-red-500 text-xs mt-1">{{ $message }}</p>
                @enderror
            </div>

            <!-- Botón para guardar cambios -->
            <div class="flex justify-end">
                <button type="submit" class="bg-[#3484A5] text-white py-2 px-4 rounded-lg font-bold hover:bg-[#2CA792] transition-colors duration-300">
                    Guardar Cambios
                </button>
            </div>
        </form>
    </div>
</x-app-layout>
