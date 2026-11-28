<?php

namespace App\Http\Requests\Setups;

use App\Enums\SurfaceConditionEnum;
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
            // Relationships
            'location_id' => ['required', 'string', 'exists:locations,id'],
            'vehicle_id' => ['required', 'string', 'exists:vehicles,id'],
            // Configuration
            'configuration' => ['required', 'array'],
            'configuration.tires' => ['required', 'array'],
            'configuration.settings' => ['required', 'array'],
        ];
    }
}
