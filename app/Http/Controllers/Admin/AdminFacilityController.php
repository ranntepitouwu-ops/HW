<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\FacilityRequest;
use App\Models\Facility;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AdminFacilityController extends Controller
{
    public function index(): Response
    {
        $facilities = Facility::query()
            ->withCount('courts')
            ->orderBy('name')
            ->get()
            ->map(fn (Facility $facility): array => [
                'id' => $facility->id,
                'name' => $facility->name,
                'slug' => $facility->slug,
                'icon' => $facility->icon,
                'description' => $facility->description,
                'courts_count' => $facility->courts_count,
            ])
            ->values()
            ->all();

        return Inertia::render('admin/facilities/index', [
            'facilities' => $facilities,
        ]);
    }

    public function store(FacilityRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        Facility::query()->create([
            'name' => $validated['name'],
            'slug' => Str::slug($validated['name']),
            'icon' => $validated['icon'],
            'description' => $validated['description'] ?? null,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Facility created.',
        ]);

        return back();
    }

    public function update(FacilityRequest $request, Facility $facility): RedirectResponse
    {
        $validated = $request->validated();

        $facility->update([
            'name' => $validated['name'],
            'slug' => Str::slug($validated['name']),
            'icon' => $validated['icon'],
            'description' => $validated['description'] ?? null,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "{$facility->name} updated.",
        ]);

        return back();
    }

    public function destroy(Facility $facility): RedirectResponse
    {
        $facility->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Facility deleted.',
        ]);

        return back();
    }
}
