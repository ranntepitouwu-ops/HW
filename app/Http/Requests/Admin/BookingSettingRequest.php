<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class BookingSettingRequest extends FormRequest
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
            'slot_duration_minutes' => ['required', 'integer', 'in:30,60,90,120'],
            'min_advance_hours' => ['required', 'integer', 'min:0', 'max:72'],
            'max_advance_days' => ['required', 'integer', 'min:1', 'max:180'],
            'max_bookings_per_day' => ['required', 'integer', 'min:1', 'max:20'],
            'cancellation_cutoff_hours' => ['required', 'integer', 'min:0', 'max:168'],
            'allow_customer_cancellation' => ['required', 'boolean'],
            'auto_confirm_bookings' => ['required', 'boolean'],
            'currency' => ['required', 'string', 'size:3'],
        ];
    }
}
