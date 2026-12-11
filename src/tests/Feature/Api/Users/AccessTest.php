<?php

use App\Models\User;

it('requires authentication for all user management routes', function () {
    $target = User::factory()->create();

    $requests = [
        fn () => $this->getJson(route('api.users.index')),
        fn () => $this->postJson(route('api.users.store'), []),
        fn () => $this->getJson(route('api.users.show', $target)),
        fn () => $this->patchJson(route('api.users.update', $target), []),
        fn () => $this->deleteJson(route('api.users.destroy', $target)),
    ];

    foreach ($requests as $request) {
        $request()->assertUnauthorized();
    }
});

it('prevents regular users from accessing user management routes', function () {
    $regularUser = User::factory()->create();
    $target = User::factory()->create();

    $this->actingAs($regularUser);

    $requests = [
        fn () => $this->getJson(route('api.users.index')),
        fn () => $this->postJson(route('api.users.store'), []),
        fn () => $this->getJson(route('api.users.show', $target)),
        fn () => $this->patchJson(route('api.users.update', $target), []),
        fn () => $this->deleteJson(route('api.users.destroy', $target)),
    ];

    foreach ($requests as $request) {
        $request()->assertForbidden();
    }
});
