<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\PasswordUpdateRequest;
use Illuminate\Support\Facades\Hash;

class PasswordController extends Controller
{
    /**
     * Update the user's password.
     */
    public function update(PasswordUpdateRequest $request)
    {
        $validated = $request->validated();

        $request->user()->forceFill([
            'password' => Hash::make($validated['password']),
            'password_set_at' => now(),

            'account_deletion_token_hash' => null,
            'account_deletion_email' => null,
            'account_deletion_expires_at' => null,
        ])->save();

        return response()->json(['message' => 'Password updated successfully.']);
    }
}
