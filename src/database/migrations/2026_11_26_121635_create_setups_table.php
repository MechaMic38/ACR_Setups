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
            $collection->id();
            $collection->timestamps();
        });

        Schema::create('setup_blueprints', function (Blueprint $collection) {
            $collection->id();
            $collection->timestamps();
        });

        Schema::create('setup_configurations', function (Blueprint $collection) {
            $collection->id();
            $collection->timestamps();
        });

        Schema::create('setups', function (Blueprint $collection) {
            $collection->id();
            $collection->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('setups');
        Schema::dropIfExists('setup_configurations');
        Schema::dropIfExists('setup_blueprints');
        Schema::dropIfExists('setup_definitions');
    }
};
