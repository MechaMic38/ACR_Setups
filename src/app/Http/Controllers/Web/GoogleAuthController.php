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
                'username' => $this->generateUsername($email),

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

    private function generateUsername(string $email): string
    {
        $localPart = Str::before($email, '@');

        // Replace sequences of unsupported characters with underscores.
        $base = preg_replace('/[^a-zA-Z0-9]+/', '_', $localPart);

        // Remove leading/trailing underscores and normalize case.
        $base = trim(Str::lower($base ?? ''), '_');

        // Fallback in case the local part contains no usable characters.
        $base = $base !== '' ? $base : 'user';

        $username = $base;

        // Append a random suffix if the username is already taken.
        while (User::where('username', $username)->exists()) {
            $username = $base . '_' . Str::lower(Str::random(6));
        }

        return $username;
    }
}
