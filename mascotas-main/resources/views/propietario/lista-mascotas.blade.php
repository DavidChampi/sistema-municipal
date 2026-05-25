<x-app-layout>
    <x-slot name="header">
        <h2 class="font-semibold text-xl text-gray-800 leading-tight">
            {{ __('Mis Compañeros Peludos') }}
        </h2>
    </x-slot>

    <div class="container py-8 mx-auto px-4 sm:px-6 lg:px-8">
        <!-- Título principal -->
        <section class="mb-8 text-center">

        </section>

        <!-- Lista de mascotas -->
        <div class="space-y-6">
            @forelse ($mascotas as $mascota)
                <div class="bg-white shadow-md rounded-lg p-6 flex items-center justify-between transition-transform duration-300 hover:scale-105">
                    <!-- Imagen de la mascota -->
                    <div class="flex items-center space-x-6">
                        <div class="w-20 h-20">
                            @if ($mascota->foto)
                                <img src="{{ $mascota->foto }}" alt="{{ $mascota->nombre }}" class="w-full h-full object-cover rounded-full">
                            @else
                                <div class="w-full h-full bg-[#F0C84F] flex items-center justify-center rounded-full">
                                    <svg class="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                        <path fill-rule="evenodd" d="M6.672 1.911a1 1 0 10-1.932.518l.259.966a1 1 0 001.932-.518l-.26-.966zM2.429 4.74a1 1 0 10-.517 1.932l.966.259a1 1 0 00.517-1.932l-.966-.26zm8.814-.569a1 1 0 00-1.415-1.414l-.707.707a1 1 0 101.415 1.415l.707-.708zm-7.071 7.072l.707-.707A1 1 0 003.465 9.12l-.708.707a1 1 0 001.415 1.415zm3.2-5.171a1 1 0 00-1.3 1.3l4 10a1 1 0 001.823.075l1.38-2.759 3.018 3.02a1 1 0 001.414-1.415l-3.019-3.02 2.76-1.379a1 1 0 00-.076-1.822l-10-4z" clip-rule="evenodd"></path>
                                    </svg>
                                </div>
                            @endif
                        </div>

                        <!-- Información de la mascota -->
                        <div>
                            <h4 class="font-bold text-2xl text-[#3484A5]">{{ $mascota->nombre }}</h4>

                        </div>
                    </div>

                    <!-- Botones de acción -->
                    <div class="flex space-x-4">

                        <a href="{{ route('animales.show', $mascota->id) }}" class="text-[#3484A5] border-2 border-[#3484A5] hover:text-white hover:bg-[#3484A5] font-bold py-2 px-4 rounded-lg transition-colors duration-300">Ver Detalles</a>
                    </div>
                </div>
            @empty
                <div class="bg-white rounded-lg shadow-md p-6 text-center">
                    <p class="text-gray-500 text-lg">No tienes mascotas registradas.</p>
                </div>
            @endforelse
        </div>
    </div>
</x-app-layout>
