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
        Schema::table('adoptions', function (Blueprint $table) {
            $table->dropForeign('adoptions_animal_id_foreign');
            $table->dropUnique('adoptions_animal_id_unique');
            $table->index('animal_id');
            $table->foreign('animal_id')->references('id')->on('animals')->onDelete('restrict');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('adoptions', function (Blueprint $table) {
            $table->unique('animal_id', 'adoptions_animal_id_unique');
        });
    }
};
