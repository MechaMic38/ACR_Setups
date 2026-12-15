<?php

namespace App\Http\Requests\Setups;

use App\Validation\SetupConfigurationValidator;
use App\Validation\ValidateSetupConfiguration;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;

class ReviseSetupRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize()
    {
        return Gate::authorize('revise', $this->route('setup'));
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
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
