<?php

namespace App\Http\Requests\Setups;

use App\Concerns\SetupValidationRules;
use App\Enums\SurfaceConditionEnum;
use App\Models\Location;
use App\Models\Setup;
use App\Models\Vehicle;
use App\Validation\SetupConfigurationValidator;
use App\Validation\ValidateSetupConfiguration;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rules\Enum;

class StoreSetupRequest extends FormRequest
{
    use SetupValidationRules;

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize()
    {
        return Gate::authorize('create', Setup::class);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'min:1', 'max:50'],
            'description' => ['nullable', 'string', 'max:1000'],
            'surface_condition' => ['required', 'string', new Enum(SurfaceConditionEnum::class)],
            // Relationships
            'location_id' => ['required', 'string', 'exists:locations,id'],
            'vehicle_id' => ['required', 'string', 'exists:vehicles,id'],
            // Configuration
            ...$this->configurationRules(),
        ];
    }

    /**
     * Get the "after" validation callables for the request.
     */
    public function after(): array
    {
        $location = Location::find($this->input('location_id'));
        $vehicle = Vehicle::find($this->input('vehicle_id'));

        // Check if the location and vehicle exist
        if (is_null($location) || is_null($vehicle)) {
            return [];
        }

        return [
            new ValidateSetupConfiguration(
                $location,
                $vehicle,
                new SetupConfigurationValidator()
            ),
        ];
    }
}
