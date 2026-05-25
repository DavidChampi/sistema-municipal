<x-app-layout>
    <x-slot name="header">
        <!-- Espacio para el encabezado si es necesario -->
        <h2 class="font-semibold text-xl text-gray-800 leading-tight">
            {{ __('Lista mascotas inactivas') }}
        </h2>
    </x-slot>

    <!-- Lista de mascotas en tabla -->
    <div class="space-y-6">
        <div class="flex justify-between items-center mb-4">
            <input
                type="text"
                id="searchMascota"
                placeholder="Buscar mascota por nombre, propietario o raza..."
                class="w-1/3 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                onkeyup="filtrarMascotas()"
            >
        </div>

        <table class="min-w-full bg-white bg-opacity-70 border border-gray-300 rounded-lg shadow-md">
            <thead>
                <tr>
                    <th class="px-4 py-2 border-b-2 border-gray-200">Imagen</th>
                    <th class="px-4 py-2 border-b-2 border-gray-200">Nombre</th>
                    <th class="px-4 py-2 border-b-2 border-gray-200">Propietario</th>
                    <th class="px-4 py-2 border-b-2 border-gray-200">DNI</th>
                    <th class="px-4 py-2 border-b-2 border-gray-200">Acciones</th>
                </tr>
            </thead>
            <tbody id="mascotaList">
                @forelse ($animalesInactivos as $mascota)
                    <tr class="mascota-item transition-transform duration-300 hover:scale-105 text-center">
                        <!-- Imagen de la mascota -->
                        <td class="px-4 py-2 flex items-center justify-center">
                            <div class="w-20 h-20">
                                @if ($mascota->foto)
                                    <img src="{{ asset($mascota->foto) }}" alt="{{ $mascota->nombre }}" class="w-full h-full object-cover rounded-full">
                                @else
                                    <div class="w-full h-full bg-[#F0C84F] flex items-center justify-center rounded-full">
                                        <svg class="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                            <path fill-rule="evenodd" d="M6.672 1.911a1 1 0 10-1.932.518l.259.966a1 1 0 001.932-.518l-.26-.966zM2.429 4.74a1 1 0 10-.517 1.932l.966.259a1 1 0 00.517-1.932l-.966-.26zm8.814-.569a1 1 0 00-1.415-1.414l-.707.707a1 1 0 101.415 1.415l.707-.708zm-7.071 7.072l.707-.707A1 1 0 003.465 9.12l-.708.707a1 1 0 001.415 1.415zm3.2-5.171a1 1 0 00-1.3 1.3l4 10a1 1 0 001.823.075l1.38-2.759 3.018 3.02a1 1 0 001.414-1.415l-3.019-3.02 2.76-1.379a1 1 0 00-.076-1.822l-10-4z" clip-rule="evenodd"></path>
                                        </svg>
                                    </div>
                                @endif
                            </div>
                        </td>
                        

                        <!-- Información de la mascota -->
                        <td class="px-4 py-2 font-bold text-[#3484A5]">{{ $mascota->nombre }}</td>
                        <td class="px-4 py-2">{{ $mascota->nombre_propietario }}</td>
                        <td class="px-4 py-2">{{ $mascota->dni_propietario }}</td>

                        <!-- Botones de acción -->
                        <td class="px-4 py-2 text-center">
                            <div class="flex justify-center">
                                <button onclick="openModal('{{ $mascota->id }}')" class="text-[#3484A5] border-2 border-[#3484A5] hover:text-white hover:bg-[#3484A5] font-bold py-2 px-4 rounded-lg transition-colors duration-300 items-center">
                                    Ver Detalles
                                </button>
                            </div>
                        </td>
                        
                    </tr>

                    <!-- Modal -->
                    <div id="modalMascota{{ $mascota->id }}" class="hidden fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-center items-center">
                        <div class="bg-white rounded-lg overflow-hidden w-1/2">
                            <div class="bg-[#3484A5] text-white p-4 flex justify-between items-center">
                                <h5>Detalles de {{ $mascota->nombre }}</h5>
                                <button onclick="closeModal('{{ $mascota->id }}')" class="text-white text-2xl">&times;</button>
                            </div>
                            <div class="p-6 space-y-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <p><strong>Nombre:</strong> {{ $mascota->nombre }}</p>
                                    <p><strong>Propietario:</strong> {{ $mascota->nombre_propietario }} {{ $mascota->apellidos_propietario }}</p>
                                    <p><strong>DNI:</strong> {{ $mascota->dni_propietario }}</p>
                                    <p><strong>Raza:</strong> {{ $mascota->nombre_raza }}</p>
                                    <p><strong>Fecha de Nacimiento:</strong> {{ $mascota->fecha_nacimiento }}</p>
                                    <p><strong>Color:</strong> {{ $mascota->color }}</p>
                                </div>
                                <div>
                                    <p><strong>Forma de Obtención:</strong> {{ $mascota->forma_obtencion }}</p>
                                    <p><strong>Razón de Tenencia:</strong> {{ $mascota->razon_tenencia }}</p>
                                    <p><strong>Tipo de Identificación:</strong> {{ $mascota->tipo_identificacion }}</p>
                                    <p><strong>¿Misma residencia?:</strong> {{ $mascota->misma_residencia ? 'Sí' : 'No' }}</p>
                                    <p><strong>Direccion:</strong> {{ $mascota->direccion }}</p>
                                    <p><strong>Esterilizado:</strong> {{ $mascota->esterilizado ? 'Sí' : 'No' }}</p>
                                    <p><strong>Fecha de Registro:</strong> {{ $mascota->fecha_registro }}</p>
                                </div>
                            </div>
                            
                            <div class="p-4 flex justify-end space-x-2">
                                <form action="{{ route('admin.verificar', $mascota->id) }}" method="POST">
                                    @csrf
                                    @method('PATCH')
                                    <button type="submit" class="bg-green-500 text-white py-2 px-4 rounded-lg">Verificar y Activar</button>
                                </form>
                                <button onclick="closeModal('{{ $mascota->id }}')" class="bg-gray-500 text-white py-2 px-4 rounded-lg">Cerrar</button>
                            </div>
                        </div>
                    </div>
                @empty
                    <tr>
                        <td colspan="5" class="text-center py-4 text-gray-500">No tienes mascotas registradas.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>
    </div>

    <script>
        function filtrarMascotas() {
            let input = document.getElementById('searchMascota').value.toLowerCase();
            let mascotaItems = document.getElementsByClassName('mascota-item');

            for (let i = 0; i < mascotaItems.length; i++) {
                let nombreMascota = mascotaItems[i].getElementsByTagName('td')[1].textContent.toLowerCase();
                let propietarioMascota = mascotaItems[i].getElementsByTagName('td')[2].textContent.toLowerCase();
                let razaMascota = mascotaItems[i].getElementsByTagName('td')[3].textContent.toLowerCase();

                if (nombreMascota.includes(input) || propietarioMascota.includes(input) || razaMascota.includes(input)) {
                    mascotaItems[i].style.display = "";
                } else {
                    mascotaItems[i].style.display = "none";
                }
            }
        }

        function openModal(id) {
            document.getElementById('modalMascota' + id).classList.remove('hidden');
        }

        function closeModal(id) {
            document.getElementById('modalMascota' + id).classList.add('hidden');
        }
    </script>
</x-app-layout>
