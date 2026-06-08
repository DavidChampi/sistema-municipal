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
        Schema::table('campaigns', function (Blueprint $table) {
            $table->boolean('reminded_3_days')->default(false);
            $table->boolean('reminded_2_days')->default(false);
            $table->boolean('reminded_1_days')->default(false);
            $table->boolean('reminded_0_days')->default(false);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('campaigns', function (Blueprint $table) {
            $table->dropColumn([
                'reminded_3_days',
                'reminded_2_days',
                'reminded_1_days',
                'reminded_0_days'
            ]);
        });
    }
};
