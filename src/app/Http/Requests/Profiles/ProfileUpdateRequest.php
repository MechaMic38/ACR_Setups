<?php

namespace App\Http\Requests\Profiles;

use App\Concerns\ProfileValidationRules;
use Illuminate\Contracts\Validation\Rule;
use Illuminate\Foundation\Http\FormRequest;

class ProfileUpdateRequest extends FormRequest
{
    use ProfileValidationRules;

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, Rule|array|string>
     */
    public function rules(): array
    {
        return [
            'username' => $this->usernameRules($this->user()->id),
            'email' => $this->emailRules($this->user()->id),
        ];
    }
}
