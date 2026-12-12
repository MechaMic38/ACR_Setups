<?php

namespace App\Http\Requests\Setups;

use App\Enums\SurfaceConditionEnum;
use App\Validation\SetupConfigurationValidator;
use App\Validation\ValidateSetupConfiguration;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rules\Enum;

class UpdateSetupRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize()
    {
        return Gate::authorize('update', $this->route('setup'));
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'surface_condition' => ['required', 'string', new Enum(SurfaceConditionEnum::class)],
            // Configuration
            'configuration' => ['required', 'array'],
            'configuration.tires' => ['required', 'array'],
            'configuration.settings' => ['required', 'array'],
        ];
    }

    /**
     * Get the "after" validation callables for the request.
     */
    public function after(): array
    {
        $setup = $this->route('setup');

        $location = $setup->location;
        $vehicle = $setup->vehicle;

        return [
            new ValidateSetupConfiguration(
                $location,
                $vehicle,
                new SetupConfigurationValidator()
            ),
        ];
    }
}
