<?php

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Laravel\Socialite\Socialite;
use Laravel\Socialite\Two\User as SocialiteUser;

/*
|--------------------------------------------------------------------------
| Test helpers
|--------------------------------------------------------------------------
*/

function fakeGoogleUserForTest(
    ?string $id = 'google-123',
    ?string $email = 'jane.doe@example.com',
    bool $emailVerified = true,
): void {
    $googleUser = SocialiteUser::fake([
        'id' => $id,
        'email' => $email,
        'email_verified' => $emailVerified,
    ]);

    Socialite::fake('google', $googleUser);
}

/*
|--------------------------------------------------------------------------
| Redirect
|--------------------------------------------------------------------------
*/

test('users can be redirected to Google', function () {
    Socialite::fake('google');

    $this->get(route('auth.google.redirect'))
        ->assertRedirect();
});

/*
|--------------------------------------------------------------------------
| Registration
|--------------------------------------------------------------------------
*/

test('a new Google user can register and authenticate', function () {
    fakeGoogleUserForTest(
        email: 'Jane.DoeRally@Example.com',
    );

    $response = $this->get(route('auth.google.callback'));

    $user = User::where('email', 'jane.doerally@example.com')->firstOrFail();

    $response->assertRedirect(route('admin.dashboard'));

    $this->assertAuthenticatedAs($user);

    expect($user->username)->toBe('jane_doerally')
        ->and($user->google_id)->toBe('google-123')
        ->and($user->email)->toBe('jane.doerally@example.com')
        ->and($user->email_verified_at)->not->toBeNull()
        ->and($user->password)->not->toBeEmpty()
        ->and(Hash::check('password', $user->password))->toBeFalse()
        ->and($user->password_set_at)->toBeNull();
});

test('a Google account can receive a generated username when its preferred username is taken', function () {
    User::factory()->create([
        'username' => 'jane_doe',
    ]);

    fakeGoogleUserForTest(
        email: 'jane.doe@example.com',
    );

    $this->get(route('auth.google.callback'))
        ->assertRedirect(route('admin.dashboard'));

    $user = User::where('email', 'jane.doe@example.com')->firstOrFail();

    expect($user->username)->toMatch('/\Ajane_doe_[a-z0-9]{6}\z/')
        ->and(User::where('username', $user->username)->count())->toBe(1);

    $this->assertAuthenticatedAs($user);
});

/*
|--------------------------------------------------------------------------
| Existing Google account
|--------------------------------------------------------------------------
*/

test('an existing Google account can authenticate using its Google ID', function () {
    $user = User::factory()->create([
        'google_id' => 'google-123',
        'email' => 'current@example.com',
    ]);

    // Google may report a different email from the one currently
    // associated with the ACR Setups account.
    fakeGoogleUserForTest(
        email: 'different@example.com',
    );

    $this->get(route('auth.google.callback'))
        ->assertRedirect(route('admin.dashboard'));

    $this->assertAuthenticatedAs($user);

    expect($user->fresh()->email)->toBe('current@example.com')
        ->and($user->fresh()->google_id)->toBe('google-123')
        ->and(User::count())->toBe(1);
});

/*
|--------------------------------------------------------------------------
| Account collision
|--------------------------------------------------------------------------
*/

test('Google registration is rejected when an account already uses the email address', function () {
    $existingUser = User::factory()->create([
        'email' => 'jane.doe@example.com',
        'google_id' => null,
    ]);

    fakeGoogleUserForTest(
        email: 'Jane.Doe@Example.com',
    );

    $this->get(route('auth.google.callback'))
        ->assertRedirect(route('login'))
        ->assertSessionHasErrors('email');

    $this->assertGuest();

    expect($existingUser->fresh()->google_id)->toBeNull()
        ->and(User::count())->toBe(1);
});

/*
|--------------------------------------------------------------------------
| Invalid Google profiles
|--------------------------------------------------------------------------
*/

test('Google authentication rejected', function (
    ?string $googleId,
    ?string $email,
    bool $emailVerified,
) {
    fakeGoogleUserForTest(
        id: $googleId,
        email: $email,
        emailVerified: $emailVerified,
    );

    $this->get(route('auth.google.callback'))
        ->assertRedirect(route('login'))
        ->assertSessionHasErrors('email');

    $this->assertGuest();

    expect(User::count())->toBe(0);
})->with([
    'missing Google ID' => [
        null,
        'jane.doe@example.com',
        true,
    ],
    'missing email address' => [
        'google-123',
        null,
        true,
    ],
    'unverified email address' => [
        'google-123',
        'jane.doe@example.com',
        false,
    ],
]);

/*
|--------------------------------------------------------------------------
| Intended destination
|--------------------------------------------------------------------------
*/

test('Google authentication redirects to the intended destination', function () {
    fakeGoogleUserForTest();

    $this->withSession([
        'url.intended' => '/setups',
    ])
        ->get(route('auth.google.callback'))
        ->assertRedirect('/setups');

    $user = User::where('google_id', 'google-123')->firstOrFail();

    $this->assertAuthenticatedAs($user);
});
