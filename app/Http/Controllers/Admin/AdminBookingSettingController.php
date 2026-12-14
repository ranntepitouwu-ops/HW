<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\BookingSettingRequest;
use App\Models\BookingSetting;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class AdminBookingSettingController extends Controller
{
    public function edit(): Response
    {
        $settings = BookingSetting::current();

        return Inertia::render('admin/settings/index', [
            'settings' => [
                'slot_duration_minutes' => $settings->slot_duration_minutes,
                'min_advance_hours' => $settings->min_advance_hours,
                'max_advance_days' => $settings->max_advance_days,
                'max_bookings_per_day' => $settings->max_bookings_per_day,
                'cancellation_cutoff_hours' => $settings->cancellation_cutoff_hours,
                'allow_customer_cancellation' => $settings->allow_customer_cancellation,
                'auto_confirm_bookings' => $settings->auto_confirm_bookings,
                'currency' => $settings->currency,
            ],
        ]);
    }

    public function update(BookingSettingRequest $request): RedirectResponse
    {
        $settings = BookingSetting::current();
        $settings->update($request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Booking rules updated.',
        ]);

        return back();
    }
}
