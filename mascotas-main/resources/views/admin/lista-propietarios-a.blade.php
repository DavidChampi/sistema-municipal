<x-app-layout>
    <x-slot name="header">
        <h2 class="font-semibold text-xl text-gray-800 leading-tight">
            {{ __('Lista de propietarios') }}
        </h2>
    </x-slot>

    <!-- Lista de propietarios -->
    <div class="space-y-6 container mt-5">
        <!-- Encabezado y búsqueda -->
        <div class="flex justify-between items-center mb-4">
            <input
                type="text"
                id="searchPropietario"
                placeholder="Buscar propietario por nombre, apellidos, email o teléfono..."
                class="w-1/3 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                onkeyup="filtrarPropietarios()"
            >
        </div>
        
        <!-- Tabla de propietarios -->
            <table class="min-w-full bg-white bg-opacity-60 border border-gray-200 rounded-lg shadow-md" id="tablaPropietarios">
               

                <thead>
                    <tr class="bg-[#eff3f4] text-black bg-opacity-60 ">
                        <th class="px-4 py-2 text-center">Nombres</th>
                        <th class="px-4 py-2 text-center">Apellidos</th>
                        <th class="px-4 py-2 text-center">Email</th>
                        <th class="px-4 py-2 text-center">Teléfono</th>
                        <th class="px-4 py-2 text-center">Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($propietarios as $propietario)
                    <tr class="hover:bg-gray-100">
                        <td class="border px-4 py-2 text-center">{{ $propietario->nombres }}</td>
                        <td class="border px-4 py-2 text-center">{{ $propietario->apellidos }}</td>
                        <td class="border px-4 py-2 text-center">{{ $propietario->email }}</td>
                        <td class="border px-4 py-2 text-center">{{ $propietario->celular }}</td>
                        <td class="border px-4 py-2 text-center">
                            <button class="text-[#3484A5] border-2 border-[#3484A5] hover:text-white hover:bg-[#3484A5] font-bold py-1 px-3 rounded-lg transition-colors duration-300" onclick="mostrarModalPropietario({{ $propietario }})">Ver</button>
                        </td>
                    </tr>
                    @endforeach
                </tbody>
            </table>
       
    </div>

    <!-- Modal para mostrar los detalles del propietario -->
    <div id="detallePropietarioModal" class="fixed inset-0 bg-gray-500 bg-opacity-50 flex justify-center items-center hidden">
        <div class="bg-white rounded-lg shadow-lg w-96">
            <div class="bg-[#3484A5] text-white p-4 flex justify-between items-center">
                <h5 class="text-lg font-semibold">Detalles del Propietario</h5>
                <button type="button" class="text-white" onclick="cerrarModal()">×</button>
            </div>
            <div class="p-4">
                <ul class="space-y-2">
                    <li><strong>Nombres:</strong> <span id="nombrePropietario"></span></li>
                    <li><strong>Apellidos:</strong> <span id="apellidosPropietario"></span></li>
                    <li><strong>Email:</strong> <span id="emailPropietario"></span></li>
                    <li><strong>Teléfono:</strong> <span id="telefonoPropietario"></span></li>
                    <li><strong>DNI:</strong> <span id="dniPropietario"></span></li>
                    <li><strong>Profesion:</strong> <span id="profesionPropietario"></span></li>
                    <li><strong>Direccion:</strong> <span id="direccionPropietario"></span></li>
                </ul>
            </div>
            <div class="p-4 bg-gray-100 flex justify-end">
                <button type="button" class="bg-gray-300 text-gray-700 font-bold py-2 px-4 rounded-lg mr-2" onclick="cerrarModal()">Cerrar</button>
                <button class="text-[#3484A5] border-2 border-[#3484A5] hover:text-white hover:bg-[#3484A5] font-bold py-1 px-3 rounded-lg transition-colors duration-300">
                    <a href="{{ route('propietarios.edit', $propietario->id) }}" class="block">Editar</a>
                </button>
                            </div>
        </div>
    </div>

    <!-- Función para mostrar detalles en el modal -->
    <script>
        function mostrarModalPropietario(propietario) {
            document.getElementById('nombrePropietario').innerText = propietario.nombres;
            document.getElementById('apellidosPropietario').innerText = propietario.apellidos;
            document.getElementById('emailPropietario').innerText = propietario.email;
            document.getElementById('telefonoPropietario').innerText = propietario.celular;

            document.getElementById('dniPropietario').innerText = propietario.dni;
            document.getElementById('profesionPropietario').innerText = propietario.profesion;
            document.getElementById('direccionPropietario').innerText = propietario.direccion;


            document.getElementById('detallePropietarioModal').classList.remove('hidden');
        }

        function cerrarModal() {
            document.getElementById('detallePropietarioModal').classList.add('hidden');
        }

        // Función para filtrar la tabla de propietarios
        function filtrarPropietarios() {
            const input = document.getElementById('searchPropietario').value.toLowerCase();
            const tabla = document.getElementById('tablaPropietarios');
            const filas = tabla.getElementsByTagName('tr');

            for (let i = 1; i < filas.length; i++) {
                const columnas = filas[i].getElementsByTagName('td');
                let coincide = false;

                for (let j = 0; j < columnas.length - 1; j++) {
                    if (columnas[j].textContent.toLowerCase().includes(input)) {
                        coincide = true;
                        break;
                    }
                }

                filas[i].style.display = coincide ? '' : 'none';
            }
        }
    </script>
</x-app-layout>
