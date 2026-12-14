<?php

namespace App\Http\Controllers;

use App\Enums\CourtStatus;
use App\Models\BookingSetting;
use App\Models\Court;
use App\Models\CourtPhoto;
use App\Models\Facility;
use App\Models\Venue;
use App\Services\AvailabilityService;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CourtController extends Controller
{
    public function __construct(private readonly AvailabilityService $availability) {}

    public function index(Request $request): Response
    {
        $settings = BookingSetting::current();
        $today = CarbonImmutable::today();
        $maxDate = $today->addDays($settings->max_advance_days);

        $requestedDate = $request->string('date')->toString();
        $parsedDate = $requestedDate !== '' ? CarbonImmutable::createFromFormat('Y-m-d', $requestedDate) : null;
        $selectedDate = ($parsedDate && $parsedDate->gte($today) && $parsedDate->lte($maxDate))
            ? $parsedDate
            : $today;

        $search = trim($request->string('search')->toString());
        $selectedTime = trim($request->string('time')->toString());
        $location = trim($request->string('location')->toString());
        $maxPrice = $request->filled('max_price') ? max(1, (int) $request->input('max_price')) : null;
        $indoorFilter = $request->string('indoor')->toString();
        $sort = $request->string('sort', 'recommended')->toString();

        /** @var array<int, string> $selectedFacilities */
        $selectedFacilities = array_values(array_filter(
            (array) $request->input('facilities', []),
            fn ($item): bool => is_string($item) && $item !== '',
        ));

        $query = Court::query()
            ->with(['venue.openingHours', 'facilities', 'photos'])
            ->where('status', CourtStatus::Active)
            ->whereHas('venue', function ($venueQuery) use ($location): void {
                $venueQuery->where('is_active', true);
                if ($location !== '' && $location !== 'all') {
                    $venueQuery->where('city', $location);
                }
            });

        if ($search !== '') {
            $query->where(function ($q) use ($search): void {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('surface_type', 'like', "%{$search}%")
                    ->orWhereHas('venue', function ($vq) use ($search): void {
                        $vq->where('name', 'like', "%{$search}%")
                            ->orWhere('city', 'like', "%{$search}%")
                            ->orWhere('address', 'like', "%{$search}%");
                    });
            });
        }

        if ($maxPrice !== null) {
            $query->where('hourly_rate_cents', '<=', $maxPrice * 100);
        }

        if ($indoorFilter === 'indoor') {
            $query->where('is_indoor', true);
        } elseif ($indoorFilter === 'outdoor') {
            $query->where('is_indoor', false);
        }

        foreach ($selectedFacilities as $facilitySlug) {
            $query->whereHas('facilities', fn ($fq) => $fq->where('slug', $facilitySlug));
        }

        match ($sort) {
            'price_asc' => $query->orderBy('hourly_rate_cents'),
            'price_desc' => $query->orderByDesc('hourly_rate_cents'),
            default => $query->orderBy('sort_order')->orderBy('name'),
        };

        $courts = $query->get();

        if ($selectedTime !== '') {
            $courts = $courts->filter(
                fn (Court $court): bool => $this->availability->courtHasAvailableSlot(
                    $court,
                    $selectedDate,
                    $selectedTime,
                    $settings,
                ),
            );
        }

        $formattedCourts = $courts
            ->map(fn (Court $court): array => $this->availability->formatCourtCard($court, $selectedDate, $settings))
            ->values()
            ->all();

        $locations = Venue::query()
            ->where('is_active', true)
            ->distinct()
            ->orderBy('city')
            ->pluck('city')
            ->values()
            ->all();

        $facilities = Facility::query()
            ->orderBy('name')
            ->get(['id', 'name', 'slug', 'icon'])
            ->all();

        return Inertia::render('courts/index', [
            'courts' => $formattedCourts,
            'filters' => [
                'search' => $search,
                'date' => $selectedDate->format('Y-m-d'),
                'time' => $selectedTime,
                'location' => $location,
                'max_price' => $maxPrice ? (string) $maxPrice : '',
                'facilities' => $selectedFacilities,
                'indoor' => $indoorFilter !== '' ? $indoorFilter : 'all',
                'sort' => $sort,
            ],
            'locations' => $locations,
            'facilities' => $facilities,
            'timeOptions' => $this->availability->filterTimeOptions($settings),
            'minDate' => $today->format('Y-m-d'),
            'maxDate' => $maxDate->format('Y-m-d'),
        ]);
    }

    public function show(Request $request, Court $court): Response
    {
        $court->load(['venue.openingHours', 'facilities', 'photos']);

        $settings = BookingSetting::current();
        $today = CarbonImmutable::today();
        $maxDate = $today->addDays($settings->max_advance_days);

        $requestedDate = $request->string('date')->toString();
        $parsedDate = $requestedDate !== '' ? CarbonImmutable::createFromFormat('Y-m-d', $requestedDate) : null;
        $selectedDate = ($parsedDate && $parsedDate->gte($today) && $parsedDate->lte($maxDate))
            ? $parsedDate
            : $today;

        $availability = $this->availability->slotsForCourt($court, $selectedDate, $settings);

        return Inertia::render('courts/show', [
            'court' => [
                'id' => $court->id,
                'name' => $court->name,
                'slug' => $court->slug,
                'surface_type' => $court->surface_type,
                'is_indoor' => $court->is_indoor,
                'hourly_rate_cents' => $court->hourly_rate_cents,
                'description' => $court->description,
                'rules' => $court->rules,
                'status' => $court->status->value,
                'photos' => $court->photos->map(fn (CourtPhoto $photo): array => [
                    'id' => $photo->id,
                    'url' => $photo->url,
                    'caption' => $photo->caption,
                    'is_primary' => $photo->is_primary,
                ])->values()->all(),
                'facilities' => $court->facilities->map(fn (Facility $f): array => [
                    'id' => $f->id,
                    'name' => $f->name,
                    'slug' => $f->slug,
                    'icon' => $f->icon,
                    'description' => $f->description,
                ])->values()->all(),
                'venue' => [
                    'id' => $court->venue->id,
                    'name' => $court->venue->name,
                    'description' => $court->venue->description,
                    'address' => $court->venue->address,
                    'city' => $court->venue->city,
                    'postal_code' => $court->venue->postal_code,
                    'phone' => $court->venue->phone,
                    'email' => $court->venue->email,
                    'opening_hours' => $this->availability->formatOpeningHours($court->venue->openingHours),
                ],
            ],
            'selectedDate' => $selectedDate->format('Y-m-d'),
            'preselectedTime' => $request->string('time')->toString(),
            'minDate' => $today->format('Y-m-d'),
            'maxDate' => $maxDate->format('Y-m-d'),
            'availability' => $availability,
            'bookingSettings' => [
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
}
