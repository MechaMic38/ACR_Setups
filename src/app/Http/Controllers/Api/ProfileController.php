<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Profiles\ProfileUpdateRequest;
use App\Http\Requests\Settings\ProfileDeleteRequest;
use App\Http\Resources\UserResource;
use App\Services\EmailChangeService;
use App\Services\UserService;
use Illuminate\Http\Request;

class ProfileController extends Controller
{
    public function __construct(
        private readonly EmailChangeService $emailChangeService,
        private readonly UserService $userService,
    ) {}

    /**
     * Display the specified resource.
     */
    public function show(Request $request): UserResource
    {
        return new UserResource($request->user());
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(ProfileUpdateRequest $request)
    {
        $user = $request->user();
        $validated = $request->validated();

        $requestedEmail = trim($validated['email']);

        // The current email remains active and verified while the new address
        // is pending. The service sends a one-time verification link.
        if ($requestedEmail !== $user->email) {
            $this->emailChangeService->request($user, $requestedEmail);
        }

        $user->username = $validated['username'];
        $user->save();

        $user->refresh();

        return new UserResource($user);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(ProfileDeleteRequest $request)
    {
        $request->validated();

        $this->userService->deleteUser($request->user());

        return response()->noContent();
    }
}
