<x-app-layout>
    <x-slot name="header">
        <h1 class="font-bold text-3xl text-primary leading-tight">
            {{ __('Bienvenido a tu Registro de Mascotas,') }} <span class="text-secondary">{{ Auth::user()->nombres }}</span> 🐾
        </h1>
    </x-slot>

    <div class="py-12 ">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <section class="mb-12 bg-white bg-opacity-60 rounded-lg shadow-xl p-8">
                <h2 class="text-4xl font-extrabold mb-8 text-primary text-center">
                    <span class="inline-block transform hover:scale-110 transition-transform duration-300 border-b-4 border-secondary pb-2">
                        🐾 Mis Compañeros Peludos 🐾
                    </span>
                </h2>
                <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    @php
                        $statusColors = [
                            'ACTIVO' => 'bg-green-400',
                            'INACTIVO' => 'bg-yellow-400',
                            'FALLECIDO' => 'bg-gray-400',
                        ];
                        $sizeClasses = [
                            'row-span-1 col-span-1',
                            'row-span-2 col-span-1',
                            'row-span-1 col-span-2',
                            'row-span-2 col-span-2',
                        ];
                    @endphp
                    @forelse ($mascotas->shuffle() as $mascota)
                        @php
                            $statusColorClass = $statusColors[$mascota->ultimoRegistro->estado->nombre] ?? 'bg-blue-400';
                            $isDeceased = $mascota->ultimoRegistro->estado->nombre == 'FALLECIDO';
                            $randomSize = $sizeClasses[array_rand($sizeClasses)];
                        @endphp
                        <div class="{{ $randomSize }} relative group" x-data="petCard({{ $mascota->id }})">
                            <div class="bg-white rounded-lg overflow-hidden shadow-lg transform group-hover:scale-105 transition-all duration-300 h-full">
                                <div class="relative w-full h-full">
                                    @if ($mascota->foto)
                                        <img src="{{ $mascota->foto }}" alt="{{ $mascota->nombre }}" class="w-full h-full object-cover @if($isDeceased) filter grayscale @endif">
                                    @else
                                        <div class="w-full h-full bg-secondary flex items-center justify-center">
                                            <svg class="w-1/2 h-1/2 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"></path>
                                            </svg>
                                        </div>
                                    @endif
                                    <div class="absolute inset-0 bg-black bg-opacity-40 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        <h3 class="text-xl font-semibold text-white mb-2">{{ $mascota->nombre }}</h3>
                                        <p class="text-white text-sm">{{ $mascota->especie->nombre }} - {{ $mascota->raza->nombre }}</p>
                                        <button @click="showModal = true" class="mt-4 px-4 py-2 bg-secondary text-white rounded-full hover:bg-primary transition-colors duration-300">
                                            Ver detalles
                                        </button>
                                    </div>
                                </div>
                                <div class="absolute top-2 right-2">
                                    <span class="px-2 py-1 text-xs font-bold text-white rounded-full {{ $statusColorClass }}">
                                        {{ $mascota->ultimoRegistro->estado->nombre }}
                                    </span>
                                </div>
                            </div>


                            <div x-show="showModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" @click.away="showModal = false">
                                <div id="modalContent{{ $mascota->id }}" class="bg-white p-8 rounded-lg max-w-2xl w-full mx-4 relative" @click.stop>
                                    <button @click="showModal = false" class="absolute top-4 right-4 text-gray-500 hover:text-gray-700">
                                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                    </button>

                                    <div class="bg-gradient-to-r from-primary to-secondary text-white p-4 rounded-t-lg">
                                        <div class="flex items-center justify-between">
                                            <img src="{{ asset('images/EscudoSJ.png') }}" alt="Logo de San Jerónimo" class="h-16">
                                            <div class="text-right">
                                                <h3 class="text-xl font-bold text-[#3484A5]">Municipalidad Distrital de San Jerónimo</h3>
                                                <p class="text-sm text-[#3484A5]">Gerencia de Gestión Ambiental</p>
                                                <p class="text-sm text-[#3484A5]">Unidad de Zoonosis y Tenencia Responsable</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div class="border-4 border-secondary rounded-b-lg p-4">
                                        <h4 class="text-2xl font-bold mb-4 text-primary text-center">Cartilla de Identificación de Mascota</h4>

                                        <div class="flex flex-col md:flex-row">
                                            <div class="md:w-1/3 pr-4">
                                                @if ($mascota->foto)
                                                    <img src="{{ $mascota->foto }}" alt="{{ $mascota->nombre }}" class="w-full h-48 object-cover rounded-lg shadow-lg @if($isDeceased) filter grayscale @endif">
                                                @else
                                                    <div class="w-full h-48 bg-gray-300 flex items-center justify-center rounded-lg shadow-lg">
                                                        <svg class="w-24 h-24 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                                                            <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"></path>
                                                        </svg>
                                                    </div>
                                                @endif
                                                <p class="text-center mt-2 font-bold text-primary"> {{ $mascota->diaco_no }}</p>
                                            </div>
                                            <div class="md:w-2/3 mt-4 md:mt-0">
                                                <h5 class="text-xl font-bold mb-2 text-primary">Información de la Mascota</h5>
                                                <div class="grid grid-cols-2 gap-2">
                                                    <p><strong class="text-secondary">Nombre:</strong> {{ $mascota->nombre }}</p>
                                                    <p><strong class="text-secondary">Especie:</strong> {{ $mascota->especie->nombre }}</p>
                                                    <p><strong class="text-secondary">Sexo:</strong> {{ $mascota->sexo->nombre }}</p>
                                                    <p><strong class="text-secondary">Edad:</strong> {{ $mascota->edad }}</p>
                                                    <p><strong class="text-secondary">Fecha de Nacimiento:</strong> {{ $mascota->fecha_nacimiento}}</p>
                                                    <p><strong class="text-secondary">Fecha de Inscripción:</strong> {{ $mascota->fecha_registro }}</p>
                                                    <p class="col-span-2"><strong class="text-secondary">Dirección:</strong> {{ $mascota->direccion }}</p>
                                                    <p class="col-span-2"><strong class="text-secondary">Estado:</strong> <span class="px-2 py-1 rounded-full text-white {{ $statusColorClass }}">{{ $mascota->ultimoRegistro->estado->nombre }}</span></p>
                                                </div>
                                            </div>
                                        </div>

                                        <div class="mt-6 border-t-2 border-gray-200 pt-4">
                                            <h5 class="text-xl font-bold mb-2 text-primary">Información del Propietario</h5>
                                            <div class="grid grid-cols-2 gap-2">
                                                <p><strong class="text-secondary">Nombre:</strong> {{ $mascota->propietario->nombres }}</p>
                                                <p><strong class="text-secondary">Apellido:</strong> {{ $mascota->propietario->apellidos }}</p>
                                                <p><strong class="text-secondary">DNI:</strong> {{ $mascota->propietario->dni }}</p>
                                                <p><strong class="text-secondary">Nº de Celular:</strong> {{ $mascota->propietario->celular }}</p>
                                                <p class="col-span-2"><strong class="text-secondary">Dirección:</strong> {{ $mascota->propietario->direccion }}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div class="mt-6 flex justify-between">
                                        <button @click="showModal = false" class="bg-secondary text-white px-6 py-2 rounded-full hover:bg-primary transition-colors duration-300">
                                            Cerrar
                                        </button>
                                        <button @click="exportToPDF({{ $mascota->id }})" class="bg-green-500 text-white px-6 py-2 rounded-full hover:bg-green-600 transition-colors duration-300">
                                            Exportar a PDF
                                        </button>
                                    </div>
                                </div>
                            </div>

                        </div>
                    @empty
                        <div class="col-span-full">
                            <p class="text-gray-500 text-center text-xl">No tienes mascotas registradas aún. ¡Agrega tu primer amigo peludo!</p>
                        </div>
                    @endforelse

                    <!-- Agregar Nuevo Amigo -->
                    <div class="row-span-1 col-span-1 flex items-center justify-center">
                        <a href="{{ route('animales.create') }}" class="block w-full h-full">
                            <div class="bg-white rounded-lg shadow-lg overflow-hidden border-2 border-dashed border-secondary flex items-center justify-center w-full h-full hover:bg-gray-50 transition-all duration-300">
                                <div class="text-center p-6">
                                    <svg class="w-16 h-16 text-secondary mx-auto mb-2 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                                    </svg>
                                    <p class="text-secondary font-bold text-lg">Agregar Nuevo Amigo</p>
                                </div>
                            </div>
                        </a>
                    </div>
                </div>
            </section>
        </div>
    </div>
