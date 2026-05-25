<x-app-layout>
    <x-slot name="header">
        <h2 class="font-semibold text-2xl text-white leading-tight bg-[#3484A5] p-4 rounded-lg shadow-md">
            {{ __('Actualizar Estado de Mi Mascota') }}
        </h2>
    </x-slot>

    <div class="py-12 bg-gradient-to-br from-[#F0C84F] to-[#2CA792]">
        <div class="max-w-3xl mx-auto sm:px-6 lg:px-8">
            <div class="bg-white overflow-hidden shadow-lg sm:rounded-lg">
                <div class="p-8 bg-white border-b border-gray-200">
                    <form action="{{ route('animales.actualizarEstado', $mascota->id) }}" method="POST" class="space-y-6">
                        @csrf
                        @method('PATCH')
                        @if ($errors->any())
                            <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
                                <strong class="font-bold">¡Oops!</strong>
                                <span class="block sm:inline">Por favor corrige los siguientes errores:</span>
                                <ul class="list-disc list-inside">
                                    @foreach ($errors->all() as $error)
                                        <li>{{ $error }}</li>
                                    @endforeach
                                </ul>
                            </div>
                        @endif

                        <div class="mb-6">
                            <h3 class="text-lg font-medium text-[#3484A5]">Mascota: {{ $mascota->nombre }}</h3>
                            <p class="text-sm text-gray-600">ID: {{ $mascota->id }}</p>
                        </div>

                        <div class="mb-6">
                            <x-input-label for="estado_actual" :value="__('Estado Actual')" class="text-[#3484A5] font-semibold" />
                            <p class="mt-1 text-sm font-medium text-gray-800">{{ $mascota->ultimoRegistro->estado->nombre }}</p>
                        </div>

                        <div>
                            <x-input-label for="estado_id" :value="__('Nuevo Estado')" class="text-[#3484A5] font-semibold" />
                            <select id="estado_id" name="estado_id" class="block mt-1 w-full rounded-md shadow-sm border-[#2CA792]" required>
                                <option value="">Seleccione el nuevo estado</option>
                                @foreach ($estados as $estado)
                                    <option value="{{ $estado->id }}" {{ old('estado_id') == $estado->id ? 'selected' : '' }}>
                                        {{ $estado->nombre }}
                                    </option>
                                @endforeach
                            </select>
                            @error('estado_id')
                                <p class="text-red-500 text-xs mt-1">{{ $message }}</p>
                            @enderror
                        </div>
                        <!-- Campo para mostrar el nombre del nuevo propietario -->
                        <div id="nuevoPropietarioNombreDiv" class="hidden">
                            <x-input-label for="nuevo_propietario_nombre" :value="__('Nuevo Propietario')" class="text-[#3484A5] font-semibold" />
                            <input type="text" id="nuevo_propietario_nombre" name="nuevo_propietario_nombre" class="block mt-1 w-full rounded-md shadow-sm border-[#2CA792]" readonly>
                        </div>


                        <!-- Campo oculto para el ID del nuevo propietario -->
                        <input type="hidden" id="nuevo_propietario_id" name="nuevo_propietario_id" value="{{ old('nuevo_propietario_id') }}">

                        <!-- Modal para Transferencia -->
                        <div id="transferModal" class="fixed z-10 inset-0 overflow-y-auto hidden">
                            <div class="flex items-center justify-center min-h-screen">
                                <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
                                <div class="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all sm:max-w-lg sm:w-full z-50">
                                    <div class="px-4 pt-5 pb-4">
                                        <h3 class="text-lg leading-6 font-medium text-gray-900">Transferir Mascota</h3>
                                        <div class="mt-2">
                                            <label for="dni" class="block text-sm font-medium text-gray-700">DNI del Nuevo Propietario</label>
                                            <input type="text" id="dni" name="dni" class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm">
                                            <button type="button" id="searchDniBtn" class="mt-2 bg-[#2CA792] text-white px-4 py-2 rounded-md hover:bg-[#3484A5] transition-colors duration-300">Buscar</button>
                                            <div id="ownerInfo" class="mt-4"></div>
                                        </div>
                                    </div>
                                    <div class="px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                                        <button type="button" id="confirmTransferBtn" class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-[#2CA792] text-base font-medium text-white hover:bg-[#3484A5] sm:ml-3 sm:w-auto sm:text-sm hidden">
                                            Confirmar
                                        </button>
                                        <button type="button" id="closeModalBtn" class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-gray-300 text-base font-medium text-gray-700 hover:bg-gray-400 sm:ml-3 sm:w-auto sm:text-sm">
                                            Cerrar
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div>
                            <x-input-label for="notas" :value="__('Motivo del Cambio')" class="text-[#3484A5] font-semibold" />
                            <textarea id="notas" name="notas" rows="3" class="block mt-1 w-full rounded-md shadow-sm border-[#2CA792] focus:border-[#3484A5] focus:ring focus:ring-[#3484A5] focus:ring-opacity-50" placeholder="Explique brevemente el motivo del cambio de estado">{{ old('notas') }}</textarea>
                            @error('notas')
                                <p class="text-red-500 text-xs mt-1">{{ $message }}</p>
                            @enderror
                        </div>

                        <div class="flex items-center justify-end mt-6">
                            <a href="{{ route('animales.show', $mascota->id) }}" class="inline-flex items-center px-4 py-2 bg-gray-300 border border-transparent rounded-md font-semibold text-xs text-gray-700 uppercase tracking-widest hover:bg-gray-400 active:bg-gray-500 focus:outline-none focus:border-gray-500 focus:shadow-outline-gray transition ease-in-out duration-150 mr-3">
                                Cancelar
                            </a>
                            <x-primary-button class="ml-4 bg-[#2CA792] hover:bg-[#3484A5] focus:bg-[#3484A5] active:bg-[#F0C84F] transition ease-in-out duration-150">
                                {{ __('Actualizar Estado') }}
                            </x-primary-button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    </div>

    <!-- JavaScript -->
    <script>
    document.addEventListener('DOMContentLoaded', function() {
        const estadoSelect = document.getElementById('estado_id');
        const transferModal = document.getElementById('transferModal');
        const closeModalBtn = document.getElementById('closeModalBtn');
        const searchDniBtn = document.getElementById('searchDniBtn');
        const dniInput = document.getElementById('dni');
        const ownerInfoDiv = document.getElementById('ownerInfo');
        const nuevoPropietarioIdInput = document.getElementById('nuevo_propietario_id');
        const nuevoPropietarioNombreDiv = document.getElementById('nuevoPropietarioNombreDiv');
        const nuevoPropietarioNombreInput = document.getElementById('nuevo_propietario_nombre');

        estadoSelect.addEventListener('change', function() {
            const selectedOption = estadoSelect.options[estadoSelect.selectedIndex];
            if (selectedOption.text === 'TRANSFERIDO') {
                // Mostrar el modal
                transferModal.classList.remove('hidden');
            } else {
                // Ocultar el modal si estaba abierto
                transferModal.classList.add('hidden');
                // Limpiar el campo oculto
                nuevoPropietarioIdInput.value = '';
            }
        });

        confirmTransferBtn.addEventListener('click', function() {
        // Ocultar el modal
        transferModal.classList.add('hidden');
        // Limpiar información del propietario en el modal
        ownerInfoDiv.innerHTML = '';
        dniInput.value = '';
        // Ocultar el botón de confirmar
        confirmTransferBtn.classList.add('hidden');
        });

        closeModalBtn.addEventListener('click', function() {
            transferModal.classList.add('hidden');
            // Verificar si el usuario no ha seleccionado un nuevo propietario
            if (!nuevoPropietarioIdInput.value) {
                // El usuario está cancelando la transferencia
                // Limpiar el campo oculto y el nombre
                nuevoPropietarioIdInput.value = '';
                nuevoPropietarioNombreInput.value = '';
                nuevoPropietarioNombreDiv.classList.add('hidden');
                // Reiniciar el select de estado
                estadoSelect.value = '';
            }
            // Limpiar información del propietario
            ownerInfoDiv.innerHTML = '';
            dniInput.value = '';
            // Ocultar el botón de confirmar
            confirmTransferBtn.classList.add('hidden');
        });

        searchDniBtn.addEventListener('click', function() {
            const dni = dniInput.value.trim();
            if (dni !== '') {
                // Mostrar un loader o deshabilitar el botón mientras se realiza la búsqueda
                searchDniBtn.disabled = true;
                ownerInfoDiv.innerHTML = '<p>Buscando...</p>';

                // Hacer una petición AJAX al servidor para buscar al propietario
                fetch(`/mascotas/public/buscar-propietario?dni=${dni}`)
                    .then(response => response.json())
                    .then(data => {
                        if (data.exists) {
                            ownerInfoDiv.innerHTML = `
                                <p><strong>Nombre:</strong> ${data.nombre}</p>
                                <p><strong>Apellidos:</strong> ${data.apellidos}</p>
                            `;
                            // Guardar el ID del propietario en el campo oculto
                            nuevoPropietarioIdInput.value = data.id;
                            // Actualizar el campo en el formulario principal
                            nuevoPropietarioNombreInput.value = data.nombre;
                            nuevoPropietarioNombreDiv.classList.remove('hidden');
                        } else {
                            ownerInfoDiv.innerHTML = `<p class="text-red-500">El propietario no está registrado.</p>`;
                            // Limpiar el campo oculto y el nombre
                            nuevoPropietarioIdInput.value = '';
                            nuevoPropietarioNombreInput.value = '';
                            nuevoPropietarioNombreDiv.classList.add('hidden');
                        }
                        searchDniBtn.disabled = false;
                    })
                    .catch(error => {
                        console.error('Error:', error);
                        ownerInfoDiv.innerHTML = `<p class="text-red-500">Ocurrió un error al buscar el propietario.</p>`;
                        searchDniBtn.disabled = false;
                        // Limpiar el campo oculto y el nombre
                        nuevoPropietarioIdInput.value = '';
                        nuevoPropietarioNombreInput.value = '';
                        nuevoPropietarioNombreDiv.classList.add('hidden');
                    });
            } else {
                ownerInfoDiv.innerHTML = `<p class="text-red-500">Por favor, ingrese un DNI.</p>`;
            }
        });
    });
    </script>
</x-app-layout>
