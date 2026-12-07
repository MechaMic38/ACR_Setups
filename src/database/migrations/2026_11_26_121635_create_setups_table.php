<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;
use MongoDB\Laravel\Schema\Blueprint;

return new class extends Migration
{
    protected $connection = 'mongodb';

    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('setup_definitions', function (Blueprint $collection) {
            // No action needed here, just creating the collection
        });

        Schema::create('setup_blueprints', function (Blueprint $collection) {
            $collection->unique(['vehicle_id' => 1, 'valid_from' => 1]);
            $collection->index(['vehicle_id' => 1, 'valid_until' => 1]);
        });

        Schema::create('setup_presets', function (Blueprint $collection) {
            // No action needed here, just creating the collection
        });

        Schema::create('setup_configurations', function (Blueprint $collection) {
            // No action needed here, just creating the collection
        });

        Schema::create('setups', function (Blueprint $collection) {
            // Main browse: setups for a vehicle at a location, newest first
            $collection->index([
                'vehicle_id' => 1,
                'location_id' => 1,
                'created_at' => -1,
            ]);

            // "My setups"
            $collection->index([
                'user_id' => 1,
                'created_at' => -1,
            ]);

            // Finding setups tied to a given blueprint (outdated checks on release)
            $collection->index('setup_blueprint_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('setups');
        Schema::dropIfExists('setup_configurations');
        Schema::dropIfExists('setup_presets');
        Schema::dropIfExists('setup_blueprints');
        Schema::dropIfExists('setup_definitions');
    }
};