</x-app-layout>

<style>
    .filter.grayscale {
        filter: grayscale(100%);
    }
    @keyframes float {
        0% { transform: translateY(0px); }
        50% { transform: translateY(-10px); }
        100% { transform: translateY(0px); }
    }
    .animate-float {
        animation: float 3s ease-in-out infinite;
    }
</style>

<script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
<script>
    document.addEventListener('alpine:init', () => {
    Alpine.data('petCard', (mascotaId) => ({
        showModal: false,
        toggleModal() {
            this.showModal = !this.showModal;
        },
        exportToPDF(mascotaId) {
            const element = document.getElementById(`modalContent${mascotaId}`);
            const opt = {
                margin: 10,
                filename: `cartilla_mascota_${mascotaId}.pdf`,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: {
                    scale: 2,
                    useCORS: true,
                    logging: true,
                    onclone: function(clonedDoc) {
                        const modalContent = clonedDoc.getElementById(`modalContent${mascotaId}`);

                        // Ajustar estilos para la versión PDF
                        modalContent.style.width = '210mm'; // Ancho A4
                        modalContent.style.height = 'auto';
                        modalContent.style.padding = '20px';

                        // Remover completamente los botones del clon
                        const buttonsContainer = modalContent.querySelector('.mt-6.flex.justify-between');
                        if (buttonsContainer) {
                            buttonsContainer.remove();
                        }

                        // También remover el botón de cerrar en la esquina superior derecha
                        const closeButton = modalContent.querySelector('button[class*="absolute top-4 right-4"]');
                        if (closeButton) {
                            closeButton.remove();
                        }

                        // Asegurar que las imágenes se rendericen correctamente
                        const images = modalContent.getElementsByTagName('img');
                        Array.from(images).forEach(img => {
                            img.crossOrigin = "Anonymous";
                            img.style.maxWidth = '100%';
                            img.style.height = 'auto';
                        });
                    }
                },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
            };

            // Mostrar un indicador de carga
            const loadingIndicator = document.createElement('div');
            loadingIndicator.innerHTML = 'Generando PDF, por favor espere...';
            loadingIndicator.style.position = 'fixed';
            loadingIndicator.style.top = '50%';
            loadingIndicator.style.left = '50%';
            loadingIndicator.style.transform = 'translate(-50%, -50%)';
            loadingIndicator.style.padding = '20px';
            loadingIndicator.style.background = 'rgba(0,0,0,0.7)';
            loadingIndicator.style.color = 'white';
            loadingIndicator.style.borderRadius = '10px';
            loadingIndicator.style.zIndex = '9999';
            document.body.appendChild(loadingIndicator);

            // Generar el PDF
            html2pdf().set(opt).from(element).save().then(() => {
                document.body.removeChild(loadingIndicator);
            }).catch(err => {
                console.error('Error al generar el PDF:', err);
                alert('Hubo un error al generar el PDF. Por favor, inténtelo de nuevo.');
                document.body.removeChild(loadingIndicator);
            });
        }
    }));
});
</script>
