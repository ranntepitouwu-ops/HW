<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\CourtRequest;
use App\Models\Court;
use App\Models\CourtPhoto;
use App\Models\Facility;
use App\Models\Venue;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AdminCourtController extends Controller
{
    public function index(): Response
    {
        $courts = Court::query()
            ->with(['venue', 'facilities', 'photos'])
            ->withCount('bookings')
            ->orderBy('venue_id')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get()
            ->map(fn (Court $court): array => [
                'id' => $court->id,
                'venue_id' => $court->venue_id,
                'venue_name' => $court->venue->name,
                'name' => $court->name,
                'slug' => $court->slug,
                'surface_type' => $court->surface_type,
                'is_indoor' => $court->is_indoor,
                'hourly_rate_cents' => $court->hourly_rate_cents,
                'hourly_rate_dollars' => number_format($court->hourly_rate_cents / 100, 2, '.', ''),
                'description' => $court->description,
                'rules' => $court->rules,
                'status' => $court->status->value,
                'sort_order' => $court->sort_order,
                'bookings_count' => $court->bookings_count,
                'primary_photo' => $court->primaryPhotoUrl(),
                'facility_ids' => $court->facilities->pluck('id')->values()->all(),
                'facilities' => $court->facilities->map(fn (Facility $f): array => [
                    'id' => $f->id,
                    'name' => $f->name,
                    'icon' => $f->icon,
                ])->values()->all(),
                'photos' => $court->photos->map(fn (CourtPhoto $p): array => [
                    'id' => $p->id,
                    'url' => $p->url,
                    'caption' => $p->caption,
                    'is_primary' => $p->is_primary,
                ])->values()->all(),
            ])
            ->values()
            ->all();

        return Inertia::render('admin/courts/index', [
            'courts' => $courts,
            'venues' => Venue::query()->orderBy('name')->get(['id', 'name'])->all(),
            'facilities' => Facility::query()->orderBy('name')->get(['id', 'name', 'icon'])->all(),
        ]);
    }

    public function store(CourtRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        DB::transaction(function () use ($validated): void {
            $slugBase = Str::slug($validated['name']);
            $slug = $slugBase;
            $suffix = 1;
            while (Court::query()->where('venue_id', $validated['venue_id'])->where('slug', $slug)->exists()) {
                $slug = "{$slugBase}-{$suffix}";
                $suffix++;
            }

            $court = Court::query()->create([
                'venue_id' => $validated['venue_id'],
                'name' => $validated['name'],
                'slug' => $slug,
                'surface_type' => $validated['surface_type'],
                'is_indoor' => $validated['is_indoor'],
                'hourly_rate_cents' => (int) round(((float) $validated['hourly_rate_dollars']) * 100),
                'description' => $validated['description'] ?? null,
                'rules' => $validated['rules'] ?? null,
                'status' => $validated['status'],
                'sort_order' => $validated['sort_order'] ?? 0,
            ]);

            $court->facilities()->sync($validated['facility_ids'] ?? []);
            $this->syncPhotos($court, $validated['photos'] ?? []);
        });

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Court created successfully.',
        ]);

        return back();
    }

    public function update(CourtRequest $request, Court $court): RedirectResponse
    {
        $validated = $request->validated();

        DB::transaction(function () use ($court, $validated): void {
            $court->update([
                'venue_id' => $validated['venue_id'],
                'name' => $validated['name'],
                'surface_type' => $validated['surface_type'],
                'is_indoor' => $validated['is_indoor'],
                'hourly_rate_cents' => (int) round(((float) $validated['hourly_rate_dollars']) * 100),
                'description' => $validated['description'] ?? null,
                'rules' => $validated['rules'] ?? null,
                'status' => $validated['status'],
                'sort_order' => $validated['sort_order'] ?? 0,
            ]);

            $court->facilities()->sync($validated['facility_ids'] ?? []);
            $this->syncPhotos($court, $validated['photos'] ?? []);
        });

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "{$court->name} updated.",
        ]);

        return back();
    }

    public function destroy(Court $court): RedirectResponse
    {
        if ($court->bookings()->blocking()->exists()) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'Cannot delete a court with active bookings. Set it to maintenance or inactive instead.',
            ]);

            return back();
        }

        $court->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Court deleted.',
        ]);

        return back();
    }

    /**
     * @param  array<int, array{url: string, caption?: string|null, is_primary: bool}>  $photos
     */
    private function syncPhotos(Court $court, array $photos): void
    {
        $court->photos()->delete();

        if ($photos === []) {
            CourtPhoto::query()->create([
                'court_id' => $court->id,
                'url' => '/images/courts/court-bwf-pro.svg',
                'caption' => $court->name,
                'sort_order' => 1,
                'is_primary' => true,
            ]);

            return;
        }

        $hasPrimary = collect($photos)->contains(fn (array $p): bool => (bool) $p['is_primary']);

        foreach ($photos as $index => $photo) {
            CourtPhoto::query()->create([
                'court_id' => $court->id,
                'url' => $photo['url'],
                'caption' => $photo['caption'] ?? null,
                'sort_order' => $index + 1,
                'is_primary' => $hasPrimary ? (bool) $photo['is_primary'] : $index === 0,
            ]);
        }
    }
}
