<?php

namespace App\Services;

use App\Enums\BookingStatus;
use App\Enums\CourtStatus;
use App\Models\Booking;
use App\Models\BookingSetting;
use App\Models\Court;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class BookingService
{
    public function create(
        User $user,
        Court $court,
        string $dateString,
        string $startTime,
        int $slotsCount = 1,
        ?string $notes = null,
    ): Booking {
        if (! $user->is_active) {
            throw ValidationException::withMessages([
                'court_id' => 'Your account is currently suspended and cannot create bookings.',
            ]);
        }

        $settings = BookingSetting::current();
        $slotMinutes = max(30, $settings->slot_duration_minutes);
        $durationMinutes = $slotMinutes * max(1, $slotsCount);

        $date = CarbonImmutable::createFromFormat('Y-m-d', $dateString);
        if (! $date) {
            throw ValidationException::withMessages([
                'booking_date' => 'Please provide a valid booking date.',
            ]);
        }

        $today = CarbonImmutable::today();
        $maxDate = $today->addDays($settings->max_advance_days);

        if ($date->lt($today)) {
            throw ValidationException::withMessages([
                'booking_date' => 'You cannot book a court in the past.',
            ]);
        }

        if ($date->gt($maxDate)) {
            throw ValidationException::withMessages([
                'booking_date' => "Bookings can only be made up to {$settings->max_advance_days} days in advance.",
            ]);
        }

        $startsAt = CarbonImmutable::parse($date->format('Y-m-d').' '.$startTime);
        $endsAt = $startsAt->addMinutes($durationMinutes);

        if (! $endsAt->isSameDay($startsAt) && $endsAt->format('H:i') !== '00:00') {
            throw ValidationException::withMessages([
                'start_time' => 'Selected duration extends past midnight.',
            ]);
        }

        $endTime = $endsAt->isSameDay($startsAt) ? $endsAt->format('H:i') : '24:00';

        if ($startsAt->isPast()) {
            throw ValidationException::withMessages([
                'start_time' => 'This time slot has already passed.',
            ]);
        }

        $minBookableAt = CarbonImmutable::now()->addHours($settings->min_advance_hours);
        if ($startsAt->lt($minBookableAt)) {
            throw ValidationException::withMessages([
                'start_time' => "Bookings must be made at least {$settings->min_advance_hours} hour(s) before start time.",
            ]);
        }

        return DB::transaction(function () use (
            $user,
            $court,
            $date,
            $startTime,
            $endTime,
            $durationMinutes,
            $notes,
            $settings,
        ): Booking {
            /** @var Court $lockedCourt */
            $lockedCourt = Court::query()
                ->with('venue.openingHours')
                ->whereKey($court->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedCourt->status !== CourtStatus::Active || ! $lockedCourt->venue || ! $lockedCourt->venue->is_active) {
                throw ValidationException::withMessages([
                    'court_id' => 'This court is not available for booking.',
                ]);
            }

            $openingHour = $lockedCourt->venue->openingHourForDay($date->dayOfWeek);
            if (! $openingHour || $openingHour->is_closed) {
                throw ValidationException::withMessages([
                    'booking_date' => 'The venue is closed on the selected date.',
                ]);
            }

            if ($startTime < $openingHour->open_time || $endTime > $openingHour->close_time) {
                throw ValidationException::withMessages([
                    'start_time' => "Selected time falls outside venue opening hours ({$openingHour->open_time} - {$openingHour->close_time}).",
                ]);
            }

            // Enforce slot alignment with venue opening time
            $openAt = CarbonImmutable::parse($date->format('Y-m-d').' '.$openingHour->open_time);
            $slotMinutes = max(30, $settings->slot_duration_minutes);
            $minutesFromOpen = (int) $openAt->diffInMinutes(
                CarbonImmutable::parse($date->format('Y-m-d').' '.$startTime),
                false,
            );
            if ($minutesFromOpen < 0 || ($minutesFromOpen % $slotMinutes) !== 0) {
                throw ValidationException::withMessages([
                    'start_time' => 'Selected start time does not align with available court slots.',
                ]);
            }

            // Enforce per-day customer booking limit
            $customerDailyCount = Booking::query()
                ->where('user_id', $user->id)
                ->whereDate('booking_date', $date->format('Y-m-d'))
                ->blocking()
                ->count();

            if ($customerDailyCount >= $settings->max_bookings_per_day) {
                throw ValidationException::withMessages([
                    'booking_date' => "You have reached the maximum of {$settings->max_bookings_per_day} active bookings for this date.",
                ]);
            }

            // Prevent double booking
            $hasOverlap = Booking::query()
                ->where('court_id', $lockedCourt->id)
                ->whereDate('booking_date', $date->format('Y-m-d'))
                ->blocking()
                ->where('start_time', '<', $endTime)
                ->where('end_time', '>', $startTime)
                ->exists();

            if ($hasOverlap) {
                throw ValidationException::withMessages([
                    'start_time' => 'Sorry, this time slot has just been booked. Please choose another slot.',
                ]);
            }

            $totalPriceCents = (int) round(($lockedCourt->hourly_rate_cents * $durationMinutes) / 60);

            return Booking::query()->create([
                'reference' => $this->generateUniqueReference($date),
                'user_id' => $user->id,
                'court_id' => $lockedCourt->id,
                'booking_date' => $date->format('Y-m-d'),
                'start_time' => $startTime,
                'end_time' => $endTime,
                'duration_minutes' => $durationMinutes,
                'hourly_rate_cents' => $lockedCourt->hourly_rate_cents,
                'total_price_cents' => $totalPriceCents,
                'status' => $settings->auto_confirm_bookings
                    ? BookingStatus::Confirmed
                    : BookingStatus::Pending,
                'notes' => $notes ? trim($notes) : null,
            ]);
        });
    }

    public function cancel(Booking $booking, User $actor, ?string $reason = null): Booking
    {
        $settings = BookingSetting::current();
        $blockedReason = $booking->cancellationBlockedReason($actor, $settings);

        if ($blockedReason !== null) {
            throw ValidationException::withMessages([
                'booking' => $blockedReason,
            ]);
        }

        $booking->update([
            'status' => BookingStatus::Cancelled,
            'cancelled_at' => now(),
            'cancelled_by' => $actor->id,
            'cancellation_reason' => $reason ? trim($reason) : null,
        ]);

        return $booking->refresh();
    }

    public function confirm(Booking $booking): Booking
    {
        if ($booking->status === BookingStatus::Cancelled) {
            throw ValidationException::withMessages([
                'booking' => 'Cancelled bookings cannot be confirmed.',
            ]);
        }

        $booking->update([
            'status' => BookingStatus::Confirmed,
        ]);

        return $booking->refresh();
    }

    /**
     * Format a booking for Inertia pages with computed permissions.
     *
     * @return array<string, mixed>
     */
    public function present(Booking $booking, User $viewer, ?BookingSetting $settings = null): array
    {
        $settings ??= BookingSetting::current();
        $booking->loadMissing(['court.venue', 'court.photos', 'user']);

        $blockedReason = $booking->cancellationBlockedReason($viewer, $settings);

        return [
            'id' => $booking->id,
            'reference' => $booking->reference,
            'booking_date' => $booking->booking_date->format('Y-m-d'),
            'booking_date_formatted' => $booking->booking_date->format('D, M j, Y'),
            'start_time' => $booking->start_time,
            'end_time' => $booking->end_time,
            'time_range' => CarbonImmutable::parse($booking->start_time)->format('g:i A').' - '.CarbonImmutable::parse($booking->end_time)->format('g:i A'),
            'duration_minutes' => $booking->duration_minutes,
            'hourly_rate_cents' => $booking->hourly_rate_cents,
            'total_price_cents' => $booking->total_price_cents,
            'status' => $booking->status->value,
            'status_label' => $booking->status->label(),
            'notes' => $booking->notes,
            'cancelled_at' => $booking->cancelled_at?->toIso8601String(),
            'cancellation_reason' => $booking->cancellation_reason,
            'can_cancel' => $blockedReason === null,
            'cancellation_blocked_reason' => $blockedReason,
            'cancellation_deadline_formatted' => $booking->cancellationDeadline($settings)->format('M j, Y g:i A'),
            'is_upcoming' => ! $booking->endsAt()->isPast() && $booking->status !== BookingStatus::Cancelled,
            'created_at' => $booking->created_at?->format('M j, Y g:i A'),
            'user' => [
                'id' => $booking->user->id,
                'name' => $booking->user->name,
                'email' => $booking->user->email,
                'phone' => $booking->user->phone,
            ],
            'court' => [
                'id' => $booking->court->id,
                'name' => $booking->court->name,
                'slug' => $booking->court->slug,
                'surface_type' => $booking->court->surface_type,
                'primary_photo' => $booking->court->primaryPhotoUrl(),
                'venue' => [
                    'id' => $booking->court->venue->id,
                    'name' => $booking->court->venue->name,
                    'address' => $booking->court->venue->address,
                    'city' => $booking->court->venue->city,
                    'phone' => $booking->court->venue->phone,
                ],
            ],
        ];
    }

    private function generateUniqueReference(CarbonImmutable $date): string
    {
        do {
            $reference = 'SMP-'.$date->format('ymd').'-'.Str::upper(Str::random(4));
        } while (Booking::query()->where('reference', $reference)->exists());

        return $reference;
    }
}
