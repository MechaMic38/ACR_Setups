<?php

namespace App\Http\Controllers\Web;

use App\Enums\SurfaceConditionEnum;
use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\Setup;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rules\Enum;
use Inertia\Inertia;

class SetupController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function profileIndex(Request $request)
    {
        $data = $request->validate([
            'page' => 'integer|min:1',
            'vehicle_id' => 'string',
            'location_id' => 'string',
        ]);

        return Inertia::render('setups/profile-index', $data);
    }

    /**
     * Display a listing of the resource.
     */
    public function userIndex(User $user, Request $request)
    {
        $data = $request->validate([
            'page' => 'integer|min:1',
            'vehicle_id' => 'string',
            'location_id' => 'string',
        ]);

        return Inertia::render('setups/user-index', [
            'user' => new UserResource($user),
            'page' => $data['page'] ?? null,
            'vehicle_id' => $data['vehicle_id'] ?? null,
            'location_id' => $data['location_id'] ?? null,
        ]);
    }


    /**
     * Show the location page of the setup creation wizard.
     */
    public function createLocation()
    {
        return Inertia::render('setup-wizard/location');
    }

    /**
     * Show the vehicle page of the setup creation wizard.
     *
     * @param \Illuminate\Http\Request $request
     * @return \Inertia\Response
     */
    public function createVehicle(Request $request)
    {
        $data = $request->validate([
            'location_id' => 'required|exists:locations,id'
        ]);

        return Inertia::render('setup-wizard/vehicle', [
            'location_id' => $data['location_id'],
        ]);
    }

    /**
     * Show the options page of the setup creation wizard.
     *
     * @param \Illuminate\Http\Request $request
     * @return \Inertia\Response
     */
    public function createOptions(Request $request)
    {
        $data = $request->validate([
            'location_id' => 'required|exists:locations,id',
            'vehicle_id' => 'required|exists:vehicles,id'
        ]);

        return Inertia::render('setup-wizard/options', [
            'location_id' => $data['location_id'],
            'vehicle_id' => $data['vehicle_id'],
        ]);
    }

    /**
     * Show the configurations page of the setup creation wizard.
     *
     * @param \Illuminate\Http\Request $request
     * @return \Inertia\Response
     */
    public function createConfiguration(Request $request)
    {
        $data = $request->validate([
            'location_id' => 'required|exists:locations,id',
            'vehicle_id' => 'required|exists:vehicles,id',
            'surface_condition' => ['required', 'string', new Enum(SurfaceConditionEnum::class)],
        ]);

        return Inertia::render('setup-wizard/setup-creation', [
            'location_id' => $data['location_id'],
            'vehicle_id' => $data['vehicle_id'],
            'surface_condition' => $data['surface_condition'],
        ]);
    }

    public function editConfiguration(Setup $setup)
    {
        Gate::authorize('update', $setup);

        return Inertia::render('setups/setup-edit', [
            'setup_id' => $setup->id
        ]);
    }

    public function reviseConfiguration(Setup $setup)
    {
        Gate::authorize('revise', $setup);

        return Inertia::render('setups/setup-revision', [
            'setup_id' => $setup->id
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Setup $setup)
    {
        return Inertia::render('public/setup-show', [
            'setup_id' => $setup->id
        ]);
    }
}
