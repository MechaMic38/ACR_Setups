<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;
use MongoDB\Laravel\Schema\Blueprint;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('game_versions', function (Blueprint $collection) {
            $collection->unique('number');

            // Only one document may have is_current = true
            $collection->unique('is_current', options: [
                'partialFilterExpression' => ['is_current' => true],
            ]);
        });

        Schema::create('game_version_imports', function (Blueprint $collection) {
            // Nothing to do
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('game_version_imports');
        Schema::dropIfExists('game_versions');
    }
};
