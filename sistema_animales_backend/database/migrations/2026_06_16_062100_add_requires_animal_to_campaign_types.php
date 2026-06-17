<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('campaign_types', function (Blueprint $table) {
            $table->boolean('requires_animal')->default(true)->after('active');
        });

        // Actualizar los tipos que NO requieren animal
        $noAnimalTypes = [
            'Adopción',
            'Educación y Concientización',
            'Donación de Alimentos',
            'Registro Canino/Felino',
            'Censo',
            'Adiestramiento',
        ];

        \App\Models\CampaignType::whereIn('name', $noAnimalTypes)
            ->update(['requires_animal' => false]);
    }

    public function down(): void
    {
        Schema::table('campaign_types', function (Blueprint $table) {
            $table->dropColumn('requires_animal');
        });
    }
};
