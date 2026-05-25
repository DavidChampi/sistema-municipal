<button {{ $attributes->merge(['type' => 'submit', 'class' => 'bg-[#3484A5] text-white py-2 px-4 rounded-lg font-bold hover:bg-[#2CA792] transition-colors duration-300']) }}>
    {{ $slot }}
</button>
