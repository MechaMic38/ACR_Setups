<?php

use Inertia\Testing\AssertableInertia as Assert;

it('renders the public location index', function () {
    $this->get(route('locations.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/location-index')
        );
});
