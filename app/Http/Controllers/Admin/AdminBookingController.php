<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\CancelBookingRequest;
use App\Models\Booking;
use App\Models\BookingSetting;
use App\Models\Venue;
use App\Services\BookingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class AdminBookingController extends Controller
{
    public function __construct(private readonly BookingService $bookingService) {}

    public function index(Request $request): Response
    {
        $admin = $request->user();
        abort_if($admin === null, 403);

        $settings = BookingSetting::current();
        $search = trim($request->string('search')->toString());
        $status = trim($request->string('status')->toString());
        $venueId = $request->filled('venue_id') ? (int) $request->input('venue_id') : null;
        $date = trim($request->string('date')->toString());

        $query = Booking::query()
            ->with(['court.venue', 'court.photos', 'user'])
            ->orderByDesc('booking_date')
            ->orderByDesc('start_time');

        if ($search !== '') {
            $query->where(function ($q) use ($search): void {
                $q->where('reference', 'like', "%{$search}%")
                    ->orWhereHas('user', fn ($uq) => $uq->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%"))
                    ->orWhereHas('court', fn ($cq) => $cq->where('name', 'like', "%{$search}%"));
            });
        }

        if ($status !== '' && $status !== 'all') {
            $query->where('status', $status);
        }

        if ($venueId !== null) {
            $query->whereHas('court', fn ($cq) => $cq->where('venue_id', $venueId));
        }

        if ($date !== '') {
            $query->whereDate('booking_date', $date);
        }

        $bookings = $query->get()
            ->map(fn (Booking $booking): array => $this->bookingService->present($booking, $admin, $settings))
            ->values()
            ->all();

        return Inertia::render('admin/bookings/index', [
            'bookings' => $bookings,
            'venues' => Venue::query()->orderBy('name')->get(['id', 'name'])->all(),
            'filters' => [
                'search' => $search,
                'status' => $status !== '' ? $status : 'all',
                'venue_id' => $venueId ? (string) $venueId : 'all',
                'date' => $date,
            ],
        ]);
    }

    public function confirm(Booking $booking): RedirectResponse
    {
        Gate::authorize('confirm', $booking);

        $this->bookingService->confirm($booking);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Booking {$booking->reference} confirmed.",
        ]);

        return back();
    }

    public function cancel(CancelBookingRequest $request, Booking $booking): RedirectResponse
    {
        $admin = $request->user();
        abort_if($admin === null, 403);

        Gate::authorize('cancel', $booking);

        $this->bookingService->cancel($booking, $admin, $request->validated('reason'));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Booking {$booking->reference} cancelled.",
        ]);

        return back();
    }
}
