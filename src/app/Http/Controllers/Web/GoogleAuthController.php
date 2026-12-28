<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Laravel\Socialite\Socialite;

class GoogleAuthController extends Controller
{
    public function redirect(): RedirectResponse
    {
        return Socialite::driver('google')->redirect();
    }

    public function callback(Request $request): RedirectResponse
    {
        $googleUser = Socialite::driver('google')->user();

        $googleId = $googleUser->getId();
        $email = Str::lower((string) $googleUser->getEmail());

        $emailVerified = (bool) (
            $googleUser->getRaw()['email_verified'] ?? false
        );

        if (! $googleId || ! $email || ! $emailVerified) {
            return redirect()
                ->route('login')
                ->withErrors([
                    'email' => 'Google did not provide a verified email address.',
                ]);
        }

        // Check whether this Google account already exists.
        $user = User::where('google_id', $googleId)->first();

        if (! $user) {
            // Avoid automatically merging an existing account by email.
            $existingUser = User::where('email', $email)->first();

            if ($existingUser) {
                return redirect()
                    ->route('login')
                    ->withErrors([
                        'email' => 'An account with this email already exists. '
                            . 'Please sign in with your existing credentials '
                            . 'and connect your Google account from settings.',
                    ]);
            }

            // Register a new user.
            $user = User::create([
                'username' => $googleUser->getName()
                    ?? Str::before($email, '@'),

                'email' => $email,
                'google_id' => $googleId,

                // Generate an unusable random password.
                'password' => Hash::make(Str::random(64)),
                'password_set_at' => null,

                // Google confirmed ownership of the email address.
                'email_verified_at' => now(),
            ]);
        }

        Auth::login($user);

        $request->session()->regenerate();

        return redirect()->intended(route('admin.dashboard'));
    }
}
