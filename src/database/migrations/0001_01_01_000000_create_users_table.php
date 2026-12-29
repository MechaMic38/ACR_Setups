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
        Schema::create('users', function (Blueprint $collection) {
            $collection->unique('username');
            $collection->unique('email');

            // Only documents with a string pending_email participate in this
            // unique index. Existing users without the field do not conflict.
            $collection->index('pending_email', options: [
                'name' => 'users_pending_email_unique',
                'unique' => true,
                'partialFilterExpression' => [
                    'pending_email' => ['$type' => 'string'],
                ],
            ]);

            // A token hash must identify at most one pending email change.
            $collection->index('email_change_token_hash', options: [
                'name' => 'users_email_change_token_hash_unique',
                'unique' => true,
                'partialFilterExpression' => [
                    'email_change_token_hash' => ['$type' => 'string'],
                ],
            ]);

            // Only documents with a string token hash participate in this
            // unique index. Existing user documents therefore do not conflict.
            $collection->index('account_deletion_token_hash', options: [
                'name' => 'users_account_deletion_token_hash_unique',
                'unique' => true,
                'partialFilterExpression' => [
                    'account_deletion_token_hash' => ['$type' => 'string'],
                ],
            ]);
        });

        Schema::create('password_reset_tokens', function (Blueprint $collection) {
            // No action needed here
        });

        Schema::create('sessions', function (Blueprint $collection) {
            $collection->index('user_id');
            $collection->index('last_activity');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('users');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('sessions');
    }
};
