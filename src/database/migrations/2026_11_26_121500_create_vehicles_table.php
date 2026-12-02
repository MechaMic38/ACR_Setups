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
        Schema::create('categories', function (Blueprint $collection) {
            // No action needed here, just creating the collection
        });

        Schema::create('manufacturers', function (Blueprint $collection) {
            // No action needed here, just creating the collection
        });

        Schema::create('vehicles', function (Blueprint $collection) {
            $collection->index('category_id');
            $collection->index('manufacturer_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('vehicles');
        Schema::dropIfExists('manufacturers');
        Schema::dropIfExists('categories');
    }
};
