<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">

        <title>{{ config('app.name', 'PetCare San Jerónimo') }}</title>

        <!-- Fonts -->
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=figtree:400,500,600&display=swap" rel="stylesheet" />

        <!-- Scripts -->
        @vite(['resources/css/app.css', 'resources/js/app.js'])

        <style>
            .bg-gradient {
                background: linear-gradient(135deg, #3484A5, #2CA792);
            }
            .shadow-custom {
                box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
            }
            .bg-image {
                background-image: url({{ asset('/images/FondoLog.jpg') }});
                background-size: cover;
                background-position: center;

            }
            .bg-transparent {

                background-color: rgb(255, 255, 255,0.5);

            }
            .bg-transparent-2 {

                background-color: rgb(255, 255, 255, 10);
                border-radius: 10px;

            }
            .bg-transparent-3 {

                margin-top: 25%;
                background-color: rgb(255, 255, 255, 0.8);
                border-radius: 10px;
            }


        </style>
    </head>
    <body class="font-sans text-gray-900 antialiased">
        <div class="min-h-screen flex flex-col justify-center items-center bg-image">
            <div class="absolute top-0 left-0 w-full h-2 bg-gradient"></div>

            <div class="text-center mb-8 bg-transparent-3">
                <a href="/" class="inline-block">
                    <x-application-logo class="w-80 h-auto fill-current text-[#3484A5]" />
                </a>
            </div>

            <div class="w-full sm:max-w-md px-8 py-6 bg-transparent shadow-custom rounded-lg border-t-4 border-[#F0C84F]">

                {{ $slot }}

                <div class="mt-6 text-center text-sm text-gray-500">
                    <p>&copy; {{ date('Y') }} Registro de animales de Compañía San Jerónimo. Todos los derechos reservados.</p>
                    <p>Desarrollado por la Oficina de Tecnologías de la Información.</p>
                </div>
            </div>

            <div class="mt-8 text-center">
                <a href="#" class="text-sm text-[#2CA792] hover:text-[#3484A5]">Términos de servicio</a>
                <span class="mx-2 text-gray-400">|</span>
                <a href="#" class="text-sm text-[#2CA792] hover:text-[#3484A5]">Política de privacidad</a>
            </div>
        </div>
    </body>
</html>
