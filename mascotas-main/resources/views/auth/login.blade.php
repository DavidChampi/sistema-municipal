<x-guest-layout>
    <!-- Estado de la sesión -->
    <x-auth-session-status class="mb-4" :status="session('status')" />
    <h2 class="text-3xl bg-transparent-3 font-semibold text-[#3484A5] mb-6 text-center">{{ __('Iniciar Sesión') }}</h2>


    <form method="POST" action="{{ route('login') }}">
        @csrf

        <div>
            <x-input-label for="email" :value="__('Correo Electrónico')" class="text-[#3484A5]" />
            <x-text-input id="email" class="block mt-1 w-full border-gray-300 focus:border-[#3484A5] focus:ring-[#3484A5] rounded-md shadow-sm bg-white bg-opacity-60"
                          type="email" name="email" :value="old('email')" required autofocus autocomplete="username" placeholder="tu@email.com" />
            <x-input-error :messages="$errors->get('email')" class="mt-2 text-red-600" />
        </div>

        <!-- Contraseña -->
        <div class="mt-4">
            <x-input-label for="password" :value="__('Contraseña')" class="text-[#3484A5]" />
            <x-text-input id="password" class="block mt-1 w-full border-gray-300 focus:border-[#3484A5] focus:ring-[#3484A5] rounded-md shadow-sm bg-white bg-opacity-60"
                          type="password" name="password" required autocomplete="current-password" placeholder="••••••••" />
            <x-input-error :messages="$errors->get('password')" class="mt-2 text-red-600" />
        </div>

        <!-- Recordarme -->
        <div class="flex items-center justify-between mt-4">
            <label for="remember_me" class="inline-flex items-center">
                <input id="remember_me" type="checkbox" class="rounded border-gray-300 text-[#3484A5] shadow-sm focus:ring-[#3484A5]" name="remember">
                <span class="ms-2 text-sm text-gray-600">{{ __('Recordarme') }}</span>
            </label>

            @if (Route::has('password.request'))
                <a class="text-sm text-[#2CA792] hover:text-[#3484A5] rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#3484A5]" href="{{ route('password.request') }}">
                    {{ __('¿Olvidaste tu contraseña?') }}
                </a>
            @endif
        </div>

        <div class="mt-6">
            <x-primary-button class="w-full justify-center py-3 bg-[#3484A5] hover:bg-[#2CA792] focus:bg-[#2CA792] text-white transition duration-150 ease-in-out">
                {{ __('Iniciar sesión') }}
            </x-primary-button>
        </div>
    </form>
</x-guest-layout>
