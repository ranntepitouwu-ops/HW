<?php

namespace App\Services;

use App\Enums\CourtStatus;
use App\Models\Booking;
use App\Models\BookingSetting;
use App\Models\Court;
use App\Models\Facility;
use App\Models\VenueOpeningHour;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;

class AvailabilityService
{
    /**
     * Generate all slots and availability status for a court on a specific date.
     *
     * @return array{
     *     is_open: bool,
     *     closed_reason: string|null,
     *     opening_hour: array{open_time: string, close_time: string, is_closed: bool}|null,
     *     slots: array<int, array{
     *         start_time: string,
     *         end_time: string,
     *         label: string,
     *         price_cents: int,
     *         is_available: bool,
     *         reason: string|null
     *     }>
     * }
     */
    public function slotsForCourt(Court $court, CarbonImmutable $date, ?BookingSetting $settings = null): array
    {
        $settings ??= BookingSetting::current();
        $court->loadMissing(['venue.openingHours']);

        if ($court->status !== CourtStatus::Active) {
            return [
                'is_open' => false,
                'closed_reason' => $court->status === CourtStatus::Maintenance
                    ? 'This court is currently under maintenance.'
                    : 'This court is currently unavailable for booking.',
                'opening_hour' => null,
                'slots' => [],
            ];
        }

        $venue = $court->venue;
        if (! $venue || ! $venue->is_active) {
            return [
                'is_open' => false,
                'closed_reason' => 'This venue is currently inactive.',
                'opening_hour' => null,
                'slots' => [],
            ];
        }

        /** @var VenueOpeningHour|null $openingHour */
        $openingHour = $venue->openingHourForDay($date->dayOfWeek);

        if (! $openingHour || $openingHour->is_closed) {
            return [
                'is_open' => false,
                'closed_reason' => 'The venue is closed on '.$date->format('l').'s.',
                'opening_hour' => $openingHour ? [
                    'open_time' => $openingHour->open_time,
                    'close_time' => $openingHour->close_time,
                    'is_closed' => true,
                ] : null,
                'slots' => [],
            ];
        }

        $today = CarbonImmutable::today();
        $maxDate = $today->addDays($settings->max_advance_days);

        if ($date->lt($today) || $date->gt($maxDate)) {
            return [
                'is_open' => false,
                'closed_reason' => $date->lt($today)
                    ? 'Cannot view slots for past dates.'
                    : "Bookings open up to {$settings->max_advance_days} days in advance.",
                'opening_hour' => [
                    'open_time' => $openingHour->open_time,
                    'close_time' => $openingHour->close_time,
                    'is_closed' => false,
                ],
                'slots' => [],
            ];
        }

        $existingBookings = Booking::query()
            ->where('court_id', $court->id)
            ->whereDate('booking_date', $date->format('Y-m-d'))
            ->blocking()
            ->get(['start_time', 'end_time']);

        $slotMinutes = max(30, $settings->slot_duration_minutes);
        $cursor = CarbonImmutable::parse($date->format('Y-m-d').' '.$openingHour->open_time);
        $closeAt = CarbonImmutable::parse($date->format('Y-m-d').' '.$openingHour->close_time);
        $minBookableAt = CarbonImmutable::now()->addHours($settings->min_advance_hours);
        $slotPriceCents = (int) round(($court->hourly_rate_cents * $slotMinutes) / 60);

        $slots = [];

        while ($cursor->addMinutes($slotMinutes)->lte($closeAt)) {
            $slotEnd = $cursor->addMinutes($slotMinutes);
            $startStr = $cursor->format('H:i');
            $endStr = $slotEnd->format('H:i');

            $isBooked = $existingBookings->contains(
                fn (Booking $b): bool => $b->start_time < $endStr && $b->end_time > $startStr,
            );

            $reason = null;
            $isAvailable = true;

            if ($isBooked) {
                $isAvailable = false;
                $reason = 'booked';
            } elseif ($cursor->isPast()) {
                $isAvailable = false;
                $reason = 'past';
            } elseif ($cursor->lt($minBookableAt)) {
                $isAvailable = false;
                $reason = 'cutoff';
            }

            $slots[] = [
                'start_time' => $startStr,
                'end_time' => $endStr,
                'label' => $cursor->format('g:i A').' - '.$slotEnd->format('g:i A'),
                'price_cents' => $slotPriceCents,
                'is_available' => $isAvailable,
                'reason' => $reason,
            ];

            $cursor = $slotEnd;
        }

        return [
            'is_open' => true,
            'closed_reason' => null,
            'opening_hour' => [
                'open_time' => $openingHour->open_time,
                'close_time' => $openingHour->close_time,
                'is_closed' => false,
            ],
            'slots' => $slots,
        ];
    }

