<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Profiles\ProfileUpdateRequest;
use App\Http\Requests\Settings\ProfileDeleteRequest;
use App\Http\Resources\UserResource;
use App\Services\UserService;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\Request;

class ProfileController extends Controller
{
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
        $user->fill($request->validated());

        $emailChanged = $user->isDirty('email');

        if ($emailChanged) {
            $user->email_verified_at = null;
        }

        $user->save();

        // The active email is updated by the existing profile workflow. Send
        // verification to the new address rather than leaving the user to
        // discover that verification was cleared without a notification.
        if ($emailChanged && $user instanceof MustVerifyEmail) {
            $user->sendEmailVerificationNotification();
        }

        return new UserResource($user);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(ProfileDeleteRequest $request, UserService $userService)
    {
        $request->validated();

        $userService->deleteUser($request->user());

        return response()->noContent();
    }
}
