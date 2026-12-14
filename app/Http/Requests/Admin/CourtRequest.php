<?php

namespace App\Http\Requests\Admin;

use App\Enums\CourtStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CourtRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'venue_id' => ['required', 'integer', 'exists:venues,id'],
            'name' => ['required', 'string', 'max:120'],
            'surface_type' => ['required', 'string', 'max:60'],
            'is_indoor' => ['required', 'boolean'],
            'hourly_rate_dollars' => ['required', 'numeric', 'min:5', 'max:500'],
            'description' => ['nullable', 'string', 'max:2500'],
            'rules' => ['nullable', 'string', 'max:2500'],
            'status' => ['required', Rule::enum(CourtStatus::class)],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:999'],
            'facility_ids' => ['nullable', 'array'],
            'facility_ids.*' => ['integer', 'exists:facilities,id'],
            'photos' => ['nullable', 'array', 'max:8'],
            'photos.*.url' => ['required', 'string', 'max:500'],
            'photos.*.caption' => ['nullable', 'string', 'max:255'],
            'photos.*.is_primary' => ['required', 'boolean'],
        ];
    }
}
