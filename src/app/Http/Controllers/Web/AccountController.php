<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\ProfileDeleteRequest;
use App\Services\AccountDeletionService;
use App\Services\UserService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class AccountController extends Controller
{
    /**
     * Display account-level settings.
     */
    public function edit(
        Request $request,
        AccountDeletionService $accountDeletionService,
    ): Response {
        $user = $request->user();

        return Inertia::render('settings/account', [
            'hasPassword' => $user->hasPassword(),
            'hasVerifiedEmail' => $user->email_verified_at !== null,
            'email' => $user->email,
            'hasPendingDeletionRequest' => $accountDeletionService->hasActiveRequest($user),
            'status' => session('status'),
        ]);
    }

    /**
     * Delete the user's account.
     *
     * This currently supports password-based accounts only. OAuth-only account
     * deletion needs the separate email-confirmation workflow discussed in the
     * implementation notes before it can safely be enabled.
     */
    public function destroy(
        ProfileDeleteRequest $request,
        UserService $userService,
    ): RedirectResponse {
        $request->validated();

        $user = $request->user();

        abort_unless($user->password_set_at !== null, 403, 'Email confirmation is required for passwordless accounts.');

        Auth::logout();

        $userService->deleteUser($user);

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
