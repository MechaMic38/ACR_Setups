<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SecurityController extends Controller
{
    /**
     * Display the user's security settings.
     */
    public function edit(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('settings/security', [
            // password_set_at is set when the user has configured a local password.
            'hasPassword' => $user->password_set_at !== null,
            'hasGoogle' => filled($user->google_id),
            'emailVerified' => $user->hasVerifiedEmail(),
        ]);
    }
}
