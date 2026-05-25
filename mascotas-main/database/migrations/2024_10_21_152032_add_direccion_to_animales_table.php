<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddDireccionToAnimalesTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        // Schema::table('animales', function (Blueprint $table) {
        //     $table->string('direccion')->nullable()->after('diaco_no');
        // });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        // Schema::table('animales', function (Blueprint $table) {
        //     $table->dropColumn('direccion');
        // });
    }
}
