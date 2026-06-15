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
            $table->dropForeign(['procedure_type_id']);
            $table->dropForeign(['vaccine_catalog_id']);
            $table->dropColumn('procedure_type_id');
            $table->dropColumn('vaccine_catalog_id');
        });

        Schema::create('campaign_procedure_type', function (Blueprint $table) {
            $table->id();
            $table->foreignId('campaign_id')->constrained('campaigns')->cascadeOnDelete();
            $table->foreignId('procedure_type_id')->constrained('procedure_types')->cascadeOnDelete();
            $table->timestamps();
        });

        Schema::create('campaign_vaccine_catalog', function (Blueprint $table) {
            $table->id();
            $table->foreignId('campaign_id')->constrained('campaigns')->cascadeOnDelete();
            $table->foreignId('vaccine_catalog_id')->constrained('vaccine_catalogs')->cascadeOnDelete();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('campaign_procedure_type');
        Schema::dropIfExists('campaign_vaccine_catalog');

        Schema::table('campaigns', function (Blueprint $table) {
            $table->foreignId('procedure_type_id')->nullable()->constrained('procedure_types')->nullOnDelete();
            $table->foreignId('vaccine_catalog_id')->nullable()->constrained('vaccine_catalogs')->nullOnDelete();
        });
    }
};
