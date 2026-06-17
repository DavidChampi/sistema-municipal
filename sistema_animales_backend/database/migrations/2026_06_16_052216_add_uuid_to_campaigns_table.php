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
            $table->uuid('uuid')->nullable()->after('id');
        });

        // Generate UUIDs for existing campaigns
        \App\Models\Campaign::chunk(100, function ($campaigns) {
            foreach ($campaigns as $campaign) {
                $campaign->uuid = (string) \Illuminate\Support\Str::uuid();
                $campaign->save();
            }
        });

        // Make it unique now that all existing records have it
        Schema::table('campaigns', function (Blueprint $table) {
            $table->unique('uuid');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('campaigns', function (Blueprint $table) {
            $table->dropColumn('uuid');
        });
    }
};
