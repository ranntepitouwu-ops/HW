<?php

namespace App\Http\Controllers;

use App\Enums\CourtStatus;
use App\Models\BookingSetting;
use App\Models\Court;
use App\Models\Facility;
use App\Models\Venue;
use App\Services\AvailabilityService;
use Carbon\CarbonImmutable;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __construct(private readonly AvailabilityService $availability) {}

    public function index(): Response
    {
        $today = CarbonImmutable::today();
        $settings = BookingSetting::current();

        $featuredCourts = Court::query()
            ->with(['venue.openingHours', 'facilities', 'photos'])
            ->where('status', CourtStatus::Active)
            ->whereHas('venue', fn ($q) => $q->where('is_active', true))
            ->orderBy('sort_order')
            ->limit(6)
            ->get()
            ->map(fn (Court $court): array => $this->availability->formatCourtCard($court, $today, $settings))
            ->values()
            ->all();

        $venues = Venue::query()
            ->where('is_active', true)
            ->withCount(['courts' => fn ($q) => $q->where('status', CourtStatus::Active)])
            ->orderBy('name')
            ->get()
            ->map(fn (Venue $venue): array => [
                'id' => $venue->id,
                'name' => $venue->name,
                'slug' => $venue->slug,
                'city' => $venue->city,
                'address' => $venue->address,
                'image_url' => $venue->image_url ?? '/images/courts/venue-arena.svg',
                'active_courts_count' => $venue->courts_count,
            ])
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
            ->get(['id', 'name', 'slug', 'icon', 'description'])
            ->all();

        return Inertia::render('welcome', [
            'featuredCourts' => $featuredCourts,
            'venues' => $venues,
            'locations' => $locations,
            'facilities' => $facilities,
            'timeOptions' => $this->availability->filterTimeOptions($settings),
            'defaultDate' => $today->format('Y-m-d'),
            'maxDate' => $today->addDays($settings->max_advance_days)->format('Y-m-d'),
            'stats' => [
                'venues_count' => count($venues),
                'courts_count' => Court::query()->where('status', CourtStatus::Active)->count(),
                'min_price_cents' => (int) (Court::query()->where('status', CourtStatus::Active)->min('hourly_rate_cents') ?? 1800),
            ],
        ]);
    }
}
