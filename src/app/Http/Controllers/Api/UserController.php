<?php

namespace App\Http\Controllers\Api;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Users\StoreUserRequest;
use App\Http\Requests\Users\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\UserService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rules\Enum;

class UserController extends Controller
{
    public function __construct(
        private readonly UserService $userService,
    ) {}

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): ResourceCollection
    {
        $validated = $request->validate([
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'username' => ['sometimes', 'string', 'max:100'],
            'email' => ['sometimes', 'string', 'max:100'],
            'role' => ['sometimes', 'string', new Enum(UserRole::class)],
        ]);

        $users = User::query()
            ->when(
                $validated['username'] ?? null,
                fn ($query, $username) => $query->whereLike(
                    'username',
                    "%{$username}%"
                )
            )
            ->when(
                $validated['email'] ?? null,
                fn ($query, $email) => $query->whereLike(
                    'email',
                    "%{$email}%"
                )
            )
            ->when(
                $validated['role'] ?? null,
                fn ($query, $role) => $query->where(
                    'role',
                    $role
                )
            )
            ->paginate($validated['per_page'] ?? 15);

        return UserResource::collection($users);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreUserRequest $request)
    {
        $data = $request->validated();

        $role = isset($data['role'])
            ? UserRole::from($data['role'])
            : null;

        unset($data['role']);

        $user = $this->userService->createUser($data, $role);

        return new UserResource($user);
    }

    /**
     * Display the specified resource.
     */
    public function show(User $user)
    {
        return new UserResource($user);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateUserRequest $request, User $user)
    {
        $data = $request->validated();

        $role = isset($data['role'])
            ? UserRole::from($data['role'])
            : null;

        unset($data['role']);

        $user = $this->userService->updateUser($user, $data, $role);

        return new UserResource($user);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(User $user)
    {
        Gate::authorize('delete', $user);

        $this->userService->deleteUser($user);

        return response()->noContent();
    }
}
