<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Services\EmailChangeService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class EmailChangeController extends Controller
{
    /**
     * Display a confirmation screen without consuming the token.
     * This avoids email scanners confirming the change by simply opening it.
     */
    public function show(string $token, EmailChangeService $emailChangeService): Response
    {
        $user = $emailChangeService->findPendingUser($token);

        return Inertia::render('auth/confirm-email-change', [
            'token' => $token,
            'pendingEmail' => $user?->pending_email,
            'isValid' => $user !== null,
            'status' => session('status'),
        ]);
    }

    /**
     * Consume the one-time token and activate the new email address.
     */
    public function confirm(
        Request $request,
        string $token,
        EmailChangeService $emailChangeService,
    ): RedirectResponse {
        try {
            $user = $emailChangeService->confirm($token);
        } catch (ValidationException) {
            return redirect()
                ->route('email-change.show', ['token' => $token])
                ->with('status', 'email-change-unavailable');
        }

        if (! $user) {
            return redirect()
                ->route('email-change.show', ['token' => $token])
                ->with('status', 'email-change-invalid');
        }

        $destination = $request->user()
            ? route('settings.profile.edit')
            : route('login');

        return redirect($destination)->with('status', 'email-change-verified');
    }

    /**
     * Send a fresh verification link for the current pending address.
     */
    public function resend(
        Request $request,
        EmailChangeService $emailChangeService,
    ): RedirectResponse {
        $emailChangeService->resend($request->user());

        return back()->with('status', 'email-change-link-sent');
    }

    /**
     * Cancel the pending email change.
     */
    public function cancel(
        Request $request,
        EmailChangeService $emailChangeService,
    ): RedirectResponse {
        $emailChangeService->cancel($request->user());

        return back()->with('status', 'email-change-cancelled');
    }
}
