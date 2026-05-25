<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('animales', function (Blueprint $table) {
            $table->id();
            $table->foreignId('propietario_id')->constrained('propietarios');
            $table->string('nombre');
            $table->string('foto')->nullable();
            $table->foreignId('especie_id')->constrained('especies');
            $table->foreignId('raza_id')->constrained('razas');
            $table->date('fecha_nacimiento')->nullable();
            $table->foreignId('sexo_id')->constrained('sexos');
            $table->string('color');
            $table->string('tamanio');
            $table->boolean('misma_residencia');
            $table->boolean('esterilizado');
            $table->foreignId('forma_obtencion_id')->constrained('forma_obtencions');
            $table->foreignId('razon_tenencia_id')->constrained('razon_tenencias');
            $table->foreignId('tipo_identificacion_id')->constrained('tipo_identificacions');
            $table->string('diaco_no')->nullable();
            $table->string('direccion');
            $table->timestamp('fecha_registro')->useCurrent();
            $table->timestamp('ultima_actualizacion')->useCurrent()->useCurrentOnUpdate();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('animales');
    }
};