    public function courtHasAvailableSlot(
        Court $court,
        CarbonImmutable $date,
        string $startTime,
        ?BookingSetting $settings = null,
    ): bool {
        $result = $this->slotsForCourt($court, $date, $settings);

        foreach ($result['slots'] as $slot) {
            if ($slot['start_time'] === $startTime && $slot['is_available']) {
                return true;
            }
        }

        return false;
    }

    /**
     * Format a court record with venue, facilities, photos, and availability summary for cards.
     *
     * @return array<string, mixed>
     */
    public function formatCourtCard(Court $court, CarbonImmutable $date, ?BookingSetting $settings = null): array
    {
        $availability = $this->slotsForCourt($court, $date, $settings);
        $availableSlots = array_values(array_filter(
            $availability['slots'],
            fn (array $slot): bool => $slot['is_available'],
        ));

        return [
            'id' => $court->id,
            'name' => $court->name,
            'slug' => $court->slug,
            'surface_type' => $court->surface_type,
            'is_indoor' => $court->is_indoor,
            'hourly_rate_cents' => $court->hourly_rate_cents,
            'status' => $court->status->value,
            'description' => $court->description,
            'primary_photo' => $court->primaryPhotoUrl(),
            'venue' => [
                'id' => $court->venue->id,
                'name' => $court->venue->name,
                'slug' => $court->venue->slug,
                'city' => $court->venue->city,
                'address' => $court->venue->address,
            ],
            'facilities' => $court->facilities->map(fn (Facility $f): array => [
                'id' => $f->id,
                'name' => $f->name,
                'slug' => $f->slug,
                'icon' => $f->icon,
            ])->values()->all(),
            'available_slots_count' => count($availableSlots),
            'next_available_slot' => $availableSlots[0] ?? null,
            'is_open_on_date' => $availability['is_open'],
        ];
    }

    /**
     * Generate selectable hourly time filter options (06:00 - 22:00).
     *
     * @return array<int, array{value: string, label: string}>
     */
    public function filterTimeOptions(?BookingSetting $settings = null): array
    {
        $settings ??= BookingSetting::current();
        $step = max(30, $settings->slot_duration_minutes);
        $cursor = CarbonImmutable::today()->setTime(6, 0);
        $end = CarbonImmutable::today()->setTime(22, 0);
        $options = [];

        while ($cursor->lte($end)) {
            $options[] = [
                'value' => $cursor->format('H:i'),
                'label' => $cursor->format('g:i A'),
            ];
            $cursor = $cursor->addMinutes($step);
        }

        return $options;
    }

    /**
     * Return opening hours normalized across all 7 days for display.
     *
     * @param  Collection<int, VenueOpeningHour>  $hours
     * @return array<int, array{day_of_week: int, day_name: string, open_time: string, close_time: string, is_closed: bool}>
     */
    public function formatOpeningHours(Collection $hours): array
    {
        $orderedDays = [1, 2, 3, 4, 5, 6, 0];

        return array_map(function (int $day) use ($hours): array {
            /** @var VenueOpeningHour|null $hour */
            $hour = $hours->firstWhere('day_of_week', $day);

            return [
                'day_of_week' => $day,
                'day_name' => VenueOpeningHour::DAY_NAMES[$day],
                'open_time' => $hour->open_time ?? '07:00',
                'close_time' => $hour->close_time ?? '22:00',
                'is_closed' => $hour->is_closed ?? false,
            ];
        }, $orderedDays);
    }
}
