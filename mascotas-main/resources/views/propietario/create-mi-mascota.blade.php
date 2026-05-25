<x-app-layout>
    <x-slot name="header">
        <h2 class="font-semibold text-2xl text-white leading-tight bg-[#3484A5] p-4 rounded-lg shadow-md">
            {{ __('Pre-Registrar Mi Mascota') }}
        </h2>
    </x-slot>


                <div class="p-6 bg-white border-b border-gray-200 bg-opacity-60">
                    <form id="mascotaForm" action="{{ route('animales.store') }}" method="POST"
                        enctype="multipart/form-data" class="space-y-6">
                        @csrf
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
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
                </div>




    <script>
        function compressImage(file) {
            return new Promise((resolve) => {
                const reader = new FileReader();
                reader.onload = function(e) {
                    const img = new Image();
                    img.onload = function() {
                        const canvas = document.createElement('canvas');
                        let width = img.width;
                        let height = img.height;

                        // Mantener aspect ratio pero reducir dimensiones si son muy grandes
                        if (width > 1920) {
                            height = Math.round((1920 * height) / width);
                            width = 1920;
                        }

                        canvas.width = width;
                        canvas.height = height;

                        const ctx = canvas.getContext('2d');
                        ctx.drawImage(img, 0, 0, width, height);

                        // Ajustar calidad de compresión
                        canvas.toBlob((blob) => {
                            resolve(blob);
                        }, 'image/jpeg', 0.7); // Calidad 0.7 (70%)
                    };
                    img.src = e.target.result;
                };
                reader.readAsDataURL(file);
            });
        }

        document.addEventListener('DOMContentLoaded', function() {

            const imageInput = document.querySelector('input[type="file"]');

            imageInput.addEventListener('change', async function(e) {
                const file = e.target.files[0];
                if (!file) return;

                // Verificar si el archivo es una imagen
                if (!file.type.startsWith('image/')) {
                    alert('Por favor seleccione un archivo de imagen válido');
                    this.value = '';
                    return;
                }

                // Verificar tamaño (2MB = 2 * 1024 * 1024 bytes)
                if (file.size > 2 * 1024 * 1024) {
                    const compressedBlob = await compressImage(file);

                    // Crear nuevo archivo con la imagen comprimida
                    const compressedFile = new File([compressedBlob], file.name, {
                        type: 'image/jpeg',
                        lastModified: new Date().getTime()
                    });

                    // Reemplazar archivo en el input
                    const dataTransfer = new DataTransfer();
                    dataTransfer.items.add(compressedFile);
                    this.files = dataTransfer.files;
                }
            });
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
    </script>
</x-app-layout>
