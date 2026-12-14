<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class VenueRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string', 'max:2000'],
            'address' => ['required', 'string', 'max:255'],
            'city' => ['required', 'string', 'max:100'],
            'postal_code' => ['nullable', 'string', 'max:20'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:255'],
            'image_url' => ['nullable', 'string', 'max:500'],
            'is_active' => ['required', 'boolean'],
            'opening_hours' => ['required', 'array', 'size:7'],
            'opening_hours.*.day_of_week' => ['required', 'integer', 'between:0,6'],
            'opening_hours.*.open_time' => ['required', 'date_format:H:i'],
            'opening_hours.*.close_time' => ['required', 'date_format:H:i'],
            'opening_hours.*.is_closed' => ['required', 'boolean'],
        ];
    }
}
