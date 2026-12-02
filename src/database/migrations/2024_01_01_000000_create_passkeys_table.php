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
        Schema::create('passkeys', function (Blueprint $collection) {
            $collection->id();
            $collection->foreignId('user_id')->constrained()->cascadeOnDelete();
            $collection->string('name');
            $collection->string('credential_id')->unique();
            $collection->json('credential');
            $collection->timestamp('last_used_at')->nullable();
            $collection->timestamps();

            $collection->index('user_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('passkeys');
    }
};
