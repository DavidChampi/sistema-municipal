<x-app-layout>
    <x-slot name="header">
        <h2 class="font-semibold text-xl text-gray-800 leading-tight">
            {{ __('Detalle de Mascota') }} - {{ $mascota->nombre }}
        </h2>
    </x-slot>

    <div class="container py-8 mx-auto px-4 sm:px-6 lg:px-8">
        <!-- Detalle de la mascota en una nota -->
        <section class="mb-12">
            <div class="bg-[#FFF7E8] border-l-4 border-[#3484A5] shadow-lg p-6 rounded-lg relative">
                <!-- Icono de "nota" -->
                <div class="absolute top-0 right-0 mt-2 mr-2">
                    <svg class="w-10 h-10 text-[#F0C84F]" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                        <path fill-rule="evenodd" d="M8 2a1 1 0 011 1v1h2V3a1 1 0 112 0v1h2a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2V3a1 1 0 011-1zM6 8v10h8V8H6zm6-2H8v1h4V6z" clip-rule="evenodd"></path>
                    </svg>
                </div>

                <div class="flex items-center space-x-8">
                    <!-- Foto de la mascota -->
                    <div class="w-32 h-32">
                        @if ($mascota->foto)
                            <img src="{{ asset($mascota->foto) }}" alt="{{ $mascota->nombre }}" class="w-full h-full object-cover rounded-full border-4 border-[#3484A5]">

                        @else
                            <div class="w-full h-full bg-[#F0C84F] flex items-center justify-center rounded-full border-4 border-[#3484A5]">
                                <svg class="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                    <path fill-rule="evenodd" d="M6.672 1.911a1 1 0 10-1.932.518l.259.966a1 1 0 001.932-.518l-.26-.966zM2.429 4.74a1 1 0 10-.517 1.932l.966.259a1 1 0 00.517-1.932l-.966-.26zm8.814-.569a1 1 0 00-1.415-1.414l-.707.707a1 1 0 101.415 1.415l.707-.708zm-7.071 7.072l.707-.707A1 1 0 003.465 9.12l-.708.707a1 1 0 001.415 1.415zm3.2-5.171a1 1 0 00-1.3 1.3l4 10a1 1 0 001.823.075l1.38-2.759 3.018 3.02a1 1 0 001.414-1.415l-3.019-3.02 2.76-1.379a1 1 0 00-.076-1.822l-10-4z" clip-rule="evenodd"></path>
                                </svg>
                            </div>
                        @endif
                    </div>

                    <!-- Información de la mascota -->
                    <div class="flex-1">
                        <h3 class="text-2xl font-bold text-[#3484A5] mb-2">{{ $mascota->nombre }}</h3>
                        <p class="text-lg text-gray-600 mb-4"><span class="font-semibold">Especie:</span> {{ $mascota->especie->nombre }}</p>
                        <p class="text-lg text-gray-600 mb-4"><span class="font-semibold">Raza:</span> {{ $mascota->raza->nombre }}</p>
                        <p class="text-lg text-gray-600 mb-4"><span class="font-semibold">Fecha de Nacimiento:</span> {{ $mascota->fecha_nacimiento }}</p>
                        <p class="text-lg text-gray-600 mb-4"><span class="font-semibold">Sexo:</span> {{ $mascota->sexo->nombre }}</p>
                        <p class="text-lg text-gray-600 mb-4"><span class="font-semibold">Esterilizado:</span> {{ $mascota->esterilizado ? 'Sí' : 'No' }}</p>
                    </div>
                </div>
            </div>
        </section>

        <!-- Último Registro en la nota -->
        <section class="mb-12">
            <div class="bg-[#E8F6F3] border-l-4 border-[#2CA792] shadow-lg p-6 rounded-lg relative">
                <h4 class="text-2xl font-bold text-[#2CA792] mb-4">Último Registro</h4>
                @if ($mascota->ultimoRegistro)
                    <p><span class="font-semibold">Estado:</span> {{ $mascota->ultimoRegistro->estado->nombre }}</p>
                    <p><span class="font-semibold">Fecha del Registro:</span> {{ $mascota->ultimoRegistro->fecha_registro }}</p>
                    <p><span class="font-semibold">Descripción:</span> {{ $mascota->ultimoRegistro->notas }}</p>
                @else
                    <p class="text-gray-500">No hay registros disponibles para esta mascota.</p>
                @endif
            </div>
        </section>

        {{-- <!--- Historial de vacunaciones
        <section class="mb-12">
            <div class="bg-[#F0F5FA] border-l-4 border-[#3484A5] shadow-lg p-6 rounded-lg">
                <h4 class="text-2xl font-bold text-[#3484A5] mb-4">Vacunaciones</h4>
                @if ($mascota->vacunaciones->isNotEmpty())
                    <ul class="list-disc pl-5">
                        @foreach ($mascota->vacunaciones as $vacunacion)
                            <li class="mb-2">
                                <p><span class="font-semibold">Vacuna:</span> {{ $vacunacion->nombre_vacuna }} - {{ $vacunacion->fecha_vacunacion }}</p>
                            </li>
                        @endforeach
                    </ul>
                @else
                    <p class="text-gray-500">No se han registrado vacunaciones para esta mascota.</p>
                @endif
            </div>
        </section>


        <div class="flex justify-end space-x-4 mt-8">
            <a href="{{ route('animales.edit', $mascota->id) }}" class="bg-[#3484A5] text-white py-2 px-4 rounded-lg font-bold hover:bg-[#2CA792] transition-colors duration-300">Editar Mascota</a>
            <form action="{{ route('animales.destroy', $mascota->id) }}" method="POST" onsubmit="return confirm('¿Estás seguro de que deseas eliminar esta mascota?');">
                @csrf
                @method('DELETE')
                <button type="submit" class="bg-red-500 text-white py-2 px-4 rounded-lg font-bold hover:bg-red-600 transition-colors duration-300">Eliminar Mascota</button>
            </form>
        </div>---> --}}

        <div class = "flex justify-center space-x-4 mt-8">

            <a href="{{ route('animales.cambiarEstado', $mascota->id )}}" class="bg-[#3484A5] text-white py-2 px-4 rounded-lg font-bold hover:bg-[#2CA792] transition-colors duration-300">Cambiar Estado de Mi Mascota</a>

        </div>
    </div>
</x-app-layout>
