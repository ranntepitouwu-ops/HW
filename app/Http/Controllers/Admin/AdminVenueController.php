<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\VenueRequest;
use App\Models\Venue;
use App\Models\VenueOpeningHour;
use App\Services\AvailabilityService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AdminVenueController extends Controller
{
    public function __construct(private readonly AvailabilityService $availability) {}

    public function index(): Response
    {
        $venues = Venue::query()
            ->with('openingHours')
            ->withCount('courts')
            ->orderBy('name')
            ->get()
            ->map(fn (Venue $venue): array => [
                'id' => $venue->id,
                'name' => $venue->name,
                'slug' => $venue->slug,
                'description' => $venue->description,
                'address' => $venue->address,
                'city' => $venue->city,
                'postal_code' => $venue->postal_code,
                'phone' => $venue->phone,
                'email' => $venue->email,
                'image_url' => $venue->image_url ?? '/images/courts/venue-arena.svg',
                'is_active' => $venue->is_active,
                'courts_count' => $venue->courts_count,
                'opening_hours' => $this->availability->formatOpeningHours($venue->openingHours),
            ])
            ->values()
            ->all();

        return Inertia::render('admin/venues/index', [
            'venues' => $venues,
        ]);
    }

    public function store(VenueRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        DB::transaction(function () use ($validated): void {
            $slugBase = Str::slug($validated['name']);
            $slug = $slugBase;
            $suffix = 1;
            while (Venue::query()->where('slug', $slug)->exists()) {
                $slug = "{$slugBase}-{$suffix}";
                $suffix++;
            }

            $venue = Venue::query()->create([
                'name' => $validated['name'],
                'slug' => $slug,
                'description' => $validated['description'] ?? null,
                'address' => $validated['address'],
                'city' => $validated['city'],
                'postal_code' => $validated['postal_code'] ?? null,
                'phone' => $validated['phone'] ?? null,
                'email' => $validated['email'] ?? null,
                'image_url' => ($validated['image_url'] ?? '') !== '' ? $validated['image_url'] : '/images/courts/venue-arena.svg',
                'is_active' => $validated['is_active'],
            ]);

            foreach ($validated['opening_hours'] as $hour) {
                VenueOpeningHour::query()->create([
                    'venue_id' => $venue->id,
                    'day_of_week' => $hour['day_of_week'],
                    'open_time' => $hour['open_time'],
                    'close_time' => $hour['close_time'],
                    'is_closed' => $hour['is_closed'],
                ]);
            }
        });

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Venue created successfully.',
        ]);

        return back();
    }

    public function update(VenueRequest $request, Venue $venue): RedirectResponse
    {
        $validated = $request->validated();

        DB::transaction(function () use ($venue, $validated): void {
            $venue->update([
                'name' => $validated['name'],
                'description' => $validated['description'] ?? null,
                'address' => $validated['address'],
                'city' => $validated['city'],
                'postal_code' => $validated['postal_code'] ?? null,
                'phone' => $validated['phone'] ?? null,
                'email' => $validated['email'] ?? null,
                'image_url' => ($validated['image_url'] ?? '') !== '' ? $validated['image_url'] : '/images/courts/venue-arena.svg',
                'is_active' => $validated['is_active'],
            ]);

            foreach ($validated['opening_hours'] as $hour) {
                VenueOpeningHour::query()->updateOrCreate(
                    [
                        'venue_id' => $venue->id,
                        'day_of_week' => $hour['day_of_week'],
                    ],
                    [
                        'open_time' => $hour['open_time'],
                        'close_time' => $hour['close_time'],
                        'is_closed' => $hour['is_closed'],
                    ],
                );
            }
        });

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "{$venue->name} updated.",
        ]);

        return back();
    }

    public function destroy(Venue $venue): RedirectResponse
    {
        if ($venue->courts()->exists()) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'Remove or reassign all courts in this venue before deleting it.',
            ]);

            return back();
        }

        $venue->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Venue deleted.',
        ]);

        return back();
    }
}
