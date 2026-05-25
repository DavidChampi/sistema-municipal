<x-app-layout>
    <x-slot name="header">
        <h2 class="font-semibold text-xl text-gray-800 leading-tight">
            {{ __('Completar Informacion Adicional') }}
        </h2>
    </x-slot>

    <div class="py-12">
        <div class="max-w-7xl mx-auto sm:px-6 lg:px-8">
            <div class="bg-white overflow-hidden shadow-xl sm:rounded-lg">
                <form method="POST" action="{{ route('profile.storeAdditionalInfo') }}" class="p-6">
                    @csrf
                    @method('patch')
                    <div class="mb-4">
                        <x-input-label for="profesion" :value="__('Profesion')" />
                        <x-text-input id="profesion" name="profesion" type="text" class="mt-1 block w-full @error('profesion') border-red-500 @enderror" required minlength="3" maxlength="50" />
                        @error('profesion')
                            <p class="text-red-500 text-xs mt-2">{{ $message }}</p>
                        @enderror
                    </div>

                    <div class="mb-4">
                        <x-input-label for="direccion" :value="__('Direccion')" />
                        <x-text-input id="direccion" name="direccion" type="text" class="mt-1 block w-full @error('direccion') border-red-500 @enderror" required minlength="5" maxlength="100" />
                        @error('direccion')
                            <p class="text-red-500 text-xs mt-2">{{ $message }}</p>
                        @enderror
                    </div>

                    <div class="mb-4">
                        <x-input-label for="celular" :value="__('Celular')" />
                        <x-text-input id="celular" name="celular" type="text" class="mt-1 block w-full @error('celular') border-red-500 @enderror" required pattern="\d{9}" title="El celular debe tener 9 digitos" />
                        @error('celular')
                            <p class="text-red-500 text-xs mt-2">{{ $message }}</p>
                        @enderror
                    </div>

                    <div class="flex items-center gap-4">
                        <x-primary-button>{{ __('Guardar') }}</x-primary-button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</x-app-layout>
