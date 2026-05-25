<x-guest-layout>
    <form method="POST" action="{{ route('register') }}" class="space-y-6">
        @csrf

        <h2 class="text-2xl bg-transparent-3 font-semibold text-[#3484A5] mb-6 text-center">{{ __('Registro de Propietario') }}</h2>

        <!-- DNI -->
        <div>
            <x-input-label for="dni" :value="__('DNI')" class="text-[#3484A5]" />
            <x-text-input id="dni"
            class="block mt-1 w-full border-gray-300 focus:border-[#2CA792] focus:ring-[#2CA792] rounded-md shadow-sm
            bg-white bg-opacity-60"
            type="text"
            name="dni"
            :value="old('dni')"
            required
            autofocus
            autocomplete="off"
            placeholder="Ingrese su DNI" />
            <x-input-error :messages="$errors->get('dni')" class="mt-2 text-red-600" />
        </div>

        <div class="mt-4">
            <x-input-label for="codigo_verificacion" :value="__('Dígito verificador de DNI')" />
            <x-text-input id="codigo_verificacion"
            class="block mt-1 w-full border-gray-300 focus:border-[#2CA792] focus:ring-[#2CA792] rounded-md shadow-sm
            bg-white bg-opacity-60"
            type="text"
            name="codigo_verificacion"
            :value="old('codigo_verificacion')"
            required
            autocomplete="off" />
            <x-input-error :messages="$errors->get('codigo_verificacion')" class="mt-2" />
        </div>

        <!-- Dirección de Correo Electrónico -->
        <div>
            <x-input-label for="email" :value="__('Correo Electrónico')" class="text-[#3484A5]" />
            <x-text-input id="email"
            class="block mt-1 w-full border-gray-300 focus:border-[#2CA792] focus:ring-[#2CA792] rounded-md shadow-sm
            bg-white bg-opacity-60"
            type="email"
            name="email"
            :value="old('email')"
            required
            autocomplete="username"
            placeholder="su@email.com" />
            <x-input-error :messages="$errors->get('email')" class="mt-2 text-red-600" />
        </div>

        <!-- Contraseña -->
        <div>
            <x-input-label for="password" :value="__('Contraseña')" class="text-[#3484A5]" />
            <x-text-input id="password"
            class="block mt-1 w-full border-gray-300 focus:border-[#2CA792] focus:ring-[#2CA792] rounded-md shadow-sm
            bg-white bg-opacity-60"
            type="password"
            name="password"
            required
            autocomplete="new-password"
            placeholder="••••••••" />
            <x-input-error :messages="$errors->get('password')" class="mt-2 text-red-600" />
        </div>

        <!-- Confirmar Contraseña -->
        <div>
            <x-input-label for="password_confirmation" :value="__('Confirmar Contraseña')" class="text-[#3484A5]" />
            <x-text-input id="password_confirmation"
            class="block mt-1 w-full border-gray-300 focus:border-[#2CA792] focus:ring-[#2CA792] rounded-md shadow-sm
            bg-white bg-opacity-60"
            type="password"
            name="password_confirmation"
            required
            autocomplete="new-password"
            placeholder="••••••••" />
            <x-input-error :messages="$errors->get('password_confirmation')" class="mt-2 text-red-600" />
        </div>

        <div class="flex items-center justify-between mt-6">
            <a class="text-sm text-[#2CA792] hover:text-[#3484A5] rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#3484A5]" href="{{ route('login') }}">
                {{ __('¿Ya estás registrado?') }}
            </a>

            <x-primary-button class="bg-[#3484A5] hover:bg-[#2CA792] focus:bg-[#2CA792] active:bg-[#2CA792]">
                {{ __('Registrar') }}
            </x-primary-button>
        </div>
    </form>
</x-guest-layout>
