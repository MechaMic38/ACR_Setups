<?php

use Inertia\Testing\AssertableInertia as Assert;

it('renders the public vehicle index', function () {
    $this->get(route('vehicles.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/vehicle-index')
        );
});
