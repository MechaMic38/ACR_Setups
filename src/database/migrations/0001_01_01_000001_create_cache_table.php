<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;
use MongoDB\Laravel\Schema\Blueprint;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $store = Cache::store('mongodb');

        // Automatically remove expired cache entries.
        $store->createTTLIndex();

        // Automatically remove expired locks.
        $store->lock('')->createTTLIndex();
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::connection('mongodb')->table('cache', function (Blueprint $collection) {
            $collection->dropIndex('expires_at_1');
        });

        Schema::connection('mongodb')->table('cache_locks', function (Blueprint $collection) {
            $collection->dropIndex('expires_at_1');
        });
    }
};
