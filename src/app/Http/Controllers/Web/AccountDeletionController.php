<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\AccountDeletionService;
use App\Services\UserService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class AccountDeletionController extends Controller
{
    public function __construct(
        private readonly AccountDeletionService $accountDeletionService,
        private readonly UserService $userService,
    ) {}

    /**
     * Request or resend an email-based deletion confirmation link.
     * This endpoint is only for accounts without a local password.
     */
    public function request(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $this->accountDeletionService->request($user);

        return back()->with('status', 'account-deletion-link-sent');
    }

    /**
     * Display a confirmation page without consuming the token. This avoids
     * automatic link scanners deleting an account simply by opening the URL.
     */
    public function show(string $token): Response
    {
        $user = $this->accountDeletionService->findPendingUser($token);

        return Inertia::render('auth/confirm-account-deletion', [
            'token' => $token,
            'email' => $user?->email,
            'isValid' => $user !== null,
            'status' => session('status'),
        ]);
    }

    /**
     * Consume the one-time token and delete the account through the existing
     * UserService so its established cleanup behaviour remains centralized.
     */
    public function confirm(
        Request $request,
        string $token,
    ): RedirectResponse {
        $user = $this->accountDeletionService->consume($token);

        if (! $user) {
            return redirect()
                ->route('account-deletion.show', ['token' => $token])
                ->with('status', 'account-deletion-invalid');
        }

        // The email link is a bearer confirmation for the account identified
        // by the token. Only invalidate the current session when it belongs to
        // the account being deleted; do not log out an unrelated signed-in user.
        if ($request->user()?->is($user)) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        $this->userService->deleteUser($user);

        return redirect()->route('login')->with('status', 'account-deleted');
    }
}
