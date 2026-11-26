<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class UserController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): ResourceCollection
    {
        $perPage = $request->input('per_page', 15);

        $users = User::query()
            // Filter by username (case-insensitive partial match)
            ->when($request->username, function ($query, $username) {
                $query->where('username', 'like', '%' . $username . '%');
            })
            // Filter by email (case-insensitive partial match)
            ->when($request->email, function ($query, $email) {
                $query->where('email', 'like', '%' . $email . '%');
            })
            // Filter by role (exact match)
            ->when($request->role, function ($query, $role) {
                $query->where('role', $role);
            })
            ->paginate($perPage);

        return UserResource::collection($users);
    }

    /**
     * Display the specified resource.
     */
    public function show(User $user)
    {
        return new UserResource($user);
    }
}
