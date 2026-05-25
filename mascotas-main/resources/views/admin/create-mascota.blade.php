<x-app-layout>
    <x-slot name="header">
        <h2 class="font-semibold text-xl text-gray-800 leading-tight">
            {{ __('Registrar una mascota') }}
        </h2>
    </x-slot>

    <div class="py-12 ">
        <div class="max-w-7xl mx-auto sm:px-6 lg:px-8">
               

               
                
                <div class="p-6 bg-white border-b border-gray-200 bg-opacity-60">
                                        <form id="mascotaForm" action="{{ route('animales_admin.store') }}" method="POST"
                        enctype="multipart/form-data" class="space-y-6">
                        @csrf
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                             <!-- Propietario -->
                             <div>
                                <x-input-label for="propietario_id" :value="('Propietario')" />
                                <select id="propietario_id" name="propietario_id" class="block mt-1 w-full rounded-md shadow-sm border-gray-300 focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50">
                                    <option value="">Seleccione al propietario</option>
                                    <!-- Aquí deberías cargar dinámicamente las especies desde tu base de datos -->
                                    @foreach($propietarios as $propietario)
                                        <option value="{{ $propietario->id }}">{{ $propietario->nombres }}</option>
                                    @endforeach

                                </select>
                            </div>
                            <!-- Nombre de la mascota -->
                            <div class="col-span-2 md:col-span-1">
                                <x-input-label for="nombre" :value="__('Nombre de la mascota')" class="text-[#3484A5] font-semibold" />
                                <x-text-input id="nombre"
                                    class="block mt-1 w-full border-[#2CA792] focus:border-[#3484A5] focus:ring focus:ring-[#3484A5] focus:ring-opacity-50"
                                    type="text" name="nombre" :value="old('nombre')" required autofocus />
                            </div>

                            <!-- Foto de la mascota -->
                            <div class="col-span-2 md:col-span-1">
                                <x-input-label for="foto" :value="__('Foto de la mascota')" class="text-[#3484A5] font-semibold" />
                                <!-- Descripcion de como tiene que ser la foto -->
                                <p class="text-[#3484A5] text-sm">La foto debe ser de frente y de cuerpo completo de la
                                    mascota.</p>

                                <input id="foto" name="foto" type="file"
                                    class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#F0C84F] file:text-white hover:file:bg-[#3484A5] transition duration-300 ease-in-out cursor-pointer"
                                    required />
                            </div>

                            <!-- Especie -->
                            <div>
                                <x-input-label for="especie_id" :value="__('Especie')"
                                    class="text-[#3484A5] font-semibold" />
                                <select id="especie_id" name="especie_id"
                                    class="block mt-1 w-full rounded-md shadow-sm border-[#2CA792] focus:border-[#3484A5] focus:ring focus:ring-[#3484A5] focus:ring-opacity-50">
                                    <option value="">Seleccione una especie</option>
                                    @foreach ($especies as $especie)
                                        <option value="{{ $especie->id }}">{{ $especie->nombre }}</option>
                                    @endforeach
                                </select>
                            </div>

                            <!-- Raza -->
                            <div>
                                <x-input-label for="raza_id" :value="__('Raza')" class="text-[#3484A5] font-semibold" />
                                <select id="raza_id" name="raza_id"
                                    class="block mt-1 w-full rounded-md shadow-sm border-[#2CA792] focus:border-[#3484A5] focus:ring focus:ring-[#3484A5] focus:ring-opacity-50">
                                    <option value="">Seleccione una raza</option>
                                </select>
                            </div>
                            <!-- Botón para agregar una nueva raza (fuera del formulario) -->
                            <div class="mt-4 flex justify-end">
                                <button type="button" onclick="openModal('modalNuevaRaza')" class="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-700">Agregar Nueva Raza</button>
                            </div>

                            <!-- Fecha de nacimiento -->
                            <div>
                                <x-input-label for="fecha_nacimiento" :value="__('Fecha de nacimiento')"
                                    class="text-[#3484A5] font-semibold" />
                                <x-text-input id="fecha_nacimiento"
                                    class="block mt-1 w-full border-[#2CA792] focus:border-[#3484A5] focus:ring focus:ring-[#3484A5] focus:ring-opacity-50"
                                    type="date" name="fecha_nacimiento" :value="old('fecha_nacimiento')" required />
                            </div>

                            <!-- Sexo -->
                            <div>
                                <x-input-label for="sexo_id" :value="__('Sexo')" class="text-[#3484A5] font-semibold" />
                                <select id="sexo_id" name="sexo_id"
                                    class="block mt-1 w-full rounded-md shadow-sm border-[#2CA792] focus:border-[#3484A5] focus:ring focus:ring-[#3484A5] focus:ring-opacity-50">
                                    <option value="">Seleccione el sexo</option>
                                    @foreach ($sexos as $sexo)
                                        <option value="{{ $sexo->id }}">{{ $sexo->nombre }}</option>
                                    @endforeach
                                </select>
                            </div>

                            <!-- Color -->
                            <div>
                                <x-input-label for="color" :value="__('Color')" class="text-[#3484A5] font-semibold" />
                                <x-text-input id="color"
                                    class="block mt-1 w-full border-[#2CA792] focus:border-[#3484A5] focus:ring focus:ring-[#3484A5] focus:ring-opacity-50"
                                    type="text" name="color" :value="old('color')" required />
                            </div>

                            <!-- Tamaño -->
                            <div>
                                <x-input-label for="tamanio" :value="__('Tamaño')" class="text-[#3484A5] font-semibold" />
                                <select id="tamanio" name="tamanio"
                                    class="block mt-1 w-full rounded-md shadow-sm border-[#2CA792] focus:border-[#3484A5] focus:ring focus:ring-[#3484A5] focus:ring-opacity-50">
                                    <option value="">Seleccione el tamaño</option>
                                    @foreach ($tamanios as $tamanio)
                                        <option value="{{ $tamanio }}">{{ $tamanio }}</option>
                                    @endforeach
                                </select>
                            </div>

                            <!-- Misma residencia -->
                            <div>
                                <x-input-label for="misma_residencia" :value="__('¿Vive en la misma residencia?')"
                                    class="text-[#3484A5] font-semibold" />
                                <select id="misma_residencia" name="misma_residencia"
                                    class="block mt-1 w-full rounded-md shadow-sm border-[#2CA792] focus:border-[#3484A5] focus:ring focus:ring-[#3484A5] focus:ring-opacity-50">
                                    <option value="1">Sí</option>
                                    <option value="0">No</option>
                                </select>
                            </div>

                            <!-- Direccion -->
                            <div id="direccion-container" class="col-span-2 hidden">
                                <x-input-label for="direccion" :value="__('Dirección')"
                                    class="text-[#3484A5] font-semibold" />
                                <x-text-input id="direccion"
                                    class="block mt-1 w-full border-[#2CA792] focus:border-[#3484A5] focus:ring focus:ring-[#3484A5] focus:ring-opacity-50"
                                    type="text" name="direccion" :value="old('direccion')" />
                            </div>

                            <!-- Esterilizado -->
                            <div>
                                <x-input-label for="esterilizado" :value="__('¿Está esterilizado?')"
                                    class="text-[#3484A5] font-semibold" />
                                <select id="esterilizado" name="esterilizado"
                                    class="block mt-1 w-full rounded-md shadow-sm border-[#2CA792] focus:border-[#3484A5] focus:ring focus:ring-[#3484A5] focus:ring-opacity-50">
                                    <option value="1">Sí</option>
                                    <option value="0">No</option>
                                </select>
                            </div>

                            <!-- Forma de obtención -->
                            <div>
                                <x-input-label for="forma_obtencion_id" :value="__('Forma de obtención')"
                                    class="text-[#3484A5] font-semibold" />
                                <select id="forma_obtencion_id" name="forma_obtencion_id"
                                    class="block mt-1 w-full rounded-md shadow-sm border-[#2CA792] focus:border-[#3484A5] focus:ring focus:ring-[#3484A5] focus:ring-opacity-50">
                                    <option value="">Seleccione la forma de obtención</option>
                                    @foreach ($formas_obtencion as $forma_obtencion)
                                        <option value="{{ $forma_obtencion->id }}">{{ $forma_obtencion->nombre }}
                                        </option>
                                    @endforeach
                                </select>
                            </div>

                            <!-- Razón de tenencia -->
                            <div>
                                <x-input-label for="razon_tenencia_id" :value="__('Razón de tenencia')"
                                    class="text-[#3484A5] font-semibold" />
                                <select id="razon_tenencia_id" name="razon_tenencia_id"
                                    class="block mt-1 w-full rounded-md shadow-sm border-[#2CA792] focus:border-[#3484A5] focus:ring focus:ring-[#3484A5] focus:ring-opacity-50">
                                    <option value="">Seleccione la razón de tenencia</option>
                                    @foreach ($razones_tenencia as $razon_tenencia)
                                        <option value="{{ $razon_tenencia->id }}">{{ $razon_tenencia->nombre }}
                                        </option>
                                    @endforeach
                                </select>
                            </div>

                            <!-- Tipo de identificación -->
                            <div>
                                <x-input-label for="tipo_identificacion_id" :value="__('Tipo de identificación')"
                                    class="text-[#3484A5] font-semibold" />
                                <select id="tipo_identificacion_id" name="tipo_identificacion_id"
                                    class="block mt-1 w-full rounded-md shadow-sm border-[#2CA792] focus:border-[#3484A5] focus:ring focus:ring-[#3484A5] focus:ring-opacity-50">
                                    <option value="">Seleccione el tipo de identificación</option>
                                    @foreach ($tipos_identificacion as $tipo_identificacion)
                                        <option value="{{ $tipo_identificacion->id }}">
                                            {{ $tipo_identificacion->nombre }}</option>
                                    @endforeach
                                </select>
                            </div>

                        </div>

                        <div class="flex items-center justify-end mt-8">
                            <x-primary-button
                                class="ml-4 bg-[#2CA792] hover:bg-[#3484A5] focus:bg-[#3484A5] active:bg-[#F0C84F] transition ease-in-out duration-150">
                                {{ __('Registrar Mascota') }}
                            </x-primary-button>
                        </div>
                    </form>
                     <!-- Modal para agregar una nueva raza -->
                <div id="modalNuevaRaza" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center hidden">
                    <div class="bg-white rounded-lg p-6 w-full max-w-md">
                        <h2 class="text-lg font-semibold mb-4">Agregar Nueva Raza</h2>
                        <form id="formNuevaRaza" action="{{ route('razas.store') }}" method="POST">
                            @csrf
                            <!-- Seleccionar especie -->
                            <div class="mb-4">
                                <x-input-label for="especie_id" :value="__('Especie')" />
                                <select id="especie_id" name="especie_id" class="block mt-1 w-full rounded-md shadow-sm border-gray-300 focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50">
                                    @foreach ($especies as $especie)
                                        <option value="{{ $especie->id }}">{{ $especie->nombre }}</option>
                                    @endforeach
                                </select>
                            </div>
                            <!-- Nombre de la nueva raza -->
                            <div class="mb-4">
                                <x-input-label for="nombre_raza" :value="__('Nombre de la Raza')" />
                                <input id="nombre_raza" name="nombre_raza" type="text" class="block mt-1 w-full rounded-md shadow-sm border-gray-300 focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50" required />
                            </div>
                            <!-- Botones del modal -->
                            <div class="flex justify-end">
                                <button type="button" onclick="closeModal('modalNuevaRaza')" class="bg-red-500 text-white px-4 py-2 rounded-lg mr-2">Cancelar</button>
                                <button type="submit" class="bg-green-500 text-white px-4 py-2 rounded-lg">Guardar</button>
                            </div>
                        </form>
                    </div>
                </div>
                </div>
            </div>
        
    </div>

    <script>
        document.addEventListener('DOMContentLoaded', function() {
            const migraRadio = document.getElementById('misma_residencia');
            const direccionContainer = document.getElementById('direccion-container');
            const especieSelect = document.getElementById('especie_id');
            const razaSelect = document.getElementById('raza_id');
            const razas = @json($razas->groupBy('especie_id'));

            migraRadio.addEventListener('change', function() {
                if (this.value === '0') {
                    direccionContainer.classList.remove('hidden');
                } else {
                    direccionContainer.classList.add('hidden');
                }
            });

            const form = document.getElementById('mascotaForm');

            form.addEventListener('submit', function(event) {
                const nombre = document.getElementById('nombre').value;
                const foto = document.getElementById('foto').value;
                const especie = document.getElementById('especie_id').value;
                const raza = document.getElementById('raza_id').value;
                const fechaNacimiento = document.getElementById('fecha_nacimiento').value;
                const sexo = document.getElementById('sexo_id').value;
                const color = document.getElementById('color').value;
                const tamanio = document.getElementById('tamanio').value;
                const mismaResidencia = document.getElementById('misma_residencia').value;
                const direccion = document.getElementById('direccion').value;
                const esterilizado = document.getElementById('esterilizado').value;
                const formaObtencion = document.getElementById('forma_obtencion_id').value;
                const razonTenencia = document.getElementById('razon_tenencia_id').value;
                const tipoIdentificacion = document.getElementById('tipo_identificacion_id').value;

                let valid = true;
                let errorMessage = '';

                if (!nombre) {
                    valid = false;
                    errorMessage += 'El nombre de la mascota es obligatorio.\n';
                }

                if (!foto) {
                    valid = false;
                    errorMessage += 'La foto de la mascota es obligatoria.\n';
                }

                if (!especie) {
                    valid = false;
                    errorMessage += 'La especie es obligatoria.\n';
                }

                if (!raza) {
                    valid = false;
                    errorMessage += 'La raza es obligatoria.\n';
                }

                if (!fechaNacimiento) {
                    valid = false;
                    errorMessage += 'La fecha de nacimiento es obligatoria.\n';
                } else {
                    const today = new Date().toISOString().split('T')[0];
                    if (fechaNacimiento >= today) {
                        valid = false;
                        errorMessage += 'La fecha de nacimiento debe ser menor a la fecha actual.\n';
                    }
                }

                if (!sexo) {
                    valid = false;
                    errorMessage += 'El sexo es obligatorio.\n';
                }

                if (!color) {
                    valid = false;
                    errorMessage += 'El color es obligatorio.\n';
                }

                if (!tamanio) {
                    valid = false;
                    errorMessage += 'El tamaño es obligatorio.\n';
                }

                if (mismaResidencia === '0' && !direccion) {
                    valid = false;
                    errorMessage += 'La dirección es obligatoria si no vive en la misma residencia.\n';
                }

                if (!esterilizado) {
                    valid = false;
                    errorMessage += 'Debe indicar si la mascota está esterilizada.\n';
                }

                if (!formaObtencion) {
                    valid = false;
                    errorMessage += 'La forma de obtención es obligatoria.\n';
                }

                if (!razonTenencia) {
                    valid = false;
                    errorMessage += 'La razón de tenencia es obligatoria.\n';
                }

                if (!tipoIdentificacion) {
                    valid = false;
                    errorMessage += 'El tipo de identificación es obligatorio.\n';
                }

                if (!valid) {
                    event.preventDefault();
                    alert(errorMessage);
                }
            });

            especieSelect.addEventListener('change', function() {
                const selectedEspecieId = this.value;
                razaSelect.innerHTML = '<option value="">Seleccione una raza</option>';

                if (selectedEspecieId && razas[selectedEspecieId]) {
                    razas[selectedEspecieId].forEach(raza => {
                        const option = document.createElement('option');
                        option.value = raza.id;
                        option.textContent = raza.nombre;
                        razaSelect.appendChild(option);
                    });
                }
            });
        });

        function openModal(modalId) {
            document.getElementById(modalId).classList.remove('hidden');
        }

        function closeModal(modalId) {
            document.getElementById(modalId).classList.add('hidden');
        }
    </script>
</x-app-layout>
 
