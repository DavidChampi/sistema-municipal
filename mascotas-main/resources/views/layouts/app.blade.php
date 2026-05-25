<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    <title>{{ config('app.name', 'PetCare San Jerónimo') }}</title>

    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.bunny.net">
    <link href="https://fonts.bunny.net/css?family=figtree:400,500,600&display=swap" rel="stylesheet" />

    <!-- Scripts -->
    @vite(['resources/css/app.css', 'resources/js/app.js'])

    <!-- Custom Styles -->
    <style>
        :root {
            --color-primary: #3484A5;
            --color-secondary: #2CA792;
            --color-accent: #F0C84F;
            --color-background: #F0F4F8;
            --color-text: #333333;
        }

        body {
            font-family: 'Figtree', sans-serif;
            color: var(--color-text);
            background: transparent;
            position: relative;
            z-index: 1;
        }

        .navbar {
            background-color: var(--color-primary);
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .navbar-brand {
            font-weight: bold;
            color: white !important;
            font-size: 1.5rem;
            transition: color 0.3s ease;
        }

        .navbar-brand:hover {
            color: var(--color-accent) !important;
        }

        .nav-link {
            color: white !important;
            transition: color 0.3s ease, transform 0.3s ease;
            font-weight: 500;
        }

        .nav-link:hover {
            color: var(--color-accent) !important;
            transform: translateY(-2px);
        }

        .btn-primary {
            background-color: var(--color-secondary);
            border-color: var(--color-secondary);
            transition: all 0.3s ease;
        }

        .btn-primary:hover {
            background-color: var(--color-primary);
            border-color: var(--color-primary);
            transform: translateY(-2px);
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }

        .card {
            border-radius: 15px;
            overflow: hidden;
            transition: transform 0.3s ease, box-shadow 0.3s ease;
            background-color: white;
        }

        .card:hover {
            transform: translateY(-5px);
            box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
        }

        .footer {
            background-color: var(--color-primary);
            color: white;
            padding: 2rem 0;
        }

        .page-header {
            background-color: rgba(255, 255, 255, 0.8);
            border-bottom: 1px solid #e5e7eb;
            margin-bottom: 2rem;
        }

        .page-title {
            font-size: 1.5rem;
            color: var(--color-primary);
            font-weight: 600;
        }

        .main-content {
            min-height: calc(100vh - 64px - 80px);
            /* Adjust based on navbar and footer height */
            padding: 2rem 0;
        }

        @media (max-width: 640px) {
            .navbar-brand {
                font-size: 1.2rem;
            }

            .main-content {
                padding: 1rem 0;
            }
        }
        .slideshow {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: -1;
        }

        .slideshow div {
            position: absolute;
            width: 100%;
            height: 100%;
            background-size: cover;
            background-position: center;
            opacity: 0;
            animation: slideshow 15s infinite;
        }

        .slideshow div:nth-child(1) {
            background-image: url('{{ asset('images/slides/Fondo1.jpg') }}');
            animation-delay: 0s;
        }

        .slideshow div:nth-child(2) {
            background-image: url('{{ asset('images/slides/Fondo2.jpg') }}');
            animation-delay: 5s;
        }

        .slideshow div:nth-child(3) {
            background-image: url('{{ asset('images/slides/Fondo3.jpg') }}');
            animation-delay: 10s;
        }
        .slideshow div:nth-child(4) {
            background-image: url('{{ asset('images/slides/Fondo4.jpg') }}');
            animation-delay: 15s;
        }
        .slideshow div:nth-child(5) {
            background-image: url('{{ asset('images/slides/Fondo5.jpg') }}');
            animation-delay: 20s;
        }
        .slideshow div:nth-child(6) {
            background-image: url('{{ asset('images/slides/Fondo6.jpg') }}');
            animation-delay: 25s;
        }
        .slideshow div:nth-child(7) {
            background-image: url('{{ asset('images/slides/Fondo7.jpg') }}');
            animation-delay: 30s;
        }
        .slideshow div:nth-child(8) {
            background-image: url('{{ asset('images/slides/Fondo8.jpg') }}');
            animation-delay: 35s;
        }
        .slideshow div:nth-child(9) {
            background-image: url('{{ asset('images/slides/Fondo9.jpg') }}');
            animation-delay: 40s;
        }
        .slideshow div:nth-child(10) {
            background-image: url('{{ asset('images/slides/Fondo10.jpg') }}');
            animation-delay: 45s;
        }

        @keyframes slideshow {
            0% { opacity: 0; }
            20% { opacity: 1; }
            40% { opacity: 1; }
            60% { opacity: 0; }
            100% { opacity: 0; }
        }

    </style>
</head>

<body class="font-sans antialiased">
    <div class="slideshow">
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
    </div>
    <div class="min-h-screen">
        <!-- Navegacion para admin o para propietario segun se autentica -->
        @if (Auth::guard('web')->check())
            @include('layouts.navigation')
        @elseif (Auth::guard('admin')->check())
            @include('layouts.navigation_admin')
        @endif


        <!-- Page Heading -->
        @if (isset($header))
            <header class="page-header">
                <div class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
                    <h1 class="page-title">{{ $header }}</h1>
                </div>
            </header>
        @endif

        <!-- Page Content -->
        <main class="main-content">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {{ $slot }}
            </div>
        </main>

        <!-- Footer -->
        <footer class="footer">
            <div class="container mx-auto text-center">
                <p>&copy; 2024 Registro de Animales de Compañía San Jeronimo. Todos los derechos reservados.</p>
                <p>Desarrollado por la Oficina de Tecnologias de la Informacion.</p>
                <div class="mt-2">
                    <a href="#" class="text-white hover:text-gray-300 mx-2">Politica de Privacidad</a>
                    <a href="#" class="text-white hover:text-gray-300 mx-2">Terminos de Servicio</a>
                    <a href="#" class="text-white hover:text-gray-300 mx-2">Contacto</a>
                </div>
            </div>
        </footer>
    </div>
</body>

</html>
